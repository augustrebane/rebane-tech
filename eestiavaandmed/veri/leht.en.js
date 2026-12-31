// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Verevarud: Põhja-Eesti Regionaalhaigla Verekeskuse seis veregruppide kaupa. Fail veri.json tuleb iga tund (tooriistad/avaandmed/tervishoid.py)
let VARU, KUNI, SOIDUD, grupp = '', L;
const SAAB = { '0-': ['0-', '0+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], '0+': ['0+', 'A+', 'B+', 'AB+'], 'A-': ['A-', 'A+', 'AB-', 'AB+'], 'A+': ['A+', 'AB+'], 'B-': ['B-', 'B+', 'AB-', 'AB+'], 'B+': ['B+', 'AB+'], 'AB-': ['AB-', 'AB+'], 'AB+': ['AB+'] }, GRUPID = Object.keys(SAAB), ml = g => g.replace('-', '−').replace('0', 'O');
const SONAD = ['very good', 'good', 'medium', 'low', 'very low'], sona = t => SONAD[t < 2 ? 0 : t < 4 ? 1 : t < 7 ? 2 : t < 10 ? 3 : 4], markid = A => `<p class="sobib">${A.map(g => `<span>${ml(g)}</span>`).join('')}</p>`;
const paev = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), seis = () => `${kp(KUNI.slice(0, 10))}, ${KUNI.slice(11, 16).replace(/^0/, '')}`;
const veerand = A => A.length > 1 ? `${A.slice(0, -1).join(', ')} and ${A.at(-1)}` : A[0];
function naita() {
  const mx = Math.max(...GRUPID.map(g => VARU[g][0])), vahe = GRUPID.filter(g => VARU[g][0] === mx || VARU[g][1]).map(ml), vana = Date.now() - new Date(KUNI) > 3 * 864e5, tana = new Date(Date.now() + 72e5).toISOString().slice(0, 10), S = SOIDUD.filter(s => s[0] >= tana).slice(0, 6);
  $('pealkiri').textContent = grupp ? `The ${ml(grupp)} stock is ${sona(VARU[grupp][0])}` : 'Which blood is needed right now?';
  $('alapealkiri').textContent = `${grupp ? '' : `Stocks of ${veerand(vahe)} are the lowest right now. `}As of ${seis()}.${vana ? ' We have not received anything newer.' : ''}`;
  $('info').innerHTML = `<h2>${grupp ? 'Pick another blood group' : 'Pick your blood group'}</h2><div class="kiibid tihe" role="group" aria-label="Blood group">${GRUPID.map(g => `<button type="button" data-g="${g}" aria-pressed="${g === grupp}">${ml(g)}</button>`).join('')}</div>${grupp ? `<h2>Who can receive your blood?</h2>${markid(SAAB[grupp])}<h2>Whose blood can you receive?</h2>${markid(GRUPID.filter(g => SAAB[g].includes(grupp)))}` : ''}${S.length ? `<h2>Where is the blood centre going next?</h2>${faktid(S.map(([d, k, koht]) => [`<small>${paev(d)}</small> ${esc(koht)}`, k.replaceAll('.', ':')]))}<p class="mut">You can also donate in Tallinn at the Blood Centre (Ädala 2) and the Ülemiste donor centre (Valukoja 7). Check their opening hours on the blood centre’s website before you go.</p>` : ''}`;
  L?.nimi(`Blood stocks: ${GRUPID.map(g => `${ml(g)} ${sona(VARU[g][0])}`).join(', ')}`); L?.uuesti();
}
const vali = g => { grupp = g === grupp ? '' : g; naita(); };
/** Kaheksa tilka neljas veerus. */
function kohad() { const r = vaba(), w = Math.min(r.w / 4, r.h / 2 / 1.36), x0 = r.x + (r.w - w * 4) / 2, y0 = r.y + (r.h - w * 2.72) / 2; return GRUPID.map((g, i) => ({ g, x: x0 + w * (i % 4 + .5), y: y0 + w * 1.36 * ((i >> 2) + .5), r: w * .36 })); }
function joonista(t) {
  const G = c.createRadialGradient(W * .66, H * .4, 20, W * .66, H * .4, Math.max(W, H) * .75); G.addColorStop(0, '#4a1238'); G.addColorStop(.55, '#220d36'); G.addColorStop(1, '#0b0f2d'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (!VARU) return;
  for (const { g, x, y, r } of kohad()) {
    const on = g === grupp, [tase, vahe] = VARU[g], tais = (11 - tase) / 11; const tilk = () => { c.beginPath(); c.moveTo(x, y - r * 1.45); c.bezierCurveTo(x + r * .35, y - r * .8, x + r, y - r * .25, x + r, y + r * .22); c.arc(x, y + r * .22, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .25, x - r * .35, y - r * .8, x, y - r * 1.45); c.closePath(); };
    if (on) hele(x, y, r * 2.1, '#ff5a6e', .55); tilk(); c.fillStyle = 'rgba(255,255,255,.09)'; c.fill(); c.save(); tilk(); c.clip(); const b = y + r * 1.22, yy = b - r * 2.67 * tais, V = c.createLinearGradient(0, b - r * 2.6, 0, b); V.addColorStop(0, '#ff5a6e'); V.addColorStop(1, '#a80f2e');
    c.fillStyle = V; c.beginPath(); c.moveTo(x - r * 1.1, b + 4); for (let i = -11; i <= 11; i++) c.lineTo(x + i / 10 * r, yy + Math.sin(i * .55 + t / 600 + x) * r * .045); c.lineTo(x + r * 1.1, b + 4); c.fill(); c.globalAlpha = .25; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - r * .45, y + r * .1, r * .12, r * .34, .35, 0, 7); c.fill(); c.restore();
    tilk(); c.lineWidth = on ? 4 : 2; c.strokeStyle = on ? '#fff' : vahe ? '#ff9a5c' : 'rgba(255,255,255,.45)'; c.stroke(); silt(ml(g), x, y + r * .46, { k: r * .62, p: 800, s: 'rgba(60,4,24,.55)', l: r * .09 }); if (vahe) silt('low', x, y + r * 1.66, { k: Math.max(13, r * .26), v: '#ffcfae', s: '#220d36' });
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading blood stocks …</p>'; let a; try { a = await andmed('veri'); } catch (e) { return viga($('info'), e); }
  VARU = Object.fromEntries(a.read.map(([g, t, v]) => [g, [t, v]])); KUNI = a.kuni; SOIDUD = a.soidud; const juures = (x, y) => kohad().find(k => Math.hypot(k.x - x, k.y - y) < k.r * 1.4);
  L = lava(joonista, { klops: (x, y) => { const k = juures(x, y); if (k) vali(k.g); } }); L.C.addEventListener('pointermove', e => L.osutab(!!juures(e.clientX, e.clientY))); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { const g = b.dataset.g; vali(g); $('info').querySelector(`[data-g="${g}"]`).focus({ preventScroll: true }); } };
})();
