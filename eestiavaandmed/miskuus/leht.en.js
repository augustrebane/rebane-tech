// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis kuus: aastaring, millel tuleb leida õige kuu. Kuude arvud on failist mangud.json
let D, pakk, kasv = 0, valitud = -1; const TAUST = ['#0f1b46', '#343a78', '#ffd27a'], KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU_S = ['Jaanuaris', 'Veebruaris', 'Märtsis', 'Aprillis', 'Mais', 'Juunis', 'Juulis', 'Augustis', 'Septembris', 'Oktoobris', 'Novembris', 'Detsembris'], KUU_L = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const aeg = k => { const [a, b] = D.kuuaeg[k]; return a === b ? `${a}. aastal` : `aastatel ${a}–${b}`; };
/** [võti, kas suurim, küsimus, arv sõnadega, leht]: küsime ainult siis, kui vastus on teistest selgelt ees. */
const KYS = [
  ['kulu', 1, 'Mis kuus on Eestis kõige rohkem metsa- ja kulutulekahjusid?', v => `${nf(v)} tulekahju ${aeg('kulu')}. Kuiv vana hein süttib kevadel kergesti.`, ['kulutuli', 'Grass fires']],
  ['torm', 1, 'Mis kuus on kõige rohkem tormiseid päevi?', v => `${nf(v)} tormist päeva ${aeg('torm')}.`, ['torm', 'Storm']], ['torm', 0, 'Mis kuus on kõige vähem tormiseid päevi?', v => `${nf(v)} tormist päeva ${aeg('torm')}.`, ['torm', 'Storm']],
  ['synd', 1, 'Mis kuus sünnib Eestis kõige rohkem lapsi?', v => `${nf(v)} last ${aeg('synd')}.`, ['synnikuu', 'Birth month']], ['synd', 0, 'Mis kuus sünnib Eestis kõige vähem lapsi?', v => `${nf(v)} last ${aeg('synd')}.`, ['synnikuu', 'Birth month']],
  ['pulm', 1, 'Mis kuus abiellutakse kõige rohkem?', v => `${nf(v)} abielu ${aeg('pulm')}.`, ['pulmad', 'Weddings']], ['pulm', 0, 'Mis kuus abiellutakse kõige vähem?', v => `${nf(v)} abielu ${aeg('pulm')}.`, ['pulmad', 'Weddings']],
  ['turist', 1, 'Mis kuus ööbib Eestis kõige rohkem välismaalasi?', v => `${nf(v)} ööbijat ${aeg('turist')}.`, ['turistid', 'Tourists']], ['turist', 0, 'Mis kuus ööbib Eestis kõige vähem välismaalasi?', v => `${nf(v)} ööbijat ${aeg('turist')}.`, ['turistid', 'Tourists']],
  ['lennud', 1, 'Mis kuus on Tallinna lennujaamas kõige rohkem reisijaid?', v => `${nf(v)} reisijat ${aeg('lennud')}.`, ['lennud', 'Flights']], ['uppunud', 1, 'Mis kuus upub Eestis kõige rohkem inimesi?', v => `${nf(v)} uppunut ${aeg('uppunud')}.`, ['uppumine', 'Uppumised']],
  ['kivipuravik', 1, 'Mis kuus leitakse kõige rohkem kivipuravikke?', v => `${nf(v)} leidu, mille inimesed on kirja pannud.`, ['seened', 'Mushrooms']],
  ['karbseseen', 1, 'Mis kuus leitakse kõige rohkem punaseid kärbseseeni?', v => `${nf(v)} leidu, mille inimesed on kirja pannud.`, ['seened', 'Mushrooms']], ['kogrits', 1, 'Mis kuus leitakse kõige rohkem kevadkogritsaid?', v => `${nf(v)} leidu, mille inimesed on kirja pannud.`, ['seened', 'Mushrooms']],
  ...[['arbuus', 'watermelons'], ['mandariin', 'mandarins'], ['jaatis', 'ice cream'], ['niiduk', 'lawnmowers'], ['vihik', 'exercise books'], ['rehv', 'car tyres'], ['ilutulestik', 'fireworks'], ['lilled', 'cut flowers'], ['grill', 'grille']].map(([k, n]) => [k, 1, `Mis kuus tuuakse Eestisse kõige rohkem ${n}?`, null, ['hooajakaup', 'Seasonal goods']])];
