// Sada inimest: värvi sajast nii palju, kui arvad. Arvud on failist mangud.json
let D, pakk, p = 50, muutus9 = 0; const nait = {}, TAUST = ['#141a45', '#3a3570', '#ffb27a'];
const VAIKE = 'rgba(190,202,240,.26)', KUJU = {
  inimene(s, v) { mummu(0, -s * .62, s * .3, v); kast(-s * .36, -s * .24, s * .72, s * 1.1, s * .3, v); },
  kodu(s, v) { hulk(v, [-s * .82, -s * .02], [0, -s * .86], [s * .82, -s * .02]); kast(-s * .58, -s * .1, s * 1.16, s * .92, s * .08, v); },
  kana(s, v) { ovaal(-s * .05, s * .16, s * .62, s * .48, v); mummu(s * .44, -s * .38, s * .28, v); hulk(v, [s * .18, -s * .4], [s * .72, -s * .34], [s * .5, s * .3]); hulk(v, [-s * .5, s * .1], [-s * .9, -s * .4], [-s * .15, -s * .1]); kast(-s * .18, s * .55, s * .1, s * .34, 0, v); kast(s * .12, s * .55, s * .1, s * .34, 0, v); } };
const SUHE = { inimene: [.9, 2.15], kodu: [1.9, 1.95], kana: [1.9, 1.95] };
/** [võti, kuju, küsimus, selgitus, leht] */
const KYS = [
  ['helkur', 'inimene', 'Mitu inimest sajast kannab pimedas peaaegu alati helkurit?', a => `Nii vastasid 16–64-aastased ${a}. aastal.`, ['helkur', 'Helkur pimedas']],
  ['helkurnoor', 'inimene', 'Mitu 16–24-aastast sajast kannab pimedas peaaegu alati helkurit?', a => `Nii vastasid noored ise ${a}. aastal.`, ['helkur', 'Helkur pimedas']],
  ['yksi', 'kodu', 'Mitmes kodus sajast elab ainult üks inimene?', a => `See on ${a}. aasta arv. ${D.sada.yksi2000[0]}. aastal oli selliseid kodusid ${Math.round(D.sada.yksi2000[1])} sajast.`, ['yksi', 'Üksi elavad']],
  ['puur', 'kana', 'Mitu munakana sajast elab puuris?', a => `Loetud on kanade kohti Eesti farmides ${a}. aastal.`, ['muna', 'Muna']],
  ['ehaal', 'inimene', 'Mitu valijat sajast hääletas viimati internetis?', a => `See oli ${a}. aastal ${{ KOV: 'kohalikel valimistel', RK: 'Riigikogu valimistel', EP: 'Euroopa Parlamendi valimistel' }[D.ehaal]}. Arvestatud on need, kes käisid hääletamas.`, ['ehaal', 'E-hääl']],
  ['vene', 'inimene', 'Mitu põhikooli vanema astme õpilast sajast õpib vene keelt?', a => `See on ${a}. aasta arv. Saksa keelt õppis ${Math.round(D.sada.saksa[1])} õpilast sajast.`, ['keeled', 'Keeled koolis']],
  ['suits', 'inimene', 'Mitu inimest sajast suitsetab iga päev?', a => `Nii vastasid 16–64-aastased ${a}. aastal.`, ['suits', 'Suitsetamine']],
  ['suits1990', 'inimene', `Mitu meest sajast suitsetas iga päev ${1990}. aastal?`, () => `${D.sada.suitsm[0]}. aastal oli neid ainult ${Math.round(D.sada.suitsm[1])} sajast.`, ['suits', 'Suitsetamine']],
  ['usk', 'inimene', 'Mitu inimest sajast peab mõnda usku omaks?', a => `Nii vastasid vähemalt 15-aastased ${a}. aasta rahvaloendusel.`, ['usk', 'Usk']],
  ['riided', 'inimene', 'Mitu inimest sajast ostab netist riideid?', a => `Nii palju 16–74-aastaseid ostis ${a}. aastal kolme kuu jooksul netist riideid või jalatseid.`, ['netiost', 'Netiostud']],
  ['ravim', 'inimene', 'Mitu inimest sajast ostab netist ravimeid või vitamiine?', a => `Nii palju 16–74-aastaseid ostis neid ${a}. aastal kolme kuu jooksul.`, ['netiost', 'Netiostud']],
  ['netiost', 'inimene', 'Mitu inimest sajast ostab midagi netist?', a => `Nii palju 16–74-aastaseid ostis ${a}. aastal kolme kuu jooksul netist vähemalt ühe asja.`, ['netiost', 'Netiostud']],
  ['kuni2tuba', 'kodu', 'Mitu kodu sajast on ühe- või kahetoalised?', a => `Nii loeti kodusid ${a}. aasta rahvaloendusel.`, ['kodusuurus', 'Kodu suurus']],
  ['lapsed', 'inimene', 'Mitu Eesti elanikku sajast on alla 15-aastane?', a => `See on ${a}. aasta alguse arv. Vähemalt 65-aastaseid oli ${Math.round(D.sada.eakad[1])} sajast.`, ['sinuvanused', 'Sinuvanused']],
  ['eakad', 'inimene', 'Mitu Eesti elanikku sajast on vähemalt 65-aastane?', a => `See on ${a}. aasta alguse arv. Alla 15-aastaseid oli ${Math.round(D.sada.lapsed[1])} sajast.`, ['sinuvanused', 'Sinuvanused']],
  ['tallinn', 'inimene', 'Mitu Eesti elanikku sajast elab Tallinnas?', a => `See on ${a}. aasta arv: Tallinnas elab ${nf(D.rahvas.Tallinn)} inimest.`, ['rahvastik', 'Eesti arvudes']]];
