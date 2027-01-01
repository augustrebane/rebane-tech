// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahulolu oma eluga nullist kümneni: lugeja liugur ja Euroopa riikide keskmised. Andmed failist rahulolu.json (tooriistad/avaandmed/maailm.py)
let H1, EE, AASTA, KAHTLANE, UUS, j = 7, valitud = false, riik = 'FI', L, riba;      // H1: Map riik → keskmine hinne; EE: Eesti hinne aastate kaupa; valitud: kas lugeja on oma arvu juba valinud
const TOONID = [['#4661c4', '#2f479c'], ['#7e95dd', '#5a72c0'], ['#ffd27a', '#f0a63e'], ['#ffb35e', '#ef7d2c']], varv = (v, i) => aste(TOONID.map(q => q[i]), v / 10), TUME = '#1b1f4a', hinne = v => komakohaga(v);

function naita() {
  const e = H1.get('EE'), J = [...H1].sort((a, b) => b[1] - a[1]), N = new Set(['FI', 'EE', 'LV', 'LT', 'SE', 'DE', 'PL', ...J.filter(q => q[1] === J[0][1]).map(q => q[0]), J.at(-1)[0], riik]), nimed = K => K.map(k => RIIGID[k]).join(', '), A = Object.keys(EE);
  $('pealkiri').textContent = valitud ? `People in Estonia give their lives ${hinne(e)}, you give yours ${Math.abs(j - e) < .05 ? 'exactly the same' : j}` : `People in Estonia rate their satisfaction with life at ${hinne(e)} out of ten`;
  $('alapealkiri').textContent = '0 means “not at all satisfied” and 10 “completely satisfied”. Drag the slider to your number and see where other European countries stand.';
  sisuks(`<h2>How satisfied are people in different countries? <small>Average score from 0 to 10 in ${AASTA}</small></h2>${tulbaread(J.filter(q => N.has(q[0])).map(([k, v]) => [v, `<em style="--c:${k === 'EE' ? '#ff8a47' : k === riik ? '#7f97ea' : '#dfe6ff'}"></em>${RIIGID[k]}`, hinne(v), k]), 'k', riik)}${faktid([...[...new Set([A[0], ...A.filter(y => y === '2018'), A.at(-1)])].map(y => [`Estonia in ${y}`, hinne(EE[y])]), ...valitud ? [['Countries with an average above your number', `${J.filter(q => q[1] > j).length} of ${J.length}`]] : []])}<p class="mut">The picture shows ${J.length} European countries.${KAHTLANE.length ? ` Less certain figures: ${nimed(KAHTLANE)}.` : ''}${UUS.length ? ` Provisional figure: ${nimed(UUS)}.` : ''}</p>`);
  L.nimi(`A face and a dial from zero to ten. ${$('pealkiri').textContent}.`); L.uuesti();
}

