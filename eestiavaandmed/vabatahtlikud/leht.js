// Vabatahtlikud päästjad: iga ring on omavalitsus, punane osa on väljakutsed, kus osales vabatahtlik komando. Fail vabatahtlikud.json (tooriistad/avaandmed/turva.py): paarid [väljakutseid, neist vabatahtlikega]
let D, A1, R, RINGID, liik = 0, on, naide = true, L; const nait = {}, PUNANE = '#ff5a46', SININE = '#4a548f';
/** Väljakutse liik: [nupu tekst, pealkirja algus, lauses]. */
const LIIK = [['Kõik', '', 'väljakutsel'], ['Hoone põleb', 'Kui hoone põleb, ', 'hoonetulekahjul'], ['Mets või kulu põleb', 'Kui mets või kulu põleb, ', 'metsa- ja maastikutulekahjul'], ['Liiklusõnnetus', 'Liiklusõnnetuse korral ', 'liiklusõnnetusel'], ['Langenud puu või muu oht', 'Langenud puu või muu ohu korral ', 'ohu kõrvaldamisel']];
const MITMES = ['', '', 'teisel', 'kolmandal', 'neljandal', 'viiendal', 'kuuendal', 'seitsmendal', 'kaheksandal', 'üheksandal', 'kümnendal'], paar = (i, l = liik) => R[i].slice(1 + l * 2, 3 + l * 2), osa = ([a, b]) => Math.round(b / a * 100);
function naita() {
  const [a, b] = D.eesti[liik], k = Math.round(a / b), tapne = Math.abs(a / b - k) < .12 && k > 1 && k <= 10, n = R[on][0], [q, w] = paar(on), T = R.map((r, i) => [paar(i), r[0], i]).filter(t => t[0][0] >= (liik ? 20 : 100)).map(([p, n, i]) => [p[1] / p[0], n, `${osa(p)}%`, i]).sort((x, y) => y[0] - x[0]).slice(0, 6);
  $('pealkiri').textContent = suurt(`${LIIK[liik][1]}${liik ? 'tuleb vabatahtlik päästja appi' : 'vabatahtlik päästja tuleb appi'} ${tapne ? `igal ${MITMES[k]} korral` : `${osa([a, b])} korda sajast`}`);
  $('alapealkiri').textContent = `Aastatel ${D.algus}–${A1} oli see nii ${osa([a, b])}% kordadest. ${n}: ${q < 5 ? q ? 'alla 5 juhtumi' : 'mitte ühtegi juhtumit' : `${osa([q, w])}%`}.${naide ? ' Vajuta kaardil oma vallale.' : ''}`;
  sisuks(`${valik('l', LIIK.map((q, i) => [i, q[0]]), liik, 'Miks abi kutsuti')}<p class="mut varvid"><span><em style="--c:${PUNANE}"></em>appi sõitis ka vabatahtlik komando</span><span><em style="--c:${SININE}"></em>ainult riigi päästjad</span></p><label class="ametivalik">Vali linn või vald, siit või kaardilt<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label>
    <h2>Kus tulevad vabatahtlikud kõige sagedamini appi? <small>Mitu protsenti väljakutsetest</small></h2>${tulbaread(T, 'k', on)}<p class="mut">Loendis on vallad ja linnad, kus oli vähemalt ${liik ? 20 : 100} väljakutset.</p><h2>Vabatahtlike väljakutsed aastate kaupa</h2><div id="aastad"></div><p class="mut">Mida suurem ring, seda rohkem väljakutseid. ${A1}. aasta arvud on seisuga ${kp(D.kuni)}.</p><p class="mut">Vabatahtlik komando osales ${nf(b)} ${LIIK[liik][2]} ${nf(a)}-st.${q < 5 ? '' : ` ${n}: ${nf(w)} korda ${nf(q)}-st.`}</p>`);
  aastagraaf($('aastad'), { algus: D.algus, V: D.aastad.map(q => q[1]), nimi: 'Vabatahtlike väljakutsed aastate kaupa', loe: v => `${nf(v)} väljakutset` });
  L?.nimi(`Eesti kaart, iga ring on üks vald või linn. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Ringid lükatakse lahku, et ükski ei kataks teist. Mõõdud on kaardi ühikutes. */
function ringid() {
  const km = 1 / 57.6, mx = Math.max(...R.map(r => r[1])), N = VALD.map((v, i) => ({ x: v.x, y: v.y, x0: v.x, y0: v.y, r: (4.6 + 14.8 * Math.sqrt(R[i][1] / mx)) * km }));
  for (let k = 0; k < 420; k++) { for (const a of N) { a.x += (a.x0 - a.x) * .03; a.y += (a.y0 - a.y) * .03; } for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], dx = b.x - a.x || 1e-4, dy = b.y - a.y || 1e-4, d = Math.hypot(dx, dy), m = a.r + b.r + .7 * km; if (d < m) { const u = (m - d) / d / 2; a.x -= dx * u; a.y -= dy * u; b.x += dx * u; b.y += dy * u; } } } return N;
}
/** Päästja kiiver, mis täitub punasega osakaalu järgi. */
function kiiver(x, y, z, u) {
  const f = () => { c.moveTo(-46, 14); c.bezierCurveTo(-44, -46, 44, -46, 46, 14); c.lineTo(62, 24); c.quadraticCurveTo(40, 34, 0, 33); c.quadraticCurveTo(-40, 34, -62, 24); c.closePath(); }; c.save(); c.translate(x, y); c.scale(z / 100, z / 100); kuju(SININE, f); c.save(); c.beginPath(); f(); c.clip(); nelik(-70, 33 - 67 * u, 140, 90, PUNANE); c.restore();
  triip('#f3f6ff', 3, f); triip('rgba(243,246,255,.8)', 3, () => { c.moveTo(0, -31); c.quadraticCurveTo(-3, -10, 0, 14); c.moveTo(-46, 14); c.quadraticCurveTo(0, 24, 46, 14); }); kuju('#ffd76a', () => { c.moveTo(-11, -12); c.lineTo(11, -12); c.lineTo(11, 4); c.quadraticCurveTo(8, 14, 0, 17); c.quadraticCurveTo(-8, 14, -11, 4); c.closePath(); }); c.restore();
}
function joonista() {
  joonistaPind(); if (!D || !RINGID) return; const m = MOB(), r = vaba(), koht = b => [PIND.x + b.x * PIND.s, PIND.y + b.y * PIND.s, b.r * PIND.s]; let liigub = false; const pehme = (k, v) => { const n = lahene(nait, k, v); if (Math.abs(n - v) > .003) liigub = true; return n; };
  vahele('maa', 1, () => { c.fillStyle = 'rgba(11,15,45,.45)'; c.fillRect(0, 0, W, H); kaardil(() => { c.fillStyle = 'rgba(110,126,200,.2)'; for (const g of MKUJU) c.fill(g.tee); }); }); KATE = [];
  RINGID.forEach((b, i) => { const p = paar(i), u = pehme(i, p[0] < 5 ? 0 : p[1] / p[0]), [x, y, q] = koht(b); if (x < -q || x > W + q || y < -q || y > H + q) return; ketas(x, y, q, p[0] < 5 ? '#2b3260' : SININE); if (u > .005) { c.save(); c.beginPath(); c.arc(x, y, q, 0, 7); c.clip(); nelik(x - q, y + q - 2 * q * u, 2 * q, 2 * q * u, PUNANE); c.restore(); } if (q > 12.5 && p[0] >= 5) silt(`${osa(p)}%`, x, y + 4, { k: piir(10.5, 15, q * .62), p: 750, l: 0 }); KATE.push([x - q, y - q * .8, x + q, y + q * .8]); });
  const [x, y, q] = koht(RINGID[on]), p = paar(on); c.lineWidth = m ? 2.4 : 3.4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, q + 1, 0, 7); c.stroke(); hoia(on, x, y);
  // Kogu Eesti kiiver nurgas; kui valitud ring on selle all, on silt ringi all
  const z = m ? 66 : 150, X = r.x + z * .72, [a, b] = D.eesti[liik], u = pehme('koik', b / a), all = SUUM.z === 1 && x < r.x + z * 2.1 && y < r.y + z * 1.7; if (SUUM.z === 1) { kiiver(X, r.y + z * .42, z, u); silt(`${Math.round(u * 100)}%`, X, r.y + z * 1.02, { k: m ? 17 : 32, p: 800, s: '#0b0f2d' }); silt('kogu Eesti', X, r.y + z * 1.02 + (m ? 14 : 20), { k: m ? 12 : 15, p: 650, s: '#0b0f2d', v: '#c3cdea' }); }
  arvusilt(R[on][0], p[0] < 5 ? p[0] ? 'alla 5 juhtumi' : '0' : `${osa(p)}%`, all ? Math.max(x, r.x + z * 1.25 + (R[on][0].length + 5) * (m ? 3.6 : 5)) : x, all ? y + q : y - q, { all, vahe: 5 });
  // Suurendatud kaardil on nimed ringide all
  if (SUUM.z >= 2) { const k = m ? 12 : 14; KATE.push([W - 185, r.y - 4, W, r.y + 50]); RINGID.forEach((b, i) => { const [x, y, q] = koht(b); if (i !== on && x > 0 && x < W && y > 0 && y < H) pisisilt(R[i][0], x, y + q + k, { k, v: '#e6ecff', s: '#0b0f2d', l: 3 }); }); } if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { [a] = await Promise.all([andmed('vabatahtlikud'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad')); D = a; A1 = a.algus + a.aastad.length - 1; on = VALD.findIndex(v => v.n === 'Saaremaa vald'); RINGID = ringid();
  const sea = i => { on = i; naide = false; naita(); }, kes = (x, y) => { const [d, i] = RINGID.map((b, i) => [Math.hypot(PIND.x + b.x * PIND.s - x, PIND.y + b.y * PIND.s - y) - b.r * PIND.s, i]).sort((p, q) => p[0] - q[0])[0]; return d < 22 ? i : -1; };
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = kes(x, y); if (i >= 0) sea(i); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kes(e.clientX, e.clientY) >= 0); });
  $('info').onclick = e => { const b = e.target.closest('[data-l], [data-k]'); if (!b) return; if (b.dataset.k) return sea(+b.dataset.k); liik = +b.dataset.l; naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); }); naita(); laePind(() => L.uuesti());
})();
