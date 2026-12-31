// Sada küünalt: kui paljud vähemalt 15-aastased peavad mõnda usku omaks. Fail usk.json (tooriistad/avaandmed/rahvas.py), rida on [kokku, luterlasi, õigeusklikke, mõnda usku peab omaks, ei pea omaks ühtegi usku, ei soovinud vastata, teadmata]: kõik ja neli vanuserühma
let R, A, ryhm = 0, valitud = null, L, lapp = [];      // valitud: esile tõstetud vastus
const VANUSED = ['Kõik', '15–29 a', '30–49 a', '50–64 a', '65 ja vanemad'], KES = ['vähemalt 15\u2011aastastest', '15–29\u2011aastastest', '30–49\u2011aastastest', '50–64\u2011aastastest', '65\u2011aastastest ja vanematest'];
const NIMED = ['Õigeusklik', 'Luterlane', 'Muu usk', 'Ei pea omaks ühtegi usku', 'Vastust ei ole'], VARV = ['#ff9f45', '#fff1c4', '#f79bbb', '#97a4ea', '#6370bd'];
const osad = ([, lut, oig, usk, ei, vaikib, teadmata]) => sajaks([oig, lut, usk - lut - oig, ei, vaikib + teadmata]);
function naita() {
  const p = osad(R[ryhm]);
  $('pealkiri').textContent = ryhm ? `${KES[ryhm]} peab mõnda usku omaks ${p[0] + p[1] + p[2]} sajast` : `Mõnda usku peab omaks ${p[0] + p[1] + p[2]} inimest sajast`;
  $('alapealkiri').textContent = `2021. aastal ei pidanud ${p[3]} inimest sajast omaks ühtegi usku, ${p[4]} inimese kohta vastust ei ole. Iga küünal on üks inimene sajast.`;
  sisuks(`${valik('v', VANUSED.map((n, i) => [i, n]), ryhm, 'Vanus')}<h2>Millist usku omaks peetakse? <small>Mitu inimest sajast</small></h2>${tulbaread(NIMED.map((n, i) => [p[i], `<em style="--c:${VARV[i]}"></em>${n}`, p[i], i]), 'r', valitud)}<h2>Kui paljud pidasid mõnda usku omaks? <small>Kõik vanused kokku</small></h2>${faktid(A.map(([y, kokku, usk]) => [`${y}. aastal`, `${Math.round(usk / kokku * 100)} inimest sajast`]))}<p class="mut">${ryhm ? 'Nii vastati 2021. aasta lõpus.' : 'Nii vastasid 2021. aasta lõpus vähemalt 15\u2011aastased.'} ${p[4]} inimest sajast ei soovinud vastata või nende vastus puudub.</p>`);
  L?.nimi(`Sada küünalt, põlevad on usklikud. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Küünalde koht ridades, tagumised on väiksemad: [x, y, suurus, vastus, number]. */
function kyynlad() {
  const r = vaba(), T = osad(R[ryhm]).flatMap((n, i) => Array(n).fill(i)), pikk = r.w > r.h * 1.9, n = pikk ? 20 : 10, ridu = 100 / n;
  return T.map((i, j) => { const q = SADA[j] / n | 0, k = SADA[j] % n, z = .72 + .28 * q / (ridu - 1), s = Math.min(r.w / (n + 1), r.h / ridu * (pikk ? .62 : .95)) * z; return [r.x + r.w / 2 + (k - (n - 1) / 2 + (q % 2 ? .25 : -.25)) * r.w / (n + .8) * z, r.y + r.h * (pikk ? .26 : .12) + r.h * (pikk ? .68 : .84) * ((q + .55) / ridu) ** 1.05, s, i, j]; }).sort((a, b) => a[1] - b[1]);
}
function joonista(t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0f2d'); g.addColorStop(.7, '#191a4c'); g.addColorStop(1, '#242058'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!R) return; lapp = kyynlad(); const on = i => valitud === null || valitud === i;
  for (const [x, y, s, i, j] of lapp) if (i < 3 && on(i)) hele(x, y - s * .8, s * 1.35, VARV[i], .3 + .05 * Math.sin(t / 300 + j));      // valgus enne, siis küünlad
  for (const [x, y, s, i, j] of lapp) {
    const poleb = i < 3, h = s * (.5 + j * 37 % 10 / 48), w = s * .37; c.globalAlpha = on(i) ? 1 : .34; taida('rgba(5,7,25,.5)', () => c.ellipse(x, y, w * 1.25, w * .42, 0, 0, 7));
    const v = c.createLinearGradient(0, y - h, 0, y); v.addColorStop(0, segu(VARV[i], '#ffffff', poleb ? .72 : .18)); v.addColorStop(1, poleb ? segu(VARV[i], '#ffffff', .12) : segu(VARV[i], '#191a4c', .25)); taida(v, () => c.roundRect(x - w / 2, y - h, w, h, [w * .3, w * .3, w * .12, w * .12]));
    kriips(poleb ? '#5a3a2a' : '#97a4ea', Math.max(1, w * .12), () => { c.moveTo(x, y - h); c.lineTo(x + w * .05, y - h - w * (poleb ? .3 : .42)); }); if (!poleb) continue;
    const f = t ? Math.sin(t / 170 + j * 1.7) * .06 : 0, fh = s * .5 * (1 + (t ? Math.sin(t / 130 + j) * .05 : 0)), fy = y - h - w * .16;
    taida(VARV[i], () => { c.moveTo(x + f * fh, fy - fh); c.bezierCurveTo(x + fh * .34, fy - fh * .5, x + fh * .3, fy, x, fy); c.bezierCurveTo(x - fh * .3, fy, x - fh * .34, fy - fh * .5, x + f * fh, fy - fh); }); taida('rgba(255,255,255,.75)', () => c.ellipse(x, fy - fh * .24, fh * .1, fh * .2, 0, 0, 7));
  }
  c.globalAlpha = 1;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let d; try { d = await andmed('usk'); } catch (e) { return viga($('info'), e); }
  R = d.read; A = d.aastad; const vali = i => { valitud = valitud === i ? null : i; naita(); };
  L = lava(joonista, { klops: (x, y) => { const q = lapp.map(q => [Math.hypot(q[0] - x, q[1] - q[2] * .5 - y), q]).reduce((a, b) => b[0] < a[0] ? b : a); if (q[0] < q[1][2]) vali(q[1][3]); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-r]'); if (!b) return; if (b.dataset.r) return vali(+b.dataset.r); ryhm = +b.dataset.v; naita(); }; naita();
})();
