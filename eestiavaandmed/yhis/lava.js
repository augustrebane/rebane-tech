// Joonistatud vaade kaardi asemel: lõuend täidab tausta, otsinguriba kohal ja paneel samas kohas mis kaartidel. Leht annab joonistaja, siin on suurus, liikumine ja ühised joonistusvõtted.
let W, H, c; const MOB = () => !lai.matches, piir = (a, b, x) => Math.min(b, Math.max(a, x));
/** Vaba osa lõuendist: telefonis otsinguriba ja lehe vahel, arvutis paneelist paremal. Kui leht on üles tõmmatud, ei lähe vaba osa liiga madalaks. */
function vaba() {
  const l = leht.getBoundingClientRect(); if (lai.matches) return { x: l.right + 34, y: 34, w: Math.max(200, W - l.right - 68), h: H - 68 };
  const y = document.querySelector('.otsi').getBoundingClientRect().bottom + 14; return { x: 14, y, w: W - 28, h: Math.max(150, l.top - y - 16) };
}
/** Suurendus: kaarti saab suurendada kahe sõrmega, topeltpuudutuse ja hiirerattaga (`hiirega`), muud pilti ainult kahe sõrmega telefonis, sest lähemalt ei ole seal midagi uut näha; suurendatud pilti saab lohistada. Kaardiga lehel (pind.js) suureneb kaart ja nimed jäävad sama suureks, mujal kogu pilt. x ja y on nihe lõuendi punktides. Kui leht ise näitab kaarti lähedalt (sihi), saab seda ka lohistada ja kuni kogu Eestini kaugemale viia: siis on z alla 1. `mine(1)` viib lehe enda vaatesse; `nupp`: „Kogu Eesti“ on näha; `ankur`: leht valis uue vaate. */
const SUUM = { z: 1, x: 0, y: 0, kaib: false, nupp: false, mine() {}, ankur() {}, nihkes: () => SUUM.z !== 1 || !!SUUM.x || !!SUUM.y };
function suurenda(C, uuesti, kaardil, hiirega) {
  const P = new Map(), en = document.documentElement.lang === 'en', nupp = document.createElement('button'), SUURIM = kaardil ? 8 : hiirega ? 5 : 3; let G, lohistas = false, tapp = [0, 0, 0], jark = 0, koju = false;
  nupp.type = 'button'; nupp.className = 'tervik'; nupp.hidden = true; nupp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.500v5.500H3.500M15 3.500v5.500h5.500M9 20.500V15H3.500M15 20.500V15h5.500"/></svg>${kaardil ? typeof PIND !== 'undefined' && PIND.tervik || (en ? 'All of Estonia' : 'Kogu Eesti') : en ? 'Whole picture' : 'Kogu pilt'}`; C.after(nupp);
  /** Kui kaugele saab minna: vähim suurendus ja kaardi servad, kui z = 1. */
  const piirid = () => { const r = vaba(), S = { r, m: 1, x: r.x, y: r.y, w: r.w, h: r.h }; if (!kaardil) return S; const a = raamiPaik(PIND.eesti, r), k = raamiPaik(PIND.kogu, r), q = a.s / k.s; return q < 1.05 ? S : { r, m: 1 / q, x: a.x + (r.x - k.x) * q, y: a.y + (r.y - k.y) * q, w: r.w * q, h: r.h * q }; };
  const pane = (z, x, y, S = piirid()) => { SUUM.z = z; SUUM.x = x; SUUM.y = y; const on = SUUM.nupp = z > S.m && SUUM.nihkes(); if (nupp.hidden === on) { nupp.hidden = !on; document.body.classList.toggle('suurel', on); } if (on) nupp.style.top = `${S.r.y}px`; uuesti(); };
  const sea = (z, x, y) => { const S = piirid(), { r, m } = S; z = piir(m, SUURIM, z); if (z < m * 1.02) z = m; pane(z, z === 1 && m === 1 ? 0 : piir(r.x + r.w - (S.x + S.w) * z, r.x - S.x * z, x), z === 1 && m === 1 ? 0 : piir(r.y + r.h - (S.y + S.h) * z, r.y - S.y * z, y), S); };
  const umber = (z, x, y) => { z = piir(piirid().m, SUURIM, z); const k = z / SUUM.z; sea(z, x - (x - SUUM.x) * k, y - (y - SUUM.y) * k); }, algus = () => { const [a, b] = [...P.values()]; G = b ? { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ...SUUM } : { m: a, lukus: SUUM.z <= piirid().m, ...SUUM }; };
  /** Läheb pehmelt suurendusele `z` nii, et punkt (x, y) jääb paigale; `mine(1)` läheb lehe enda vaatesse. */
  SUUM.mine = (z, x = W / 2, y = H / 2) => {
    const oma = ++jark, { z: z0, x: x0, y: y0 } = SUUM, t0 = performance.now(), kodu = koju = z === 1, tee = e => { const q = z0 * (z / z0) ** e, k = Math.abs(z0 - 1) < .03 ? 1 - e : (q - 1) / (z0 - 1); if (!kodu) umber(q, x, y); else if (e === 1) pane(1, 0, 0); else pane(q, x0 * k, y0 * k); };
    if (kodu && !SUUM.nihkes()) { koju = false; return; } if (rahulik.matches) { koju = false; return tee(1); } SUUM.kaib = true; const samm = t => { if (oma !== jark) return; const f = piir(0, 1, (t - t0) / 280); if (f === 1) SUUM.kaib = koju = false; tee(1 - (1 - f) ** 3); if (f < 1) requestAnimationFrame(samm); }; requestAnimationFrame(samm);
  };
  /** Leht valis uue vaate `E`: pilt jääb sinna, kuhu see jäi. Kui uus koht on seal lähedalt näha ja `jaab`, siis nii ongi, muidu läheb kaart pehmelt uude vaatesse. */
  SUUM.ankur = (E, jaab) => { const r = vaba(), b = raamiPaik(E, r), z = PIND.s / b.s, x = PIND.x - b.x * z, y = PIND.y - b.y * z, u = (r.x + r.w / 2) * z + x, v = (r.y + r.h / 2) * z + y; PIND.eesti = [...E]; pane(z, x, y); if (koju || !jaab || z < .5 || u < r.x || u > r.x + r.w || v < r.y || v > r.y + r.h) SUUM.mine(1); };
  const koht = e => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, suurLeht = () => (window.visualViewport?.scale || 1) > 1.02;
  C.addEventListener('pointerdown', e => { if (e.button || suurLeht()) return; if (!P.size) lohistas = false; jark++; koju = false; P.set(e.pointerId, koht(e)); algus(); }, true);
  C.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; const p = koht(e); P.set(e.pointerId, p); if (P.size > 1) { const [a, b] = [...P.values()], z = piir(piirid().m, SUURIM, G.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / G.d), k = z / G.z; lohistas = SUUM.kaib = true; return sea(z, (a[0] + b[0]) / 2 - (G.m[0] - G.x) * k, (a[1] + b[1]) / 2 - (G.m[1] - G.y) * k); }
    const dx = p[0] - G.m[0], dy = p[1] - G.m[1]; if (G.lukus || !lohistas && Math.hypot(dx, dy) < 7) return; if (!lohistas) C.setPointerCapture(e.pointerId); lohistas = SUUM.kaib = true; sea(SUUM.z, G.x + dx, G.y + dy);
  }, true);
  for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, e => {
    if (!P.delete(e.pointerId)) return; if (P.size) return algus(); SUUM.kaib = false; uuesti(); if (lohistas || n !== 'pointerup' || !hiirega) return;
    const [x, y] = koht(e), t = performance.now(); if (t - tapp[2] < 320 && Math.hypot(x - tapp[0], y - tapp[1]) < 28) { tapp = [0, 0, 0]; SUUM.mine(SUUM.z > SUURIM * .6 ? 1 : SUUM.z * 2.2, x, y); } else tapp = [x, y, t];
  }, true);
  C.addEventListener('click', e => { if (lohistas) { lohistas = false; e.stopImmediatePropagation(); } }, true); C.addEventListener('gesturestart', e => e.preventDefault());
  /** Hiireratas annab ainult sihi, kaart liigub sinna pehmelt ja punkt hiire all jääb paigale. Ka Ctrl-klahviga suureneb ainult kaart, mitte kogu leht. */
  let siht = 1, kus, viimati = 0, rattaga = -1; const veere = () => {
    if (rattaga !== jark) return; const d = siht - SUUM.z, kohal = rahulik.matches || Math.abs(d) < .004 * SUUM.z; SUUM.kaib = !kohal; umber(kohal ? siht : SUUM.z + d * .24, ...kus); if (kohal) rattaga = -1; else requestAnimationFrame(veere);
  };
  if (hiirega) C.addEventListener('wheel', e => {
    e.preventDefault(); if (e.timeStamp - viimati > 250 && rattaga !== jark) siht = SUUM.z; viimati = e.timeStamp; kus = koht(e); siht = piir(piirid().m, SUURIM, siht * Math.exp(-piir(-130, 130, e.deltaY * (e.deltaMode ? 33 : 1)) * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? .01 : .0022))); if (rattaga !== jark) { rattaga = ++jark; koju = false; requestAnimationFrame(veere); }
  }, { passive: false });
  nupp.addEventListener('click', () => { const { r, m } = piirid(); SUUM.mine(m, r.x + r.w / 2, r.y + r.h / 2); }); let laius0 = innerWidth; new ResizeObserver(() => { const poore = innerWidth !== laius0; laius0 = innerWidth; if (!SUUM.nihkes()) return; if (poore) { jark++; SUUM.kaib = koju = false; pane(1, 0, 0); } else if (!koju) sea(SUUM.z, SUUM.x, SUUM.y); }).observe(leht); // telefoni pöörates näitame jälle kõike
  if (!kaardil) for (const n of ['pointermove', 'pointerdown']) C.addEventListener(n, e => { if (SUUM.z === 1) return; const r = C.getBoundingClientRect(), [x, y] = koht(e); Object.defineProperties(e, { clientX: { value: r.left + (x - SUUM.x) / SUUM.z }, clientY: { value: r.top + (y - SUUM.y) / SUUM.z } }); }, true); // lehed küsivad hiire kohta suurendamata pildil
}
/** `joonista(t)` joonistab ühe kaadri; `elav`: joonis liigub ka ise. Vähendatud liikumise soovi korral joonistame ainult siis, kui midagi muutus. `suum`: true on kaardil (ka hiirerattaga), muul pildil vaikimisi ainult kahe sõrmega, false: leht kasutab lohistamist ise. `kaart`: joonis arvestab suurendust ise (joonistaPind). Annab { uuesti(), nimi(tekst) }. */
function lava(joonista, { elav = true, klops, kaart = typeof PIND !== 'undefined', suum = kaart || 'sormed' } = {}) {
  const C = $('lava'); c = C.getContext('2d'); let D = 1, vaja = true, valmis = false, eelmine = 0, puutus = performance.now(); for (const n of ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll']) addEventListener(n, () => { puutus = performance.now(); }, { passive: true, capture: true });
  /** Joonis liigub ise, kuni seda on näha: kui leht on pildi peale tõmmatud või keegi pole kaks minutit midagi puudutanud, joonistame aku säästmiseks ainult kord minutis. */
  const liigub = t => t - eelmine > (t - puutus > 12e4 || !lai.matches && leht.getBoundingClientRect().top < 90 ? 6e4 : 30);
  const suurus = () => { D = Math.min(2, devicePixelRatio || 1); W = C.clientWidth; H = C.clientHeight; C.width = Math.round(W * D); C.height = Math.round(H * D); vaja = true; };
  new ResizeObserver(suurus).observe(C); new ResizeObserver(() => { vaja = true; }).observe(leht); addEventListener('resize', suurus); suurus();
  document.fonts.load('800 20px Bricolage').catch(() => {}).then(() => { valmis = vaja = true; });
  const kaader = t => { requestAnimationFrame(kaader); if (!valmis || document.hidden || !W || !(vaja || elav && !rahulik.matches && liigub(t))) return; vaja = false; eelmine = t; c.setTransform(D, 0, 0, D, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); if (!kaart && SUUM.z > 1) c.setTransform(D * SUUM.z, 0, 0, D * SUUM.z, D * SUUM.x, D * SUUM.y); joonista(rahulik.matches ? 0 : t); };
  requestAnimationFrame(kaader); if (suum) suurenda(C, () => { vaja = true; }, kaart, suum === true); window.visualViewport?.addEventListener('resize', () => { C.style.touchAction = visualViewport.scale > 1.02 ? 'manipulation' : ''; }); // kui kogu leht on suurendatud, saab selle siit jälle väikseks
  if (klops) C.addEventListener('click', e => { const r = C.getBoundingClientRect(), q = kaart ? { z: 1, x: 0, y: 0 } : SUUM; klops((e.clientX - r.left - q.x) / q.z, (e.clientY - r.top - q.y) / q.z); });
  return { uuesti: () => { vaja = true; puutus = performance.now(); }, nimi: t => C.setAttribute('aria-label', t), osutab: on => { C.style.cursor = on ? 'pointer' : ''; }, C };
}
/** Tekst tumeda äärega: jääb loetavaks iga tausta peal. */
function silt(t, x, y, { k = 14, p = 700, j = 'center', v = '#fff', s = '#0f1440', l = 4 } = {}) { c.font = `${p} ${k}px Bricolage, system-ui, sans-serif`; c.textAlign = j; c.lineJoin = 'round'; if (l) { c.lineWidth = l; c.strokeStyle = s; c.strokeText(t, x, y); } c.fillStyle = v; c.fillText(t, x, y); c.textAlign = 'left'; }
const laius = (t, k, p = 700) => { c.font = `${p} ${k}px Bricolage, system-ui, sans-serif`; return c.measureText(t).width; };
/** Pehme valguslaik. */
function hele(x, y, r, v, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, v); g.addColorStop(1, v + '00'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; }
const TAHED = Array.from({ length: 150 }, (_, i) => [(i * .61803) % 1, (i * .754877) % 1, .4 + ((i * 7) % 10) / 9]);
/** Taust ülevalt alla kolme värviga, soovi korral tähed. */
function taevas(t, V, tahed = true) { const g = c.createLinearGradient(0, 0, 0, H); V.forEach((v, i) => g.addColorStop(i / (V.length - 1), v)); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!tahed) return; c.fillStyle = '#fff'; for (const [x, y, r] of TAHED) { c.globalAlpha = .25 + .35 * Math.abs(Math.sin(t / 1700 + x * 40)); c.beginPath(); c.arc(x * W, y * H * .7, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
/** Ümarate nurkadega kast. */
function kast(x, y, w, h, r, v) { c.fillStyle = v; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
/** Üks komakoht, kui see ei ole null. */
const k1 = v => nf(Math.round(v * 10) / 10, 1);
