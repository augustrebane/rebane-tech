// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis see maksis: kaup letil ja hinnasilt, mille paneb inimene. Hinnad on failist mangud.json, pildid failist yhis/toidupildid.js
let D, HINNAD, hind = 0; const KROON = 15.6466, LUBA = .25, TAUST = ['#1d3a46', '#2c5a55', '#ffe2a8'];
const KAUP = { leib: 'a kilo of rye bread', sai: 'a kilo of white bread', piim: 'a litre of milk', voi: 'a kilo of butter', juust: 'a kilo of cheese', munad: 'ten eggs', kana: 'a kilo of chicken', siga: 'a kilo of pork', kartul: 'a kilo of potatoes', oun: 'a kilo of apples', jahu: 'a kilo of flour', suhkur: 'a kilo of sugar' };
const eurodes = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), loe = (v, M) => M.q.kr ? `${nf(v)} ${v === 1 ? 'kroon' : 'kroons'}` : `€${eurodes(v)}`;
/** Viis eri kaupa juhuslikust aastast; liuguri ots on valitud nii, et õige hind ei ole alati samas kohas. */
const uued = () => sega(Object.keys(KAUP).filter(k => HINNAD[k])).slice(0, 5).map(k => { let i; do i = juhuslik(HINNAD[k].length); while (D.hinnad.arvutatud.includes(D.hinnad.algus + i)); const a = D.hinnad.algus + i, kr = a < 2011, eur = HINNAD[k][i], o = kr ? Math.round(eur * KROON) : eur, otsad = (kr ? [20, 50, 100, 200] : [2, 5, 10, 20, 40]).filter(n => o / n > .15 && o / n < .8), max = otsad[juhuslik(otsad.length)] || Math.ceil(o * 2); return { k, a, kr, eur, o, max, samm: kr ? 1 : max > 5 ? .1 : .05 }; });
const vasta = M => M.vasta(Math.abs(hind - M.q.o) <= Math.max(M.q.o * LUBA, M.q.samm) + 1e-9, hind);
function joonista(t, r, M) {
  mangutaust(...TAUST); const m = MOB(), q = M.q, v = M.olek === 'v', cx = r.x + r.w / 2, s = Math.min(r.w * .24, r.h * .27), ly = r.y + r.h * .62, sh = m ? 20 : 34, x = r.x + (m ? 0 : 30), w = r.w - (m ? 0 : 60);
  kast(x, ly, w, sh * .7, 4, '#b58a5f'); kast(x, ly, w, 4, 2, '#dcb487'); kast(x, ly + sh * .7, w, 6, 0, 'rgba(0,0,0,.25)'); hele(cx, ly - s, s * 2, '#ffe9b8', .4); ovaal(cx, ly + 1, s * .95, s * .1, 'rgba(0,0,0,.35)'); c.save(); c.translate(cx, ly + 1 - s); c.scale(s, s); PILT[q.k](); c.restore();
  const t1 = loe(v ? q.o : hind, M), k = m ? 26 : 44, lai1 = Math.max(laius(t1, k, 800) + (m ? 34 : 60), m ? 190 : 330), y = ly + (m ? 10 : 16); kast(cx - lai1 / 2, y, lai1, k * 2.3, m ? 10 : 14, v ? '#d9f5e3' : q.kr ? '#fff0c2' : '#fff'); servaga(cx - lai1 / 2, y, lai1, k * 2.3, m ? 10 : 14, v ? '#1f7350' : PAKUTUD, 3);
  silt(v ? 'Right price' : 'Your price', cx, y + k * .78, { k: k * .52, p: 600, v: '#46506e', l: 0 }); silt(t1, cx, y + k * 1.8, { k, p: 800, v: '#1b2350', l: 0 }); silt(String(q.a), cx, r.y + (m ? 26 : 54), { k: m ? 24 : 42, p: 800, l: 0, v: '#ffe9b8' });
}
manglaadija(async () => {
  D = await andmed('mangud'); HINNAD = Object.fromEntries(D.hinnad.read);
  mang({ taust: TAUST, uued, uus: M => { hind = Math.round(M.q.max / 2 / M.q.samm) * M.q.samm; }, joonista, loe, liugur: v => { hind = v; }, vota: (d, M) => { if (d.vasta !== undefined) vasta(M); },
    kysi: M => ({ p: `How much did ${KAUP[M.q.k]} cost in ${M.q.a}?`, a: 'Set the price you think is right with the slider.', html: `${mangliugur({ min: 0, max: M.q.max, samm: M.q.samm, v: hind, nimi: 'Price', loe: v => loe(v, M) })}<div class="mangnupud"><button type="button" class="nupp" data-vasta>Answer</button></div><p class="mut">An answer counts as right if it is off by a quarter or less.</p>` }),
    vastus(M) { const q = M.q, d = hind - q.o; return { p: `${suureks(KAUP[q.k])} cost ${loe(q.o, M)}`, a: `${Math.abs(d) < q.samm / 2 ? 'Exactly right!' : `You guessed ${loe(hind, M)}. ${M.T[M.nr] ? 'That is close enough.' : d > 0 ? 'That is too much.' : 'That is too little.'}`}${q.kr ? ` ${loe(q.o, M)} is €${eurodes(q.eur)}.` : ''}`, leht: ['toiduhinnad', 'Prices over time'] }; },
    rida: (q, i, M) => [`${suureks(KAUP[q.k])} in ${q.a}`, `${loe(q.o, { q })}. You guessed ${loe(M.P[i], { q })}.`, ['toiduhinnad', 'Prices over time']] });
});