const sama = (a, b) => Math.abs(a - b) <= Math.max(a, b) * .05, oige = q => { const V = D.kuud[q[0]]; return V.indexOf(q[1] ? Math.max(...V) : Math.min(...V)); }, selge = q => { const V = [...(D.kuud[q[0]] || [])].sort((a, b) => q[1] ? b - a : a - b); return V.length === 12 && V[0] !== V[1] && V.filter(v => sama(v, V[0])).length < 4; };
const lause = q => { const i = oige(q), v = D.kuud[q[0]][i]; return `${KUU_S[i]}: ${q[3] ? q[3](v) : `${komaga(v / (D.kuud[q[0]].reduce((a, b) => a + b, 0) / 12))} korda nii palju kui keskmisel kuul. Kaup jõuab Eestisse varem kui poodi.`}`; };
const ring9 = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, R: Math.min(r.w, r.h) / 2 - (MOB() ? 4 : 24) }), vali = (i, M) => { valitud = i; kasv = rahulik.matches ? 1 : 0; M.vasta(sama(D.kuud[M.q[0]][i], D.kuud[M.q[0]][oige(M.q)]), i); };
const kuus9 = (x, y) => { const g = ring9(vaba()), d = Math.hypot(x - g.x, y - g.y); return d < g.R * .28 || d > g.R ? -1 : Math.floor((Math.atan2(x - g.x, -(y - g.y)) / Math.PI * 6 + 12) % 12); };
function joonista(t, r, M) {
  mangutaust(...TAUST); const V = D.kuud[M.q[0]], mx = Math.max(...V), v = M.olek === 'v', o = oige(M.q), g = ring9(r), r0 = g.R * .3, r1 = g.R * .74, m = MOB(); if (v && kasv < 1) { kasv = Math.min(1, kasv + .04); M.uuesti(); } const e = kasv * kasv * (3 - 2 * kasv);
  for (let i = 0; i < 12; i++) {
    const a = (i / 6 - .5) * Math.PI + .018, b = ((i + 1) / 6 - .5) * Math.PI - .018, s = (a + b) / 2, sektor = (R, f) => { c.fillStyle = f; c.beginPath(); c.arc(g.x, g.y, R, a, b); c.arc(g.x, g.y, r0, b, a, true); c.closePath(); c.fill(); }; sektor(r1, v ? 'rgba(190,202,240,.1)' : 'rgba(190,202,240,.2)'); if (v) sektor(r0 + Math.max(.02, V[i] / mx) * (r1 - r0) * e, i === o ? OIGE : i === valitud ? PAKUTUD : 'rgba(190,202,240,.45)');
    const k = m ? 13 : 22, esil = v && (i === o || i === valitud); silt(KUU_L[i], g.x + Math.cos(s) * g.R * .87, g.y + Math.sin(s) * g.R * .87 + k * .35, { k, p: esil ? 800 : 600, l: 0, v: v && i === o ? OIGE : v && i === valitud ? PAKUTUD : '#f3f6ff' });
  }
  const k = m ? 15 : 26, s = v ? KUU[o] : 'Mis kuus?'; silt(s, g.x, g.y + k * .35, { k: Math.min(k, k * r0 * 1.75 / laius(s, k, 800)), p: 800, l: 0, v: v ? OIGE : '#f3f6ff' });
}
manglaadija(async () => {
  D = await andmed('mangud'); pakk = pakist(KYS.filter(selge));
  mang({ taust: TAUST, uued: () => { const Q = []; while (Q.length < 6) { const [q] = pakk(1); if (!Q.some(w => w[0] === q[0]) || Q.length > 4) Q.push(q); } return Q; }, uus: () => { kasv = 0; valitud = -1; }, joonista, klops: (x, y, M) => { const i = kuus9(x, y); if (i >= 0) vali(i, M); }, osutab: (x, y) => kuus9(x, y) >= 0, vota: (d, M) => { if (d.kuu) vali(+d.kuu, M); },
    kysi: M => ({ p: M.q[2], a: 'Vajuta ringil või siin õigele kuule.', html: `<div class="kuunupud" role="group" aria-label="Pick a month">${KUU.map((n, i) => `<button type="button" data-kuu="${i}" aria-label="${n}">${KUU_L[i]}</button>`).join('')}</div>` }),
    vastus: M => ({ p: valitud === oige(M.q) ? `Õige, see on ${KUU[oige(M.q)]}` : M.T[M.nr] ? `Loeme õigeks, täpne vastus on ${KUU[oige(M.q)]}` : `Vale vastus, õige on ${KUU[oige(M.q)]}`, a: lause(M.q), leht: M.q[4] }), rida: (q, i, M) => [q[2], `${lause(q)}${M.P[i] === oige(q) ? '' : ` Sina pakkusid: ${KUU[M.P[i]]}.`}`, q[4]] });
});