/* Joonis */
/** Nägu, mille ilme sõltub hindest: u on −1 kuni 1. */
function nagu(x, y, q, v, u, pilk) {
  const g = c.createRadialGradient(x - q * .3, y - q * .35, q * .1, x, y, q); g.addColorStop(0, segu(varv(v, 0), '#ffffff', .35)); g.addColorStop(.6, varv(v, 0)); g.addColorStop(1, varv(v, 1)); ketas(x, y, q, g); c.strokeStyle = TUME; c.lineCap = 'round';
  for (const s of [-1, 1]) {
    const a = x + s * q * .34, b = y - q * .16, k = y - q * (.42 + Math.max(0, u) * .06); if (u > .75) { c.lineWidth = q * .085; c.beginPath(); c.arc(a, b + q * .06, q * .13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.fillStyle = TUME; c.beginPath(); c.ellipse(a, b, q * .085, q * .13 * pilk, 0, 0, 7); c.fill(); if (pilk === 1) ketas(a + q * .025, b - q * .05, q * .028, '#fff'); }
    c.lineWidth = q * .055; c.beginPath(); c.moveTo(a - q * .13, k); c.quadraticCurveTo(a, k - q * .05 * (u > 0 ? 1 : .3), a + q * .13, k); c.stroke();
  }
  const s = y + q * (.36 - .06 * u), w = q * (.3 + .12 * Math.abs(u)), h = q * (u < 0 ? .035 : .42) * u; c.lineWidth = q * .075; if (u <= .35) { c.beginPath(); c.moveTo(x - w, s + q * .06 - h * .4); c.quadraticCurveTo(x, s + q * .06 + h * 1.3, x + w, s + q * .06 - h * .4); c.stroke(); return; }
  c.fillStyle = TUME; c.beginPath(); c.moveTo(x - w, s - q * .06); c.quadraticCurveTo(x, s + h * 1.9, x + w, s - q * .06); c.quadraticCurveTo(x, s + q * .02, x - w, s - q * .06); c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8f8f'; c.beginPath(); c.ellipse(x, s + h * 1.05, w * .5, q * .16, 0, 0, 7); c.fill(); c.restore(); for (const i of [-1, 1]) ketas(x + i * q * .6, y + q * .16, q * .13, 'rgba(255,111,97,.35)');
}
function joonista(t) {
  const m = MOB(), r = vaba(), v = lahene(naita, 'v', valitud || !H1 ? j : H1.get('EE'), .16); taevas(t, ['#0c1238', '#212a6e', segu('#2a3a86', '#8a5f8f', v / 10)]); if (!H1) return;
  const x = r.x + r.w / 2, R = Math.min(r.w / 2 - (m ? 26 : 70), (r.h - (m ? 76 : 150)) / 1.6), y = r.y + R + (m ? 26 : 62), q = R * .6, nurk = h => Math.PI * (1.06 + .88 * h / 10), P = (h, d) => [x + Math.cos(nurk(h)) * d, y + Math.sin(nurk(h)) * d], sees = R - (m ? 12 : 21); hele(x, y, R * 1.15, varv(v, 0), .3);
  c.lineCap = 'butt'; c.lineWidth = m ? 9 : 16; for (let i = 0; i < 60; i++) { c.strokeStyle = varv(i / 6, 0); c.globalAlpha = i / 6 < v ? .95 : .28; c.beginPath(); c.arc(x, y, R, nurk(i / 6), nurk((i + 1) / 6) + .004); c.stroke(); } c.globalAlpha = 1; for (let i = 0; i < 11; i++) { const [a, b] = P(i, R + (m ? 15 : 27)), on = valitud && i === j; kiri(`${i}`, a, b + (m ? 4.5 : 7), on ? m ? 16 : 24 : m ? 13 : 17, on ? '#fff' : '#c3cdea', on ? 800 : 600); }
  // Üks täpp on üks riik; sama hindega riigid on üksteise taga
  const N = {}, kohad = [...H1].sort((a, b) => (b[0] === 'EE') - (a[0] === 'EE')).map(([k, h]) => { N[h] = (N[h] ?? -1) + 1; return [k, ...P(h, k === 'EE' ? R : sees - N[h] * (m ? 8 : 14))]; }); for (const [k, a, b] of kohad) if (k !== 'EE' && k !== riik) ketas(a, b, m ? 3.1 : 5.6, '#dfe6ff'); nagu(x, y, q, v, (v - 5) / 5, !rahulik.matches && t % 4200 < 130 ? .1 : 1);
  const tapp = (k, varv) => { const [, a, b] = kohad.find(q => q[0] === k); ketas(a, b, m ? 7 : 12, '#fff'); ketas(a, b, m ? 5 : 9, varv); }; if (riik !== 'EE') tapp(riik, '#5f79d8'); tapp('EE', '#ff7a30');
  const e = H1.get('EE'), k = m ? 15 : 22, T = `Estonia ${hinne(e)}`, w = laius(T, k, 800), [a, b] = P(e, R + (m ? 9 : 15)), [d, f] = P(e, R + (m ? 30 : 52)); c.strokeStyle = '#ffc39a'; c.lineWidth = m ? 1.5 : 2.2; c.beginPath(); c.moveTo(a, b); c.lineTo(d, f); c.stroke(); silt(T, Math.min(r.x + r.w - w / 2 - 2, d + w * .42), f - (m ? 5 : 8), { k, p: 800, s: '#141a45', v: '#ffc39a' });
  kiri(valitud ? `You: ${j}` : 'Drag and pick your number', x, y + q + (m ? 24 : 44), valitud ? m ? 20 : 32 : m ? 17 : 26, '#fff', 800); const kk = m ? 13 : 17, S = riik === 'EE' ? 'One dot is one country' : `${RIIGID[riik]} ${hinne(H1.get(riik))}. One dot is one country`, ty = y + q + (m ? 44 : 74), tx = riik === 'EE' ? 0 : m ? 8 : 12; if (tx) { const a = x - laius(S, kk, 650) / 2 - tx / 2; ketas(a, ty - kk * .35, m ? 6 : 9, '#fff'); ketas(a, ty - kk * .35, m ? 4.2 : 6.6, '#5f79d8'); } kiri(S, x + tx, ty, kk, '#dfe6ff', 650);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('rahulolu'); } catch (e) { return viga($('info'), e); }
  H1 = new Map(a.read); EE = a.ee; AASTA = a.kuni; KAHTLANE = a.u; UUS = a.p; L = lava(joonista);
  riba = ajariba({ min: 0, max: 10, v: j, nimi: 'How satisfied you are with your life, from zero to ten', tekst: v => valitud ? `${v}` : 'pick a number', margid: [[0, '0'], [10, '10']], muutus: v => { j = v; naita(); } }); naita();
  for (const n of ['input', 'click']) $('ajad').addEventListener(n, () => { if (valitud) return; valitud = true; riba.sea(riba.v()); }, true);      // ka siis, kui inimene puudutab nuppu seal, kus see juba on
  ajalugu.lisa.k = [() => riik, k => { riik = k; naita(); }]; $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { riik = b.dataset.k; naita(); } };
})();
