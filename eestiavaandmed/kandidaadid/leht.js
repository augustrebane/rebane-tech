// Riigikogu kandidaadid: kõik seisavad vanuse järgi ühes pikas järjekorras lossi ukse taga. Fail kandidaadid.json (tooriistad/avaandmed/valimine.py), rida on [vanus valimispäeval, kas naine, ringkond, kas osutus valituks], nooremad ees. Nimed on eraldi failis kandidaadinimed.json, mis tekib siis, kui 2027. aasta ametlik nimekiri on avaldatud: [nimi, number, erakond, ringkond]; vanust seal ei ole
let D, K, ryhm = 'k', ringkond = 0, L, LABI, N = null, avatud = -1, kes = null, kirjuta;      // LABI: valimised on läbi ja valitud on teada
const RYHM = { k: ['Kõik', () => true], n: ['Naised', q => q[1]], a: ['Alla 35', q => q[0] < 35], y: ['65+', q => q[0] > 64], e: ['Valiti', q => q[3]] };
const siin = q => !ringkond || q[2] === ringkond, valitud = q => !kes && siin(q) && RYHM[ryhm][1](q), kesk = Q => k1(Q.reduce((s, q) => s + q[0], 0) / Q.length);
/** Nimed erakondade kaupa: erakonnad tähestiku, inimesed ametliku numbri järjekorras. */
const erakond = i => esc(N.erakonnad[i] || 'Üksikkandidaadid'), kohake = r => `ringkond nr ${r}, ${RINGKOND[r - 1]}`, numbriread = Q => `<ul class="numbriread">${Q.map(q => `<li${q === kes ? ' class="on"' : ''}><b>${q[1]}</b><span>${esc(q[0])}</span></li>`).join('')}</ul>`;
function nimekiri() {
  const V = N.read.filter(q => !ringkond || q[3] === ringkond), rida = i => { const Q = V.filter(q => q[2] === i); return Q.length ? `<li><button type="button" data-e="${i}" aria-expanded="${avatud === i}"><span>${erakond(i)}</span><b>${Q.length}</b></button>${avatud !== i ? '' : ringkond ? numbriread(Q) : [...new Set(Q.map(q => q[3]))].sort((a, b) => a - b).map(r => `<h3>${r}. ${RINGKOND[r - 1]}</h3>${numbriread(Q.filter(q => q[3] === r))}`).join('')}</li>` : ''; };
  return `<h2>Kandidaadid nimepidi <small>Vajuta erakonnale. Nime ees on kandidaadi number. Vajuta tähele ja erakond tuleb ette.</small></h2><ul class="voldik">${Lemmikud.ette(N.erakonnad.map((_, i) => i), i => N.erakonnad[i] || '').map(rida).join('')}</ul>`;
}
/** Otsing nime või numbri järgi. */
function leia(t) {
  const Q = lame(t).split(/[ -]/).filter(Boolean), A = N.read.filter(q => /^\d+$/.test(t.trim()) ? String(q[1]) === t.trim() : Q.every(s => lame(q[0]).split(/[ -]/).some(n => n.startsWith(s)))).slice(0, 8).map(q => ({ t: q[0], pikk: `Nr ${q[1]}, ${N.erakonnad[q[2]] || 'üksikkandidaat'}, ${kohake(q[3])}`, q })); if (!A.length) A.teade = 'Sellist kandidaati ametlikus nimekirjas ei ole. Kontrolli kirjapilti.'; return A;
}
function kandidaat() {
  $('pealkiri').textContent = kes[0]; $('alapealkiri').textContent = `${LABI ? 'Kandideeris' : 'Kandideerib'} ${D.aasta}. aastal Riigikokku.`;
  sisuks(`${tagasiNool('Kõik kandidaadid')}${faktid([['Number', kes[1]], ['Erakond', esc(N.erakonnad[kes[2]] || 'üksikkandidaat')], ['Ringkond', kes[3]]])}${Minu.nupp('p', `k:${kes[1]}`)}${vordleNupp(`kandidaat=${kes[1]}`, 'Võrdle teise kandidaadiga')}<h2>${erakond(kes[2])} <small>Kandidaadid ringkonnas nr ${kes[3]}, ${RINGKOND[kes[3] - 1]}</small></h2>${numbriread(N.read.filter(q => q[2] === kes[2] && q[3] === kes[3]))}`);
}
function naita() {
  const R = K.filter(siin), Q = R.filter(RYHM[ryhm][1]), n = Q.length, s = R.length, p = Math.round(n / s * 100), kohti = ringkond ? D.kohti[ringkond - 1] : 101, oli = LABI ? 'oli' : 'on', kus = ringkond ? `Ringkond nr ${ringkond}, ${RINGKOND[ringkond - 1]}` : 'Kogu Eesti', valimised = `${D.aasta}. aasta Riigikogu valimistel`;
  $('pealkiri').textContent = ryhm === 'n' ? `Naisi ${oli} sajast kandidaadist ${p}` : ryhm === 'a' ? `Alla 35-aastaseid ${oli} sajast kandidaadist ${p}` : ryhm === 'y' ? `65-aastaseid ja vanemaid ${oli} sajast kandidaadist ${p}` : ryhm === 'e' ? `Riigikokku valiti ${n} inimest` : `Kandidaate ${oli} ${s}`;
  $('alapealkiri').textContent = `${kus}. ${ryhm === 'k' ? `Nii palju inimesi ${LABI ? 'kandideeris' : 'kandideerib'} ${valimised}.` : ryhm === 'e' ? `Kandidaate oli ${valimised} ${s}. Valitute keskmine vanus oli ${kesk(Q)} aastat.` : `Neid ${oli} ${valimised} ${n}, kandidaate kokku ${s}.`}`;
  sisuks(`${valik('v', Object.entries(RYHM).filter(([k]) => k !== 'e' || LABI).map(([k, V]) => [k, V[0]]), ryhm, 'Kes on oranžid', true)}${ringkonnavalik(ringkond, 'Kogu Eesti')}<h2>${ringkond ? `${ringkond}. ${RINGKOND[ringkond - 1]}` : 'Kogu Eesti'} <small>${D.aasta}. aasta kandidaadid</small></h2>${faktid([['Kandidaate ühe koha kohta', k1(s / kohti)], ['Keskmine vanus', `${kesk(R)} aastat`], ['Noorim ja vanim', `${R[0][0]} ja ${R.at(-1)[0]} aastat`], ['Naisi', nf(R.filter(q => q[1]).length)], ['Mehi', nf(R.filter(q => !q[1]).length)]])}${D.aasta === 2023 ? '<p><b>2027. aasta kandidaadid</b> selguvad hiljemalt 26. jaanuaril. Pärast seda vahetuvad siin arvud ise ja lisanduvad nimed.</p>' : ''}${N ? nimekiri() : ''}`); if (kes) kandidaat(); else if (N) Lemmikud.tahed($('info').querySelectorAll('[data-e]'), b => N.erakonnad[+b.dataset.e]);
  L?.nimi(`${K.length} väikest inimest seisab vanuse järgi järjekorras lossi ukse taga, oranžid on valitud rühm. ${$('pealkiri').textContent}. ${kus}.`); L?.uuesti();
}

