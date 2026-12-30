// Energia ja keskkonna lehtede ühised joonistusvõtted lõuendil. Vajab lava.js faile (c, W, H, vaba, MOB) ja kaart.js muutujat rahulik
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
const ell = (x, y, a, b, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); c.fill(); };
/** Joon ja täidetud kujund; `f` paneb punktid paika. */
const jooneks = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); c.lineCap = 'butt'; }, kuj = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.closePath(); c.fill(); };
/** Värviüleminek ühest punktist teise. */
const yleminek = (x0, y0, x1, y1, ...L) => { const g = c.createLinearGradient(x0, y0, x1, y1); L.forEach((v, i) => g.addColorStop(i / (L.length - 1), v)); return g; };
/** Kirja suurus, millega tekst mahub laiusesse `w`: kõige rohkem `k`. */
const mahuks = (t, w, k, p = 700) => Math.min(k, k * w / laius(t, k, p));
/** Aeg sekundites; vähendatud liikumise soovi korral seisab. */
const sekund = t => rahulik.matches ? 0 : t / 1000, juhus = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/** Vaba ala koos keskkoha ja alumise servaga. */
const ala = () => { const r = vaba(); return { ...r, cx: r.x + r.w / 2, b: r.y + r.h, m: MOB() }; };
/** Tuulik: jalg punktis x, y; `h` on kõrgus koos tiivaotsaga, `n` tiibade nurk. */
function tuulik(x, y, h, n, v = '#f4f7ff', k = 1) {
  const m = h * .665, L = h * .335, w = Math.max(.8, h * .018 * k); c.fillStyle = v; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.lineTo(x + w * .5, y - m); c.lineTo(x - w * .5, y - m); c.closePath(); c.fill();
  for (let i = 0; i < 3; i++) { const a = n + i * 2.0944, s = Math.sin(a), o = -Math.cos(a), q = w * .95; c.beginPath(); c.moveTo(x, y - m); c.lineTo(x + s * L * .25 - o * q, y - m + o * L * .25 + s * q); c.lineTo(x + s * L, y - m + o * L); c.lineTo(x + s * L * .2 + o * q * .3, y - m + o * L * .2 - s * q * .3); c.closePath(); c.fill(); } ketas(x, y - m, w * 1.15, v);
}
/** Künkad kogu lõuendi laiuses: y on keskmine kõrgus, `a` künka kõrgus, `l` laine pikkus. */
const kunkad = (y, a, l, f, v) => { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x / l + f) * a + Math.sin(x / l * 2.3 + f * 2) * a * .4); c.lineTo(W + 20, H); c.closePath(); c.fill(); };
const kuused = (x0, x1, y, h, s, v) => { const g = juhus(s); c.fillStyle = v; for (let x = x0; x < x1; x += h * (.22 + g() * .3)) { const z = h * (.55 + g() * .6); c.beginPath(); c.moveTo(x, y - z); c.lineTo(x + z * .24, y + 2); c.lineTo(x - z * .24, y + 2); c.closePath(); c.fill(); } };
/** Nimi reas koos värvitäpiga. */
const tapiga = (v, n) => `<em style="--c:${v}"></em>${n}`;
