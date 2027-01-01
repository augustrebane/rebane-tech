// Kehtivad seadused raamaturiiulil: raamatu paksus on seaduse pikkus sõnades, värv muudatuste arv. Fail seadused.json (tooriistad/avaandmed/riik.py): [number, nimi, nimi inglise keeles, sõnu, paragrahve, muudetud mitu korda, vastu võetud, viimati muudetud]
let S, D, KOKKU, ENIM, JARK, jark = 's', on = null, L, kirjuta;      // S: seadused { n: nimi, s: sõnu, m: muudetud, a: vastu võetud, v: viimati muudetud }
const en = document.documentElement.lang === 'en', SONU_MINUTIS = 200, varv = m => aste(['#6d7fc9', '#9c8bd0', '#d58b9a', '#ff9a5c', '#ffcf6b'], Math.sqrt(m / ENIM)), korda = n => n === 1 ? '1 kord' : `${n} korda`;
const lugemisaeg = s => { const m = s / SONU_MINUTIS, h = Math.round(m / 60); return m < 1 ? 'alla minuti' : m < 60 ? Math.round(m) === 1 ? 'umbes 1 minut' : `umbes ${Math.round(m)} minutit` : h === 1 ? 'umbes 1 tund' : `umbes ${h} tundi`; };
const JARJEST = { s: { nupp: 'Pikimad', pealkiri: 'Pikimad seadused <small>Sõnade arv</small>', arv: q => nf(q.s), vordle: (a, b) => b.s - a.s }, m: { nupp: 'Enim muudetud', pealkiri: 'Enim muudetud seadused', arv: q => korda(q.m), vordle: (a, b) => b.m - a.m || b.s - a.s }, a: { nupp: 'Vanimad', pealkiri: 'Vanimad kehtivad seadused <small>Vastuvõtmise aasta</small>', arv: q => `${q.a}`, vordle: (a, b) => a.a - b.a || b.s - a.s } };
function naita() {
  const J = JARK[jark], esi = J[0], y = Math.max(...S.map(q => q.v || 0)), V = JARJEST[jark];
  if (on) { $('pealkiri').textContent = `${on.n}: ${nf(on.s)} sõna`; $('alapealkiri').textContent = `Vastu võetud ${on.a}. aastal. ${on.m ? `Muudetud ${korda(on.m)}${on.v ? `, viimati ${on.v}. aastal` : ''}` : 'Ei ole kordagi muudetud'}. Läbilugemiseks kulub ${lugemisaeg(on.s)}.`; }
  else if (jark === 's') { $('pealkiri').textContent = `Eestis kehtib ${S.length} seadust, kokku umbes ${k1(KOKKU / 1e6)} miljonit sõna`; $('alapealkiri').textContent = `Kes loeks ${SONU_MINUTIS} sõna minutis ja 8 tundi päevas, saaks kõik läbi ${Math.round(KOKKU / SONU_MINUTIS / 60 / 8)} tööpäevaga. Andmed on seisuga ${kp(D.kuni)}.`; }
  else if (jark === 'm') { $('pealkiri').textContent = `Enim on muudetud ${esi.n[0].toLowerCase()}${esi.n.slice(1).replace(/seadus$/, 'seadust').replace(/seadustik$/, 'seadustikku')}: ${korda(esi.m)}`; $('alapealkiri').textContent = `${y}. aastal on muudetud ${S.filter(q => q.v === y).length} seadust ${S.length}-st. Kordagi ei ole muudetud ${S.filter(q => !q.m).length} seadust.`; }
  else { $('pealkiri').textContent = `Vanimad kehtivad seadused võeti vastu ${esi.a}. aastal`; $('alapealkiri').textContent = `Praegu kehtivatest seadustest ${S.filter(q => q.a < 2000).length} võeti vastu 1990. aastatel.`; }
  sisuks(`${on ? tagasiNool('Kõik seadused') : ''}${valik('v', Object.entries(JARJEST).map(([k, q]) => [k, q.nupp]), jark, 'Mis järjekorras raamatud on', true)}<h2>${V.pealkiri}</h2>${tulbaread(J.slice(0, 5).map(q => [jark === 's' ? q.s : jark === 'm' ? q.m : 1, q.n, V.arv(q), q.i]), 'k', on ? on.i : -1)}<p class="mut">Vajuta raamatule ja näed, mis seadus see on. Raamatu värv näitab, mitu korda on seadust muudetud: sinisest (muutmata) kollaseni (${korda(ENIM)}).</p><p class="mut">Lisaks kehtib ${nf(D.valis)} seadust, millega Eesti on heaks kiitnud välislepinguid. Neid riiulil ei ole.</p>`);
  L?.nimi(`Raamaturiiul, iga raamat on üks seadus. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const vali = q => { on = q === on ? null : q; kirjuta(on ? on.n : ''); naita(); };
/** Otsing: sõnade järjekord ei loe, ees on seadused, mille nimi või mõni sõna algab otsitud sõnaga. */
function leia(s) {
  const O = norm(s).split(' ').filter(Boolean), algab = n => n.startsWith(O[0]) * 2 + ` ${n}`.includes(` ${O[0]}`); const R = O.length ? S.map(q => [q, norm(q.n)]).filter(([, n]) => O.every(o => n.includes(o))).sort((a, b) => algab(b[1]) - algab(a[1]) || a[1].length - b[1].length).slice(0, 7).map(([q]) => ({ t: q.n, pikk: `${nf(q.s)} sõna`, q })) : [];
  if (!R.length) R.teade = 'Sellist seadust ei leidnud. Proovi üht lühemat sõna.'; return R;
}
/* Joonis */
let RIIUL;
/** Raamatute kohad: [seadus, riiul, x, paksus]. Paksuse mõõt on suurim, millega kõik raamatud riiulitele ära mahuvad. */
function riiul() {
  const r = vaba(), m = MOB(), tunnus = [jark, r.x | 0, r.y | 0, r.w | 0, r.h | 0].join(); if (RIIUL?.tunnus === tunnus) return RIIUL; const x0 = r.x + (m ? 4 : 16), w = r.w - (m ? 8 : 32), n = m ? 6 : piir(5, 7, r.h / 112 | 0), ohim = m ? 1.7 : 2.4, vahe = m ? .7 : 1;
  const laota = f => { let j = 0, x = 0; const O = []; for (const q of JARK[jark]) { const b = Math.max(ohim, q.s * f); if (x + b > w) { j++; x = 0; } O.push([q, j, x, b]); x += b + vahe; } return O; }; let a = 1e-6, b = .02; for (let k = 0; k < 40; k++) { const f = (a + b) / 2; if (laota(f).at(-1)[1] < n) a = f; else b = f; }
  return RIIUL = { tunnus, O: laota(a), h: (r.h - (m ? 6 : 20)) / n, n, x0, w, y0: r.y + (m ? 2 : 10) };
}
/** Nimi raamatu seljal kuni kolmel real: sõnad jagame nii, et kiri oleks võimalikult suur. */
function selg(q, b, k, paks) {
  const S = q.n.split(' '); let parim = { f: 0, R: [] };
  for (const n of [1, 2, 3].filter(n => n <= S.length)) { const l = Math.max(laius(q.n, paks) / n, ...S.map(s => laius(s, paks))) * 1.02, R = []; for (const s of S) if (R.length && laius(`${R.at(-1)} ${s}`, paks) <= l * (n > 1 ? 1.15 : 9)) R.push(`${R.pop()} ${s}`); else R.push(s); if (R.length > 3) continue; const f = Math.min(paks, b * .66 / (1 + (R.length - 1) * 1.12), paks * k * .74 / Math.max(...R.map(s => laius(s, paks)))); if (f > parim.f + .4) parim = { f, R }; }
  return parim;
}
function joonista() {
  const m = MOB(); taevas(0, ['#0b0f2d', '#17193f', '#2a2352']); if (!S) return; const { O, h, n, x0, w, y0 } = riiul(), serv = m ? 4 : 14, laud = m ? 3 : 5, paks = m ? 9 : 13; kast(x0 - serv, y0 - (m ? 4 : 12), w + serv * 2, n * h + (m ? 8 : 20), m ? 8 : 14, '#241b3a'); let see;
  for (let j = 0; j < n; j++) { const y = y0 + (j + 1) * h, g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#120f28'); g.addColorStop(1, '#1d1836'); c.fillStyle = g; c.fillRect(x0 - (m ? 1 : 4), y - h + laud, w + (m ? 2 : 8), h - (m ? 5 : 9)); c.fillStyle = '#5a4470'; c.fillRect(x0 - serv, y - laud, w + serv * 2, m ? 3 : 6); c.fillStyle = '#7d6192'; c.fillRect(x0 - serv, y - laud, w + serv * 2, 1); }
  for (const [q, j, a, b] of O) {
    const k = (h - (m ? 9 : 18)) * (.9 + .1 * (q.i * 37 % 10) / 9), x = x0 + a, y = y0 + (j + 1) * h - laud - k; if (q === on) { see = [x, y, b, k, j]; continue; } c.globalAlpha = on ? .45 : 1; kast(x, y, b, k, Math.min(2, b / 3), varv(q.m));
    if (b > 5) { c.fillStyle = 'rgba(15,18,50,.28)'; for (const u of [.12, .86]) c.fillRect(x, y + k * u, b, Math.max(1, k * .03)); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x + 1, y + 1, Math.min(3, b * .12), k - 2); }
    if (b > 9) { const l = laius(q.n, paks); if (b > l + 8) kiri(q.n, x + b / 2, y + k * .5 + paks * .35, paks, '#151a3f'); else { const { f, R } = selg(q, b, k, paks); if (f >= (m ? 7.5 : 8.5)) { c.save(); c.translate(x + b / 2, y + k * .83); c.rotate(-Math.PI / 2); R.forEach((t, u) => silt(t, 0, f * (.34 + (u - (R.length - 1) / 2) * 1.12), { k: f, j: 'left', v: '#151a3f', l: 0 })); c.restore(); } } }
  }
  c.globalAlpha = 1; if (!see) return; const [x, y, b, k, j] = see, z = Math.max(b, 5), ule = m ? 5 : 9; c.shadowColor = '#fff'; c.shadowBlur = 12; kast(x - (z - b) / 2, y - ule, z, k + ule, 2, varv(on.m)); c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); margis(x + b / 2, j ? y - (m ? 60 : 84) : y + k + 12, on.n, `${nf(on.s)} sõna`, { lai: m ? 230 : 420 });
}
/** Raamat punkti all või kuni 14 punkti kaugusel. */
const raamat = (x, y) => { const { O, h, x0, y0 } = riiul(); let see, d = 14; for (const [q, j, a, b] of O) { if (y < y0 + j * h || y > y0 + (j + 1) * h) continue; const k = Math.abs(piir(x0 + a, x0 + a + b, x) - x); if (k < d) { d = k; see = q; } } return see; };
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen seadusi …</p>'; try { D = await andmed('seadused'); } catch (e) { return viga($('info'), e); }
  S = D.read.map(([, n, e, s, , m, a, v], i) => ({ i, n: en && e || n, s, m, a, v: v > +D.kuni.slice(0, 4) ? 0 : v })); /* allikas on ka vigaseid kuupäevi */ KOKKU = S.reduce((s, q) => s + q.s, 0); ENIM = Math.max(...S.map(q => q.m)); JARK = Object.fromEntries(Object.entries(JARJEST).map(([k, q]) => [k, [...S].sort(q.vordle)]));
  L = lava(joonista, { elav: false, klops: (x, y) => { const q = raamat(x, y); if (q) vali(q); } }); L.osutab(true); kirjuta = loendiotsing('seaduseotsi', 'Otsi seadust, näiteks maks', 'Otsi seadust', leia, ({ q }) => { on = q; naita(); }, () => { on = null; naita(); });
  ajalugu.lisa.s = [() => on?.n, n => { on = S.find(q => q.n === n) || null; if (!on === !n) { kirjuta(n); naita(); } }]; $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k], .tagasi'); if (!b) return; if (b.dataset.k) return vali(S[b.dataset.k]); if (b.dataset.v) jark = b.dataset.v; on = null; kirjuta(''); naita(); }; naita();
})();
