// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Võõrkeeled põhikooli vanemas astmes jutumullidena. Fail keeled.json (tooriistad/avaandmed/kool.py)
let T, A0, A1, aasta, maa = 'EE', keel = null, riba, L, S = []; const MULL = {};
// Kood: [nimi, tervitus, värv]
const KEEL = { ENG: ['English', 'Hello!', '#7fb2ec'], RUS: ['Russian', 'Привет!', '#f0a068'], GER: ['German', 'Hallo!', '#e9c46a'], FRE: ['French', 'Salut!', '#b58be0'], SPA: ['Spanish', '¡Hola!', '#e07a94'], FIN: ['Finnish', 'Moi!', '#63b7a4'], SWE: ['Swedish', 'Hej!', '#a7c66b'] };
const MAA = { EE: ['Estonia', 'Estonia'], LV: ['Latvia', 'Latvia'], LT: ['Lithuania', 'Lithuania'], FI: ['Finland', 'Finland'], SE: ['Sweden', 'Sweden'], EU27_2020: ['European Union', 'the European Union'] }, OMA = { FI: 'FIN', SE: 'SWE' };
const oppeaasta = y => `${y - 1}/${String(y).slice(2)}`, suur = s => s[0].toUpperCase() + s.slice(1), opilast = v => v < 1 ? 'Fewer than 1 student in 100 learns' : Math.round(v) === 1 ? '1 student in 100 learns' : `${Math.round(v)} students in 100 learn`, arv = v => v < 1 ? nf(v, 1) : `${Math.round(v)}`;
function naita() {
  const [R, M] = T[maa], viim = Math.max(...R.ENG.map((v, i) => v === null ? 0 : i)), vana = aasta - A0 > viim, i = Math.min(aasta - A0, viim), y = A0 + i;
  S = Object.keys(KEEL).filter(k => k !== OMA[maa] && R[k][i] >= .05).map(k => [k, R[k][i]]).sort((a, b) => b[1] - a[1]); if (!S.some(q => q[0] === keel)) keel = null;
  const [a, b] = S, on = S.find(q => q[0] === keel), v0 = on && R[keel][0];
  $('pealkiri').textContent = on ? `${opilast(on[1])} ${KEEL[keel][0]}` : `${opilast(a[1])} ${KEEL[a[0]][0]} and ${b[1] < 1 ? 'fewer than 1 learns' : Math.round(b[1]) === 1 ? '1 learns' : `${Math.round(b[1])} learn`} ${KEEL[b[0]][0]}`;
  $('alapealkiri').textContent = `These are ${maa === 'EE' ? 'students in grades 7–9' : 'lower secondary school students'} in ${MAA[maa][1]} in the ${oppeaasta(y)} school year.${vana ? ' There is no newer figure yet.' : ''}${on && v0 !== null && y > A0 ? ` In ${oppeaasta(A0)} it was ${v0 < 1 ? 'fewer than 1' : Math.round(v0)} in 100.` : ''}`;
  const mark = [maa === 'FI' && (!keel || keel === 'SWE') && 'Swedish is the second official language of Finland.', maa === 'FI' && 'Students who learn Finnish in Swedish-language schools are not included.', maa === 'EE' && 'Estonian as a second language is not included.', M.length && `Eurostat notes that since ${oppeaasta(M[0])} students in ${MAA[maa][1]} have been counted differently. Be careful when comparing these figures with earlier ones.`].filter(Boolean).join(' ');
  sisuks(`${valik('m', Object.keys(MAA).map(k => [k, MAA[k][0]]), maa, 'Country')}<h2>Which languages do students learn? <small>Students out of every 100 who learn the language</small></h2>${tulbaread(S.map(([k, v]) => [v, `<em style="--c:${KEEL[k][2]}"></em>${KEEL[k][0]}`, arv(v), k]), 'k', keel)}<p class="mut">Tap a speech bubble or a row to see one language on its own.${mark ? ` ${mark}` : ''}</p>`);
  L?.nimi(`Speech bubbles in different languages. ${S.map(([k, v]) => `${KEEL[k][0]}: ${arv(v)}`).join(', ')}.`); L?.uuesti();
}
const KIRI = (k, p = 800) => `${p} ${k}px Bricolage, system-ui, "Segoe UI", Roboto, "Noto Sans", sans-serif`;     // kirillitsa ei ole lehe oma kirjas
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#131a4a', '#3a3576', '#7a4f7e']); if (!S.length) return; const K = Math.sqrt(r.w * r.h / (m ? 5.2 : 5.6) / S.reduce((s, q) => s + q[1], 0)), esi = keel ? [keel] : S.slice(0, 2).map(q => q[0]);
  // Uus mull alustab oma kohalt; mullid tõukavad üksteist ja tulevad keskele kokku
  S.forEach(([k, v], i) => { const b = MULL[k] ??= { x: r.x + r.w * [.34, .68, .2, .8, .12, .9, .5][i], y: r.y + r.h * [.3, .68, .82, .16, .6, .4, .9][i], r: 1 }; lahene(b, 'r', Math.max(m ? 22 : 26, K * Math.sqrt(v)), .1); }); for (const k in MULL) if (!S.some(q => q[0] === k)) delete MULL[k];
  const E = Object.values(MULL); for (let z = rahulik.matches ? 60 : 3; z > 0; z--) {
    for (const b of E) { b.x += (r.x + r.w / 2 - b.x) * .003; b.y += (r.y + r.h / 2 - b.y) * .003; }
    for (const a of E) for (const b of E) { if (a === b) continue; const dx = b.x - a.x || 1, dy = (b.y - a.y || 1) * 1.22, d = Math.hypot(dx, dy), q = (a.r + b.r) * 1.06; if (d < q) { const p = (q - d) / d * .5, u = b.r**2 / (a.r**2 + b.r**2); a.x -= dx * p * u; a.y -= dy * p * u * .8; b.x += dx * p * (1 - u); b.y += dy * p * (1 - u) * .8; } }
    for (const b of E) { b.x = piir(r.x + b.r, r.x + r.w - b.r, b.x); b.y = piir(r.y + b.r * .78, r.y + r.h - b.r * 1.05, b.y); }
  }
  for (const [k, v] of S) {
    const b = MULL[k], q = b.r, y = b.y + Math.sin(t / 1300 + q) * (t ? 2 : 0), w = q * 1.94, h = q * 1.44, on = esi.includes(k), sg = b.x < r.x + r.w / 2 ? -1 : 1, varv = on ? KEEL[k][2] : segu(KEEL[k][2], '#2b2f68', .42), kiri = on ? '#1a1d45' : '#fff';
    c.save(); c.shadowColor = 'rgba(8,10,40,.45)'; c.shadowBlur = m ? 8 : 20; c.shadowOffsetY = m ? 3 : 8; kast(b.x - w / 2, y - h / 2, w, h, q * .42, varv); c.shadowColor = 'transparent'; c.beginPath(); c.moveTo(b.x + sg * w * .14, y + h / 2 - 1); c.lineTo(b.x + sg * w * .36, y + h / 2 + q * .3); c.lineTo(b.x + sg * w * .36, y + h / 2 - q * .3); c.fill(); c.restore();
    c.fillStyle = kiri; c.textAlign = 'center'; let s = Math.max(11, q * .52); for (c.font = KIRI(s); s > 11 && c.measureText(KEEL[k][1]).width > w * .84; c.font = KIRI(s)) s *= .97; const pikk = q > (m ? 26 : 40); c.fillText(KEEL[k][1], b.x, y + s * (pikk ? .05 : .34)); if (pikk) { const s2 = Math.max(m ? 11 : 12, q * .19); c.font = KIRI(s2, 700); c.fillText(`${KEEL[k][0]} ${arv(v)}`, b.x, y + s * .05 + s2 * 1.45); } c.textAlign = 'left';
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('keeled'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read.map(([k, R, M]) => [k, [R, M]])); A0 = a.algus; aasta = A1 = +a.kuni; const mis = (x, y) => Object.keys(MULL).find(k => { const b = MULL[k]; return b.r > 5 && Math.abs(x - b.x) < b.r && Math.abs(y - b.y) < b.r * .8; }), vali = k => { keel = k === keel ? null : k; naita(); };
  L = lava(joonista, { klops: (x, y) => { const k = mis(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY))); const n = A1 - A0;
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'School year', tekst: oppeaasta, margid: [A0, A0 + Math.round(n / 2), A1].map(v => [v, oppeaasta(v)]), mangi: 1.4, muutus: v => { aasta = v; naita(); } }); naita();
  ajalugu.lisa.k = [() => keel, k => { if (k !== (keel ?? '')) vali(k || keel); }]; $('info').onclick = e => { const b = e.target.closest('[data-m], [data-k]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); maa = b.dataset.m; keel = null; naita(); };
})();
