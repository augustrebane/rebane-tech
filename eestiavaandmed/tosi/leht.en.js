// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tõsi või vale: kaheksa kaarti lausetega, mille lohistad paremale või vasakule. Laused koostame failist mangud.json, seepärast on neid iga kord uued
let D; const KROON = 15.6466, KILOTOIT = { leib: 'A kilo of rye bread', sai: 'A kilo of white bread', voi: 'A kilo of butter', juust: 'A kilo of cheese', kana: 'A kilo of chicken', siga: 'A kilo of pork', oun: 'A kilo of apples', munad: 'Ten eggs', suhkur: 'A kilo of sugar' };
const yks1 = (v, n = 1) => nf(v, v < 100 ? n : 0), viimane = k => D.aastaread[k][1].at(-1), aasta1 = k => D.aastaread[k][0] + D.aastaread[k][1].length - 1, ymmargune = v => { const p = 10 ** Math.floor(Math.log10(v)); return Math.round(v / p * 2) / 2 * p; };
/** Kaks asja samast loendist, mille vahe ei ole liiga väike ega liiga suur: suurem ees. */
function paar(L) { for (let i = 0; i < 500; i++) { const a = L[juhuslik(L.length)], b = L[juhuslik(L.length)], q = a[1] / b[1]; if (q > 1.25 && q < 3.5) return [a, b]; } return [...L].sort((a, b) => b[1] - a[1]).slice(0, 2); }
/** Paarilause: [võti, lause, arv sõnadega, selgituse lõpp, leht]. */
const PAARID = [
  ['linn', (a, b) => `${a} has more people than ${b}.`, v => nf(v), () => `That is how many people lived there in ${D.jaeg.linn}.`, ['linnarahvas', 'People in towns']],
  ['saar', (a, b) => `${a} is a bigger island than ${b}.`, v => `${yks1(v)} km²`, () => 'That is the area of the island.', ['saared', 'Islands']],
  ['jarv', (a, b) => `${a} is deeper than ${b}.`, v => `${yks1(v)} m`, () => 'That is the deepest point of the lake.', ['jarved', 'Lakes']],
  ['film', (a, b) => `The Estonian film “${a}” had more cinema visits than “${b}”.`, v => nf(v), () => 'That is how many visits the film had in Estonian cinemas.', ['kino', 'Cinema']],
  ['trenn', (a, b) => `More people in Estonia do “${nimetus(a)}” than “${nimetus(b)}”.`, v => nf(v), () => `That is how many people trained in ${D.jaeg.trenn}.`, ['trenn', 'Sports'], nimetus],
  ['auto', (a, b) => `In ${D.jaeg.auto}, more ${a} than ${b} cars were registered in Estonia.`, v => nf(v), () => 'That is how many cars of this make were registered in Estonia for the first time.', ['autod', 'Cars']],
  ['valdkm', (a, b) => `${a} covers a larger area than ${b}.`, v => `${nf(v)} km²`, () => 'That is the land area.', ['rahvastik', 'Estonia in numbers']],
  ['vald', (a, b) => `${a} has more people than ${b}.`, v => nf(v), () => `That is how many people lived there at the start of ${D.jaeg.vald}.`, ['rahvastik', 'Estonia in numbers']],
  ['riik', (a, b) => `In ${D.jaeg.riik}, more visitors ${RIIGIST[a]} than ${RIIGIST[b]} stayed overnight in Estonia.`, v => nf(v), () => 'That is how many people stayed at Estonian hotels and guest houses.', ['turistid', 'Tourists'], k => RIIGID[k]]];