/* Joonis */
function uks(x, y, w, h) {
  const m = MOB(), kaar = (a, b, r) => { c.beginPath(); c.moveTo(x + w * a, y); c.lineTo(x + w * a, y - h * b); c.arc(x + w * .5, y - h * b, w * r, Math.PI, 0); c.lineTo(x + w * (1 - a), y); c.fill(); }, g = c.createLinearGradient(0, y - h * .7, 0, y);
  kast(x, y - h, w, h, 3, '#a85f77'); kast(x - 2, y - h - (m ? 5 : 9), w + 4, m ? 6 : 11, 2, '#d9a7b4'); c.fillStyle = '#3a2140'; kaar(.24, .5, .26); g.addColorStop(0, '#ffe2a8'); g.addColorStop(1, '#ff9a5c'); c.fillStyle = g; kaar(.3, .48, .2);
}
function joonista(t) {
  const m = MOB(), r = vaba(), N = K.length, uw = m ? 46 : 110, uh = m ? 58 : 130; taevas(t, ['#0a0e2b', '#191d4c', '#2c2b62']);
  // Rada: rida paremale, rida tagasi; esimesed read algavad ukse kõrvalt
  const p = Math.sqrt((r.w * r.h - uw * uh * 1.15) / N / 1.5) * .985, py = p * 1.5, tulpi = Math.floor(r.w / p), a = Math.ceil((uw + 4) / p), b = Math.ceil(uh / py), P = []; for (let y = 0; P.length < N; y++) { const Q = []; for (let x = y < b ? a : 0; x < tulpi; x++) Q.push([r.x + (x + .5) * p, r.y + (y + .86) * py]); if (y % 2) Q.reverse(); P.push(...Q); }
  kihis([ryhm, ringkond, !kes, r.x | 0, r.y | 0, r.w | 0, r.h | 0].join(), () => {
    uks(r.x, r.y + uh * 1.02, uw, uh);
    K.forEach((q, i) => { const [x, y] = P[i], on = valitud(q), s = p * .92, g = (i * 7919 % 10) / 10 - .5; c.globalAlpha = on ? 1 : .42; c.fillStyle = on ? '#ff9a5c' : '#7383c9'; c.beginPath(); c.roundRect(x - s * .36, y - s * .62, s * .72, s * .78, [s * .34, s * .34, 1, 1]); c.fill(); ketas(x + g * s * .08, y - s * .84, s * .27, on ? '#ffe3cc' : '#a7b3e6'); }); c.globalAlpha = 1;
  });
  // Vanuse silt on seal, kus algab uus kümnend
  for (const v of [30, 40, 50, 60, 70]) { const i = K.findIndex(q => q[0] >= v); if (i < 0) continue; const [x, y] = P[i], T = `${v} a`, k = m ? 12 : 18, w = laius(T, k, 800) + (m ? 10 : 16), h = m ? 17 : 27, X = piir(r.x, r.x + r.w - w, x - w / 2), Y = X < r.x + uw && y - p * 1.15 - h < r.y + uh * 1.04 ? y + 2 : y - p * 1.15 - h; kast(X, Y, w, h, m ? 6 : 9, 'rgba(16,22,58,.94)'); c.strokeStyle = 'rgba(223,230,245,.35)'; c.lineWidth = 1; c.stroke(); kiri(T, X + w / 2, Y + h * .74, k, '#fff', 800); }
}
/** Jagamispildil ja esilehe plaadil on naised oranžid: nii on näha, et rühma saab valida. */
window.pildiks = async () => { while (!L) await new Promise(r => setTimeout(r, 50)); ryhm = 'n'; L.uuesti(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await andmed('kandidaadid'); } catch (e) { return viga($('info'), e); }
  if (D.aasta >= 2027) try { N = await andmed('kandidaadinimed'); } catch { /* arvud on olemas, nimed tulevad järgmisel korral */ }
  Lemmikud.kuula(naita); if (N) kirjuta = loendiotsing('nimeotsi', 'Otsi kandidaati', 'Kandidaadi nimi või number', leia, ({ q }) => { kes = q; naita(); document.querySelector('.sisu').scrollTop = 0; }, () => { kes = null; naita(); });
  K = D.read; LABI = K.some(q => q[3]); L = lava(joonista); $('info').onclick = e => { const b = e.target.closest('[data-v], [data-e], .tagasi'); if (!b) return; if (b.dataset.v) ryhm = b.dataset.v; else if (b.dataset.e) avatud = avatud === +b.dataset.e ? -1 : +b.dataset.e; else { kes = null; kirjuta(''); } naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'ringkond') { ringkond = +e.target.value; naita(); } }); naita();
})();
