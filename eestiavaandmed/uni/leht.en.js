// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui paljud 11-, 13- ja 15-aastased magavad koolipäeval liiga vähe. Fail uni.json (tooriistad/avaandmed/tervishoid.py)
let T, AASTAD, KUNI, vanus = 15, sugu = 'k', L;
const SOOD = [['k', 'All', 'children'], ['m', 'Boys', 'boys'], ['n', 'Girls', 'girls']], PIIR = { 11: ['8', '8–9.5'], 13: ['7.5', '7.5–9'], 15: ['7.5', '7.5–9'] }, pros = v => `${komaga(v)}%`, rida = (a = KUNI) => T.find(q => q[0] === a && q[1] === sugu && q[2] === vanus);
function naita() {
  const q = rida(), n = Math.round(q[3]), kes = SOOD.find(s => s[0] === sugu)[2], [alla, hea] = PIIR[vanus]; $('pealkiri').textContent = `${n} in 100 ${kes} sleep too little`; $('alapealkiri').textContent = `That is what ${vanus}-year-olds said in the ${KUNI} school year. By the study’s standard, under ${alla} hours on a school night is too little at this age.`;
  sisuks(`${valik('v', [11, 13, 15].map(v => [v, `Age ${v}`]), vanus, 'Age', true)}${valik('s', SOOD, sugu, 'Boys or girls', true)}<h2>How much do children sleep on school days? <small>School year ${KUNI}</small></h2>${faktid([[`Under ${alla} hours`, pros(q[3])], [`${hea} hours`, pros(q[4])], [`Over ${hea.split('–')[1]} hours`, pros(q[5])]])}<h2>How many children sleep too little? <small>By school year</small></h2>${seisuread(AASTAD.map(a => [rida(a)[3], a, pros(rida(a)[3]), a === KUNI]))}<p class="mut">The question was about sleep on school days. The limits for too little sleep come from the survey.</p>`);
  L?.nimi(`A house at night with a hundred windows. The light is on in ${n}: that is how many in 100 ${kes} sleep too little.`); L?.uuesti();
}
const AKEN = [];
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070b26', '#141c4c', '#2b2f6b']); const mx = r.x + r.w * .93, my = r.y + r.h * (m ? .09 : .1); hele(mx, my, m ? 46 : 120, '#fff3c4', .5); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(mx, my, m ? 13 : 34, 0, 7); c.fill(); c.fillStyle = '#0d1338'; c.beginPath(); c.arc(mx + (m ? 6 : 15), my - (m ? 4 : 9), m ? 11 : 29, 0, 7); c.fill();
  const y1 = r.y + r.h * (m ? .98 : .95), bh = r.h * (m ? .93 : .86), bw = Math.min(r.w * (m ? .76 : .7), bh * (m ? 1.15 : .95)), x0 = r.x + (r.w - bw) * (m ? .36 : .42), y0 = y1 - bh; c.fillStyle = '#0c1236'; for (let i = 0, x = 0; x < W + 60; i++, x += m ? 34 : 90) { const h = (m ? 20 : 80) * (.5 + i * .618 % 1); c.fillRect(x, y1 - h, m ? 30 : 80, h + 4); }
  const G = c.createLinearGradient(x0, 0, x0 + bw, 0); G.addColorStop(0, '#3a4279'); G.addColorStop(1, '#2a305f'); c.fillStyle = G; c.beginPath(); c.roundRect(x0, y0, bw, bh + 6, [bw * .015, bw * .015, 0, 0]); c.fill(); c.fillStyle = '#4a5390'; c.fillRect(x0 - bw * .012, y0 - bh * .012, bw * 1.024, bh * .02); const g = c.createLinearGradient(0, y1, 0, H); g.addColorStop(0, '#1a2150'); g.addColorStop(1, '#0c1130'); c.fillStyle = g; c.fillRect(0, y1, W, H); if (!T) return;
  const n = Math.round(rida()[3]), cw = bw * .95 / 10, ch = bh * .93 / 10, wx = cw * .62, wy = ch * .68; for (let i = 0; i < 100; i++) {
    const x = x0 + bw * .025 + cw * (i % 10 + .5) - wx / 2, y = y0 + bh * .04 + ch * ((i / 10 | 0) + .5) - wy / 2, u = lahene(AKEN, i, +(SADA[i] < n), .08); if (u > .05) hele(x + wx / 2, y + wy / 2, cw * .95, '#ffcf7a', .42 * u); c.fillStyle = segu('#141b46', '#ffd98a', u); c.beginPath(); c.roundRect(x, y, wx, wy, 2); c.fill();
    if (u > .5) { const px = x + wx * (.3 + .4 * (i * .618 % 1)); c.fillStyle = 'rgba(110,60,20,.85)'; c.beginPath(); c.arc(px, y + wy * .55, wy * .14, 0, 7); c.fill(); c.beginPath(); c.ellipse(px, y + wy, wx * .2, wy * .33, 0, Math.PI, 0); c.fill(); }
    else { c.fillStyle = 'rgba(120,134,200,.28)'; for (const [a, s] of [[x, 1], [x + wx, -1]]) { c.beginPath(); c.moveTo(a, y); c.lineTo(a + s * wx * .36, y); c.quadraticCurveTo(a + s * wx * .3, y + wy * .6, a + s * wx * .1, y + wy); c.lineTo(a, y + wy); c.fill(); } }
    c.strokeStyle = '#525b99'; c.lineWidth = m ? 1 : 2; c.strokeRect(x, y, wx, wy);
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('uni'); } catch (e) { return viga($('info'), e); }
  T = a.read; AASTAD = [...new Set(T.map(q => q[0]))].sort(); KUNI = AASTAD.at(-1); L = lava(joonista); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-v],[data-s]'); if (!b) return; if (b.dataset.v) vanus = +b.dataset.v; else sugu = b.dataset.s; naita(); };
})();
