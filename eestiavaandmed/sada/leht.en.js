// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sada inimest: värvi sajast nii palju, kui arvad. Arvud on failist mangud.json
let D, pakk, p = 50, muutus9 = 0; const nait = {}, TAUST = ['#141a45', '#3a3570', '#ffb27a'];
const VAIKE = 'rgba(190,202,240,.26)', KUJU = {
  inimene(s, v) { mummu(0, -s * .62, s * .3, v); kast(-s * .36, -s * .24, s * .72, s * 1.1, s * .3, v); },
  kodu(s, v) { hulk(v, [-s * .82, -s * .02], [0, -s * .86], [s * .82, -s * .02]); kast(-s * .58, -s * .1, s * 1.16, s * .92, s * .08, v); },
  kana(s, v) { ovaal(-s * .05, s * .16, s * .62, s * .48, v); mummu(s * .44, -s * .38, s * .28, v); hulk(v, [s * .18, -s * .4], [s * .72, -s * .34], [s * .5, s * .3]); hulk(v, [-s * .5, s * .1], [-s * .9, -s * .4], [-s * .15, -s * .1]); kast(-s * .18, s * .55, s * .1, s * .34, 0, v); kast(s * .12, s * .55, s * .1, s * .34, 0, v); } };
const SUHE = { inimene: [.9, 2.15], kodu: [1.9, 1.95], kana: [1.9, 1.95] };
/** [võti, kuju, küsimus, selgitus, leht] */
const KYS = [
  ['helkur', 'inimene', 'How many people in a hundred almost always wear a reflector in the dark?', a => `That is what people aged 16 to 64 said in ${a}.`, ['helkur', 'Reflectors']],
  ['helkurnoor', 'inimene', 'How many 16 to 24-year-olds in a hundred almost always wear a reflector in the dark?', a => `That is what young people said themselves in ${a}.`, ['helkur', 'Reflectors']],
  ['yksi', 'kodu', 'In how many homes out of a hundred does just one person live?', a => `This is the figure for ${a}. In ${D.sada.yksi2000[0]} it was ${Math.round(D.sada.yksi2000[1])} homes in a hundred.`, ['yksi', 'Living alone']],
  ['puur', 'kana', 'How many laying hens in a hundred live in cages?', a => `Hen places on Estonian farms in ${a} were counted.`, ['muna', 'Eggs']],
  ['ehaal', 'inimene', 'How many voters in a hundred voted online last time?', a => `That was in the ${a} ${{ KOV: 'local elections', RK: 'parliamentary election', EP: 'European Parliament election' }[D.ehaal]}. Only people who voted are counted.`, ['ehaal', 'Online voting']],
  ['vene', 'inimene', 'How many older basic school pupils in a hundred learn Russian?', a => `This is the figure for ${a}. ${Math.round(D.sada.saksa[1])} pupils in a hundred learned German.`, ['keeled', 'Languages at school']],
  ['suits', 'inimene', 'How many people in a hundred smoke every day?', a => `That is what people aged 16 to 64 said in ${a}.`, ['suits', 'Smoking']],
  ['suits1990', 'inimene', `How many men in a hundred smoked every day in ${1990}?`, () => `In ${D.sada.suitsm[0]} it was only ${Math.round(D.sada.suitsm[1])} in a hundred.`, ['suits', 'Smoking']],
  ['usk', 'inimene', 'How many people in a hundred follow a religion?', a => `That is what people aged 15 and over said in the ${a} census.`, ['usk', 'Religion']],
  ['riided', 'inimene', 'How many people in a hundred buy clothes online?', a => `That many people aged 16 to 74 bought clothes or shoes online within three months in ${a}.`, ['netiost', 'Online shopping']],
  ['ravim', 'inimene', 'How many people in a hundred buy medicines or vitamins online?', a => `That many people aged 16 to 74 bought them within three months in ${a}.`, ['netiost', 'Online shopping']],
  ['netiost', 'inimene', 'How many people in a hundred buy something online?', a => `That many people aged 16 to 74 bought at least one thing online within three months in ${a}.`, ['netiost', 'Online shopping']],
  ['kuni2tuba', 'kodu', 'How many homes in a hundred have one or two rooms?', a => `That is how homes were counted in the ${a} census.`, ['kodusuurus', 'Home size']],
  ['lapsed', 'inimene', 'How many people in a hundred in Estonia are under 15?', a => `This is the figure for the start of ${a}. ${Math.round(D.sada.eakad[1])} in a hundred were 65 or older.`, ['sinuvanused', 'People your age']],
  ['eakad', 'inimene', 'How many people in a hundred in Estonia are 65 or older?', a => `This is the figure for the start of ${a}. ${Math.round(D.sada.lapsed[1])} in a hundred were under 15.`, ['sinuvanused', 'People your age']],
  ['tallinn', 'inimene', 'How many people in a hundred in Estonia live in Tallinn?', a => `This is the figure for ${a}: ${nf(D.rahvas.Tallinn)} people live in Tallinn.`, ['rahvastik', 'Estonia in numbers']]];
