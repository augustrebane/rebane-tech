// Kui sageli hääletas iga kahe fraktsiooni enamus lõpphääletustel ühtemoodi. Joonisel on iga paar ühe ruuduna; valitud paari kohta on hääletused, kus enamused läksid lahku. Saadikute nimesid siin ei ole. Andmed ja enamuse reegel on failis yhis/saadikud.js
let D, R, F, A = null, B = null, koik = false, L, AASTA;      // A ja B: valitud fraktsioonid, suurem ees
const VALIK = ['poolt', 'vastu', 'erapooletu'], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, PAARID = {}, TOONID = ['#2b2f6c', '#4f59ac', '#98a4f0', '#eef0ff'];
/** Kahe fraktsiooni võrdlus: { koos: võrreldud hääletusi, sama: ühtemoodi, lahku: hääletused, kus enamused olid erinevad }. */
function paar(a, b) { return PAARID[[a.i, b.i].sort()] ??= R.reduce((q, _, i) => { const x = enamus(i, a.i), y = enamus(i, b.i); if (x < 0 || y < 0) return q; q.koos++; if (x === y) q.sama++; else q.lahku.push(i); return q; }, { koos: 0, sama: 0, lahku: [] }); }
const osa = q => q.koos ? q.sama === q.koos ? 100 : Math.min(99, Math.round(q.sama / q.koos * 100)) : 0, aar = Q => { const P = Q.filter(q => q.koos).map(osa); return [Math.min(...P), Math.max(...P)]; }, vahemik = Q => { const [a, b] = aar(Q); return a === b ? `${a}%` : `${a}–${b}%`; }, teised = f => F.filter(q => q !== f), voti = f => D.fraktsioonid[f.i][1];

