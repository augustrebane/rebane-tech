// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Torm: tuule kiirus painutab puud ja tõstab katuse, mõõdupuul on rekordid. Fail torm.json (tooriistad/avaandmed/turva.py): read [jaam, tugevaim puhang m/s, päev, päevi aastas vähemalt 15 ja 20 m/s], paevi: päevi aastas vähemalt 0, 1 … 40 m/s
let D, v = 28, on = -1, L, riba; const nait = {}, REKORD = [48, 'Ruhnu', '1969-11-02'];      // Keskkonnaagentuuri rekordite nimekiri
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], NIMI = { 'Tallinn-Harku': 'Tallinn (Harku)', 'Tartu-Tõravere': 'Tartu (Tõravere)' }, jaam = n => NIMI[n] || n;
const MITMES = ['', 'one', 'two', 'three'], VARV = ['#9cc4ff', '#ffd76a', '#ff9a5c', '#ff5a46'], PIIR = [0, 15, 23, 30, 50];
/** Tuule nimi ja hoiatuse tase. */
const tuul = v => v >= 30 ? ['an exceptionally strong wind', 3] : v >= 23 ? ['a very strong wind', 2] : v >= 15 ? ['a strong wind', 1] : v < 1 ? ['calm', 0] : ['an ordinary wind', 0];
const vahe = () => `${D.aastad[0]}–${D.aastad[1]}`;
/** Kui sageli nii tugev puhang on: pealkirja teine pool. */
function sagedus() {
  const p = D.paevi[v] || 0, k = Math.round(p * 10); if (v < 1) return 'the tree and the windsock are still'; if (v < 8) return 'somewhere in Estonia it blows like this almost every day'; if (v > REKORD[0]) return 'a gust this strong has never been measured in Estonia';
  return p ? p < 1 ? `somewhere in Estonia it blew like this on ${k} ${k === 1 ? 'day' : 'days'} in ten years` : `somewhere in Estonia it blows like this on ${nf(Math.round(p))} ${Math.round(p) === 1 ? 'day' : 'days'} a year on average` : `no gust this strong was measured in ${vahe()}`;
}
function naita() {
  const [n, k] = tuul(v), J = D.read[on], paevi = p => p < 1 ? 'under 1' : nf(Math.round(p)), em = (i, t) => `<span><em style="--c:${VARV[i]}"></em>${t}</span>`;
  $('pealkiri').textContent = `${v} m/s is ${n}: ${sagedus()}`;
  $('alapealkiri').textContent = `That is ${nf(Math.round(v * 3.6))} km/h${k ? ` and a level ${MITMES[k]} warning` : ''}. Estonia’s record is 48 m/s, measured on Ruhnu on 2 November 1969.`;
  sisuks(`<p class="mut varvid">${em(1, 'strong, from 15 m/s')}${em(2, 'very strong, from 23 m/s')}${em(3, 'exceptionally strong, from 30 m/s')}</p><h2>Strongest gust at each station <small>Metres per second, since ${D.algus}</small></h2>${tulbaread(D.read.map((q, i) => [q[1], `<em style="--c:${VARV[tuul(q[1])[1]]}"></em>${jaam(q[0])}`, k1(q[1]), i]).sort((a, b) => b[0] - a[0]), 'j', on)}${J ? `<h2>${jaam(J[0])}</h2>${faktid([['Strongest gust', `${k1(J[1])} m/s, ${kp(J[2])}`], ['Days a year with at least 15 m/s', paevi(J[3])], ['Days a year with at least 20 m/s', paevi(J[4])]])}` : '<p class="mut">Tap a station to see when that gust was and on how many days a year the wind there is strong.</p>'}
    <h2>Which months are the stormiest?</h2><div id="kuud"></div><p class="mut">Days when a gust of at least 25 m/s was measured somewhere in Estonia, in total since ${D.algus}.</p><h2>The Rescue Board says</h2><p>During a storm “stay indoors”. “Keep away from fallen power lines.” If someone is in danger, call 112.</p><p class="mut">The warning levels are for gusts on land, and the picture is only an illustration. The ${REKORD[2].slice(0, 4)} gust is from the list of records; the station table starts in ${D.algus}, and old measurements are not fully comparable with new ones. Days were counted at ${D.jaamu} stations in ${vahe()}.</p>${v >= 8 && D.paevi[v] ? `<p class="mut">We count the days with a gust at least this strong.</p>` : ''}`);
  aastagraaf($('kuud'), { V: D.kuud, sildid: KUU, esile: D.kuud.indexOf(Math.max(...D.kuud)), nimi: 'Storm days by month', loe: v => v === 1 ? '1 day' : `${v} days` });
  L?.nimi(`A tree, a windsock and a house in a wind of ${v} m/s. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), T = t / 1000; if (!D) return taevas(0, ['#2b3f86', '#8fa8dc'], false); const V = lahene(nait, 'v', v), u = V / 50, r = vaba(), gy = r.y + r.h * (m ? .93 : .9), s = Math.min(r.w / 400, r.h / 262), lai2 = Math.max(1, r.w / s / 400 * .9), tume = Math.min(1, u * 1.5); if (Math.abs(V - v) > .02) L.uuesti();
  taevas(0, [segu('#2b3f86', '#14172e', tume), segu('#8fa8dc', '#434766', tume)], false);
  // Pilved
  for (let i = 0; i < 7; i++) { const x = (((i * .31 + T * (.004 + u * .09) * (1 + i % 3 * .3)) % 1.3) - .15) * W, y = r.y + r.h * (.06 + .2 * ((i * .618) % 1)), v = segu('#ffffff', '#5a5f7a', Math.min(1, u * 1.4)); c.globalAlpha = .35 + u * .35; for (const [a, b, k] of [[0, 0, 26], [-24, 6, 18], [25, 5, 20], [8, -10, 18]]) ovaal(x + a * s * (1 + u), y + b * s, k * s * (1 + u * .8), k * s * .62, 0, v); } c.globalAlpha = 1;
  nelik(-W, gy, W * 3, H * 2, '#22382f'); kuju('#2d4a3c', () => { c.moveTo(0, gy + 2); c.quadraticCurveTo(r.x + r.w * .4, gy - 16 * s, W, gy + 2); c.lineTo(W, gy + 12); c.lineTo(0, gy + 12); c.closePath(); });
  // Maja: üle 34 m/s kerkib katus
  const katus = Math.max(0, (V - 34) / 14); c.save(); c.translate(r.x + 262 * s * lai2 * (m ? 1 : 1.02), gy - 3 * s); c.scale(s, s); kast(-42, -56, 84, 56, 2, '#e9dcc4'); kast(-30, -42, 18, 18, 2, '#ffe08a'); kast(12, -42, 18, 18, 2, '#ffe08a'); kast(-8, -32, 16, 32, 2, '#7a4a3e'); c.translate(50, -54); c.rotate(Math.min(.6, katus * .5)); c.translate(-50 + katus * 14, 54 - katus * 8); kuju('#8c3f36', () => { c.moveTo(-52, -54); c.lineTo(-24, -90); c.lineTo(24, -90); c.lineTo(52, -54); c.closePath(); }); c.restore();
  // Puu paindub, alates 35 m/s murdub
  const b = Math.min(1, u * 1.25), o = T ? Math.sin(T * (3 + u * 8)) * (.02 + u * .05) : 0, murd = V > 34.5; c.save(); c.translate(r.x + (m ? 92 : 100) * s * lai2, gy - 4 * s); c.scale(s, s); if (murd) c.rotate(Math.min(1.25, (V - 34.5) * .16)); const tx = (b * 62 + o * 60) * (murd ? .4 : 1), ty = -104 + b * 20; triip('#5a3f2e', 9, () => { c.moveTo(0, 0); c.quadraticCurveTo(2, -50, tx * .55, ty * .72); });
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = (i % 4) * 9 + 6, k = 1 - u * .45; ovaal(tx * .62 + Math.cos(a) * q * 1.35 + b * i * 1.7 + (T ? Math.sin(T * (2 + u * 9) + i) * u * 3 : 0), ty * .86 + Math.sin(a) * q * .95 - 6, (21 - i * .5) * k * (1 + b * .35), (17 - i * .4) * k, b * .25, i % 3 ? '#3f7a4b' : '#569a5d'); } c.restore();
  // Tuulesukk
  c.save(); c.translate(r.x + 182 * s * lai2, gy - 3 * s); c.scale(s, s); triip('#c3cdea', 3, () => { c.moveTo(0, 0); c.lineTo(0, -96); }); c.translate(0, -94); c.rotate((1 - Math.min(1, V / 14)) * 1.35 + (T && V ? Math.sin(T * (5 + u * 14)) * .05 * Math.min(1, V / 4) : 0)); for (let i = 0; i < 5; i++) kuju(i % 2 ? '#fff' : '#ff6a3c', () => { const a = i * 10, q = 8 - i * .9, e = q - .9; c.moveTo(a, -q); c.lineTo(a + 10, -e); c.lineTo(a + 10, e); c.lineTo(a, q); c.closePath(); }); c.restore();
  // Lendavad lehed ja tuulejooned
  if (V > 6) for (let i = 0; i < 8 + u * 46; i++) { const x = (((i * .618 + T * (.03 + u * .75) * (1 + i % 5 * .12)) % 1.1) - .05) * W, y = r.y + r.h * (.22 + .72 * ((i * .754877) % 1)) + Math.sin(T * 3 + i) * 6 * s; if (i % 3) triip(`rgba(255,255,255,${.1 + u * .28})`, 1.2, () => { c.moveTo(x, y); c.lineTo(x - (14 + u * 95) * s, y); }); else ovaal(x, y, 4.4 * s, 2.1 * s, T * 5 + i, i % 2 ? '#d9a441' : '#7fae5b'); }
  // Mõõdupuu rekorditega
  const mk = r.x + r.w - (m ? 12 : 34), y0 = gy - 8 * s, y1 = r.y + (m ? 20 : 30), yv = q => y0 + (y1 - y0) * q / 50, w = m ? 9 : 14; kast(mk - w / 2 - 3, y1 - 6, w + 6, y0 - y1 + 12, w, 'rgba(11,15,45,.72)');
  VARV.forEach((q, i) => { const a = PIIR[i], b = PIIR[i + 1], e = Math.min(V, b); c.globalAlpha = .32; nelik(mk - w / 2, yv(b), w, yv(a) - yv(b), q); c.globalAlpha = 1; if (e > a) nelik(mk - w / 2, yv(e), w, yv(a) - yv(e), q); });
  const J = D.read[on], K = [REKORD, ...[...D.read].sort((a, b) => b[1] - a[1]).slice(0, m ? 1 : 3).map(q => [q[1], q[0], q[2]])], k = m ? 12 : 14; if (J && !K.some(q => q[1] === J[0])) K.push([J[1], J[0], J[2]]); let yk = -99;
  K.sort((a, b) => b[0] - a[0]).forEach(q => { const e = q[1] === J?.[0], y = yv(q[0]); ketas(mk, y, m ? 3 : 4.4, '#fff'); yk = Math.max(y + k * .35, yk + k * 1.25); silt(`${jaam(q[1])} ${q[2].slice(0, 4)}: ${k1(q[0])}`, mk - w / 2 - (m ? 6 : 10), yk, { k, j: 'right', p: e ? 800 : 650, s: '#14172e', v: e ? '#ffc79c' : '#fff' }); });
  const z = m ? 30 : 62, [n, tase] = tuul(Math.round(V)); silt(`${Math.round(V)} m/s`, r.x + (m ? 2 : 6), r.y + z * .86, { k: z, p: 800, j: 'left', s: '#14172e', l: 5 }); silt(n, r.x + (m ? 2 : 6), r.y + z * 1.36, { k: z * .42, p: 750, j: 'left', s: '#14172e', v: VARV[tase] });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('torm'); } catch (e) { return viga($('info'), e); }
  D = a; L = lava(joonista);
  riba = ajariba({ min: 0, max: 50, v, nimi: 'Wind speed', tekst: v => `${v} m/s`, margid: [0, 15, 23, 30, 50].map(v => [v, `${v}`]), mangi: 8, puhkab: v, muutus: x => { v = x; if (on >= 0 && v !== Math.floor(D.read[on][1])) on = -1; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; on = +b.dataset.j; riba.sea(Math.floor(D.read[on][1])); naita(); }; naita();
})();