const paarilause = (i, tosi) => { const [voti, lause, arv, lopp, leht, nimeks = s => s] = PAARID[i], [s, v] = paar(D.jarjed[voti].filter(q => voti !== 'vald' || q[0] !== 'Tallinn')); return { t: tosi ? lause(s[0], v[0]) : lause(v[0], s[0]), on: tosi, s: `${nimeks(s[0])}: ${arv(s[1])}. ${nimeks(v[0])}: ${arv(v[1])}. ${lopp()}`, leht, id: voti, liik: true }; };
/** Lause arvuga, mis on tegelikust veidi suurem või väiksem. */
function hinnalause(tosi) {
  const koik = Object.keys(KILOTOIT), k = koik[juhuslik(koik.length)], R = Object.fromEntries(D.hinnad.read)[k]; let a; do a = juhuslik(R.length); while (D.hinnad.arvutatud.includes(D.hinnad.algus + a)); const y = D.hinnad.algus + a, kr = y < 2011, v = kr ? Math.round(R[a] * KROON) : R[a], yle = juhuslik(2), suurem = !!yle !== tosi;
  let x = v * (suurem ? 1.45 : .65); x = kr ? Math.max(1, Math.round(x / (x > 20 ? 5 : 1)) * (x > 20 ? 5 : 1)) : Math.max(.1, Math.round(x * (x < 2 ? 10 : 2)) / (x < 2 ? 10 : 2)); const e = v => kr ? `${v} ${v === 1 ? 'kroon' : 'kroons'}` : `€${Number(v).toLocaleString('en-GB', v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}`;
  return { t: `${KILOTOIT[k]} cost ${yle ? 'more' : 'less'} than ${e(x)} in ${y}.`, on: yle ? v > x : v < x, s: `${KILOTOIT[k]} cost ${e(v)} on average then.`, leht: ['toiduhinnad', 'Prices over time'], id: 'hind', liik: true };
}
const aastalause = (voti, lause, selgitus, leht) => tosi => { const [a0, V] = D.aastaread[voti], i = juhuslik(V.length), yle = juhuslik(2), x = ymmargune(V[i] * (!!yle !== tosi ? 1.3 : .78)); return { t: lause(a0 + i, yle ? 'more' : 'fewer', nf(x)), on: yle ? V[i] > x : V[i] < x, s: selgitus(a0 + i, nf(V[i])), leht, id: voti, liik: true }; };
const LOODUD = [hinnalause, aastalause('synnid', (a, y, x) => `In ${a}, ${y} than ${x} babies were born in Estonia.`, (a, v) => `In ${a}, ${v} babies were born in Estonia.`, ['synnikuu', 'Birth month']), aastalause('pulmad', (a, y, x) => `In ${a}, ${y} than ${x} couples got married in Estonia.`, (a, v) => `In ${a}, ${v} couples got married in Estonia.`, ['pulmad', 'Weddings'])];
/** Kindlad laused: kas tõsi, selgub iga kord andmetest. Järjekorranumber on lause tunnus andmebaasis: uue lause lisa lõppu. */
const kindlad = () => { const s = D.sada, J = Object.fromEntries(D.jarjed.jarv), sugavaim = [...D.jarjed.jarv].sort((a, b) => b[1] - a[1])[0], [l0, l1, lund, kokku] = D.lumi, H = D.rahvas['Hiiumaa vald'], maxkuu = k => D.kuud[k].indexOf(Math.max(...D.kuud[k])); return [
  { t: 'One in three people in Estonia lives in Tallinn.', on: Math.abs(s.tallinn[1] - 33.3) < 2, s: `${Math.round(s.tallinn[1])} people in a hundred live in Tallinn, ${nf(D.rahvas.Tallinn)} in all.`, leht: ['rahvastik', 'Estonia in numbers'] },
  { t: 'The deepest lake in Estonia is Peipsi.', on: sugavaim[0] === 'Peipsi', s: `The deepest is ${sugavaim[0]}: ${yks1(sugavaim[1])} metres. The deepest point of Peipsi is ${yks1(J.Peipsi)} metres.`, leht: ['jarved', 'Lakes'] },
  { t: 'There is always snow in Tallinn at Christmas.', on: lund === kokku, s: `From ${l0} to ${l1}, there was snow on the ground on Christmas Eve in ${lund} of ${kokku} years.`, leht: ['joulud', 'White Christmas'] },
  { t: 'Estonia has more public libraries than schools.', on: viimane('raamatukogud') > viimane('koolid'), s: `There were ${nf(viimane('raamatukogud'))} libraries in ${aasta1('raamatukogud')} and ${nf(viimane('koolid'))} schools in ${aasta1('koolid')}.`, leht: ['raamatukogud', 'Libraries'] },
  { t: 'More than half of Estonia’s laying hens live in cages.', on: s.puur[1] > 50, s: `${Math.round(s.puur[1])} hen places in a hundred are in cages.`, leht: ['muna', 'Eggs'] },
  { t: 'More than half of the people in Estonia follow a religion.', on: s.usk[1] > 50, s: `${Math.round(s.usk[1])} people in a hundred said so in the ${s.usk[0]} census. People aged 15 and over were asked.`, leht: ['usk', 'Religion'] },
  { t: 'Estonia has more people over 65 than children under 15.', on: s.eakad[1] > s.lapsed[1], s: `${Math.round(s.eakad[1])} people in a hundred are 65 or older, ${Math.round(s.lapsed[1])} are under 15.`, leht: ['sinuvanused', 'People your age'] },
  { t: 'Forest and grass fires are most common in July.', on: maxkuu('kulu') === 6, s: `They are most common in April: dry old grass catches fire easily in spring. July has ${nf(Math.round(D.kuud.kulu[3] / D.kuud.kulu[6]))} times fewer.`, leht: ['kulutuli', 'Grass fires'], ok: maxkuu('kulu') === 3 },
  { t: 'Half of the older basic school pupils in Estonia learn German.', on: s.saksa[1] > 50, s: `${Math.round(s.saksa[1])} pupils in a hundred learn German, ${Math.round(s.vene[1])} learn Russian.`, leht: ['keeled', 'Languages at school'] },
  { t: 'Fewer than 10,000 people live on Hiiumaa.', on: H < 1e4, s: `${nf(H)} people live on Hiiumaa.`, leht: ['rahvastik', 'Estonia in numbers'] }].map((q, i) => ({ ...q, id: `k${i}` })).filter(q => q.ok !== false); };