function naita() {
  const valikud = valik('f', F.map(f => [f.i, f.n]), A && !B ? A.i : -1, 'Vali fraktsioon'); let html;
  if (B) {
    const q = paar(A, B), read = [...q.lahku].reverse().slice(0, koik ? 999 : 10); $('pealkiri').textContent = `${A.n} ja ${B.n} hääletasid ühtemoodi ${q.sama}\u00a0korral ${q.koos}-st`; $('alapealkiri').textContent = 'Arvestatud on hääletused, kus kummagi fraktsiooni hääletanud liikmetest üle poole andis sama hääle.';
    html = `${tagasiNool('Kõik fraktsioonid')}<h2>Millal enamused läksid lahku? <small>${q.lahku.length === 1 ? '1 hääletus' : `${q.lahku.length} hääletust, uuemad ees`}</small></h2>${read.length ? `<ul class="haaletused">${read.map(i => `<li><a href="${haaletuseLink(i)}"><span>${esc(lyhem(lihtne(R[i])[0], 90))}<small>${paev(R[i][0])}</small><small class="lahku">${[A, B].map(f => `<span>${MARK(enamus(i, f.i))}${f.n} ${VALIK[enamus(i, f.i)]}</span>`).join('')}</small></span></a></li>`).join('')}</ul>` : '<p class="mut">Nende enamused hääletasid iga kord ühtemoodi.</p>'}${read.length < q.lahku.length ? `<button type="button" class="nupp vaikne" data-koik="1">Näita kõiki ${q.lahku.length} hääletust</button>` : ''}`;
  } else {
    const Q = (A ? teised(A).map(f => paar(A, f)) : F.flatMap((a, i) => F.slice(i + 1).map(b => paar(a, b)))); $('pealkiri').textContent = A ? `${A.n} hääletasid teistega ühtemoodi ${vahemik(Q)} hääletustest` : `Kõige sarnasemad fraktsioonid hääletasid ühtemoodi ${aar(Q)[1]} korda sajast`; $('alapealkiri').textContent = A ? 'Arv sõltub sellest, millise fraktsiooniga võrrelda. Vajuta pildil ruudule ja näed kaht fraktsiooni lähemalt.' : `Kõige erinevamad ${aar(Q)[0]} korda sajast. Arvud on ${AASTA}. aasta kohta. Vajuta pildil ruudule ja näed, mis fraktsioonid need on.`;
    html = `<h2>Vali fraktsioon</h2>${valikud}${A ? `<h2>${A.n} ja teised <small>Kui sageli hääletasid enamused ühtemoodi</small></h2>${tulbaread(teised(A).map(f => { const q = paar(A, f); return [osa(q), f.n, `${osa(q)}%`, f.i]; }), 'p')}<p class="mut">Vajuta reale ja näed, millal enamused läksid lahku.</p>` : ''}<h2>Kohti Riigikogus <small>${paev(D.kuni, 'l')} ${AASTA}, kokku 101</small></h2>${faktid(HA.F.map(f => [f.n, `${f.kohti}`]))}<p class="mut">Fraktsioonis peab olema vähemalt viis saadikut, kes on valitud ühe erakonna nimekirjast. Fraktsioonita saadikuid me ei võrdle, sest nad ei ole üks rühm.</p>`;
  }
  sisuks(`${html}<p class="mut">Loeme ${AASTA}. aasta avalikke lõpphääletusi, neid oli ${R.length}. Võrdleme neid, kus kummagi fraktsiooni hääletanud liikmetest üle poole andis sama hääle.</p>`); L?.nimi(`Iga ruut on kaks fraktsiooni ja protsent näitab, kui sageli nende enamused ühtemoodi hääletasid. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Uus valik: mitte midagi, üks fraktsioon või kaks. */
function vali(a = null, b = null, kirja = true) { [A, B] = b ? [a, b].sort((x, y) => F.indexOf(x) - F.indexOf(y)) : [a, null]; koik = false; if (kirja) ajalukku(A ? '#' + encodeURIComponent([A, B].filter(Boolean).map(voti).join('|')) : location.pathname); naita(); document.querySelector('.sisu').scrollTop = 0; if (document.activeElement === document.body) fookusesse(); }

/* Joonis: kolmnurk, kus iga rida lõpeb fraktsiooni nimega ja sama nime alt algab tema veerg */
function kolmnurk() {
  const r = vaba(), m = MOB(), n = F.length, k = m ? 13 : 20, nimi = F.map(f => laius(f.n, k, 700) + (m ? 16 : 26)), all = m ? 24 : 54, v = m ? 3 : 6; let b = m ? 66 : 124; const lai = b => Math.max(...nimi.map((w, i) => i * b + w)); while (b > 30 && lai(b) > r.w) b--; const h = Math.min(m ? 50 : 88, (r.h - all) / n), x0 = r.x + (r.w - lai(b)) / 2, y0 = r.y + (r.h - all - h * n) / 2;
  return { b, h, k, v, all: y0 + h * n + (m ? 18 : 36), kesk: r.x + r.w / 2, N: F.map((f, i) => [f, x0 + i * b, y0 + i * h, nimi[i] - v, h - v]), O: F.flatMap((f, i) => F.slice(0, i).map((g, j) => [f, g, x0 + j * b, y0 + i * h, b - v, h - v])) };
}
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#1b2258', '#3a3f86']); if (!R) return; const { h, k, all, kesk, N, O } = kolmnurk(), nurk = m ? 9 : 14; hele(kesk, all - h * 3, Math.min(W, H) * .5, '#8ea3e6', .12);
  for (const [f, g, x, y, w, q] of O) { const p = paar(f, g), v = osa(p), sees = !A || (B ? (f === A || f === B) && (g === A || g === B) : f === A || g === A); c.globalAlpha = sees ? 1 : .38; kast(x, y, w, q, nurk, p.koos ? aste(TOONID, v / 100) : '#262d62'); kiri(p.koos ? `${v}%` : '–', x + w / 2, y + q / 2 + k * .36, k + (m ? 1 : 4), v >= 55 ? '#10143c' : '#fff', 800); if (B && sees) { c.strokeStyle = '#fff'; c.lineWidth = m ? 2.5 : 4; c.beginPath(); c.roundRect(x, y, w, q, nurk); c.stroke(); } }
  for (const [f, x, y, w, q] of N) { const on = f === A || f === B; c.globalAlpha = A && !on ? .6 : 1; kast(x, y, w, q, nurk, on ? '#f3f6ff' : 'rgba(16,22,58,.72)'); c.strokeStyle = 'rgba(223,230,245,.2)'; c.lineWidth = 1; c.stroke(); kiri(f.n, x + w / 2, y + q / 2 + k * .36, k, on ? '#151a3f' : '#f3f6ff', 700); }
  c.globalAlpha = 1; kiri('Ruut = kui sageli hääletati ühtemoodi', kesk, all, m ? 12 : 16, '#dfe6f5', 600);
}
function vajuta(x, y) { const { N, O, v } = kolmnurk(), sees = (a, b, w, h) => x >= a - v / 2 && x < a + w + v / 2 && y >= b - v / 2 && y < b + h + v / 2, o = O.find(q => sees(...q.slice(2))), n = N.find(q => sees(...q.slice(1))); if (o) vali(o[0], o[1]); else if (n) vali(n[0] === A && !B ? null : n[0]); else if (A) vali(); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { const H = await laeHaaled(); ({ D, R } = H); F = H.F.filter(f => !f.muud); } catch (e) { return viga($('info'), e); }
  AASTA = D.kuni.slice(0, 4); L = lava(joonista, { klops: vajuta }); L.osutab(true); const leitud = t => t.split('|').map(n => F.find(f => voti(f) === n)).filter(Boolean);
  $('info').onclick = e => { const b = e.target.closest('[data-f], [data-p], [data-koik], .tagasi'); if (!b) return; const f = F.find(f => f.i === +(b.dataset.f ?? b.dataset.p)); if (b.dataset.koik) { koik = true; return naita(); } if (b.dataset.p) return vali(A, f); vali(b.dataset.f && f !== A ? f : null); };
  ajalugu.on = true; ajalugu.taasta = t => { vali(...leitud(t).concat([null, null]).slice(0, 2), false); return true; }; ajalugu.taasta(kohaTunnus(location.hash));
})();
