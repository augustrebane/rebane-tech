// Mitu Riigikogu liiget 101-st hääletab lõpphääletusel: iga ring on üks koht, ilma nimede ja erakondadeta. Fail riigikogu.json (tooriistad/avaandmed/riik.py): [kuupäev, eelnõu nimi, nimi inglise keeles, [poolt, vastu, erapooletu, kohal, puudus], tulemuse põhjus 1–4]
let D, R, vaade = 'k', h, L, riba, KESK;      // KESK: aasta keskmine täisarvudes, kokku 101
const en = document.documentElement.lang === 'en', KOHTI = 101, VALIK = ['poolt', 'vastu', 'erapooletu', 'kohal, aga ei hääletanud', 'puudus'], VARV = ['#7fe0b8', '#ff8a66', '#c9a4ff', '#7486d6', '#39437f'], haali = s => s[0] + s[1] + s[2], pealkiri = q => en ? q[2] || `“${q[1]}”` : q[1], lyhem = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[ ,]+\S*$/, '') + ' …';
const KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUUL = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'], KUUST = ['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'], KUUNI = ['jaanuarini', 'veebruarini', 'märtsini', 'aprillini', 'maini', 'juunini', 'juulini', 'augustini', 'septembrini', 'oktoobrini', 'novembrini', 'detsembrini'];
const paev = (d, K = KUUD) => `${+d.slice(8)}.\u00a0${K[+d.slice(5, 7) - 1]}`, POHJUS = ['', 'Vastu võetud: poolt oli rohkem kui vastu.', 'Vastu võetud: poolt oli üle poole kõigist 101 saadikust.', 'Vastu ei võetud: vaja oli vähemalt 51 poolthäält.', 'Vastu ei võetud: poolt ei olnud rohkem kui vastu.'];
/** Osad täisarvudeks nii, et summa on täpselt `n`. */
const jaota = (V, n) => { const f = V.map(Math.floor); let j = n - f.reduce((a, b) => a + b, 0); V.map((v, i) => [v - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (j-- > 0) f[i]++; }); return f; };
function naita() {
  const kesk = vaade === 'k', s = kesk ? KESK : R[h][3], aasta = D.kuni.slice(0, 4), J = R.map(q => haali(q[3])), a = J.indexOf(Math.max(...J)), b = J.indexOf(Math.min(...J)), q = R[h]; $('ajad').hidden = kesk;
  $('pealkiri').textContent = kesk ? `Riigikogu lõpphääletusel andis hääle keskmiselt ${haali(KESK)} saadikut 101-st` : `Riigikogu lõpphääletusel ${paev(q[0], KUUL)} andis hääle ${haali(s)} saadikut 101-st`;
  $('alapealkiri').textContent = kesk ? `Arvesse läks ${R.length} avalikku lõpphääletust ${paev(D.algus, KUUST)} ${paev(D.kuni, KUUNI)} ${aasta}.` : `${lyhem(pealkiri(q), 190)}. ${POHJUS[q[4]]}`;
  sisuks(`${valik('v', [['k', 'Aasta keskmine'], ['h', 'Üks hääletus']], vaade, 'Mida pilt näitab')}<h2>${kesk ? 'Keskmiselt 101 saadikust' : '101 saadikust'}</h2>${faktid(VALIK.map((n, i) => [`<em style="--c:${VARV[i]}"></em>${n}`, `${s[i]}`]))}${kesk ? `<h2>Aasta jooksul</h2>${faktid([[`Kõige rohkem hääletajaid, ${paev(R[a][0])}`, `${J[a]}`], [`Kõige vähem hääletajaid, ${paev(R[b][0])}`, `${J[b]}`], ['Eelnõusid võeti vastu', `${R.filter(q => q[4] < 3).length} ${R.length}-st`]])}<p class="mut">Umbusaldushääletused on välja jäetud, neid oli ${D.umbusaldusi}.</p>`
    : `<h2>Eelmised ja järgmised, hääletajaid</h2><ul class="haaletused">${[0, 1, 2, 3, 4].map(k => piir(0, R.length - 5, h - 2) + 4 - k).map(i => `<li><button type="button" data-k="${i}" aria-pressed="${i === h}"><em style="--c:${R[i][4] < 3 ? '#7fe0b8' : '#8e97bd'}"></em><span>${esc(lyhem(pealkiri(R[i]), 62))}</span><b>${J[i]}</b></button></li>`).join('')}</ul><p class="mut"><em style="--c:#7fe0b8"></em>vastu võetud <em style="--c:#8e97bd"></em>vastu ei võetud</p>`}`);
  L?.nimi(`101 ringi poolkaares nagu saadikute kohad saalis, värv näitab, kuidas hääletati. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
/** 101 kohta kuues reas poolkaarel, vasakult paremale. */
function kohad() {
  const r = vaba(), m = MOB(), S = Math.min(r.w * (m ? .47 : .44), (r.h - (m ? 40 : 110)) * .95), cx = r.x + r.w / 2, cy = r.y + r.h / 2 + S * .5 - (m ? 4 : 20), read = Array.from({ length: 6 }, (_, i) => S * (.42 + .116 * i)), kokku = read.reduce((a, b) => a + b, 0), N = read.map(x => Math.round(KOHTI * x / kokku)); N[5] += KOHTI - N.reduce((a, b) => a + b, 0);
  return { cx, cy, S, P: read.flatMap((x, i) => Array.from({ length: N[i] }, (_, k) => { const u = k / (N[i] - 1), a = Math.PI * (1 + u); return [cx + Math.cos(a) * x, cy + Math.sin(a) * x, u, i]; })).sort((a, b) => a[2] - b[2] || a[3] - b[3]) };
}
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#1d1f52', '#3b3270']); if (!R) return; const { cx, cy, S, P } = kohad(), s = vaade === 'k' ? KESK : R[h][3], K = s.flatMap((n, k) => Array(n).fill(k)), y = cy + S * .055, d = S * .045; hele(cx, cy, S * 1.05, '#8ea3e6', .16);
  P.forEach(([x, y], i) => { const z = K[i]; if (z < 4) return ketas(x, y, d, VARV[z]); ketas(x, y, d, '#262d62'); c.strokeStyle = '#6470b4'; c.lineWidth = m ? 1.2 : 1.8; c.beginPath(); c.arc(x, y, d - .6, 0, 7); c.stroke(); });
  kiri(`${haali(s)}`, cx, cy - S * .06, S * .27, '#fff', 800); kiri('andis hääle', cx, y, Math.max(m ? 12 : 16, S * .062), '#c3cdea', 600); kiri(`1 ring = 1 saadik, ${vaade === 'k' ? `${D.kuni.slice(0, 4)}. aasta keskmine` : `${paev(R[h][0])} ${R[h][0].slice(0, 4)}`}`, cx, y + (m ? 24 : 40), m ? 12 : 16, '#dfe6f5', 600);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await andmed('riigikogu'); } catch (e) { return viga($('info'), e); }
  R = D.read; h = R.length - 1; const k = [0, 1, 2, 3, 4].map(i => R.reduce((s, q) => s + q[3][i], 0) / R.length), n = Math.round(haali(k)); KESK = [...jaota(k.slice(0, 3), n), ...jaota(k.slice(3), KOHTI - n)]; L = lava(joonista); const kuus = q => q[0].slice(5, 7), margid = ['01', '06', '10'].map(k => R.findIndex(q => kuus(q) === k)).filter(i => i >= 0);
  riba = ajariba({ min: 0, max: h, v: h, nimi: 'Lõpphääletus', tekst: v => `${paev(R[v][0])}, ${v + 1}. hääletus`, silt: v => paev(R[v][0]), margid: margid.map(i => [i, KUUD[+kuus(R[i]) - 1]]), muutus: v => { h = v; if (vaade === 'h') naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return riba.sea(+b.dataset.k); vaade = b.dataset.v; naita(); }; naita();
})();
