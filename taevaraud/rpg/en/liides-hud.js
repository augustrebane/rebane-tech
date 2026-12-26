/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-hud.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: mänguvaade. Kerad, oskusnupud, joogid, kogemusriba, bossi riba, staatused, jälgija, teated, leiu kaart ja õpetus. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, piira = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ---------- Kera: klaas, liikuv vedelik, raudrõngas ---------- */
let voogP = null;                                                        // vedeliku keeris (ühine)
const voog = () => { if (voogP) return voogP; const P = U.pildid, n = 64, r = P.juhus(9), m = P.fbm(n, n, 24, 24, 4, r), q = P.fbm(n, n, 12, 32, 3, r), c = P.louend(n, n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = Math.pow(piira(m[i] * .7 + q[i] * .5, 0, 1), 3.2) * 330; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = Math.min(150, v); } x.putImageData(im, 0, 0); return (voogP = c); };
const V = { elu: { yl: [196, 34, 24], al: [46, 4, 4], joon: '#ffb59a', mull: 'rgba(255,190,170,.5)' }, vagi: { yl: [52, 104, 200], al: [8, 16, 56], joon: '#cfe4ff', mull: 'rgba(190,220,255,.55)' }, myrk: { yl: [116, 150, 36], al: [22, 34, 6], joon: '#e4f7a8', mull: 'rgba(220,250,170,.5)' } };
const vv = (c, k) => 'rgb(' + c.map(q => Math.round(q * k)).join(',') + ')';
U.Kera = function (L, liik) {
  const el = U.h('div.tr-kera.' + liik), cv = U.h('canvas'), nr = U.h('b'), tx = U.h('div.tr-keratekst'); el.append(cv, nr, tx); const x = cv.getContext('2d'); let D = 0, taust = null, ees = null, k = 1, jarel = 1, los = 0, t = Math.random() * 9, vana = '', vanat = '', suurus = 0;
  const mullid = Array.from({ length: 5 }, (_, i) => ({ x: Math.random() * 1.4 - .7, y: Math.random(), v: .12 + Math.random() * .2, r: .012 + Math.random() * .025 }));
  function ehita() {
    D = Math.round(suurus * U.dpr(2.5)); if (D < 8) return; cv.width = cv.height = D; const P = U.pildid, c = D / 2, r = c * .84;
    taust = P.louend(D, D); let g = taust.getContext('2d'), q = g.createRadialGradient(c, c * .8, r * .1, c, c, r); q.addColorStop(0, '#241d1a'); q.addColorStop(1, '#060403'); g.fillStyle = q; g.beginPath(); g.arc(c, c, r + 1, 0, TAU); g.fill();
    ees = P.louend(D, D); g = ees.getContext('2d'); g.save(); g.beginPath(); g.arc(c, c, r + 1, 0, TAU); g.clip(); q = g.createRadialGradient(c, c, r * .62, c, c, r); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.8, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = q; g.fillRect(0, 0, D, D);
    const klaas = P.pakist('liidesepildid', 'keraklaas'); if (klaas) g.drawImage(klaas, c - r, c - r, r * 2, r * 2); else {
    q = g.createRadialGradient(c * .72, c * .5, 0, c * .72, c * .5, r * .55); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.35, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(c * .72, c * .5); g.rotate(-.6); g.scale(1.25, .66); g.translate(-c * .72, -c * .5); g.fillStyle = q; g.fillRect(-D, -D, D * 3, D * 3); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = D * .016; g.beginPath(); g.arc(c, c, r * .9, .35, 1.25); if (!klaas) g.stroke(); g.restore(); const ro = P.valmis('kera', () => ehita()); if (ro) g.drawImage(ro, 0, 0, D, D);
  }
  return {
    el, suurus(s) { if (s !== suurus) { suurus = s; el.style.setProperty('--kd', s + 'px'); ehita(); } }, uuesti: ehita,
    samm(dt, n, max, o) {
      o = o || {}; if (!D || !max) return; const s = piira(n / max, 0, 1); if (Math.abs(s - k) > .004) los = Math.min(1, los + Math.abs(s - k) * 3); k += (s - k) * Math.min(1, dt * 11); if (jarel > k) jarel = Math.max(k, jarel - dt * .42); else jarel = k; los *= Math.exp(-dt * 1.6); t += dt;
      const c = D / 2, r = c * .84, C = o.myrk ? V.myrk : V[liik], hel = o.puls ? 1.15 + .35 * Math.sin(t * 7) : 1, y0 = c + r - 2 * r * k, amp = D * (.012 + .05 * los) * (k > .02 && k < .995 ? 1 : .2);
      x.clearRect(0, 0, D, D); x.drawImage(taust, 0, 0); x.save(); x.beginPath(); x.arc(c, c, r, 0, TAU); x.clip();
      if (jarel > k + .004) { const y1 = c + r - 2 * r * jarel; x.fillStyle = liik === 'elu' ? 'rgba(255,205,150,.5)' : 'rgba(200,220,255,.35)'; x.fillRect(0, y1, D, y0 - y1 + amp); }
      if (k > .002) {
        const laine = (f, a, p, nihe) => { x.beginPath(); x.moveTo(c - r - 2, D); for (let i = 0; i <= 14; i++) { const px = c - r - 2 + (2 * r + 4) * i / 14; x.lineTo(px, y0 + nihe + Math.sin(i * .62 * f + t * p) * a + Math.sin(i * .31 * f - t * p * .7) * a * .7); } x.lineTo(c + r + 2, D); x.closePath(); };
        laine(1, amp, 2.1, -D * .012); x.fillStyle = vv(C.yl, .55 * hel); x.fill(); laine(1.2, amp, -2.7, D * .008); const g = x.createLinearGradient(0, y0, 0, c + r); g.addColorStop(0, vv(C.yl, hel)); g.addColorStop(.5, vv(C.yl.map((q, i) => (q + C.al[i]) / 2), hel)); g.addColorStop(1, vv(C.al, hel)); x.fillStyle = g; x.fill(); x.save(); x.clip();
        const w = voog(), z = D * .95; x.globalAlpha = .62; x.globalCompositeOperation = 'overlay'; for (const [vx, vy, m] of [[7, -5, 1], [-5, -9, 1.5]]) { const ox = ((t * vx * D / 100) % (z * m) + z * m) % (z * m), oy = ((t * vy * D / 100) % (z * m) + z * m) % (z * m); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (ox + a * z * m < D && oy + b * z * m < D && ox + a * z * m > -z * m && oy + b * z * m > -z * m) x.drawImage(w, ox + a * z * m, oy + b * z * m, z * m, z * m); } x.globalAlpha = 1;
        x.fillStyle = C.mull; for (const m of mullid) { m.y -= dt * m.v; if (m.y < 0) { m.y = 1; m.x = Math.random() * 1.3 - .65; } const py = c + r - 2 * r * k * (1 - m.y); if (py > y0 + 2) { x.beginPath(); x.arc(c + m.x * r + Math.sin(t * 2 + m.v * 40) * D * .01, py, Math.max(.7, m.r * D), 0, TAU); x.fill(); } } x.globalCompositeOperation = 'source-over'; x.restore();
        x.strokeStyle = C.joon; x.globalAlpha = .75; x.lineWidth = Math.max(1, D * .014); x.beginPath(); for (let i = 0; i <= 14; i++) { const px = c - r - 2 + (2 * r + 4) * i / 14, py = y0 + D * .008 + Math.sin(i * .62 * 1.2 - t * 2.7) * amp + Math.sin(i * .31 * 1.2 + t * 2.7 * .7) * amp * .7; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.globalAlpha = 1;
      }
      x.restore(); x.drawImage(ees, 0, 0);
      const a = o.arvud ? U.arv(Math.ceil(n)) : '', b = U.arv(Math.ceil(n)) + '\u00a0/\u00a0' + U.arv(max); if (a !== vana) nr.textContent = vana = a; if (b !== vanat) tx.textContent = vanat = b;
    }
  };
};

/* ---------- Mänguvaade ---------- */
U.osad.hud = L => {
  const h = U.h, m = L.m, hud = L.hud = h('div.tr-kiht.tr-hud'), aar = h('div.tr-aar'), teated = L.kihtTeated = h('div.tr-kiht.tr-teated'); L.juur.append(aar, hud, teated);
  const elu = new U.Kera(L, 'elu'), vagi = new U.Kera(L, 'vagi'), tase = h('div.tr-tase.tr-num'), xp = h('div.tr-xp', h('i')), kerad = h('div.tr-kerad'), staat = h('div.tr-staat'), jalgija = L.jalgija.el, siht = h('div.tr-siht'), mini = L.miniEl = h('button.tr-mini', { 'aria-label': 'Map', title: 'Map' }, L.miniCv = h('canvas'), h('i.tr-nr', { 'aria-hidden': 'true' }, R.versioon ? R.versioon.nr : ''));
  mini.addEventListener('click', L.klops(() => L.ava('kaart')));

  /* oskusnupp: { el, sea(id), seis(…) } */
  const osknupp = (klass, silt) => {
    const el = h('button.tr-osk' + klass, { 'aria-label': silt }), pilt = h('div.tr-pilt'), ta = h('div.tr-taast'), rong = h('div.tr-rong'); el.append(pilt, ta, rong); let k0 = -1, s0 = '', v0 = null, id0;
    return { el, pilt, rong, klahv(s) { let q = el.querySelector('.tr-klahv'); if (!s) { if (q) q.remove(); return; } if (!q) el.appendChild(q = h('span.tr-klahv')); q.textContent = s; }, arv(s) { let q = el.querySelector('.tr-arv'); if (s == null) { if (q) q.remove(); return; } if (!q) el.appendChild(q = h('span.tr-arv.tr-num')); if (q.textContent !== String(s)) q.textContent = s; },
      sea(id, tee) { if (id === id0) return; id0 = id; U.tyhjenda(pilt); if (id) pilt.appendChild(tee(id)); el.classList.toggle('tyhi', !id); }, uuesti() { id0 = undefined; },
      seis(jaanud, kogu, vaene) { const k = kogu > 0 && jaanud > 0 ? piira(jaanud / kogu, 0, 1) : 0, s = jaanud > .95 ? String(Math.ceil(jaanud)) : jaanud > .05 ? U.arv(jaanud, 1) : ''; if (Math.abs(k - k0) > .008 || (k === 0) !== (k0 === 0)) { if (k === 0 && k0 > 0) { el.classList.remove('valmis'); void el.offsetWidth; el.classList.add('valmis'); } ta.style.setProperty('--k', k.toFixed(3)); k0 = k; } if (s !== s0) ta.textContent = s0 = s; vaene = !!vaene; if (vaene !== v0) { v0 = vaene; el.classList.toggle('vaene', vaene); } } };
  };
  const N = L.nupud = { osk: [0, 1, 2, 3, 4, 5].map(i => osknupp('.o' + i, 'Skill ' + (i + 1))), rynne: osknupp('.rynne', 'Strike'), poige: osknupp('.poige', 'Dodge'), koju: osknupp('.tr-koju', 'Home'), elu: osknupp('.jook.je', 'Life draught'), vagi: osknupp('.jook.jv', 'Power draught') };
  const poiked = h('div.tr-poiked'); N.poige.el.append(poiked); const osksilt = h('span.tr-osksilt'); N.rynne.el.append(osksilt);
  const kottN = L.nupp('', () => L.ava('kott'), { ikoon: 'kott', ruut: 1, silt: 'Bag', heli: null }), menN = L.nupp('', () => L.ava(menyyVaade()), { ikoon: 'menyy', ruut: 1, silt: 'Menu', heli: null }), kiir = h('div.tr-kiir', kottN, menN), menyyd = h('div.tr-menyyd'); kottN.style.touchAction = menN.style.touchAction = 'none';
  /* Koju ja tagasi: tegevusnupp põike kõrval alumisel ribal, telefonis jookide reas. Kuulamise ajal täitub nupu võru; riba kangelase all ütleb, kes hüüab. Reeglid: koju.js
     Kui koju minna veel ei saa (proloog) või viib teed võõrustaja, jääb arvutis nupu pesa tühjaks: riba ei muuda laiust ja teised nupud seisavad paigal. */
  const kojuN = L.kojuNupp = N.koju.el, kojuRiba = h('div.tr-kojuriba', { hidden: true, role: 'status' }, h('p'), h('div', h('i'))); kojuN.hidden = true; kojuN.addEventListener('mousedown', e => e.preventDefault()); kojuN.addEventListener('click', L.klops(() => { if (m.koju) m.koju(); })); let kojuS = '', kojuT = '', kojuK = null;      // mousedown: nupp ei võta fookust, muidu vajutaks tühik seda uuesti
  const koduteed = () => {
    const q = R.koju && m.koju ? R.koju.seis(m) : { suund: null }, k = kojuK = m.kojuSeis && m.olek === 'mang' ? m.kojuSeis() : null, s = q.suund + (q.ok ? 1 : 0) + (q.kuhu || '') + (k ? 'k' : '') + (L.puude ? 'p' : 'h');
    if (s !== kojuS) { kojuS = s; const tagasi = q.suund === 'tagasi', silt = !q.suund ? 'Home' : tagasi ? 'Back to the nail: ' + q.kuhu : q.kodus ? 'Home (you are already there)' : 'Home, to Koidu village'; N.koju.sea(q.suund ? tagasi ? 'nael' : 'koju' : null, id => h('div.tr-kojupilt.' + id, U.ik(id))); N.koju.klahv(L.puude || !q.suund ? '' : 'T'); kojuN.hidden = L.puude && !q.suund; kojuN.disabled = !q.suund; kojuN.title = q.suund ? silt + (L.puude ? '' : ' (T)') : ''; kojuN.setAttribute('aria-label', silt); kojuN.classList.toggle('tuhm', !!q.suund && !q.ok); kojuN.classList.toggle('kaib', !!k); kojuN.classList.toggle('ootab', tagasi && !k); }
    const O = !k && L.otse ? L.otse() : null; kojuN.classList.toggle('juhib', !!O && O.viis !== 'kivi');      // jälgija soovitab koju minna või naela juurde tagasi: nupp helendab õrnalt
    const t = k ? k.suund + k.kuhu : ''; if (t !== kojuT) { kojuT = t; kojuRiba.hidden = !k; if (k) { kojuRiba.className = 'tr-kojuriba ' + k.suund; kojuRiba.firstChild.textContent = R.koju.tekst(m.K, k.suund, k.kuhu); } } if (k) kojuRiba.lastChild.firstChild.style.transform = 'scaleX(' + piira(k.t / k.kestus, 0, 1).toFixed(3) + ')';
  };
  const menyyVaade = () => { const T = L.tapid(); return T.leht ? 'leht' : T.oskused ? 'oskused' : T.raamat ? 'raamat' : 'menyy'; };      // täpiga nupp viib kohe sinna, mis ootab; muidu avaneb see, mis nupul kirjas on
  const alus = h('div.tr-alus'), plaat = h('div.tr-plaat');

  /* mida mängija peaks vaatama: punktid, uued esemed, uued leheküljed */
  L.tapid = () => { const K = m.K, T = {}; if (!K) return T; if (K.omPunkte > 0) T.leht = 1; if (K.oskPunkte > 0 && voibOppida(K)) T.oskused = 1; if (L.uued && L.uued.size && (K.kott.some(q => L.uued.has(q.e.id)) || Object.values(K.varustus).some(e => e && L.uued.has(e.id)))) T.kott = 1; if (L.uusRaamat) T.raamat = 1; return T; };
  const voibOppida = K => { if (!R.reeglid || !R.reeglid.saabOppida || !R.oskused) return true; for (const id in R.oskused) if (R.oskused[id].klass === K.klass && R.reeglid.saabOppida(K, id).ok) return true; return false; };
  const tapp = (b, on) => { const q = b.querySelector('.tr-tapp'); if (on && !q) b.appendChild(h('i.tr-tapp')); else if (!on && q) q.remove(); };

  /* ---------- Paigutus. Telefonis kaares ümber ründenupu, arvutis alusribal. ---------- */
  const paiguta = (el, x, y, d) => { el.style.setProperty('--d', d + 'px'); el.style.left = Math.round(x - d / 2) + 'px'; el.style.top = Math.round(y - d / 2) + 'px'; };
  const puhas = el => { for (const p of ['left', 'top', 'right', 'bottom', 'width', 'height', 'transform']) el.style[p] = ''; };
  let laad = '', nahtavaid = 0, sihiKoht = null;
  /* koos mängides on ekraanil ka sõprade märgid (liides-koos.js): need ei nihuta siin midagi */
  const sobrad = q => { if (!L.sobraRiba) return; if (L.sobraRiba.parentNode !== hud) hud.append(L.sobraRiba); L.sobraKoht(q); };
  const korralda = L.korralda = () => {
    sihiKoht = null; const W = L.W, H = L.H, p = L.puude, vas = !!L.seade('vasakukaeline'), uus = p ? 'puude' : 'hiir';
    if (uus !== laad) {
      laad = uus; for (const e of [...hud.children]) e.remove(); for (const q of [tase, staat, jalgija, siht, kiir, mini, xp]) puhas(q);
      if (p) { kerad.append(elu.el, vagi.el, tase); hud.append(kerad, staat, jalgija, siht, mini, kiir, xp, kojuRiba); for (const n of N.osk) hud.append(n.el); hud.append(N.poige.el, N.koju.el, N.elu.el, N.vagi.el, N.rynne.el); }
      else { U.tyhjenda(alus); U.tyhjenda(plaat); for (const n of [N.elu, N.vagi, ...N.osk, N.poige, N.koju]) puhas(n.el); const vahe = () => h('div.tr-vahe'); plaat.append(xp, N.elu.el, N.vagi.el, vahe(), ...N.osk.map(n => n.el), vahe(), N.poige.el, N.koju.el, vahe(), menyyd); elu.el.append(tase); alus.append(elu.el, plaat, vagi.el); hud.append(alus, staat, jalgija, siht, mini, kojuRiba); }
      N.osk.forEach((n, i) => n.klahv(p ? '' : String(i + 1))); N.elu.klahv(p ? '' : 'Q'); N.vagi.klahv(p ? '' : 'E'); N.poige.klahv(p ? '' : '␣'); for (const q of [N.elu, N.vagi]) q.arv(p ? '' : null);
    }
    if (p) {
      const vaike = W < 350 || (H < 400 && W < 700), A = vaike ? 74 : 84, B = vaike ? 46 : 52, R1 = A / 2 + B / 2 + (vaike ? 8 : 9), R2 = R1 + B + (vaike ? 6 : 7), cx = A / 2 + (vaike ? 10 : 14), cy = A / 2 + (vaike ? 16 : 20), X = d => (vas ? d : W - d), Y = d => H - d;
      paiguta(N.rynne.el, X(cx), Y(cy), A); const K = m.K, on = K ? K.nupud.map((id, i) => (id ? i : -1)).filter(i => i >= 0) : [0, 1, 2, 3, 4, 5]; nahtavaid = on.join();
      const koht = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], sis = [[R1, 0], [R1, 45], [R1, 90]], val = [[R2, 6], [R2, 34], [R2, 62], [R2, 90]];
      { const [a, b] = koht(...sis[1]); paiguta(N.poige.el, X(a), Y(b), B); } const jrk = [sis[0], sis[2], val[1], val[2], val[0], val[3]];
      N.osk.forEach((n, i) => { const j = on.indexOf(i); n.el.hidden = j < 0; if (j >= 0) { const [a, b] = koht(...jrk[j]); paiguta(n.el, X(a), Y(b), B); } });
      const jy = cy + (on.length > 5 ? R2 + B + 12 : on.length > 1 ? R2 + B * .55 + 6 : R1 + B + 12), jx = B / 2 + 8, px = L.madal ? cx + R2 + (on.length > 2 ? B + 10 : 6) - 4 : jx, py = L.madal ? cy : jy; paiguta(N.elu.el, X(px), Y(py), 48); paiguta(N.vagi.el, X(px + 54), Y(py), 48); paiguta(N.koju.el, X(px + 116), Y(py), 48); kojuRiba.style.top = Math.round(L.madal ? Math.min(H * .62, H - py - 70) : Math.min(H * .59, H - py - 76)) + 'px';      // koju on jookide reas, aga neist veidi eemal, et kiire koputus joogile teda ei tabaks
      const kd = L.madal ? 56 : vaike ? 54 : 64; elu.suurus(kd); vagi.suurus(Math.round(kd * .82)); tase.style.left = (kd - 15) + 'px'; tase.style.top = (kd - 22) + 'px'; const kw = Math.round(kd * 1.82) - 7 + 8, md = L.madal ? 74 : vaike ? 72 : 86; mini.style.setProperty('--md', md + 'px');
      staat.style.left = (kw + 6) + 'px'; staat.style.top = L.madal ? '8px' : '68px'; staat.style.maxWidth = Math.max(66, W - kw - md - (L.madal ? 380 : 20)) + 'px'; const yla = 98;      // püstises telefonis on kerade ja kaardi vahel vastase riba ning selle all staatused; jälgija koht algab alles nende alt ega sõltu neist
      kiir.style.flexDirection = L.madal ? 'row' : 'column'; kiir.style.top = L.madal ? '8px' : md + 12 + 'px'; kiir.style.right = L.madal ? md + 14 + 'px' : '8px';
      if (L.madal) { jalgija.style.left = '10px'; jalgija.style.top = kd + 18 + 'px'; jalgija.style.width = Math.round(piira(W * .34, 238, 290)) + 'px'; siht.style.left = kw + 74 + 'px'; siht.style.right = md + 122 + 'px'; siht.style.top = '6px'; } else { jalgija.style.left = '10px'; jalgija.style.top = yla + 'px'; jalgija.style.width = Math.min(270, W - 76) + 'px'; sihiKoht = boss => { siht.style.left = boss ? '10px' : kw + 6 + 'px'; siht.style.right = boss ? '64px' : md + 14 + 'px'; siht.style.top = boss ? yla - 4 + 'px' : '6px'; }; sihiKoht(siht.classList.contains('tr-boss')); }
      L.kangiKoht = { x: vas ? W - 82 : 82, y: H - (L.madal ? 88 : 104) };
      sobrad({ md, yla, nuppe: kiir.childElementCount });
    } else {
      /* alumisel ribal on kümme pesa; kitsas aknas on nad väiksemad, et riba jääks üleni ekraanile */
      const kitsas = W < 1000, lai = W >= 1180, k = kitsas ? 96 : H > 900 ? 140 : 124, vahed = kitsas ? 4 : 8, pesa = piira(Math.floor((W - 2 * k - 36 - 13 * vahed - (lai ? 260 : 108)) / 10), 34, 50); elu.suurus(k); vagi.suurus(k); tase.style.left = (k - 25) + 'px'; tase.style.top = '2px'; const md = H > 900 ? 190 : 150; mini.style.setProperty('--md', md + 'px'); kojuRiba.style.top = ''; staat.style.left = '12px'; staat.style.top = '12px'; staat.style.maxWidth = '300px'; jalgija.style.right = '8px'; jalgija.style.top = md + 20 + 'px'; jalgija.style.width = (W < 1100 ? 274 : 309) + 'px'; siht.style.left = '50%'; siht.style.top = '12px'; siht.style.width = Math.min(520, W - 2 * md - 60) + 'px'; siht.style.transform = 'translateX(-50%)';
      for (const n of N.osk) n.el.hidden = false; plaat.style.gap = vahed + 'px'; plaat.style.setProperty('--pesa', pesa + 'px');
      sobrad({ md });
      if (!menyyd.firstChild) for (const n of L.VAHED) { const q = L.paneelid[n]; if (q) menyyd.append(h('button', { title: q.nimi + ' (' + q.klahv + ')', 'aria-label': q.nimi, 'data-n': n, onclick: L.klops(() => L.ava(n)) }, U.ik(q.ikoon), h('small', q.klahv))); } menyyd.classList.toggle('lai', lai);
    }
    kihid();
  };
  L.mootjad.push(korralda);
  /* Mis ekraanil juba ees on (kaart, ülesanne, nupud, kerad): teeviidad hoiavad neist eemale */
  L.hudKastid = () => [...hud.children].flatMap(e => (e === alus || e === kerad ? [...e.children] : [e])).filter(e => e.offsetWidth > 4 && e.offsetHeight > 4).map(e => { const r = L.rk(e); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const kihid = () => { const mang = !!m.K && !L.ekraaniNimi; hud.style.display = mang ? '' : 'none'; };

  /* ---------- Oskused ja joogid ---------- */
  let kell = 0, puhvrid = '';
  const pildiks = id => { const c = U.oskusEl(id); return c; };
  const nupud = () => {
    const K = m.K, S = m.S; if (!K) return; const on = K.nupud.map((id, i) => (id ? i : -1)).filter(i => i >= 0).join(); if (L.puude && on !== nahtavaid) korralda();
    const q = S && S.nupud ? S.nupud() : [], P = S && S.poige ? S.poige() : null, J = S && S.joogid ? S.joogid() : { elu: { n: K.joogid.elu, taast: 0 }, vagi: { n: K.joogid.vagi, taast: 0 } };
    N.osk.forEach((n, i) => { const id = K.nupud[i], z = q[i]; n.sea(id || null, pildiks); if (id) { n.el.title = (R.oskused && R.oskused[id] || {}).n || ''; n.seis(z ? z.taast : 0, z ? z.taastMax : 0, z ? z.miks === 'vagi' : !!S); } else n.seis(0, 0, false); });
    for (const l of ['elu', 'vagi']) { const n = N[l], j = J[l]; n.sea(l, () => U.eseEl(l, '#6b5b44')); n.arv(j.n); n.seis(j.taast, j.taastMax || 9, !(j.n > 0)); }
    N.poige.sea('poige', () => { const d = h('div', { style: 'position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 38% 30%,#5d6a48,#222a18 66%,#10140a);color:#eef2d8' }, U.ik('poige')); d.firstChild.style.cssText = 'width:62%;height:62%'; return d; });
    if (P) { if (poiked.childElementCount !== P.max) { U.tyhjenda(poiked); for (let i = 0; i < P.max; i++) poiked.append(h('i')); } [...poiked.children].forEach((e, i) => e.classList.toggle('on', i < P.n)); N.poige.seis(P.n ? 0 : (1 - P.osa) * 4, 4, false); }
    const A = L.A(), T = L.lahedal, ik = T ? { raagi: 'jutt', ava: 'kirst', loe: 'kiri', kasuta: 'kasi', mine: 'uks', korja: 'kasi' }[T.tegu] || 'kasi' : U.RELVAIK[A && A.relv] || 'rusikas'; N.rynne.sea((T ? 't:' : 'r:') + ik, () => U.ik(ik)); N.rynne.el.classList.toggle('tegu', !!T); const s = T ? { raagi: 'Talk', ava: 'Open', loe: 'Read', kasuta: 'Use', mine: 'Go', korja: 'Take' }[T.tegu] || 'Look' : ''; if (osksilt.textContent !== s) { osksilt.textContent = s; N.rynne.el.setAttribute('aria-label', s || 'Strike'); }
  };

  /* ---------- Staatused ja puhvrid ---------- */
  const STK = { uim: '#8a6a1c', aegl: '#355a80', jaat: '#2f7ca3', polet: '#a34a14', veri: '#8c1f18', myrk: '#4d7a1d', hirm: '#5c3a7a', nork: '#6a5a4a', kinni: '#5a4a3a' };
  const staatused = () => {
    const S = m.S; if (!S || !S.me) return; const L1 = []; const st = S.me.st || {}, stt = S.me.stt || {}; for (const id in st) if (st[id] > 0) L1.push({ id, k: piira(st[id] / 4, 0, 1), n: stt[id] && stt[id].n > 1 ? Math.round(stt[id].n) : 0, halb: 1, ik: { polet: 'leek', veri: 'st_veri', myrk: 'kolju' }[id] || 'st_' + id, nimi: R.STAATUSED[id] || id, c: STK[id] });
    for (const p of S.puhvrid || []) if (/^kaev_/.test(p.id)) L1.push({ id: p.id, k: 1, n: 0, ik: 'silm', nimi: p.nimi, c: '#3a2c56', halb: 1 }); else if (p.nimi || p.id) L1.push({ id: p.id, k: p.kestus ? piira(p.t / p.kestus, 0, 1) : 1, n: p.n > 1 ? p.n : 0, ik: 'st_puhver', osk: R.oskused && R.oskused[p.id] ? p.id : null, nimi: p.nimi || p.id, c: '#3a4a26' });
    const s = L1.slice(0, L.pysti ? 6 : L.puude ? 8 : 12).map(q => q.id + q.n + (q.halb ? '-' : '+')).join(); if (s !== puhvrid) { puhvrid = s; U.tyhjenda(staat); for (const q of L1.slice(0, L.pysti ? 6 : L.puude ? 8 : 12)) staat.append(h('i.' + (q.halb ? 'halb' : 'hea'), { title: q.nimi, style: '--c:' + q.c }, q.osk ? h('div', { style: 'position:absolute;inset:0;overflow:hidden;z-index:-1' }, U.oskusEl(q.osk)) : U.ik(U.IK[q.ik] ? q.ik : 'st_puhver'), q.n ? h('b.tr-num', q.n) : null)); }
    [...staat.children].forEach((e, i) => { const q = L1[i]; if (q) e.style.setProperty('--k', q.k.toFixed(2)); });
  };

  /* ---------- Ülesande jälgija (liides-ylesanded.js) ---------- */
  const jalgi = () => L.jalgija.uuenda(L.puude && !L.madal && siht.classList.contains('tr-boss'));      // püstises telefonis on bossi riba jälgija kohal; tavalise vastase riba on ülal keskel ega sega

  /* ---------- Sihtmärk ja boss ---------- */
  let sihtId = null, sihtT = 0, sihtS = '', eluR = null, jarelR = null;
  L.vaata = (o, kaua) => { if (!o || o.kes !== 'kuri') return; sihtId = o.id; sihtT = kaua || 2.4; };
  const bossiNimi = o => { const b = R.lugu && R.lugu.bossid && R.lugu.bossid[o.t]; return (b && b.nimi) || o.nimi || (R.koletised && R.koletised[o.t] || {}).n || ''; };
  L.teatudNimi = o => { const b = R.lugu && R.lugu.bossid && R.lugu.bossid[o.t], K = m.K, n = b && b.toeline; if (!n || !K || !K.edu || !Array.isArray(K.edu.nimed)) return null; return K.edu.nimed.some(q => q === n || q === o.t || String(q).toLowerCase() === String(n).toLowerCase()) ? n : null; };
  /* Kuidas bossi hüüda saab: { nimi } = nimi on teada ja üks vajutus hüüab selle; { kirjuta } = nime peab ise teadma (Vana Päike, Sinu vari) */
  L.hyydmine = o => { const b = R.lugu && R.lugu.bossid && R.lugu.bossid[o.t]; if (!b) return null; if (o.t === 'vanapaike' || (b.omaNimi && !o.hyytud)) return { kirjuta: 1 }; if (o.hyytud || o.nimiHyytud) return null; const n = L.teatudNimi(o); return n ? { nimi: n } : null; };
  const hyyaNimi = n => { L.heli('leid5'); const r = m.hyya ? m.hyya(n) : m.S.hyya(n); if (r && r.miks === 'oota') L.teade('Your voice is still gone. Wait a little.', { liik: 'ei', kestus: 1500 }); return r; };
  const hyyaKaart = o => {
    const K = m.K, tea = Object.values((R.lugu && R.lugu.seitse) || {}).map(q => q.nimi).filter(n => o.t === 'vanapaike' && (K.edu.nimed || []).includes(n) && !(o.seitse && o.seitse[n.toLowerCase()])), sis = h('input.tr-sisend', { maxlength: 24, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', 'aria-label': 'Name', placeholder: 'A name' }), ok = () => { const v = sis.value.replace(/[^\p{L}\p{M} '’-]/gu, '').trim(); if (!v) { L.heli('ei'); sis.focus(); return; } kinni(); hyyaNimi(v[0].toUpperCase() + v.slice(1)); }; sis.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    const kinni = L.kaardile(h('div.tr-leht2', h('div.tr-kaart', { style: '--c:#ff8a5a' }, h('div.tr-kaardisisu', h('h3.tr-pealk', 'Whose name do you call?'), tea.length ? h('p.tr-tekst', { style: 'margin:4px 0 9px' }, 'Names you know:') : null, tea.length ? h('div.tr-nupud', { style: 'flex-wrap:wrap' }, tea.map(n => L.nupp(n, () => { kinni(); hyyaNimi(n); }, { kindel: 1, heli: null }))) : null, h('div', { style: 'margin-top:12px' }, sis))), h('div.tr-nupud', L.nupp('Stay silent', () => kinni()), L.nupp('Call out', ok, { pea: 1, kindel: 1, heli: null })))); if (!L.puude) setTimeout(() => sis.isConnected && sis.focus({ preventScroll: true }), 60);
  };
  const sihtmark = dt => {
    const S = m.S; if (!S) return; let o = S.boss && !S.boss.surnud ? S.boss : null; const boss = !!o; if (!o) { sihtT -= dt; if (sihtT > 0) o = S.olendid.find(q => q.id === sihtId) || null; if (o && o.surnud) { o = null; sihtT = 0; } }
    if (!o) { if (sihtS || siht.firstChild) { sihtS = ''; siht.className = 'tr-siht'; U.tyhjenda(siht); if (sihiKoht) sihiKoht(false); mt = 0; } return; }
    const nimi = boss ? bossiNimi(o) : o.nimi || (R.koletised && R.koletised[o.t] || {}).n || o.t, teada = boss ? L.hyydmine(o) : null, s = o.id + '|' + nimi + '|' + (o.murtud > 0 ? 1 : 0) + '|' + (teada ? teada.nimi || '*' : '') + '|' + boss;
    if (s !== sihtS) {
      sihtS = s; U.tyhjenda(siht); siht.className = 'tr-siht' + (boss ? ' tr-boss' + (o.murtud > 0 ? ' murtud' : '') : ''); if (sihiKoht) sihiKoht(boss); jarelR = h('i.jarel'); eluR = h('i'); const jarke = boss ? (o.def && (o.def.jarke || (Array.isArray(o.def.jargud) ? o.def.jargud.length : 0))) || 3 : 0, piirid = boss && o.def && Array.isArray(o.def.piirid) ? o.def.piirid : null, riba = h('div.tr-elu', jarelR, eluR, boss ? (piirid || Array.from({ length: Math.max(0, jarke - 1) }, (_, i) => (i + 1) / jarke)).map(q => h('u', { style: 'left:' + (q * 100).toFixed(1) + '%' })) : null);
      if (boss) siht.append(h('h4', nimi), h('div.tr-eluraam', riba)); else { const lisad = (o.lisa || []).map(q => q && (q.n || (R.eliidid && R.eliidid[q.id] || {}).n)).filter(Boolean); siht.append(...[h('h4', { style: o.eliit ? '--c:' + (o.eliit > 1 ? '#ffdc6b' : '#9cc6ff') : '' }, nimi), riba, lisad.length ? h('small', lisad.join(', ')) : R.LIIGID[o.liik] && !L.puude ? h('small', { koolnu: 'Undead', loom: 'Beast', olend: 'Creature', raud: 'Iron thing', nimetu: 'Nameless' }[o.liik] + ', level ' + o.tase) : null].filter(Boolean)); }   // append(null) kirjutaks lehele sõna „null"
      if (teada) siht.append(h('button.tr-nupp.pea.tr-hyya', { onclick: L.klops(() => { if (teada.nimi) hyyaNimi(teada.nimi); else hyyaKaart(o); }, { kindel: 1 }) }, 'Call it by name'));
    }
    const k = piira(o.elu / (o.eluMax || 1), 0, 1); eluR.style.transform = jarelR.style.transform = 'scaleX(' + k.toFixed(4) + ')';
  };

  /* ---------- Teated ----------
     Korraga kuni kaks, kumbki omas kohas: kui üks kaob, jääb teine paigale. Uus tuleb vabasse kohta, ülejäänud ootavad järjekorras. Mängu ajal on nad vasakul, lahtise akna ajal akna servas (aknarida). */
  const uusRida = k => h('div.tr-rida', { klass: k }, h('div.tr-teatekoht'), h('div.tr-teatekoht')), rida = uusRida(''), aknarida = uusRida('aknas'), leiud = h('div.tr-leiud'); teated.append(rida, leiud); L.juur.append(aknarida);
  const teatekoht = () => { const p = L.puude; Object.assign(rida.style, p ? { left: L.madal ? '10px' : '33px', top: (L.madal ? 118 : 150) + 'px', bottom: '', right: '' } : { left: '12px', top: '', bottom: '150px', right: '' }); /* leid: arvutis paremal kera kohal, püstises telefonis juhtkangi kohal, külili telefonis kangi ja jookide vahel (jälgijat ta ei kata) */ const kylg = L.seade('vasakukaeline') ? ['right', 'left'] : ['left', 'right']; Object.assign(leiud.style, { left: '', right: '', width: '' }, p ? { [kylg[0]]: L.madal ? '150px' : '8px', bottom: (L.madal ? 12 : 236) + 'px' } : { right: '16px', bottom: '126px' }, L.madal ? { width: piira(L.W - 487, 180, 268) + 'px' } : null); }; L.mootjad.push(teatekoht);
  /* püstises telefonis on vasakul ülal järjest: jälgija (bossiga võideldes tema riba), õpetuse vihje ja siis teated; miski ei kattu */
  const alla = e => (e && !e.hidden && e.offsetHeight ? e.offsetTop + e.offsetHeight : 0); L.vasakY = () => Math.max(alla(jalgija), alla(siht), alla(kerad)) + 8;
  let ritt = -1; const rivi = () => { if (!L.puude) { ritt = -1; return; } const t = Math.round(L.madal ? Math.max(118, alla(jalgija) + 6) : Math.max(L.vasakY(), alla(L.vihjeEl) + 8)); if (t !== ritt) { ritt = t; rida.style.top = t + 'px'; } }; L.mootjad.push(() => { ritt = -1; });
  /* püstises telefonis tuleb bossi lause samasse kohta: teateAla ütleb, kust kuhu teated praegu ulatuvad, ja kui lausel ei ole mujal ruumi, tuhmuvad teated seniks (liides-sildid.js) */
  L.teateAla = () => { let a = 0, b = 0; for (const k of rida.children) if (k.firstChild && k.offsetHeight) { const y = rida.offsetTop + k.offsetTop; if (!b) a = y; b = y + k.offsetHeight; } return b ? [a, b] : null; }; let tuhm = false; L.teatedTuhmiks = p => { if (p !== tuhm) { tuhm = p; rida.classList.toggle('tuhm', p); } };
  const ootel = [], nahtavad = () => [...rida.children, ...aknarida.children].map(k => k.firstChild).filter(e => e && !e._l), aeg = (e, ms) => { clearTimeout(e._t); e._t = setTimeout(() => lahku(e), Math.max(0, ms)); };
  const lahku = e => { const k = e.parentNode; if (!k || e._l) return; e._l = 1; e.classList.add('lahkub'); setTimeout(() => { const [a, b] = k.parentNode.children; if (k === a && b.firstChild) a.style.minHeight = a.offsetHeight + 'px'; e.remove(); if (!b.firstChild) a.style.minHeight = ''; jargmine(); }, 170); };
  const pane = e => { const k = [...(L.paneel() || L.ekraaniNimi ? aknarida : rida).children].find(q => !q.firstChild); if (!k) return false; k.append(e); e._a = performance.now(); aeg(e, e._ms); return true; }, jargmine = () => { while (ootel.length && pane(ootel[0])) ootel.shift(); };
  /* keegi ootab: vanim lühike teade annab koha ära, kui ta on olnud näha nii kaua, et ta jõuab läbi lugeda */
  const kiirusta = viga => { const v = nahtavad().sort((a, b) => (a._ms >= 4000) - (b._ms >= 4000) || a._a - b._a)[0]; if (v) aeg(v, (viga ? 500 : v._ms >= 4000 ? 2600 : 1100) - (performance.now() - v._a)); };
  L.teade = (tekst, o) => {
    o = o || {}; const viga = o.liik === 'ei', e = h('div.tr-teade', { klass: (o.klass || '') + (viga ? ' ei' : ''), role: 'status', style: { '--c': o.varv || (viga ? '#ff8f78' : '#e2c48a') } }, o.pilt || (o.ikoon ? U.ik(o.ikoon) : null), o.sisu || (o.html ? h('span', { html: U.jutumargid(o.html) }) : h('span', tekst))); e._v = tekst || o.html || (o.sisu && o.sisu.textContent) || ''; e._ms = o.kestus || 2600;
    const sama = nahtavad().concat(ootel).find(q => q._v === e._v); if (sama) { if (sama.parentNode) aeg(sama, e._ms); return sama; }      // sama teade veel kord: ainult aeg algab otsast
    if (pane(e)) return e; if (viga) ootel.unshift(e); else ootel.push(e); if (ootel.length > 3) { const i = ootel.findIndex(q => q._ms < 4000 && q !== e); ootel.splice(i < 0 ? 0 : i, 1); } kiirusta(viga); return e;
  };
  L.loosung = (pealkiri, tekst, o) => { o = o || {}; const O = L.paneel(); if (O && O.nimi !== 'dialoog') { if (!o.paik) L.teade('', { html: '<b>' + U.esc(pealkiri) + '</b>' + (tekst ? '<br>' + U.esc(tekst) : ''), kestus: 4200 }); return; } teated.querySelectorAll('.tr-loosung').forEach(q => q.remove()); const e = h('div.tr-loosung', { klass: (o.huum ? 'huum ' : '') + (o.lyhike ? 'lyhike' : '') }, h('h2', pealkiri), h('div.tr-riba2'), tekst ? h('p', tekst) : null); if (L.pysti) e.style.setProperty('--ty', Math.round(Math.max(L.H * .24, L.vasakY() + 8)) + 'px'); teated.append(e); L.loosungKuni = performance.now() + (o.lyhike ? 2400 : 3600); setTimeout(() => e.remove(), o.lyhike ? 2400 : 3600); };

  /* leitud ese: pilt, nimi, võrdlus ja nupp „Selga" */
  let leid = null; const leiujrk = [];
  const naitaLeidu = () => { if (leid || !leiujrk.length || L.avatud) return; const { e } = leiujrk.shift(), K = m.K; if (!K || !K.kott.some(q => q.e === e)) return naitaLeidu(); const v = L.vordlus ? L.vordlus(e) : null, saab = L.saabSelga ? L.saabSelga(e) : null, P = h('div'); if (e.tundmatu) P.append(h('p.tr-vaike', 'Unknown. Take it to Ell.')); else if (v && !saab) P.append(h('p.tr-halb', R.loot.sobib(K, e, v.pesa).miks)); else if (v && v.pea) P.append(h('p.' + (v.pea.v > 0 ? 'tr-hea' : 'tr-halb'), v.pea.tekst)); else P.append(h('p.tr-vaike', v ? 'equal' : L.liiginimi ? L.liiginimi(e) : ''));
    const el = h('div.tr-leid', { style: '--c:' + U.varv(e) }, U.eseEl(e), h('div', h('h4', U.esenimi ? U.esenimi(e) : e.nimi), P, saab && !e.tundmatu && v && v.parem ? L.nupp(L.paneSona(e), () => { kao(); L.selga(e); }, { pea: 1, kindel: 1, heli: null }) : null)); el.addEventListener('click', L.klops(() => { kao(); L.ava('kott', { ese: e }); })); leiud.append(el); const t = setTimeout(() => kao(), 6500), kao = () => { clearTimeout(t); el.remove(); leid = null; setTimeout(naitaLeidu, 150); }; leid = { e, kao }; };
  L.leiuKaart = e => { if (leiujrk.length < 4) leiujrk.push({ e }); naitaLeidu(); };
  /* kust allpool võib maailma kohal teksti näidata: bossi riba ja kerade all */
  L.sihiY = () => { const e = siht && siht.offsetHeight && getComputedStyle(siht).display !== 'none' ? siht.offsetTop + siht.offsetHeight + 4 : 0; return Math.max(e, L.puude && !L.madal ? 84 : 60); };
  L.leidKinni = () => { if (leid) leid.kao(); };

  /* ---------- Sündmused ---------- */
  let xpS = '', mt = 0; L.uued = new Set(); let taalreid = 0, taalerT = 0;
  L.on('korjas', e => { if (e.taaler) { taalreid += e.taaler; taalerT = .7; return; } if (e.jook) { L.teade(e.jook === 'elu' ? 'Life draught' : 'Power draught', { pilt: U.eseEl(e.jook, '#6b5b44'), kestus: 1500 }); return; }
    if (e.mark) { const q = R.loot && R.loot.margid && R.loot.margid[e.mark]; L.teade('', { html: 'House mark: <b>' + U.esc(q ? q.n : e.mark) + '</b>', varv: '#c29a63', pilt: h('span', { html: U.pildid.mark(e.mark) }) }); return; }
    if (e.tooraine) { L.teade((U.TOORAINE[e.tooraine] || e.tooraine) + (e.n > 1 ? ' × ' + e.n : ''), { ikoon: { raud: 'raud', kiri: 'long', hing: 'hing', taevas: 'kild' }[e.tooraine], kestus: 1700 }); return; }
    if (e.ese) { const q = e.ese; L.uued.add(q.id); L.tapiAeg = 0; const v = q.h >= 1 && L.vordlus ? L.vordlus(q) : null; if (q.h >= 3 || (v && v.parem) || (q.h >= 2 && !q.tundmatu)) L.leiuKaart(q); else L.teade('', { html: '<b>' + U.esc(U.esenimi ? U.esenimi(q) : q.nimi) + '</b>', varv: U.varv(q), pilt: U.eseEl(q), kestus: 2100 }); } });
  L.on('kottTais', () => { const q = R.koju && m.koju ? R.koju.seis(m) : {}; L.teade('Your bag is full.' + (q.suund === 'koju' && q.ok ? L.puude ? ' The house button takes you home.' : ' Press T to go home.' : ''), { liik: 'ei' }); kottN.animate && kottN.animate([{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 300 }); });
  L.on('teade', e => L.teade(e.tekst)); L.on('vagiOtsas', () => { L.teade('Not enough power.', { varv: '#5f96e0', kestus: 1100 }); });
  L.on('tase', e => { L.loosung('Level ' + e.tase, m.K && m.K.omPunkte ? U.mitu(m.K.omPunkte, 'attribute point', 'attribute points') + (m.K.oskPunkte ? ' and ' + U.mitu(m.K.oskPunkte, 'skill point', 'skill points') : '') : '', { lyhike: 1 }); L.tapiAeg = 0; });
  L.on('hyyti', e => { if (e.ok) L.loosung(e.nimi + '!', 'It heard you.', { huum: 1, lyhike: 1 }); else L.loosung((e.nimi || '…') + '!', '', { lyhike: 1 }); });                       // miks nimi ei mõjunud, ütleb simulatsioon ise
  L.on('objekt', e => { if (e.tegu === 'lukus') L.teade('Locked. The key is somewhere near.', { liik: 'ei', ikoon: 'lukk' }); });
  L.on('boss', e => { if (e.lopp) { sihtS = ''; } });
  /* piirkonda jõudmine: nimi üle ekraani; uus peatükk saab oma tiitli (liides-ekraanid.js) */
  L.on('saabus', e => { const q = R.maailm && R.maailm.alad && R.maailm.alad[e.ala]; setTimeout(() => { if (L.elus && !L.ekraaniNimi && m.K) L.loosung(e.nimi || (q && q.nimi) || '', q && q.lyhi, { paik: 1 }); }, 450); });
  L.on('koju', e => { if (e.olek === 'saabus' && e.suund === 'koju' && e.kuhu) setTimeout(() => { if (L.elus && m.K && !L.ekraaniNimi) L.teade('The nail waits: ' + e.kuhu + '. The same button takes you back.', { ikoon: 'nael', kestus: 5200 }); }, 900); });      // pärast laadimisekraani
  L.on('teekivi', e => { L.loosung('Waystone', 'This stone remembers you now.', { huum: 1, lyhike: 1 }); L.heli('leid3'); });
  L.on('yl', e => { mt = 0; if (L.ylesandeTeade) L.ylesandeTeade(e); });
  U.TOORAINE = U.TOORAINE || { raud: 'Scrap iron', kiri: 'Yarn', hing: 'Soul dust', taevas: 'Sky-iron shard' };

  /* ---------- Kaader ---------- */
  L.tapiAeg = 0;
  L.hudUuenda = () => { for (const n of [...N.osk, N.elu, N.vagi, N.rynne]) n.uuesti(); puhvrid = sihtS = '-'; L.jalgijaUus(); elu.uuesti(); vagi.uuesti(); korralda(); };
  L.igal(dt => {
    kihid(); const K = m.K, S = m.S; if (!K || L.ekraaniNimi) { aar.classList.remove('on'); return; }
    if (S && S.me) {
      const me = S.me, k = me.elu / (me.eluMax || 1); if (!L.avatud || L.t % .2 < dt) { elu.samm(dt, me.elu, me.eluMax, { arvud: L.seade('arvud'), puls: k < .3, myrk: me.st && me.st.myrk > 0 }); vagi.samm(dt, me.vagi, me.vagiMax, { arvud: L.seade('arvud') }); }
      const hada = k < .3 && !me.surnud && !L.avatud; if (hada !== aar.classList.contains('on')) aar.classList.toggle('on', hada); N.elu.el.classList.toggle('vajalik', hada && K.joogid.elu > 0);
      sihtmark(dt);
    }
    kell -= dt; if (kell <= 0) { kell = L.avatud ? .3 : .06; nupud(); staatused(); rivi(); koduteed(); } if (kojuK) kojuN.style.setProperty('--t', piira(kojuK.t / kojuK.kestus, 0, 1).toFixed(3));
    mt -= dt; if (mt <= 0) { mt = .4; jalgi(); const T = L.tapid(); tapp(kottN, T.kott); tapp(menN, T.leht || T.oskused || T.raamat); for (const b of menyyd.children) tapp(b, T[b.dataset.n]); const p = R.reeglid && R.reeglid.xpPiir ? R.reeglid.xpPiir(K.tase) : 100, s = K.tase + '|' + Math.floor(K.xp / p * 400); if (s !== xpS) { xpS = s; xp.firstChild.style.width = (isFinite(p) ? piira(K.xp / p, 0, 1) * 100 : 100).toFixed(2) + '%'; xp.title = isFinite(p) ? 'Experience ' + U.arv(K.xp) + '\u00a0/\u00a0' + U.arv(p) : 'Highest level'; tase.textContent = K.tase; } if (!L.avatud) naitaLeidu(); }
    if (taalerT > 0) { taalerT -= dt; if (taalerT <= 0) { L.teade('+' + U.taalrit(taalreid), { ikoon: 'taaler', kestus: 1500, varv: '#e2b44c' }); taalreid = 0; } }
  });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
