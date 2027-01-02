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
const TAUST = {}, PILDID = {};
/** Parkla mõõdud: viis rida, autod seisavad ninaga sõidutee poole, kahe rea vahel on haljasriba valgustitega. `y` on rea keskkoht, `s` 1: nina all, −1: nina üleval. */
function parkla(r = vaba()) {
  const m = MOB(), w = r.w / NX, L = Math.min(r.h / (m ? 6.5 : 6.9), w * 2.42), riba = L * (m ? .2 : .3), tee = (r.h - L * 5 - riba * 2) / 2.8, l = L * .93, b = Math.min(w * .84, l * .47), y0 = r.y, samm = L * 2 + tee + riba;
  return { m, r, w, L, l, b, riba, tee, read: [[y0 + L / 2, 1], [y0 + L * 1.5 + tee, -1], [y0 + L / 2 + samm, 1], [y0 + L * 1.5 + tee + samm, -1], [y0 + L / 2 + samm * 2, 1]], ribad: [1, 2].map(k => y0 + samm * k - riba / 2), teed: [0, 1].map(k => y0 + L + tee / 2 + samm * k).concat(y0 + samm * 2 + L + tee * .4) };
}
/** Joonistus eraldi lõuendil, mida saab pildina kasutada. */
function valmispilt(voti, w, h, f) { const s = c.canvas.width / W, v = `${voti}|${w.toFixed(1)}|${h.toFixed(1)}|${s}`; if (PILDID[voti]?.v === v) return PILDID[voti].C; const C = document.createElement('canvas'), lava0 = c; C.width = Math.ceil(w * s); C.height = Math.ceil(h * s); c = C.getContext('2d'); c.scale(s, s); f(); c = lava0; PILDID[voti] = { C, v }; return C; }
const yleminek = (x0, y0, x1, y1, ...V) => { const G = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
/** Puu pealtvaates raadiusega `q`: lehtede pallid, ülevalt vasakult heledamad. */
const puupilt = (q, nr) => valmispilt(`puu${nr}`, q * 2.6, q * 2.6, () => { c.translate(q * 1.3, q * 1.3); let s = 7 + nr * 31; const j = () => (s = s * 16807 % 2147483647) / 2147483647, pall = (x, y, k, v) => { c.fillStyle = v; c.beginPath(); c.arc(x * q, y * q, k * q, 0, 7); c.fill(); }; for (let i = 0; i < 9; i++) pall(Math.cos(i * .7) * .56 + .13, Math.sin(i * .7) * .56 + .16, .42, 'rgba(8,12,36,.3)'); for (const [d, k, V] of [[.58, .4, ['#1d4650', '#1a3f4c']], [.42, .36, ['#28595a', '#235154']], [.24, .3, ['#377066', '#2f6560']]]) for (let i = 0; i < 9; i++) { const u = i * .7 + j() * .4; pall(Math.cos(u) * d - (.6 - d) * .3, Math.sin(u) * d - (.6 - d) * .3, k * (.8 + j() * .3), V[i % 2]); } for (let i = 0; i < 16; i++) pall((j() - .62) * .9, (j() - .62) * .9, .05 + j() * .05, 'rgba(150,205,170,.3)'); });
/** Liikumatu taust: asfalt, maha värvitud kohad, haljasribad ja valguslaigud. */
function asfalt() {
  const P = parkla(), { m, r, w, L, riba, tee, read, ribad, teed } = P, R = (x, y, a, b, v) => { c.fillStyle = v; c.fillRect(x, y, a, b); }, e = m ? 5 : 12, xa = r.x - e, xl = r.w + 2 * e, ya = r.y - e * .6, yl = r.h + (m ? 30 : e * 1.2); let s = 3; const j = () => (s = s * 16807 % 2147483647) / 2147483647;
  // rohi ja asfalt on valmis mustrina, sest need ei sõltu parkla mõõtudest
  const tera = (n, f) => { for (let i = 0; i < n; i++) f(j() * W, j() * H, i); c.globalAlpha = 1; }, rohi = valmispilt('rohi', W, H, () => { R(0, 0, W, H, '#1e4450'); tera(W * H / (m ? 90 : 260), (x, y, i) => { c.globalAlpha = .1 + j() * .2; R(x, y, 1, m ? 2 : 3, i % 3 ? '#4f8a78' : '#102a3c'); }); }), tee0 = valmispilt('tee', W, H, () => { R(0, 0, W, H, yleminek(0, 0, 0, H, '#2b305c', '#272c57', '#22274f')); tera(W * H / (m ? 90 : 220), (x, y, i) => { c.globalAlpha = .05 + j() * .1; R(x, y, 1 + j(), 1 + j(), i % 2 ? '#aab4e6' : '#0c1030'); }); });
  c.drawImage(rohi, 0, 0, W, H); kast(xa - 3, ya - 3, xl + 6, yl + 6, m ? 7 : 16, '#7f89b4'); c.save(); c.beginPath(); c.roundRect(xa, ya, xl, yl, m ? 5 : 13); c.clip(); c.drawImage(tee0, 0, 0, W, H);
  // sõiduteel on rehvijäljed ja suunanooled
  teed.forEach((y, k) => { const h = k < 2 ? tee : tee * .8; for (const q of [-.3, -.12, .12, .3]) R(xa, y + q * h - h * .05, xl, h * .1, 'rgba(10,13,40,.16)'); if (h < (m ? 9 : 24)) return; const a = Math.min(h * .2, L * .13), u = k % 2 ? -1 : 1; c.fillStyle = 'rgba(224,231,255,.24)'; for (const f of [.25, .75]) { const x = r.x + r.w * f; c.beginPath(); for (const [dx, dy] of [[-3, -.28], [.6, -.28], [.6, -1], [2.6, 0], [.6, 1], [.6, .28], [-3, .28]]) c.lineTo(x + dx * a * u, y + dy * a); c.fill(); } });
  for (const [y, n] of read) { R(r.x, y - L / 2, r.w, L, 'rgba(222,229,255,.035)'); c.strokeStyle = 'rgba(232,237,255,.6)'; c.lineWidth = m ? 1 : Math.max(2, w * .035); c.beginPath(); for (let x = 0; x <= NX; x++) { c.moveTo(r.x + x * w, y - L / 2); c.lineTo(r.x + x * w, y + L / 2); } c.moveTo(r.x, y - n * L / 2); c.lineTo(r.x + r.w, y - n * L / 2); c.stroke(); }
  for (const y of ribad) { const h = riba * .74; kast(xa - 20, y - h / 2 - 2, xl + 40, h + 4, 3, '#8d97c0'); c.save(); c.beginPath(); c.rect(xa - 20, y - h / 2, xl + 40, h); c.clip(); c.drawImage(rohi, 0, 0, W, H); c.restore(); }
  c.restore();
  for (const [x, y] of valgustid(P)) { c.save(); c.translate(x, y); c.scale(1.25, 1); hele(0, 0, L * 1.5, '#ffd79a', .34); c.restore(); }
}
/** Valgustite kohad haljasribadel. */
const valgustid = ({ m, r, ribad }) => { const n = m ? 3 : 4; return ribad.flatMap(y => Array.from({ length: n }, (_, i) => [r.x + r.w * (i + .5) / n, y])); };
/** Puud haljasribadel valgustite vahel ja parkla ümber: [x, y, raadius]. */
const puud = ({ m, r, riba, ribad, L }) => { const n = m ? 3 : 4, V = []; for (const y of ribad) for (let i = 0; i < n * 3; i++) if (i % 3 !== 1) V.push([r.x + r.w * (i + .5) / (n * 3), y, riba * .58]); const q = m ? 11 : L * .27, v = q * 1.5; for (let i = 0, x = r.x; x < r.x + r.w + q; i++, x += v * (1 + i * 37 % 10 / 14)) V.push([x, r.y - (m ? 17 : 20) - q * .55, q * (.9 + i * 53 % 10 / 30)]); if (!m) for (let i = 0, y = r.y + q; y < H; i++, y += v * (1.1 + i * 31 % 10 / 12)) V.push([W - 4 + q * .3, y, q * (.85 + i * 53 % 10 / 30)]); return V; };
/** Auto pealtvaates, ninaga alla, keskel (0, 0); `v`: kere värv. */
function auto(l, b, v, tuled) {
  const osa = (q, f) => { c.fillStyle = q; c.beginPath(); f(); c.fill(); }, kere = (k, q) => osa(q, () => c.roundRect(-b / 2 + k, -l * .48 + k, b - 2 * k, l * .96 - 2 * k, [b * .28, b * .28, b * .38, b * .38].map(x => x - k)));
  c.save(); c.translate(b * .07, l * .025); kere(-b * .02, 'rgba(6,9,32,.45)'); c.restore(); for (const e of [-1, 1]) osa(segu(v, '#0c1030', .25), () => c.ellipse(e * b * .52, l * .13, b * .07, l * .02, e * .3, 0, 7));
  kere(0, segu(v, '#0c1030', .28)); kere(b * .035, yleminek(-b / 2, 0, b / 2, 0, segu(v, '#0c1030', .12), segu(v, '#ffffff', .18), v, segu(v, '#0c1030', .16))); osa('rgba(255,255,255,.13)', () => c.roundRect(-b * .26, l * .24, b * .52, l * .17, b * .12));
  const klaas = (y1, y2, a, e, k) => osa(yleminek(-b * .4, y1, b * .4, y2, '#3a4a86', '#161d47', '#222b60'), () => { c.moveTo(-a, y1); if (k) c.quadraticCurveTo(0, y1 + k, a, y1); else c.lineTo(a, y1); c.lineTo(e, y2); c.lineTo(-e, y2); }); klaas(l * .2, l * .05, b * .4, b * .33, l * .085); klaas(-l * .37, -l * .26, b * .35, b * .31);
  for (const e of [-1, 1]) osa('#1a2150', () => { c.moveTo(e * b * .425, l * .15); c.lineTo(e * b * .36, l * .03); c.lineTo(e * b * .36, -l * .23); c.lineTo(e * b * .415, -l * .31); }); osa(yleminek(-b * .34, -l * .25, b * .34, l * .04, segu(v, '#ffffff', .24), v, segu(v, '#0c1030', .14)), () => c.roundRect(-b * .335, -l * .25, b * .67, l * .29, b * .12));
  for (const e of [-1, 1]) { osa(tuled ? '#fff6da' : '#b4bfe4', () => c.ellipse(e * b * .32, l * .445, b * .115, l * .024, -e * .25, 0, 7)); osa(tuled ? '#ff5a4a' : '#8a4a68', () => c.roundRect(e * b * .32 - b * .1, -l * .472, b * .2, l * .02, 2)); }
}
const TOONID = ['#6273b6', '#7382ba', '#5666a8', '#808bb6'];
function joonista() {
  const v0 = [c.canvas.width, c.canvas.height, ...Object.values(vaba()).map(Math.round)].join(); if (TAUST.v !== v0) { TAUST.v = v0; const C = TAUST.C ||= document.createElement('canvas'), s = c.canvas.width / W, lava0 = c; C.width = lava0.canvas.width; C.height = lava0.canvas.height; c = C.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); asfalt(); c = lava0; } c.drawImage(TAUST.C, 0, 0, W, H);
  KOHAD = []; if (!D) return; let liigub = false; const P = parkla(), { m, r, w, L: pikkus, l, b, riba, tee, read } = P, J = S.flatMap(([n, v]) => Array(v).fill(n)), pw = b * 1.5, ph = l * 1.16, autopilt = (k, v, on) => valmispilt(`auto${k}`, pw, ph, () => { c.translate(pw / 2, ph / 2); auto(l, b, v, on); }), vp = Math.min(tee * 1.25, l * .8), vihk = valmispilt('vihk', b * 1.9, vp, () => { c.translate(b * .95, 0); for (const e of [-1, 1]) { c.fillStyle = yleminek(0, 0, 0, vp, 'rgba(255,228,165,.62)', 'rgba(255,224,160,.2)', 'rgba(255,224,160,0)'); c.beginPath(); c.moveTo(e * b * .3 - b * .1, 0); c.lineTo(e * b * .3 + b * .1, 0); c.lineTo(e * b * .48 + b * .4, vp); c.lineTo(e * b * .48 - b * .4, vp); c.fill(); } });
  read.forEach(([cy, suund], y) => { for (let x = 0; x < NX; x++) {
    const i = x + y * NX, n = J[i], cx = r.x + w * (x + .5), on = +(n === L?.on), s = lahene(TULED, i, on, .14), pane = (C, a) => { c.globalAlpha = a; c.drawImage(C, -pw / 2, -ph / 2, pw, ph); }; KOHAD.push([cx, cy, w / 2, pikkus / 2 + riba / 2, n]); if (Math.abs(s - on) > .01) liigub = true; else TULED[i] = on; c.save(); c.translate(cx, cy); c.scale(1, suund); if (s > .03) { c.globalAlpha = s; c.drawImage(vihk, -b * .95, l * .44, b * 1.9, vp); } if (s < .98) pane(autopilt(i * 7 % 4, TOONID[i * 7 % 4]), 1); if (s > .02) pane(autopilt('on', '#f4813a', true), Math.min(1, s * 1.1)); c.restore();
  } });
  // puud ja valgustid on autodest kõrgemal
  puud(P).forEach(([x, y, q], i) => { const C = puupilt(Math.max(4, riba * .5), i % 3), k = q * 1.3; c.save(); c.translate(x, y); c.rotate(i * 1.3 % 1 - .5); c.drawImage(C, -k, -k, k * 2, k * 2); c.restore(); });
  for (const [x, y] of valgustid(P)) { const q = m ? 2.2 : riba * .13, a = pikkus * .3; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); hele(0, 0, pikkus * 1.05, '#ffcf8e', .2); c.restore(); c.fillStyle = '#c3cdea'; c.fillRect(x - q * .25, y - a, q * .5, a * 2); kast(x - q, y - q, q * 2, q * 2, q, '#aab4da'); for (const e of [-1, 1]) { kast(x - q * .9, y + e * a - q * .9, q * 1.8, q * 1.8, q * .6, '#fff3d0'); hele(x, y + e * a, q * 5, '#fff0c8', .42); } }
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('autod'); } catch (e) { return viga($('info'), e); }
  D = a; A = a.read; aasta = A.at(-1)[0]; $('seis').textContent = a.kuni.length > 4 ? kp(a.kuni) : a.kuni; const mis = (x, y) => KOHAD.find(k => Math.abs(x - k[0]) < k[2] && Math.abs(y - k[1]) < k[3])?.[4], esile = n => { valitud = n; naita(); };
  L = lava(joonista, { elav: false, klops: (x, y) => { const n = mis(x, y); if (n) esile(n); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A[0][0], max: aasta, v: aasta, nimi: 'Aasta', tekst: v => `${v}`, margid: A.map(r => [r[0], `${r[0]}`]).filter((_, i) => A.length < 6 || i % Math.ceil(A.length / 5) === (A.length - 1) % Math.ceil(A.length / 5)), mangi: 1, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-m]'); if (b) esile(b.dataset.m); };
})();