const oige = q => Math.round(D.sada[q[0]][1]);
/** Ruudustik: nii mitu rida, et kujud oleksid võimalikult suured. Ülal on ruum arvu jaoks. */
function ala(r, kuju) {
  const m = MOB(), [la, ko] = SUHE[kuju], lai1 = r.w - (m ? 8 : 60), yl = m ? 30 : 64, kor = r.h - yl - (m ? 6 : 60), [rida, g] = [10, 20, 25].map(n => [n, Math.min(lai1 / n / la, kor / (100 / n) / ko)]).sort((a, b) => b[1] - a[1])[0], s = Math.min(g * la * 1.25, lai1 / rida), h = g * ko; return { rida, s, h, g, x: r.x + (r.w - s * rida) / 2, y: r.y + yl + (r.h - yl - h * 100 / rida) / 2 };
}
function joonista(t, r, M) {
  mangutaust(...TAUST); const q = M.q, v = M.olek === 'v', o = oige(q), a = ala(r, q[1]), n = v ? lahene(nait, 'n', o, .1) : nait.n = p; const liigub9 = !rahulik.matches && (v ? Math.abs(n - o) > .3 : performance.now() - muutus9 < 260); if (liigub9) M.uuesti();
  for (let i = 0; i < 100; i++) { c.save(); c.translate(a.x + (i % a.rida + .5) * a.s, a.y + ((i / a.rida | 0) + .5) * a.h); if (liigub9) { const q = Math.max(0, 1 - Math.abs(i + .5 - n) / 7); c.translate(0, -q * a.h * .22); c.scale(1 + q * .22, 1 + q * .22); } KUJU[q[1]](a.g, v ? i < Math.min(o, p) ? OIGE : i < o && i < Math.round(n) ? 'rgba(127,216,164,.5)' : i < p ? PAKUTUD : VAIKE : i < Math.round(n) ? PAKUTUD : VAIKE); c.restore(); }
  /* Arv piltide kohal: enne vastust sinu pakkumine, pärast õige arv ja sinu oma kõrvuti */
  const m = MOB(), f = m ? 20 : 38, y = a.y - (m ? 11 : 22), T = v ? [[`õige: ${o}`, OIGE], [`sina: ${p}`, PAKUTUD]] : [[loe(p), PAKUTUD]], vahe = f * 1.2, lai2 = T.reduce((z, [s]) => z + laius(s, f, 800), 0) + vahe * (T.length - 1); let x = r.x + r.w / 2 - lai2 / 2; for (const [s, varv] of T) { silt(s, x, y, { k: f, p: 800, v: varv, j: 'left', l: 0 }); x += laius(s, f, 800) + vahe; }
}
const otsusta = M => { const d = Math.abs(p - oige(M.q)); M.vasta(d <= 7, p, 1 - d / 30); };
const loe = v => `${v} sajast`;
manglaadija(async () => {
  D = await andmed('mangud'); pakk = pakist(KYS.filter(q => D.sada[q[0]]));
  mang({ taust: TAUST, uued: () => pakk(6), uus: () => { p = 50; nait.n = 50; }, joonista, loe, liugur: v => { if (v !== p) muutus9 = performance.now(); p = v; },
    aeg: 20, tunnus: q => q[0], arv: () => p, teised: v => `Teised on pakkunud keskmiselt ${Math.round(v)} sajast.`, ajaots: otsusta, demo: t => { p = Math.round(50 + 44 * Math.sin(t / 1300)); muutus9 = t; },
    haara(x, y, f, M) { if (f === 2) return; const a = ala(vaba(), M.q[1]), k = piir(0, 100 / a.rida - 1, Math.floor((y - a.y) / a.h)); M.liugurile(piir(0, 100, k * a.rida + piir(0, a.rida, Math.round((x - a.x) / a.s + .25)))); },
    vota: (d, M) => { if (d.vasta !== undefined) otsusta(M); },
    kysi: M => ({ juhis: true, p: M.q[2], a: 'Tõmba näpuga üle piltide või kasuta liugurit.', html: `${mangliugur({ min: 0, max: 100, v: p, nimi: 'Mitu sajast', loe })}<p class="mut">Õige on vastus, mis eksib kuni 7 võrra.</p>` }),
    vastus(M) { const o = oige(M.q), d = Math.abs(o - p); return { kys: M.q[2], p: `Õige vastus on ${o} sajast`, a: `${d ? `Sina pakkusid ${p}, eksisid ${d} võrra.` : 'Arvasid täpselt ära!'} ${M.q[3](D.sada[M.q[0]][0])}`, leht: M.q[4] }; }, rida: (q, i, M) => [q[2], `${oige(q)} sajast. Sina pakkusid ${M.P[i]}.`, q[4]] });
});
