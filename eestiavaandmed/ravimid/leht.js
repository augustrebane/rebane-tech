// Ravimite kasutamine rühmade kaupa: päevaannuseid 1000 inimese kohta päevas. Fail ravimid.json tuleb Ravimiameti statistikast (tooriistad/avaandmed/tervishoid.py)
let R, KUNI, on = 0, L;
const VARV = ['#ff7b72', '#ffd166', '#9df0c0', '#8ecbff', '#ff9a5c', '#ff8fb8', '#7fd7e0', '#c9a4ff', '#ffe2a0', '#8ea3e6', '#b9e08a', '#f3b4a0'], suur = s => (s[0].toUpperCase() + s.slice(1)).replace(/\+/g, ' + ');
function naita() {
  const [n, v, T] = R[on]; $('pealkiri').textContent = `${n}: ${nf(v)} päevaannust`; $('alapealkiri').textContent = `${on ? 'Nii palju kasutati neid ravimeid' : 'Neid ravimeid kasutatakse kõige rohkem. Nii palju kulus neid'} ${KUNI}. aastal keskmiselt päevas 1000 elaniku kohta.`;
  $('info').innerHTML = `<h2>Enim kasutatud toimeained</h2>${faktid(T.map(([a, b]) => [esc(suur(a)), `${komaga(b)} päevaannust`]))}<h2>Vali ravimirühm <small>Päevaannuseid 1000 elaniku kohta päevas</small></h2>${tulbaread(R.map((r, i) => [r[1], r[0], nf(r[1]), i]), 'i', on)}`;
  L?.nimi(`Ravimikapp: ${R.map(r => `${r[0]} ${nf(r[1])}`).join(', ')}`); L?.uuesti();
}
function kohad() { const r = vaba(), w = Math.min(r.w, r.h * 1.25), h = Math.min(r.h, w * .86), x0 = r.x + (r.w - w) / 2, y0 = r.y + (r.h - h) / 2; return { x0, y0, w, h, L: R.map((q, i) => ({ q, i, x: x0 + w * (.05 + .9 * (i % 4 + .5) / 4), y: y0 + h * (.055 + .89 * ((i >> 2) + 1) / 3) - h * .022, cw: w * .9 / 4, ch: h * .89 / 3 })) }; }
function joonista() {
  const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#12324a'); G.addColorStop(1, '#0c1a35'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (!R) return; const K = kohad(), { x0, y0, w, h } = K, mob = MOB(); hele(x0 + w / 2, y0 + h * .4, w * .8, '#3aa0a8', .25);
  kast(x0 + 6, y0 + 10, w, h, w * .03, 'rgba(0,0,0,.3)'); kast(x0, y0, w, h, w * .03, '#e6eef5'); kast(x0 + w * .025, y0 + w * .03, w * .95, h - w * .06, w * .015, '#274a63'); const mx = R[0][1];
  for (let r = 0; r < 3; r++) { const y = y0 + h * (.055 + .89 * (r + 1) / 3) - h * .022; c.fillStyle = '#cfdde8'; c.fillRect(x0 + w * .025, y, w * .95, h * .016); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0 + w * .025, y + h * .016, w * .95, h * .014); }
  for (const { q, i, x, y, cw, ch } of K.L) {
    const sees = i === on, bh = Math.max(ch * .22, ch * .62 * Math.sqrt(q[1] / mx)), bw = bh * .64, kh = bh * .17; if (sees) hele(x, y - bh / 2, ch * .62, '#fff6d8', .75);
    kast(x - bw / 2, y - bh + kh * .85, bw, bh - kh * .85, bw * .16, VARV[i % 12]); kast(x - bw * .4, y - bh + kh * 1.3, bw * .12, bh * .6, bw * .06, 'rgba(255,255,255,.25)'); kast(x - bw * .4, y - bh, bw * .8, kh, kh * .25, sees ? '#fff' : '#eef3f8'); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(x - bw / 2, y - bh * .62, bw, bh * .4);
    const arv = nf(q[1]); let k = Math.min(bh * .21, mob ? 17 : 34), ules = 0; while (k > 8 && laius(arv, k, 800) > bw * .92) k--; if (k > 9.5) silt(arv, x, y - bh * .42 + k * .36, { k, p: 800, v: '#1b2350', l: 0 }); else { ules = mob ? 13 : 17; silt(arv, x, y - bh - 4, { k: mob ? 12 : 15, p: 800 }); }
    // Nimi kahes reas, kui ühte ei mahu
    let kk = mob ? 11.5 : Math.min(17, cw * .11); const osad = laius(q[0], kk, sees ? 800 : 700) > cw - 4 && q[0].includes(' ') ? [q[0].slice(0, q[0].lastIndexOf(' ')), q[0].slice(q[0].lastIndexOf(' ') + 1)] : [q[0]]; while (kk > 9 && osad.some(o => laius(o, kk, 800) > cw - 2)) kk -= .5;
    osad.forEach((o, n) => silt(o, x, y - bh - (mob ? 5 : 9) - ules - (osad.length - 1 - n) * kk * 1.05, { k: kk, p: sees ? 800 : 700, v: sees ? '#fff' : '#dcebf5', s: '#1c3a50', l: 3 }));
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('ravimid'); } catch (e) { return viga($('info'), e); }
  R = a.read.sort((p, q) => q[1] - p[1]); KUNI = a.kuni; const juures = (x, y) => kohad().L.find(k => Math.abs(k.x - x) < k.cw / 2 && y < k.y + 10 && y > k.y - k.ch);
  L = lava(joonista, { elav: false, klops: (x, y) => { const k = juures(x, y); if (k) { on = k.i; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(!!juures(e.clientX, e.clientY))); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { on = +b.dataset.i; naita(); document.querySelector('.sisu').scrollTop = 0; $('info').querySelector(`[data-i="${on}"]`).focus({ preventScroll: true }); } };
})();
