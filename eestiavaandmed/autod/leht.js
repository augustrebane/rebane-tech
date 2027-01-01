// Eestis esimest korda arvele võetud sõiduautod aastate kaupa, pildil sada autot. Fail autod.json (tooriistad/avaandmed/liiklus.py)
let D, A, aasta, valitud = null, riba, L, S = [], KOHAD = [];
const MUUD = 'Teised margid', TULED = Array(100).fill(0), NX = 20, NY = 5;
// Margi nimi mitmuses, nagu see pealkirjas on
const MITMUS = { BMW: 'BMW-d', Toyota: 'Toyotad', 'Škoda': 'Škodad', Volkswagen: 'Volkswagenid', 'Mercedes-Benz': 'Mercedesed', Volvo: 'Volvod', Audi: 'Audid', Renault: 'Renault’d', Kia: 'Kiad', Peugeot: 'Peugeot’d', Ford: 'Fordid', Dacia: 'Daciad', Tesla: 'Teslad', Hyundai: 'Hyundaid', Subaru: 'Subarud', Nissan: 'Nissanid', Porsche: 'Porsched', 'Citroën': 'Citroënid', Opel: 'Opelid', Honda: 'Hondad', Mazda: 'Mazdad', Lexus: 'Lexused', BYD: 'BYD-d', MG: 'MG-d', Mini: 'Minid', Cupra: 'Cuprad' };
const summa = l => l.reduce((a, b) => a + b, 0), rida = () => A.find(r => r[0] === aasta), autot = n => n === 1 ? '1 auto' : `${nf(n)} autot`;
function naita() {
  const [, kuni, n, margid, muud, mudelid] = rida(), M = [...margid.map(([k, ...q]) => [k, summa(q)]), [MUUD, summa(muud)]], f = sajaks(M.map(r => r[1])); S = M.map((r, i) => [r[0], f[i]]); const on = M.some(r => r[0] === valitud) ? valitud : M[0][0], i = M.findIndex(r => r[0] === on), mitu = f[i];
  const vanus = [0, 1, 2, 3].map(j => margid.reduce((s, q) => s + q[j + 1], 0) + muud[j]), vf = sajaks(vanus); L && (L.on = on);
  $('pealkiri').textContent = on === MUUD ? `Sajast autost ${mitu} olid muud marki` : MITMUS[on] && mitu !== 1 ? `Sajast autost ${mitu} olid ${MITMUS[on]}` : `Sajast autost ${mitu} oli${mitu === 1 ? '' : 'd'} margiga ${on}`;
  $('alapealkiri').textContent = `${aasta}. aastal võeti Eestis esimest korda arvele ${nf(n)} sõiduautot, uued ja kasutatud kokku.${kuni ? ` Andmed on seisuga ${kp(kuni)}.` : ''}`;
  sisuks(`<h2>Autod margi järgi <small>Arvele võetud autode arv ${aasta}. aastal</small></h2>${tulbaread(M.map(([k, v]) => [v, k, nf(v), k]), 'm', on)}<h2>Kui vanad need autod olid?</h2>${seisuread([['Uued', vf[0]], ['Kuni 5 aastat', vf[1]], ['6–10 aastat', vf[2]], ['Üle 10 aasta', vf[3]]].map(([t, v]) => [v, t, `${v}%`]))}<h2>Populaarseimad mudelid</h2>${faktid(mudelid.map(([a, b, v]) => [`${a} ${b}`, autot(v)]))}<h2>Autod aastate kaupa <small>Esimest korda Eestis arvele võetud sõiduautod</small></h2><div id="aastad"></div>`);
  aastagraaf($('aastad'), { algus: A[0][0], V: A.map(r => r[2]), esile: aasta, nimi: 'Esimest korda arvele võetud sõiduautosid aastas', loe: autot, vali: a => riba.sea(a) }); L?.nimi(`Sada autot parklas, ${aasta}. aasta. ${on}: ${mitu} autot sajast.`); L?.uuesti();
}
/** Auto pealtvaates, ninaga alla. `s`: kui oranž see on (0–1). */
function auto(x, y, l, b, s) {
  kast(x - b / 2 + 1.5, y - l * .47 + 2, b, l * .96, b * .3, 'rgba(0,0,0,.3)'); c.fillStyle = segu('#5c6cae', '#f07a35', s); c.beginPath(); c.roundRect(x - b / 2, y - l * .48, b, l * .96, [b * .26, b * .26, b * .36, b * .36]); c.fill();
  const klaas = (y1, y2, a, e, k) => { c.beginPath(); c.moveTo(x - a, y1); if (k) c.quadraticCurveTo(x, y1 + k, x + a, y1); else c.lineTo(x + a, y1); c.lineTo(x + e, y2); c.lineTo(x - e, y2); c.fill(); }; c.fillStyle = '#18204a'; klaas(y + l * .2, y + l * .05, b * .4, b * .33, l * .09); klaas(y - l * .36, y - l * .26, b * .35, b * .31); kast(x - b * .34, y - l * .25, b * .68, l * .29, b * .12, segu('#46549a', '#d9611f', s));
  c.fillStyle = s > .4 ? '#fff3cf' : '#aab6de'; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(x + e * b * .31, y + l * .455, b * .11, l * .022, 0, 0, 7); c.fill(); }
}
function joonista() {
  const m = MOB(), r = vaba(); taevas(0, ['#141a40', '#1d2450'], false); const w = r.w / NX, h = r.h / NY, l = Math.min(w * 2.15, h * .66), b = Math.min(w * .8, l * .46); KOHAD = []; if (!D) return; const J = S.flatMap(([n, v]) => Array(v).fill(n));
  for (let y = 0; y < NY; y++) {
    const yy = r.y + h * y + (h * 1.04 - l * 1.08) * (m ? .12 : .2); c.fillStyle = 'rgba(223,230,245,.05)'; c.fillRect(r.x - 10, yy - h * .02, r.w + 20, l * 1.08); c.strokeStyle = 'rgba(223,230,245,.34)'; c.lineWidth = m ? 1 : 2; c.beginPath(); for (let x = 0; x <= NX; x++) { c.moveTo(r.x + x * w, yy - h * .02); c.lineTo(r.x + x * w, yy + l * 1.06); } c.stroke();
    for (let x = 0; x < NX; x++) {
      const i = x + y * NX, n = J[i], cx = r.x + w * (x + .5), cy = yy + l * .52, s = lahene(TULED, i, +(n === L?.on), .14); KOHAD.push([cx, cy, w / 2, h / 2, n]);
      if (s > .03) for (const e of [-1, 1]) { const lx = cx + e * b * .3, y1 = cy + l * .45, y2 = y1 + h * .42, G = c.createLinearGradient(0, y1, 0, y2); G.addColorStop(0, `rgba(255,226,160,${.5 * s})`); G.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = G; c.beginPath(); c.moveTo(lx - b * .1, y1); c.lineTo(lx + b * .1, y1); c.lineTo(lx + b * (.34 + e * .12), y2); c.lineTo(lx - b * (.34 - e * .12), y2); c.fill(); }
      auto(cx, cy, l, b, s);
    }
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('autod'); } catch (e) { return viga($('info'), e); }
  D = a; A = a.read; aasta = A.at(-1)[0]; $('seis').textContent = a.kuni.length > 4 ? kp(a.kuni) : a.kuni; const mis = (x, y) => KOHAD.find(k => Math.abs(x - k[0]) < k[2] && Math.abs(y - k[1]) < k[3])?.[4], esile = n => { valitud = n; naita(); };
  L = lava(joonista, { klops: (x, y) => { const n = mis(x, y); if (n) esile(n); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A[0][0], max: aasta, v: aasta, nimi: 'Aasta', tekst: v => `${v}`, margid: A.map(r => [r[0], `${r[0]}`]).filter((_, i) => A.length < 6 || i % Math.ceil(A.length / 5) === (A.length - 1) % Math.ceil(A.length / 5)), mangi: 1, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-m]'); if (b) esile(b.dataset.m); };
})();