const oige = q => Math.round(D.sada[q[0]][1]);
/** Ruudustik: nii mitu rida, et kujud oleksid võimalikult suured. Ülal on ruum arvu jaoks. */
function ala(r, kuju) {
  const m = MOB(), [la, ko] = SUHE[kuju], lai1 = r.w - (m ? 8 : 60), yl = m ? 30 : 64, kor = r.h - yl - (m ? 6 : 60), [rida, g] = [10, 20, 25].map(n => [n, Math.min(lai1 / n / la, kor / (100 / n) / ko)]).sort((a, b) => b[1] - a[1])[0], s = Math.min(g * la * 1.25, lai1 / rida), h = g * ko; return { rida, s, h, g, x: r.x + (r.w - s * rida) / 2, y: r.y + yl + (r.h - yl - h * 100 / rida) / 2 };
}
function joonista(t, r, M) {
  mangutaust(...TAUST); const q = M.q, v = M.olek === 'v', o = oige(q), a = ala(r, q[1]), n = v ? lahene(nait, 'n', o, .1) : nait.n = p; const liigub9 = !rahulik.matches && (v ? Math.abs(n - o) > .3 : performance.now() - muutus9 < 260); if (liigub9) M.uuesti();
  for (let i = 0; i < 100; i++) { c.save(); c.translate(a.x + (i % a.rida + .5) * a.s, a.y + ((i / a.rida | 0) + .5) * a.h); if (liigub9) { const q = Math.max(0, 1 - Math.abs(i + .5 - n) / 7); c.translate(0, -q * a.h * .22); c.scale(1 + q * .22, 1 + q * .22); } KUJU[q[1]](a.g, v ? i < Math.min(o, p) ? OIGE : i < o && i < Math.round(n) ? 'rgba(127,216,164,.5)' : i < p ? PAKUTUD : VAIKE : i < Math.round(n) ? PAKUTUD : VAIKE); c.restore(); }
  /* Arv piltide kohal: enne vastust sinu pakkumine, pärast õige arv ja sinu oma kõrvuti */
  const m = MOB(), f = m ? 20 : 38, y = a.y - (m ? 11 : 22), T = v ? [[`answer: ${o}`, OIGE], [`you: ${p}`, PAKUTUD]] : [[loe(p), PAKUTUD]], vahe = f * 1.2, lai2 = T.reduce((z, [s]) => z + laius(s, f, 800), 0) + vahe * (T.length - 1); let x = r.x + r.w / 2 - lai2 / 2; for (const [s, varv] of T) { silt(s, x, y, { k: f, p: 800, v: varv, j: 'left', l: 0 }); x += laius(s, f, 800) + vahe; }
}
const otsusta = M => { const d = Math.abs(p - oige(M.q)); M.vasta(d <= 7, p, 1 - d / 30); };
const loe = v => `${v} in 100`;
manglaadija(async () => {
  D = await andmed('mangud'); pakk = pakist(KYS.filter(q => D.sada[q[0]]));
  mang({ taust: TAUST, uued: () => pakk(6), uus: () => { p = 50; nait.n = 50; }, joonista, loe, liugur: v => { if (v !== p) muutus9 = performance.now(); p = v; },
    aeg: 20, tunnus: q => q[0], arv: () => p, teised: v => `Others have guessed ${Math.round(v)} in 100 on average.`, ajaots: otsusta, demo: t => { p = Math.round(50 + 44 * Math.sin(t / 1300)); muutus9 = t; },
    haara(x, y, f, M) { if (f === 2) return; const a = ala(vaba(), M.q[1]), k = piir(0, 100 / a.rida - 1, Math.floor((y - a.y) / a.h)); M.liugurile(piir(0, 100, k * a.rida + piir(0, a.rida, Math.round((x - a.x) / a.s + .25)))); },
    vota: (d, M) => { if (d.vasta !== undefined) otsusta(M); },
    kysi: M => ({ juhis: true, p: M.q[2], a: 'Draw your finger over the pictures or use the slider.', html: `${mangliugur({ min: 0, max: 100, v: p, nimi: 'How many in a hundred', loe })}<p class="mut">An answer counts as right if it is off by 7 or less.</p>` }),
    vastus(M) { const o = oige(M.q), d = Math.abs(o - p); return { kys: M.q[2], p: `The right answer is ${o} in 100`, a: `${d ? `You guessed ${p}, off by ${d}.` : 'Exactly right!'} ${M.q[3](D.sada[M.q[0]][0])}`, leht: M.q[4] }; }, rida: (q, i, M) => [q[2], `${oige(q)} in 100. You guessed ${M.P[i]}.`, q[4]] });
});
