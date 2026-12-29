// Joonistatud vaade kaardi asemel: lõuend täidab tausta, otsinguriba kohal ja paneel samas kohas mis kaartidel. Leht annab joonistaja, siin on suurus, liikumine ja ühised joonistusvõtted.
let W, H, c; const MOB = () => !lai.matches, piir = (a, b, x) => Math.min(b, Math.max(a, x));
/** Vaba osa lõuendist: telefonis otsinguriba ja lehe vahel, arvutis paneelist paremal. Kui leht on üles tõmmatud, ei lähe vaba osa liiga madalaks. */
function vaba() {
  const l = leht.getBoundingClientRect(); if (lai.matches) return { x: l.right + 34, y: 34, w: Math.max(200, W - l.right - 68), h: H - 68 };
  const y = document.querySelector('.otsi').getBoundingClientRect().bottom + 14; return { x: 14, y, w: W - 28, h: Math.max(150, l.top - y - 16) };
}
/** `joonista(t)` joonistab ühe kaadri; `elav`: joonis liigub ka ise. Vähendatud liikumise soovi korral joonistame ainult siis, kui midagi muutus. Annab { uuesti(), nimi(tekst) }. */
function lava(joonista, { elav = true, klops } = {}) {
  const C = $('lava'); c = C.getContext('2d'); let D = 1, vaja = true, valmis = false, eelmine = 0;
  const suurus = () => { D = Math.min(2, devicePixelRatio || 1); W = C.clientWidth; H = C.clientHeight; C.width = Math.round(W * D); C.height = Math.round(H * D); vaja = true; };
  new ResizeObserver(suurus).observe(C); new ResizeObserver(() => { vaja = true; }).observe(leht); addEventListener('resize', suurus); suurus();
  document.fonts.load('800 20px Bricolage').catch(() => {}).then(() => { valmis = vaja = true; });
  const kaader = t => { requestAnimationFrame(kaader); if (!valmis || document.hidden || !W || !(vaja || elav && !rahulik.matches && t - eelmine > 30)) return; vaja = false; eelmine = t; c.setTransform(D, 0, 0, D, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); joonista(rahulik.matches ? 0 : t); };
  requestAnimationFrame(kaader); if (klops) C.addEventListener('click', e => { const r = C.getBoundingClientRect(); klops(e.clientX - r.left, e.clientY - r.top); });
  return { uuesti: () => { vaja = true; }, nimi: t => C.setAttribute('aria-label', t), osutab: on => { C.style.cursor = on ? 'pointer' : ''; }, C };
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