let kindel, lahkub = null; const kaart_ = { x: 0 };
/** Kaheksa lauset: kolm kindlat, kaks arvuga ja kolm paari, pooled neist enam-vähem tõesed. */
function uued() {
  kindel ??= pakist([...kindlad().keys()]); const K = kindlad(), A = kindel(3).map(i => K[i]), n = A.filter(q => q.on).length, soov = sega(Array.from({ length: 5 }, (_, i) => i < 4 - n)), P = pakist([...PAARID.keys()])(3), L = pakist(LOODUD)(2);
  return sega([...A, ...L.map((f, i) => f(soov[i])), ...P.map((k, i) => paarilause(k, soov[i + 2]))]);
}
const anna = (v, M) => { if (M.olek === 'k') M.vasta(v === M.q.on, v); };
/** Üks kaart. `p`: kui selgelt on tempel näha, `e`: templi löömine (1 = paigas). */
function kaart9(t, w, h, n, on, p, e = 1) {
  const m = MOB(); kast(-w / 2, -h / 2, w, h, n, '#1a1d4e'); servaga(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, n - 1, 'rgba(223,230,245,.3)', 1.5); const [k, R] = mahutatud(t, w - (m ? 40 : 84), h - (m ? 70 : 130), m ? 30 : 46, 15), y0 = -R.length * k * 1.14 / 2 + k * .8 - (m ? 10 : 12); R.forEach((s, i) => silt(s, 0, y0 + i * k * 1.14, { k, p: 800, v: '#fff', l: 0 })); if (p < .05) return;
  const s = m ? 22 : 34, sona = on ? 'TRUE' : 'FALSE', sw = laius(sona, s, 800) + s; c.save(); c.globalAlpha *= p; c.translate(on ? w / 2 - sw / 2 - 14 : -w / 2 + sw / 2 + 14, h / 2 - (m ? 26 : 40)); c.rotate(on ? -.08 : .08); c.scale(2.4 - 1.4 * e, 2.4 - 1.4 * e); kast(-sw / 2, -s * .8, sw, s * 1.6, 10, on ? '#1f7350' : '#b4460f'); silt(sona, 0, s * .36, { k: s, p: 800, l: 0 }); c.restore();
}
function joonista(t, r, M) {
  mangutaust(...TAUST); const m = MOB(), q = M.q, v = M.olek === 'v', w = Math.min(r.w - (m ? 52 : 90), m ? 340 : 560), h = Math.min(r.h - (m ? 26 : 60), w * (m ? .8 : .7)), cx = r.x + r.w / 2, cy = r.y + r.h / 2 - (m ? 4 : 0), n = m ? 18 : 26, d = m ? 7 : 12, uus = v || M.olek === 'a' ? 1 : M.hoog(320), e = v ? M.hoog(260) : 1, lahti = lahkub && !rahulik.matches ? piir(0, 1, (performance.now() - lahkub.t) / 380) : 1;
  for (let i = Math.min(2, M.Q.length - M.nr - 1); i > 0; i--) { c.save(); c.translate(cx, cy + (i + 1 - uus) * d); c.rotate((i % 2 ? 1 : -1) * .035 * (i + 1 - uus)); kast(-w / 2, -h / 2, w, h, n, segu('#3b3580', '#5a4d9c', .5 * i)); servaga(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, n - 1, 'rgba(223,230,245,.2)', 1.5); c.restore(); }
  const x = v ? kaart_.x * (1 - e) : kaart_.x; c.save(); c.translate(cx + x, cy + (1 - uus) * d); c.rotate(x / 1400 + (1 - uus) * .035); kaart9(M.olek === 'a' ? 'Swipe the card right if it is true and left if it is not' : q.t, w, h, n, v ? q.on : x > 0, v ? Math.min(1, e * 2) : piir(0, 1, Math.abs(x) / 90), e); c.restore();
  if (lahti < 1) { M.uuesti(); c.save(); c.globalAlpha = 1 - lahti * lahti; c.translate(cx + lahkub.s * lahti * (r.w * .7 + w * .4), cy - lahti * 20); c.rotate(lahkub.s * lahti * .35); kaart9(lahkub.q.t, w, h, n, lahkub.q.on, 1); c.restore(); }
}
const TAUST = ['#1b1440', '#40306e', '#c79bff'];
manglaadija(async () => {
  D = await andmed('mangud'); let x0 = 0;
  mang({ taust: TAUST, uued, uus: M => { kaart_.x = 0; lahkub = M.nr ? { q: M.Q[M.nr - 1], t: performance.now(), s: M.P[M.nr - 1] === false ? -1 : 1 } : null; }, joonista,
    aeg: 15, tunnus: q => q.id, liik: q => !!q.liik, demo: t => { kaart_.x = Math.sin(t / 900) ** 3 * vaba().w * .15; }, vota: (d, M) => { if (d.v) anna(d.v === 'tosi', M); }, klahv: (e, M) => { const v = { ArrowRight: true, ArrowLeft: false }[e.key]; if (v === undefined) return false; anna(v, M); return true; },
    haara(x, y, f, M) { if (!f) { x0 = x; return; } kaart_.x = x - x0; if (f === 2) { if (Math.abs(kaart_.x) > Math.min(110, vaba().w * .25)) anna(kaart_.x > 0, M); else kaart_.x = 0; } },
    kysi: () => ({ juhis: true, p: 'Is it true?', a: 'Swipe the card right if it is true and left if it is not. You can also use the buttons.', html: '<div class="kaksik"><button type="button" class="ei" data-v="vale">False</button><button type="button" class="jah" data-v="tosi">True</button></div>' }),
    vastus: M => ({ p: M.P[M.nr] === null ? M.q.on ? 'Time is up, it is true' : 'Time is up, it is not true' : M.T[M.nr] ? M.q.on ? 'Right, it is true' : 'Right, it is not true' : M.q.on ? 'Wrong, it is true' : 'Wrong, it is not true', a: M.q.s, leht: M.q.leht }), rida: q => [`${q.t} ${q.on ? '(true)' : '(false)'}`, q.s, q.leht] });
});
