// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kõik registris olevad erakonnad täheparvedena: üks täht on kindel arv liikmeid, hääli, kohti või eurosid. Valitud erakonna kohta on kõik arvud koos.
// Fail erakonnad.json (tooriistad/avaandmed/erakonnad.py), erakonnad tähestiku järjekorras. Neutraalne: erakonna värve ega märke ei ole, järjekord on alati sama, ainult külastaja enda lemmikud on ees.
let D, R, L, vaade = 'l', kes = -1, PAIK = [], moodud = ''; const nait = {};
const summa = V => V.reduce((a, b) => a + b, 0), KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Jaanuaris ei ole „sel aastal liitunuid“ mõtet näidata. */
const jaanuar = () => D.kuni.slice(5, 7) === '01';
/** 2027. aasta hääled, kui neid on loetud, muidu 2023. aasta omad: [hääli, %, kohti]. */
const uued = () => D.haaled, haaled = q => uued() ? D.haaled[1][q.k] : q.rk, aasta = () => uued() ? 2027 : 2023;
const raha = v => v >= 1e6 ? `€${kymnendik(v / 1e6)}m` : v >= 1e4 ? `€${nf(v / 1e3)}k` : `€${nf(v)}`, rahas = v => v >= 1e6 ? `€${k1(v / 1e6)} million` : `€${nf(Math.round(v / 1e3) * 1e3)}`, sada = v => `${kymnendik(v)}%`;
/** Vaated: nupu nimi, kui palju on üks täht, tähe seletus, erakonna arv, arvu tekst. */
const VAATED = {
  l: ['Members', 100, 'One star is 100 members', q => q.l[0], nf], h: ['Votes', 1000, 'One star is 1,000 votes', q => haaled(q)?.[0] || 0, nf],
  k: ['Seats', 1, 'One star is one member of a parliamentary group', q => q.f, nf], r: ['Money', 5e4, `One star is €${nf(5e4)}`, q => q.raha?.[1] || 0, raha],
};
const arv = q => VAATED[vaade][3](q), VANUSED = ['Under 26', '26–35', '36–50', '51–65', '66–80', 'Over 80'], LIITUMINE = ['Before 2000', '2000–2004', '2005–2009', '2010–2014', '2015–2019', '2020 onwards'];
const kuupaev = p => { const [y, k, d] = p.split('-').map(Number); return `${d} ${KUUL[k - 1]} ${y}`; }, ryhmad = (V, N) => { const s = summa(V); return seisuread(V.map((v, i) => [v, N[i], `${nf(Math.round(v / s * 100))}%`])); };
function tekstid() {
  const q = R[kes], s = summa(R.map(arv));
  if (q) return [`${q.n}: ${{ l: () => `${nf(q.l[0])} members`, h: v => `${nf(v)} votes in ${aasta()}`, k: v => `${v} seats in its parliamentary group`, r: v => `${rahas(v)} in ${q.raha[0]}` }[arv(q) ? vaade : 'l'](arv(q))}`, `${q.t}. Registered since ${kuupaev(q.r)}.${q.s === 'L' ? ' According to the register, the party is being wound up.' : ''}`];
  if (vaade === 'l') return [`Parties have ${nf(s)} members`, `There are ${R.length} parties in the register. Member numbers are as of ${kp(D.kuni)}.`];
  if (vaade === 'h' && uued()) { const [x, n, e] = D.haaled[0]; return x === n && e ? [`Parties received ${nf(s)} votes`, 'The 2027 parliamentary election. All votes have been counted.'] : [`Parties have ${nf(s)} votes`, `The 2027 parliamentary election. Polling stations counted: ${nf(x)} of ${nf(n)}${e ? ', and all online votes' : ''}.`]; }
  if (vaade === 'h') return [`Parties received ${nf(s)} votes`, 'The 2023 parliamentary election. New votes will appear here on the evening of 7 March.'];
  if (vaade === 'k') return [`The Riigikogu has ${R.filter(q => q.f).length} parliamentary groups`, `They have ${s} members in total. Another ${D.vabad} members of the Riigikogu do not belong to any group.`];
  const y = R.find(q => q.raha).raha[0]; return [`Parties received ${rahas(s)} in a year`, `Income in ${y}, including loans. State funding made up ${rahas(summa(R.map(q => q.raha?.[2] || 0)))} of it.`];
}
/** Kõik erakonnad: read ja kokkuvõte. */
function koik() {
  const [nimi, , , f, t] = VAATED[vaade], V = R[0].a.map((_, i) => summa(R.map(q => q.a[i]))), J = R[0].j.map((_, i) => summa(R.map(q => q.j[i]))), n = summa(R.map(q => q.l[0])), S = i => summa(R.map(q => q.l[i]));
  return `<h2>${{ l: 'Members', h: `Votes${uued() ? Otse.mark('haaled') : ''} <small>In the ${aasta()} election</small>`, k: 'Seats <small>In parliamentary groups now</small>', r: `Income <small>In ${R.find(q => q.raha).raha[0]}</small>` }[vaade]}</h2>${nupuread(R.map((q, i) => [i, esc(q.n), f(q) ? t(f(q)) : '–']), 'i', () => false)}<p class="mut">Tap a party to see its member numbers, votes, seats and money. Tap the star to move a party to the top.</p>
    <h2>All parties together</h2>${faktid([...jaanuar() ? [] : [[`Joined in ${D.kuni.slice(0, 4)}`, nf(S(2))]], ['Joined in the last 30 days', nf(S(3))], ['Average age of a member', `${k1(summa(R.map(q => q.l[0] * q.l[1])) / n)} years`], ['Members per 1,000 residents', nf(Math.round(n / D.rahvast * 1000))], ['Seats won on municipal councils in 2025', nf(summa(R.map(q => q.kov?.[2] || 0)))]])}
    <h2>How old are the members?</h2>${ryhmad(V, VANUSED)}<h2>When did they join?</h2>${ryhmad(J, LIITUMINE)}`;
}
/** Üks erakond: kõik arvud. */
function yks(q) {
  const [n, vanus, sel, kuu] = q.l, h = D.haaled?.[1][q.k], [rk, ep, kov, r] = [q.rk, q.ep, q.kov, q.raha], y = D.kuni.slice(0, 4), puudu = p => q.r > p ? 'the party did not exist yet' : 'no list of its own', puudub = !q.kand && !h && R.some(e => e.kand);
  return `<h2>Members</h2>${faktid([['Members', nf(n)], ...jaanuar() ? [] : [[`Joined in ${y}`, nf(sel)]], ['Joined in the last 30 days', nf(kuu)], ['Average age', `${kymnendik(vanus)} years`]])}${vordleNupp(`erakond=${q.k}`, 'Compare with another party')}
    <h2>Elections 2027</h2>${faktid([['Candidates', q.kand ? nf(q.kand) : puudub ? 'no list of its own' : 'known at the end of January'], [`Votes${Otse.mark('haaled')}`, h ? `${nf(h[0])} (${sada(h[1])})` : puudub ? '–' : Date.now() >= Otse.KINNI ? 'first figures coming soon' : 'counted on the evening of 7 March'], ...(h && R.some(e => D.haaled[1][e.k]?.[2]) ? [['Seats', nf(h[2])]] : [])])}
    <h2>Parliament</h2>${faktid([['Seats in its parliamentary group now', q.f ? nf(q.f) : '–'], ...(rk ? [['Seats won in 2023', nf(rk[2])], ['Votes in 2023', `${nf(rk[0])} (${sada(rk[1])})`], ['Of these, cast online', `${nf(Math.round(rk[3] / rk[0] * 100))}%`], ['Strongest support in 2023', `${esc(rk[4])}, ${sada(rk[5])} of local votes`]] : [['Votes in 2023', puudu('2023-03-05')]])])}
    <h2>Other elections</h2>${faktid([['Local elections 2025', kov ? `${nf(kov[0])} votes (${sada(kov[1])})` : 'no list of its own'], ...(kov ? [['Seats on councils', nf(kov[2])], ['Municipalities with its own list', `${kov[3]} of ${D.vallad}`]] : []), ['European Parliament 2024', ep ? `${nf(ep[0])} votes (${sada(ep[1])})` : puudu('2024-06-09')], ...(ep?.[2] ? [['Seats in the European Parliament', nf(ep[2])]] : [])])}
    ${r ? `<h2>Money <small>In ${r[0]}</small></h2>${faktid([['Total income', raha(r[1])], ['State funding', raha(r[2])], ['Donations', raha(r[3])], ...(r.length > 5 ? [['Loans', raha(r[5])]] : []), ['Membership fees', raha(r[4])], ...(r.length > 5 ? [['Income from own assets', raha(r[6])]] : [])])}<p class="mut">The official reports also count loans as income, although they must be repaid.</p>` : ''}
    <h2>How old are the members?</h2>${ryhmad(q.a, VANUSED)}<h2>When did they join?</h2>${ryhmad(q.j, LIITUMINE)}
    ${q.v.length ? `<h2>Former names</h2><p>${q.v.map(esc).join('<br>')}</p>` : ''}`;
}
function naita() {
  [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(); document.body.dataset.valitud = kes < 0 ? '' : '1';
  sisuks(`${kes < 0 ? '' : tagasiNool('All parties')}${valik('v', Object.entries(VAATED).map(([k, q]) => [k, q[0]]), vaade, 'What the stars show', true)}<div class="tahereas"><label class="ametivalik">Party<select id="erakond"><option value="-1">All parties</option>${R.map((q, i) => `<option value="${i}"${i === kes ? ' selected' : ''}>${Lemmikud.on(q.n) ? '★ ' : ''}${esc(q.n)}</option>`).join('')}</select></label>${kes < 0 ? '' : Lemmikud.nupp(R[kes].n)}</div>${kes < 0 ? koik() : yks(R[kes])}`); Lemmikud.tahed($('info').querySelectorAll('[data-i]'), b => R[+b.dataset.i].n);
  const t = VAATED[vaade][4]; L?.nimi(`${VAATED[vaade][2]}. ${R.map(q => `${q.n}: ${arv(q) ? t(arv(q)) : 'none'}`).join(', ')}.`); L?.uuesti();
}
/** Valik jääb ainult sellele lehele: aadressi ega brauseri mällu erakonda ei kirjuta. */
const vali = i => { kes = i; naita(); };

/* Joonis */
/** Nimi pildil: pikk nimi läheb kahele reale. */
const read = (n, w, k) => { if (laius(n, k) <= w) return [n]; if (n.includes(' ')) { const S = n.split(' '); let p = 1, b = 1e9; for (let i = 1; i < S.length; i++) { const m = Math.max(laius(S.slice(0, i).join(' '), k), laius(S.slice(i).join(' '), k)); if (m < b) { b = m; p = i; } } return [S.slice(0, p).join(' '), S.slice(p).join(' ')]; } return [n]; };
/** Mitu rida: nii, et parved oleksid võimalikult suured ja iga nimi mahuks oma parve alla. */
let kava = {};
function kohad(r, m) {
  const voti = [r.x, r.y, r.w, r.h].join(); if (kava.voti === voti) return kava; const N = R.length, all = m ? 27 : 62, kn = m ? 11 : 18, lisa = m ? 11 : 0, L = []; let P = null;
  for (let rn = 1; rn <= 5; rn++) {
    const Z = []; let k = 1; for (let j = 0, a = N; j < rn; j++) { const n = Math.ceil(a / (rn - j)), w = r.w / n - (m ? 3 : 14), O = R.slice(N - a, N - a + n).map(q => read(q.n, w, kn)); k = Math.min(k, ...O.flat().map(e => w / laius(e, kn))); Z.push([n, O.some(q => q.length > 1) ? lisa : 0]); a -= n; }      // kaherealise nimega rida on telefonis nimerea võrra kõrgem
    const h = (r.h - summa(Z.map(q => q[1]))) / rn, s = Math.min(r.w / Z[0][0] / 2 - (m ? 1 : 8), (h - all) / 2), mahub = kn * k >= (m ? 9.2 : 12.5); if (!P || (mahub === P.mahub ? s > P.s : mahub)) P = { s, Z, h, mahub };
  }
  const s = Math.max(1, Math.min(P.s, m ? 60 : 150)); let y = r.y; for (const [n, l] of P.Z) { for (let x = 0; x < n; x++) L.push([r.x + r.w / n * (x + .5), y + s + (m ? 3 : 8), r.w / n, P.h + l, y]); y += P.h + l; } return kava = { voti, O: L, s };
}
function joonista(t) {
  const m = MOB(), v = vaba(), r = { x: v.x, y: v.y + (m ? 20 : 34), w: v.w, h: v.h - (m ? 22 : 40) }, { O, s } = kohad(r, m), yks = VAATED[vaade][1]; PAIK = O;
  taevas(t, ['#070b24', '#141a4a', '#3a2f63'], false); const mx = Math.max(...R.map(q => arv(q) / yks), 1), siht = s * 1.78 / Math.sqrt(mx), M = [vaade, W, H].join(); if (M !== moodud) { if (moodud.slice(1) !== M.slice(1)) nait.d = siht; moodud = M; }
  const d = lahene(nait, 'd', siht, .1); if (Math.abs(d - siht) > .02) L.uuesti();
  R.forEach((q, i) => {
    const [x, y, w] = O[i], on = kes === i, tuhm = kes >= 0 && !on, a = arv(q), sm = a ? Math.max(1, a / yks) : 0, n = lahene(nait, 'n' + i, sm, .09), K = Math.ceil(n - .02), u = lahene(nait, 'u' + i, tuhm ? .34 : 1, .14); if (Math.abs(n - sm) > .02 || Math.abs(u - (tuhm ? .34 : 1)) > .01) L.uuesti();
    const Rp = d * .5 * Math.sqrt(Math.max(1, n)) + d * .4; if (K) hele(x, y, Rp * (on ? 2.1 : 1.65), on ? '#ff9a5c' : '#8fa4ff', (on ? .5 : .3) * u);
    for (let j = 0; j < K; j++) {
      const nurk = j * 2.39996 + i, k = d * .53 * Math.sqrt(j + .35), g = Math.min(1, n - j), vilk = rahulik.matches ? 1 : .84 + .16 * Math.sin(t / 620 + j * 1.7 + i * 2.3), soe = (j * 7 + i * 3) % 5;
      c.globalAlpha = u * vilk * g; ketas(x + Math.cos(nurk) * k, y + Math.sin(nurk) * k, d * (.3 + .1 * ((j * 13) % 7) / 6), on ? ['#ffd9b0', '#ffc08a', '#ffe9cf', '#ffb27a', '#fff3e2'][soe] : ['#f4f7ff', '#cfdbff', '#ffe9c4', '#b9c9ff', '#e4ebff'][soe]);
    }
    c.globalAlpha = Math.max(.5, u); const kn = m ? 11 : 18, vahe = m ? 3 : 14, N = read(q.n, w - vahe, kn), ky = y + s + (m ? 10 : 24), k = Math.min(kn, ...N.map(e => kn * (w - vahe) / laius(e, kn))), varv = on ? '#ffd0a6' : a ? '#f3f6ff' : '#aab4dc';
    N.forEach((e, j) => silt(e, x, ky + j * kn * 1.08, { k: Math.max(m ? 9.2 : 12.5, k), p: 700, v: varv, s: '#0e1238', l: 3 })); silt(a ? VAATED[vaade][4](a) : '–', x, ky + N.length * kn * 1.1 + (m ? 1 : 5), { k: m ? 11 : 21, p: 800, v: on ? '#ff9a5c' : a ? '#ffd98a' : '#8d98c6', s: '#0e1238', l: 3 }); c.globalAlpha = 1;
  });
  silt(VAATED[vaade][2], v.x + v.w / 2, v.y + (m ? 9 : 14), { k: m ? 12.5 : 17, p: 600, v: '#dfe6f5' });
}
const mis = (x, y) => PAIK.findIndex(q => Math.abs(x - q[0]) < q[2] / 2 && y > q[4] && y < q[4] + q[3]);
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; const lae = () => andmed('erakonnad'); try { D = await lae(); } catch (e) { return viga($('info'), e); }
  const reasta = () => { const q = R?.[kes]?.k; R = Lemmikud.ette(D.read, e => e.n); kes = q ? R.findIndex(e => e.k === q) : -1; kava.voti = ''; }; reasta(); Lemmikud.kuula(() => { reasta(); naita(); });
  L = lava(joonista, { klops: (x, y) => { const i = mis(x, y); if (i >= 0) vali(i === kes ? -1 : i); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0));
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-i], .tagasi'); if (!b) return; if (!b.dataset.v) return vali(+(b.dataset.i ?? -1)); vaade = b.dataset.v; naita(); };
  // Valimisõhtul küsib leht uusi hääli iga kolme minuti järel
  const uuenda = async () => { if (document.hidden || Date.now() < Otse.JAOSKOND || Date.now() > Otse.LOPP) return; delete malu.erakonnad; try { const N = await lae(); if (JSON.stringify(N.haaled) === JSON.stringify(D.haaled)) return; D = N; reasta(); naita(); } catch { /* jääb eelmine seis */ } }; setInterval(uuenda, 18e4); document.addEventListener('visibilitychange', uuenda);
  $('info').addEventListener('change', e => { if (e.target.id === 'erakond') vali(+e.target.value); }); naita();
})();
