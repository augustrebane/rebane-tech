// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Valimiste ekraan: lava, mis vahetab ise vaateid (telerisse või arvutisse täisekraanile). Enne hääletamist loendur, faktid ja küsimused, hääletamise ajal osalus, valimisõhtul hääled.
// Uusi andmeid leht ei kogu: arvud on teiste valimiste lehtede failidest. Neutraalne: erakonnad on alati tähestiku järjekorras, ühte värvi, ennustusi ei ole.
// Iga vaade annab { h: pealkiri, a: mis arvud need on (aasta ja ühik), html, jutt: rebase jutt, kest: sekundeid, samm(t, el): mida näidata `t` sekundi järel }. Kõik sõltub ajast `t`, seepärast saab vaadet peatada.
const EK = $('ekraan'), V = $('vaade'), D = {}, FAILID = ['valimisohtu', 'erakonnad', 'valimisosalus', 'ehaal', 'haaletusaeg', 'kohahind', 'kandidaadid', 'valismaal'], rahulik = matchMedia('(prefers-reduced-motion: reduce)'), PAEV = 864e5, P0 = Date.UTC(2027, 0, 1), KOHTI = 101;
const sada = v => `${kymnendik(v)}%`, summa = L => L.reduce((a, b) => a + b, 0), vaike = t => t[0].toLowerCase() + t.slice(1), kuup = d => new Date(P0 + d * PAEV).toLocaleDateString(INGLISE ? 'en-GB' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
/** Mis seis on: enne (hääletamist), haaletus, lugemine (jaoskonnad on suletud) või labi. */
const faas = () => { const t = Date.now(); return t < Otse.ALGUS ? 'enne' : t < Otse.KINNI ? 'haaletus' : koikLoetud() ? 'labi' : 'lugemine'; };
/** Lõpptulemusest räägime alles siis, kui iga jaoskond ja e-hääled on loetud, mitte kella järgi. */
const koikLoetud = () => { const h = D.erakonnad?.haaled?.[0]; return !!h && !!h[2] && h[0] >= h[1]; };
/** Viimane Riigikogu valimiste aasta, mille arvud on lõplikud. */
const aasta = () => D.valimisosalus?.read.at(-1)[0], uus = () => D.valimisohtu?.read.find(q => q[0] === 2027)?.[1], praegu = () => D.valimisohtu?.praegu || (uus()?.TOTAL.length ? [D.valimisohtu.aeg, uus().TOTAL.at(-1)[0], null, uus().TOTAL.at(-1)[1]] : null);
/** Tänane päev hääletamise kalendris, 0 on 1. jaanuar. */
const tana = () => Math.round((Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })) - P0) / PAEV);
const pehme = u => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3, kasva = (t, a, b, s = 1.4) => rahulik.matches ? b : a + (b - a) * pehme(t / s), kirja = (e, t) => { if (e && e.textContent !== t) e.textContent = t; }, lyliti = (e, k, on) => { if (e.classList.contains(k) !== on) e.classList.toggle(k, on); };
const eelmine = {};      // viimati näidatud arvud: uus arv hakkab kasvama vanast

/** Aastaarv ja kuupäev ei murdu kahele reale. */
const koos = t => t.replace(/(\d)\. (?=aasta|jaanuar|veebruar|märts)/g, '$1.\u00a0').replace(/Ida-(?=Viru(?:maa| County))/g, 'Ida-\u2060').replace(/(\d) (?=January|February|March)/g, '$1\u00a0').replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060');
const NADAL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Mis ajaks on osaluse seis: kuus õhtut ja kolm seisu valimispäeval. */
const AJAL = ['by Monday evening', 'by Tuesday evening', 'by Wednesday evening', 'by Thursday evening', 'by Friday evening', 'by Saturday evening', 'by noon on election day', 'by 16:00 on election day', 'by the end of election day'];

/* ---- Vaated ---- */
/** Osaluse kõver: 2023. ja 2027. aasta hääletamise päevade kaupa. */
function kover(W = 640) {
  const p = praegu()?.[3] || 0, A = uus()?.TOTAL || [], E = D.valimisohtu.read.find(q => q[0] === 2023)[1].TOTAL, k = A.length, x = i => 40 + i * (W - 82) / 9, y = v => 250 - v * 3, J = L => L.map(([a, b]) => `${x(a)} ${y(b)}`).join('L'), nyyd = [[0, 0], ...A.map((q, i) => [i + 1, q[1]]), ...(p > (A.at(-1)?.[1] || 0) && k < 9 ? [[k + .5, p]] : [])], [lx, lp] = nyyd.at(-1);
  return `<svg viewBox="0 ${W > 640 ? 26 : 0} ${W} ${W > 640 ? 264 : 300}" role="img" aria-label="Osalus 2023. ja 2027. aastal"><path class="telg" d="M40 250H${W - 40}"/><path class="vana" d="M${J([[0, 0], ...E.map((q, i) => [i + 1, q[1]])])}"/><path class="uus" pathLength="1" d="M${J(nyyd)}"/><circle class="uus" cx="${x(lx)}" cy="${y(lp)}" r="9"/>${[[1, 'M'], [2, 'T'], [3, 'W'], [4, 'T'], [5, 'F'], [6, 'S'], [9, 'S']].map(([i, q]) => `<text x="${x(i)}" y="282">${q}</text>`).join('')}<text x="${x(9)}" y="${y(E[8][1]) + (lx > 6 ? 38 : -16)}">2023</text><text class="uus" x="${x(lx)}" y="${y(lp) - 22}">2027</text></svg>`;
}
/** Üks erakond: nimi, tulp, protsent, kohad ja lemmiku täht. */
const erakonnarida = ([n, q], vana) => `<li><span>${esc(n)}</span><i><s data-p="${q[1]}" data-a="${vana[n] || 0}" style="--p:0"></s></i><b>${sada(q[1])}</b><em>${q[2] && (!D.erakonnad.haaled || koikLoetud()) ? `${q[2]} ${q[2] === 1 ? 'seat' : 'seats'}` : ''}</em>${Lemmikud.nupp(n)}</li>`;
/** Kelle hääli loendis eraldi ei ole, on siin kokku: nii annavad osad alati 100%. */
const ulejaanud = muu => muu > .05 ? `<p class="ekteised">All others: <b>${sada(muu)}</b></p>` : '';
/** Avavaate kastid: [nimi, suur arv, väike selgitus, riba 0–1]. */
function kastid() {
  const p = praegu(), H = D.erakonnad?.haaled, O = ['Voter turnout', p ? sada(p[3]) : '–', p ? `${nf(p[1])} people` : 'The first number is coming soon', p ? p[3] / 100 : 0];
  if (faas() === 'haaletus') return [O, [Date.now() < Otse.LAUPAEV ? 'Until election day' : 'Polling stations close in', '', '', null, 'aeg']];
  return [H ? ['Stations counted', nf(H[0][0]), `Out of ${nf(H[0][1])}`, H[0][0] / H[0][1]] : ['Stations counted', '0', 'First results are coming soon', 0], ['Online votes', H?.[0][2] ? 'Counted' : 'Being counted', H?.[0][2] ? 'Included in the result' : 'Not in the result yet', null, 'sona'], O];
}
const VAATED = {
  /** Avavaade hääletamise ajal ja valimisõhtul: kõik tähtsam korraga. Uued arvud tulevad samasse vaatesse. */
  kokku: { kas: () => faas() !== 'enne' && !!D.valimisohtu, kest: 40, tee() {
    const algul = faas(), sisu = () => {
      const H = D.erakonnad?.haaled, L = H ? D.erakonnad.read.map(q => [q.n, H[1][q.k]]).filter(q => q[1]) : [], K = Lemmikud.ette(L.filter(q => q[1][1] >= 5 || Lemmikud.on(q[0])), q => q[0]), mx = Math.max(10, ...K.map(q => q[1][1])), muu = 100 - summa(K.map(q => q[1][1])), vana = eelmine.kokku || {}; if (H) eelmine.kokku = Object.fromEntries(L.map(([n, q]) => [n, q[1]]));
      return `<div class="ekkastid">${kastid().map(([n, v, t, u, liik]) => `<div${liik ? ` class="${liik}"` : ''}><span>${n}</span><b>${v}</b>${u === null ? '' : `<i><s style="--p:${u}"></s></i>`}<small>${t}</small></div>`).join('')}</div><div class="ekpool">${algul === 'haaletus' || !K.length ? `${kover(EK.clientWidth > EK.clientHeight * 1.1 ? 1080 : 640)}<p class="ekteised">Turnout day by day, compared with 2023</p>` : `<ul class="ekread" style="--kynnis:${5 / mx}">${K.map(q => erakonnarida(q, vana)).join('')}</ul>${ulejaanud(muu)}`}</div>`;
    };
    let seisuks = versioon, t0 = 0;
    return { h: algul === 'labi' ? 'Election result' : `The election now ${Otse.mark(algul === 'haaletus' ? 'osalus' : 'haaled')}`, a: algul === 'haaletus' ? 'How many people have voted so far and how much time is left.' : D.erakonnad?.haaled ? 'Turnout, counted votes and the parties with at least 5% of votes.' : 'Polling stations have closed and the votes are being counted.', html: `<div class="ekkokku">${sisu()}</div>`,
      jutt: algul === 'labi' ? 'All votes have been counted. The result is preliminary until the electoral committee confirms it.' : algul === 'haaletus' ? 'New numbers appear here by themselves. You do not need to press anything.' : D.erakonnad?.haaled ? 'The numbers are still changing. New ones appear here by themselves.' : 'New numbers appear here by themselves. You do not need to press anything.',
      samm(t, el) {
        if (faas() !== algul) return pane('kokku'); if (seisuks !== versioon) { seisuks = versioon; t0 = t; el.querySelector('.ekkokku').innerHTML = koos(sisu()); }
        el.querySelectorAll('s[data-p]').forEach((e, i) => { e.style.setProperty('--p', kasva(t - t0 - i * .1, +e.dataset.a, +e.dataset.p) / Math.max(10, ...[...el.querySelectorAll('s[data-p]')].map(q => +q.dataset.p))); }); const u = el.querySelector('path.uus'); if (u) u.style.strokeDashoffset = rahulik.matches ? 0 : 1 - pehme((t - t0) / 2);
        const k = el.querySelector('.aeg'); if (k) { const s = Math.max(0, Math.ceil(((Date.now() < Otse.LAUPAEV ? Otse.JAOSKOND : Otse.KINNI) - Date.now()) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, n = Math.floor(s / 60) % 60; kirja(k.querySelector('b'), d ? `${d} ${d === 1 ? 'day' : 'days'}` : `${h}:${String(n).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`); kirja(k.querySelector('small'), d ? `and ${h} ${h === 1 ? 'hour' : 'hours'}` : 'Hours, minutes and seconds'); }
      } };
  } },
  /** Loendur järgmise tähtsa hetkeni. */
  loendur: { kas: () => faas() === 'enne' || faas() === 'haaletus', tee() {
    const n = Date.now(), [siht, h] = n < Otse.ALGUS ? [Otse.ALGUS, 'Time until voting starts'] : n < Otse.LAUPAEV ? [Otse.LAUPAEV, 'Time left to vote online'] : n < Otse.JAOSKOND ? [Otse.JAOSKOND, 'Time until election day morning'] : [Otse.KINNI, 'Polling stations close in'], jargmine = SUNDMUS.find(q => q[0] > tana());
    const YHIK = [['day', 'days'], ['hour', 'hours'], ['minute', 'minutes'], ['second', 'seconds']], algus = siht - n < PAEV ? 1 : 0;
    return { h, a: n < Otse.ALGUS ? 'Voting starts on 1 March, election day is 7 March.' : 'Election day is Sunday, 7 March 2027.', html: `<div class="ektunnid" style="--n:${4 - algus}">${'<div><b></b><span></span></div>'.repeat(4 - algus)}</div>`, jutt: jargmine ? `The next key date is <b>${kuup(jargmine[0])}</b>: ${vaike(jargmine[2])}.` : 'Counting starts at 20:00.',
      samm(t, el) { const s = Math.max(0, Math.ceil((siht - Date.now()) / 1000)), A = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].slice(algus); el.querySelectorAll('.ektunnid > div').forEach((e, i) => { kirja(e.firstChild, i ? String(A[i]).padStart(2, '0') : String(A[i])); kirja(e.lastChild, YHIK[i + algus][+(A[i] !== 1)]); }); } };
  } },
  /** Osalus praegu ja sama hetk eelmistel valimistel. */
  praegu: { kas: () => !!praegu(), kest: 20, tee() {
    const [aeg, n, , p] = praegu(), A = uus()?.TOTAL || [], E = D.valimisohtu.read.find(q => q[0] === 2023)[1].TOTAL, k = A.length, a = eelmine.osalus || [0, 0], suur = t => t[0].toUpperCase() + t.slice(1); eelmine.osalus = [p, n];
    return { h: `${faas() === 'haaletus' ? `Turnout now ${Otse.mark('osalus')}` : 'Turnout this year'}`, a: 'Share of voters who have voted, compared with 2023.', html: `<div class="ekpaar"><div class="ekarv"><b></b><p>of voters have voted: <span></span> people in all</p></div>${kover()}</div>`,
      jutt: k ? `${suur(ajal[k - 1])}, <b>${sada(A[k - 1][1])}</b> of voters had voted. In 2023 it was <b>${sada(E[k - 1][1])}</b> at the same point.` : `In 2023, <b>${sada(E[0][1])}</b> of voters voted on the first day.`,
      samm(t, el) { kirja(el.querySelector('.ekarv b'), sada(kasva(t, a[0], p))); kirja(el.querySelector('.ekarv span'), nf(kasva(t, a[1], n))); el.querySelector('path.uus').style.strokeDashoffset = rahulik.matches ? 0 : 1 - pehme(t / 2); } };
  } },
  /** Osalus maakondades: kõik arvud on kaardil korraga näha, esile tõusevad rahulikult ainult suurim ja väikseim. Vajutatud maakond jääb ette. */
  kaart: { kas: () => !!D.valimisohtu && !!D.piirid, kest: 24, tee() {
    const U = uus(), A = U?.TOTAL.length ? U : D.valimisohtu.read.find(q => q[0] === 2023)[1], K = KOHAD.map(([k, n]) => [n, A[k].at(-1)[1], k]), P = K.map(q => q[1]), a = Math.min(...P), b = Math.max(...P), varv = v => aste(['#4a3f7d', '#a8567c', '#ff9a5c', '#ffd9a0'], b > a ? (v - a) / (b - a) : 1), R = [...K].sort((q, r) => r[1] - q[1]);
    const silt = ([n, v, k]) => { const [x, y, j] = k === 'Tallinn' ? [1790, 2440, 'end'] : k === 'Tartu linn' ? [3815, 1290, 'end'] : k === 'Tartu maakond' ? [3130, 1000, 'middle'] : k === 'Lääne maakond' ? [1335, 1640, 'middle'] : [...D.kesk[k], 'middle'], linnake = j !== 'middle'; return `<text data-k="${k}" x="${x}" y="${2520 - y + 40}" text-anchor="${j}" fill="${!linnake && (v - a) / (b - a || 1) > .3 ? '#141a3d' : '#fff'}">${linnake ? `${k.split(' ')[0]} ` : ''}${Math.round(v)}%</text>`; };
    const PEATUS = [['All voters', A.TOTAL.at(-1)[1], ''], [`Highest: ${R[0][0]}`, R[0][1], R[0][2]], [`Lowest: ${R.at(-1)[0]}`, R.at(-1)[1], R.at(-1)[2]]]; let valik = null;
    return { h: 'Turnout by county', a: A === U ? `Share of voters who had voted ${AJAL[A.TOTAL.length - 1]}.` : 'Share of voters who voted in the 2023 parliamentary election.', html: `<div class="ekkaart"><p class="ekesile"><span></span><b></b></p><svg class="ekeesti" viewBox="90 0 3730 2500" role="img" aria-label="Turnout by county"><g transform="matrix(1 0 0 -1 0 2520)">${[...K].sort((q, r) => linn(q[2]) - linn(r[2])).map(([, v, k]) => `<path data-k="${k}" fill="${varv(v)}" d="${D.piirid[k]}"/>`).join('')}</g><g class="ekarvud">${K.map(silt).join('')}</g></svg><p class="ekskaala"><span>${sada(a)}</span><i></i><span>${sada(b)}</span></p></div>`,
      jutt: 'The lighter the county, the more voters turned out. Tap your county on the map.',
      vajuta(e) { const k = e.dataset.k; if (!k) return; valik = K.find(q => q[2] === k); kulus = Math.min(kulus, 4); raagi(`<b>${valik[0]}</b>: ${sada(valik[1])} of voters. All voters, including those abroad: <b>${sada(A.TOTAL.at(-1)[1])}</b>.`); },
      samm(t, el) { const [n, v, k] = valik || PEATUS[Math.min(2, Math.floor(t / 7.5))]; if (el.i === n) return; el.i = n; kirja(el.querySelector('.ekesile span'), n); kirja(el.querySelector('.ekesile b'), sada(v)); for (const e of el.querySelectorAll('path[data-k]')) lyliti(e, 'on', e.dataset.k === k); const on = el.querySelector('path.on'); on?.parentNode.append(on, ...[...el.querySelectorAll('path[data-k]')].filter(e => linn(e.dataset.k))); } };
  } },
  /** Kui palju hääletati internetis: sada inimest, iga nelja sekundi järel uus aasta. */
  internet: { kas: () => !!D.ehaal, kest: 26, tee() {
    const R = D.ehaal.read.filter(q => q[0] === 'RK').map(q => [q[1], Math.round(q[2] / q[3] * 100)]), samm = 20 / R.length;
    return { h: 'How many people vote online?', a: 'Here are 100 people who voted. The orange ones voted online.', html: `<div class="ekpaar"><div class="ekarv"><small></small><b></b><p>in 100 voted online</p></div><div class="eksada">${INIMENE.repeat(100)}</div></div>`, jutt: `People could first vote online in a parliamentary election in <b>${R[0][0]}</b>.`,
      samm(t, el) { const i = Math.min(R.length - 1, Math.floor(t / samm)); if (el.i === i) return; el.i = i; const [y, n] = R[i]; kirja(el.querySelector('small'), String(y)); kirja(el.querySelector('b'), String(n)); el.querySelectorAll('.eksada svg').forEach((e, j) => lyliti(e, 'on', j < n)); } };
  } },
  /** 101 kohta ringkondade kaupa: kõik ringkonnad korraga. */
  kohad: { kas: () => !!D.kohahind, kest: 26, tee() {
    const [A, B] = D.kohahind.read.slice(-2).map(q => q[1]), mx = Math.max(...B), juurde = B.findIndex((v, i) => v === A[i] + 1), vahem = B.findIndex((v, i) => v === A[i] - 1), muutus = B.filter((v, i) => v !== A[i]);
    return { h: 'How many seats does each district get?', a: 'There are 101 seats in total. Districts with more voters get more seats.', html: `<ul class="ekread">${B.map((v, i) => `<li><span>${RINGKOND[i]}</span><i><s data-p="${v}" style="--p:0"></s></i><b>${v}</b></li>`).join('')}</ul>`,
      jutt: muutus.length === 2 && juurde >= 0 && vahem >= 0 ? `Compared with 2023, <b>${RINGKOND[juurde]}</b> has one seat more and <b>${RINGKOND[vahem]}</b> one seat fewer.` : 'The number of seats depends on how many voters the district has.',
      samm(t, el) { el.querySelectorAll('s[data-p]').forEach((e, i) => { e.style.setProperty('--p', kasva(t - i * .12, 0, +e.dataset.p) / mx); }); } };
  } },
  /** Valimispäeva tempo: hääletajaid minutis. */
  minut: { kas: () => !!D.haaletusaeg, tee() {
    const n = D.haaletusaeg.paevad.at(-1), y = D.haaletusaeg.read.at(-1)[0], minutis = n / 660;
    return { h: 'How fast did people vote?', a: `Election day ${y}, all polling stations together.`, html: `<div class="ekpaar"><div class="ekarv"><b></b><p>people every minute</p></div><div class="urn" aria-hidden="true"><i></i><s></s></div></div>`, jutt: `That is about <b>${Math.round(minutis / 60)}</b> people every second. Polling stations were open for 11 hours and ${nf(n)} people voted in all.`, samm(t, el) { kirja(el.querySelector('.ekarv b'), nf(kasva(t, 0, minutis))); } };
  } },
  /** Hääletajaid päevade kaupa. */
  paevad: { kas: () => !!D.haaletusaeg, tee() {
    const P = D.haaletusaeg.paevad, n = summa(P), y = D.haaletusaeg.read.at(-1)[0];
    return { h: 'On which day do people vote?', a: `Share of all votes cast on each day, parliamentary election ${y}.`, html: tulbad(P.map((v, i) => [NADAL[i], v / n * 100, `${Math.round(v / n * 100)}%`, i === 6])), jutt: 'Sunday is election day. Most people vote earlier, during advance voting.', samm: kasvata };
  } },
  /** Osalus kõigil Riigikogu valimistel. */
  osalus: { kas: () => !!D.valimisosalus, tee() {
    const R = D.valimisosalus.read.map(q => [q[0], q[2] / q[1] * 100]), M = R.reduce((a, b) => b[1] > a[1] ? b : a), p = praegu(), lisa = R.at(-1)[0] < 2027;
    return { h: 'How many people vote in parliamentary elections?', a: `Share of voters who voted in each parliamentary election.${p && faas() === 'haaletus' ? ' This year’s number is still growing.' : ''}`, html: tulbad([...R.map(([y, v]) => [y, v, `${Math.round(v)}%`, y === M[0]]), ...(lisa ? [[2027, p ? p[3] : 0, p ? `${Math.round(p[3])}%` : '?', false, !p]] : [])], 80), jutt: `Turnout was highest in <b>${M[0]}</b>: ${sada(M[1])} of voters.${lisa && !p ? ' How high will it be this time?' : ''}`, samm: kasvata };
  } },
  /** Erakondade hääled: valimisõhtul loetud hääled, muidu eelmiste valimiste tulemus. Tähestiku järjekorras, ainult vaataja enda lemmikud on ees. */
  tulemus: { kas: () => !!D.erakonnad, kest: 28, tee() {
    const H = D.erakonnad.haaled, f = faas(), L = Lemmikud.ette(D.erakonnad.read.map(q => [q.n, H ? H[1][q.k] : f === 'lugemine' ? null : q.rk]).filter(q => q[1]), q => q[0]), mx = Math.max(10, ...L.map(q => q[1][1])), vana = eelmine.haaled || {};
    if (!L.length) return { h: 'Polling stations are closed', a: 'Voting is over and the votes are being counted.', html: '<div class="ekootel"><div class="urn" aria-hidden="true"><i></i><s></s></div><p>The first numbers will appear here as soon as they are published.</p></div>', jutt: 'The page asks for new numbers by itself. You do not need to tap anything.' };
    const muu = 100 - summa(L.map(q => q[1][1])); if (H) eelmine.haaled = Object.fromEntries(L.map(([n, q]) => [n, q[1]]));
    return { h: H ? f === 'labi' ? 'Election result' : `Votes so far ${Otse.mark('haaled')}` : 'Result of the last election', a: `Parliamentary election ${H ? 2027 : 2023}: votes and seats.${H && f === 'labi' ? ' The result is preliminary until the electoral committee confirms it.' : ''}`, html: `<ul class="ekread" style="--kynnis:${5 / mx}">${L.map(q => erakonnarida(q, vana)).join('')}</ul>${ulejaanud(muu)}`,
      jutt: H && f !== 'labi' ? `<b>${nf(H[0][0])}</b> of ${nf(H[0][1])} polling stations counted, ${H[0][2] ? 'online votes too' : 'online votes not yet'}. Dashed line: <b>5%</b> threshold.` : `${Lemmikud.olemas() ? 'Your favourites come first, the others are in alphabetical order.' : 'Parties are in alphabetical order.'} The dashed line is the threshold: <b>5%</b> of votes.`,
      samm(t, el) { el.querySelectorAll('s[data-p]').forEach((e, i) => { e.style.setProperty('--p', kasva(t - i * .12, +e.dataset.a, +e.dataset.p) / mx); }); } };
  } },
  /** Iga täpp on kandidaat, oranž täpp koht Riigikogus. */
  kandidaadid: { kas: () => !!D.kandidaadid, tee() {
    const n = D.kandidaadid.read.length, y = D.kandidaadid.aasta, M = D.valimisosalus?.read.reduce((a, b) => b[3] > a[3] ? b : a), S = segamini(n).slice(0, KOHTI), laius = Math.sqrt(n * (EK.clientWidth > EK.clientHeight * 1.1 ? 2.1 : 1.15)), veerge = Array.from({ length: 13 }, (_, i) => Math.round(laius) - 6 + i).reduce((a, b) => (n % b || b) / b > (n % a || a) / a ? b : a);
    return { h: `${nf(n)} candidates, 101 seats`, a: `Parliamentary election ${y}. Each dot is a candidate. The orange ones ${y < 2027 ? 'won' : 'will win'} a seat.`, html: `<svg class="ektapid" viewBox="0 0 ${veerge} ${Math.ceil(n / veerge)}" role="img" aria-label="Candidates as dots">${Array.from({ length: n }, (_, i) => `<circle cx="${i % veerge + .5}" cy="${Math.floor(i / veerge) + .5}" r=".34"/>`).join('')}</svg>`, jutt: `That is about <b>${Math.round(n / KOHTI)}</b> people for each seat.${M ? ` The most candidates ever: ${nf(M[3])} in ${M[0]}.` : ''}`,
      samm(t, el) { const k = rahulik.matches ? KOHTI : Math.max(0, Math.min(KOHTI, Math.floor((t - 1.5) * 20))), C = el.querySelectorAll('circle'); for (let i = el.on || 0; i < k; i++) C[S[i]].classList.add('on'); el.on = k; } };
  } },
  /** Hääletamise päevadel: kuidas saab täna hääletada. */
  kuidas: { kas: () => faas() === 'haaletus' && tana() >= 59 && tana() <= 65, tee() {
    const d = tana(), [a, b, c] = haaletusajad(d, 'not today'); return { h: 'How can you vote today?', a: `Today is ${NADAL[(d - 59) % 7]}, ${kuup(d)}.`, html: `<ul class="ekkuidas"><li><span>Online</span><b>${a}</b></li><li><span>At a polling station</span><b>${b}</b></li><li><span>At home, if you have asked for this</span><b>${c}</b></li></ul>`, jutt: d === 65 ? 'Bring an identity document. Today you can only vote in your own district.' : d > 62 ? 'Bring an identity document. At a polling station you can now vote only in your own district.' : 'Bring an identity document. You can change an online vote later.' };
  } },
  /** Rebase küsimus: kolm vastust, aega mõelda 15 sekundit. */
  kysimus: { kas: () => kysimused().length > 0, kest: 29, tee(eelnev) {
    const Q = kysimused(), q = eelnev || Q[kysitud++ % Q.length], MOTLE = 15; let vali = -1, naidatud = false;
    const naita = el => { naidatud = true; el.classList.add('vastus'); el.querySelectorAll('button').forEach((b, i) => { b.disabled = true; b.classList.add(i === q.o ? 'oige' : i === vali ? 'vale' : 'muu'); }); if (vali >= 0) { skoor[1]++; if (vali === q.o) skoor[0]++; } raagi(`${vali < 0 ? '' : vali === q.o ? '<b>Correct!</b> ' : '<b>Not this time.</b> '}${q.s}`); if (vali < 0 || vali === q.o) hyppa(); riba(); };
    return { q, h: q.k, a: 'Choose one answer.', html: `<ol class="ekvalik">${q.v.map((v, i) => `<li><button type="button" data-i="${i}"><i>${i + 1}</i><span>${v}</span></button></li>`).join('')}</ol><p class="motle"><i></i></p>`, jutt: 'What do you think? The answer comes as soon as the time is up.',
      vasta(i, el) { if (naidatud || !q.v[i]) return; vali = i; kulus = Math.max(kulus, MOTLE); naita(el); },
      samm(t, el) { el.querySelector('.motle i').style.setProperty('--p', Math.max(0, 1 - t / MOTLE)); if (t >= MOTLE && !naidatud) naita(el); } };
  } },
};
const INIMENE = '<svg viewBox="0 0 10 16" aria-hidden="true"><circle cx="5" cy="3" r="2.7"/><path d="M.8 15.500V10a4.200 4.200 0 0 1 8.400 0v5.500z"/></svg>';
/** Piirkonnad failis valimisohtu.json: maakonnad ning eraldi Tallinn ja Tartu linn. */
const KOHAD = [...Object.entries(MAAKOND).map(([k, n]) => [`${k} maakond`, k === 'Harju' ? 'Harju county without Tallinn' : k === 'Tartu' ? 'Tartu county without Tartu' : n]), ['Tallinn', 'Tallinn'], ['Tartu linn', 'Tartu linn']].sort((a, b) => a[1].localeCompare(b[1], 'et'));
/** Tallinn ja Tartu linn joonistatakse maakonna peale. */
const linn = k => +!/ maakond$/.test(k);
/** Tulbad: [silt, väärtus, tekst, kas esile tõsta, kas alles tulemas]. */
const tulbad = (L, mx = Math.max(...L.map(q => q[1]))) => `<div class="ektulbad" style="--n:${L.length}">${L.map(([n, v, t, on, ei]) => `<div${on || ei ? ` class="${on ? 'on' : 'tulekul'}"` : ''}><b>${t}</b><i data-p="${v / mx}"></i><span${typeof n === 'string' ? ` data-l="${n[0].toUpperCase()}"` : ''}>${n}</span></div>`).join('')}</div>`, kasvata = (t, el) => el.querySelectorAll('[data-p]').forEach((e, i) => e.style.setProperty('--p', kasva(t - i * .15, 0, +e.dataset.p)));
/** Poolringis saal: `n` kohta kuues reas, vasakult paremale. */
function saal(n) { const r = [130, 164, 198, 232, 266, 300], s = summa(r), M = r.map(q => Math.round(q / s * n)); M[5] += n - summa(M); return M.flatMap((m, j) => Array.from({ length: m }, (_, i) => { const u = Math.PI * (1 - i / (m - 1)); return [Math.round(320 + Math.cos(u) * r[j]), Math.round(315 - Math.sin(u) * r[j]), u]; })).sort((a, b) => b[2] - a[2]); }

/* ---- Küsimused ---- */
let kysitud = 0; const skoor = [0, 0], ALGUS = Math.floor(Math.random() * 97);
/** k: küsimus, v: vastused, o: õige vastuse number, s: selgitus. Arvud tulevad andmefailidest. */
function kysimused() {
  const L = [
    { k: 'At what age can you vote in a parliamentary election?', v: ['16', '18', '21'], o: 1, s: 'You can vote in parliamentary elections at <b>18</b>, and in local elections already at 16.' },
    { k: 'At what age can you stand for parliament?', v: ['18', '21', '25'], o: 1, s: 'You can stand for parliament at <b>21</b>.' },
    { k: 'What is the election threshold?', v: ['3%', '5%', '10%'], o: 1, s: 'The threshold is <b>5%</b> of votes across Estonia. If a party falls below it, only a candidate who wins a personal mandate gets a seat.' },
    { k: 'You vote online twice. Which vote counts?', v: ['The first', 'The last', 'Neither'], o: 1, s: 'The <b>last</b> online vote counts. If you also vote on paper, the paper vote counts.' },
    { k: 'When do polling stations close on election day?', v: ['At 18:00', 'At 20:00', 'At 22:00'], o: 1, s: 'Polling stations are open <b>9:00–20:00</b>. Then the counting begins.' },
    { k: 'How many electoral districts are there in Estonia?', v: ['8', '12', '15'], o: 1, s: 'There are <b>12</b> districts. Three of them are in Tallinn.' }];
  if (D.valimisosalus) {
    const R = D.valimisosalus.read, K = R.reduce((a, b) => b[3] > a[3] ? b : a), O = R.map(q => [q[0], q[2] / q[1] * 100]), M = O.reduce((a, b) => b[1] > a[1] ? b : a), W = O.reduce((a, b) => b[1] < a[1] ? b : a), kolm = [...new Set([M[0], W[0], O.at(-1)[0], O[4][0]])].slice(0, 3).sort();
    L.push({ k: 'In which year was turnout in a parliamentary election highest?', v: kolm, o: kolm.indexOf(M[0]), s: `In <b>${M[0]}</b>, ${sada(M[1])} of voters voted. Turnout was lowest in ${W[0]}: ${sada(W[1])}.` });
    const a = [R[0][0], K[0], 2019].sort(); if (new Set(a).size === 3) L.push({ k: 'Which year had the most candidates for parliament?', v: a, o: a.indexOf(K[0]), s: `In <b>${K[0]}</b> there were ${nf(K[3])} candidates.` });
  }
  if (D.ehaal) { const q = D.ehaal.read.filter(q => q[0] === 'RK').at(-1), n = Math.round(q[2] / q[3] * 100); L.push({ k: `In ${q[1]}, how many in 100 people who voted did so online?`, v: [n - 25, n, n + 25], o: 1, s: `<b>${n}</b> in 100 voted online, ${nf(q[2])} people in all.` }); }
  if (D.haaletusaeg) { const q = D.haaletusaeg, n = Math.round(q.paevad.at(-1) / summa(q.paevad) * 100); L.push({ k: `In ${q.read.at(-1)[0]}, how many in 100 people who voted did so on election day itself?`, v: [n, n + 25, n + 50], o: 0, s: `<b>${n}</b> in 100 voted on election day. The others voted earlier.` }); }
  if (D.valismaal) { const n = new Set(D.valismaal.read.map(q => q[1])).size, y = D.valismaal.aasta; L.push({ k: `In how many foreign countries could you vote on paper in ${y}?`, v: [n - 25, n, n + 40], o: 1, s: `You could vote at an Estonian embassy or consulate in <b>${n}</b> countries, and online anywhere.` }); }
  if (D.valimisohtu) { const A = D.valimisohtu.read.find(q => q[0] === 2023)[1], K = KOHAD.filter(q => / maakond/.test(q[0]) && !/^(Harju|Tartu) /.test(q[0])).map(([k, n]) => [n, A[k].at(-1)[1]]).sort((a, b) => b[1] - a[1]), v = [K[0], K[5], K.at(-1)].map(q => q[0]).sort((a, b) => a.localeCompare(b, 'et')); L.push({ k: 'Which county had the highest turnout in 2023?', v, o: v.indexOf(K[0][0]), s: `It was <b>${K[0][0]}</b>: ${sada(K[0][1])} of voters voted there.` }); }
  return L.map((q, i) => [q, (i * 7 + ALGUS) % L.length]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
}

/* ---- Järjekord: f on järgmine fakt, ? on küsimus ---- */
const KORD = { enne: 'loendur ? kaart f ? f f ? f f', haaletus: 'kokku ? kaart praegu f kokku ? kuidas f', lugemine: 'kokku tulemus ? kokku f kaart kokku tulemus ? praegu f', labi: 'kokku tulemus ? kaart f praegu ? f f' }, FAKTID = ['internet', 'kohad', 'minute', 'osalus', 'tulemus', 'paevad', 'kandidaadid'];
let versioon = 0, jrk = 0, fakt = 0, seis = '', kiire = '', nyyd = null, kulus = 0, kaib = true, nahtav = true; const olnud = [];
function jargmine() {
  const f = faas(); if (f !== seis) { seis = f; jrk = 0; } const K = KORD[f].split(' ');
  for (let i = 0; i < 40; i++) {
    let k = kiire || K[jrk++ % K.length]; kiire = ''; if (k === '?') k = 'kysimus'; if (k === 'f') { k = FAKTID[fakt++ % FAKTID.length]; if (k === 'tulemus' && f !== 'enne') continue; } if (VAATED[k].kas() && !(k === nyyd?.k && k !== 'kysimus')) return k;
  }
  return 'loendur';
}
/** Paneb vaate lavale; vana hajub ära. */
function pane(k, eelnev) {
  const v = VAATED[k].tee(eelnev), el = document.createElement('div'); el.className = `vaatus v-${k}`; el.innerHTML = koos(`<h2>${v.h}</h2>${v.a ? `<p class="ekalam">${v.a}</p>` : ''}${v.html}`); for (const e of V.children) if (!e.classList.contains('lahkub')) { e.classList.add('lahkub'); e.inert = true; setTimeout(() => e.remove(), rahulik.matches ? 0 : 650); }
  V.append(el); nyyd = { ...v, k, el }; kulus = 0; EK.dataset.vaade = k; v.samm?.(0, el); raagi(v.jutt); riba(); if (!kaib) loeEtte(`${el.querySelector('h2')?.textContent || ''}. ${v.a || ''}`.replace('?.', '?'));
}
/** Vaade, mis järjekorras jääks esimesest ettepoole: nii viib ka esimese vaate tagasinool kuhugi. */
let enneJrk = 0, enneFakt = 0; function varasem() {
  const f = faas(), K = KORD[f].split(' ');
  for (let i = 0; i < 40; i++) {
    let k = K[(--enneJrk % K.length + K.length) % K.length]; if (k === '?') k = 'kysimus'; if (k === 'f') { k = FAKTID[(--enneFakt % FAKTID.length + FAKTID.length) % FAKTID.length]; if (k === 'tulemus' && f !== 'enne') continue; }
    if (VAATED[k].kas() && !(k === nyyd.k && k !== 'kysimus')) return [k];
  }
  return ['loendur'];
}
const ees = [];      // vaated, millest tagasi tuldi: edasinool viib neisse samas järjekorras
const edasi = () => { olnud.push([nyyd.k, nyyd.q]); if (olnud.length > 30) olnud.shift(); if (kiire) ees.length = 0; const q = ees.pop(); q ? pane(...q) : pane(jargmine()); }, tagasi = () => { const q = olnud.pop() || varasem(); ees.push([nyyd.k, nyyd.q]); pane(...q); };
const raagi = t => { const e = $('jutt'); if (e.dataset.t === t) return; e.dataset.t = t; e.innerHTML = koos(t); e.classList.remove('uus'); void e.offsetWidth; e.classList.add('uus'); }, hyppa = () => { const e = $('rebane'); e.classList.remove('hyppab'); void e.offsetWidth; e.classList.add('hyppab'); };
/** Rida lava all: mis seis praegu on. Sama arvu, mis on parajasti laval, siin ei korrata. */
function riba() {
  const f = faas(), p = praegu(), H = D.erakonnad?.haaled, paevi = Math.ceil((Date.UTC(2027, 2, 6, 22) - Date.now()) / PAEV), k = nyyd?.k; let t = '';
  if (k === 'kokku' && f !== 'labi') t = Otse.andmed() ? `Last checked for new numbers ${Otse.millal(Otse.andmed().kontrollitud)}` : '';
  else if (k === 'kysimus' && skoor[1]) t = `Correct answers: <b>${skoor[0]}</b> / ${skoor[1]}`;
  else if (f === 'enne') t = k === 'loendur' ? '' : `<b>${paevi}</b> ${paevi === 1 ? 'day' : 'days'} until election day`;
  else if (f === 'haaletus') t = !p ? 'Voting is under way. The first numbers will come soon.' : k === 'praegu' ? `Updated ${Otse.millal(p[0])}` : `Turnout now: <b>${sada(p[3])}</b> ${Otse.mark('osalus')}`;
  else if (f === 'lugemine') t = !H ? k === 'tulemus' ? '' : 'Votes are being counted' : k === 'tulemus' ? '' : `Counted: <b>${nf(H[0][0])}</b> of ${nf(H[0][1])} polling stations ${Otse.mark('haaled')}`;
  else t = H && k !== 'tulemus' ? 'All votes have been counted' : '';
  if ($('riba').innerHTML !== t) $('riba').innerHTML = t;
}

/* ---- Aeg, nupud ja täisekraan ---- */
const MARK = { paus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5v14M15.500 5v14"/></svg>', mangi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 4.500v15l12-7.500z"/></svg>' };
function kaima(on) { kaib = on; const b = $('paus'), t = on ? 'Pause' : 'Play'; b.innerHTML = on ? MARK.paus : MARK.mangi; b.title = t; b.setAttribute('aria-label', t); lyliti(EK, 'seisab', !on); valvel(); }
/** Ka seistes jõuavad tulbad lõpuni kasvada, ainult küsimuse aeg seisab kohe. */
let viimane = 0; function tiks(t) {
  requestAnimationFrame(tiks); const dt = Math.min(.1, (t - viimane) / 1000); viimane = t; if (!nyyd || document.hidden || !nahtav) return; const kest = VAATED[nyyd.k].kest || 20;
  if (kaib || kulus < 3 && nyyd.k !== 'kysimus') kulus += dt; nyyd.samm?.(kulus, nyyd.el); $('aeg').style.scale = `${Math.min(1, kulus / kest)} 1`; if (kulus >= kest) edasi();
}
const kell = () => { const e = $('kell'), p = new Date().toLocaleDateString(INGLISE ? 'en-GB' : 'en-GB', { timeZone: 'Europe/Tallinn', weekday: 'long', day: 'numeric', month: 'long' }); if (!e.children.length) e.innerHTML = '<span></span><b></b>'; kirja(e.firstChild, `${p}, `); kirja(e.lastChild, Otse.kell(Date.now())); };
const onTais = () => (document.fullscreenElement || document.webkitFullscreenElement) === EK || EK.classList.contains('varu');
/** Ekraan ei lähe puhkama, kuni lava on täisekraanil ja töötab. */
let lukk = null; async function valvel() { const vaja = onTais() && kaib && !document.hidden; try { if (vaja && !lukk) { lukk = await navigator.wakeLock.request('screen'); lukk.addEventListener('release', () => { lukk = null; }); } else if (!vaja && lukk) await lukk.release(); } catch { /* seade ei luba */ } }
/** Brauser, mis ei oska elementi täisekraanile panna (iPhone), näitab lava kogu lehe asemel. */
function varu(on) { lyliti(EK, 'varu', on); document.documentElement.style.overflow = on ? 'hidden' : ''; muutus(); }
async function tais() { if (onTais()) return EK.classList.contains('varu') ? varu(false) : (document.exitFullscreen || document.webkitExitFullscreen).call(document); const f = EK.requestFullscreen || EK.webkitRequestFullscreen; try { if (!f) throw 0; await f.call(EK); } catch { varu(true); } }
let peida = 0; const arka = () => { EK.classList.remove('vaikne'); clearTimeout(peida); if (onTais()) peida = setTimeout(() => { if (onTais() && !EK.querySelector('.juhtimine :focus-visible')) EK.classList.add('vaikne'); }, 3000); }, muutus = () => { const on = onTais(); lyliti(EK, 'suur', on); const n = on ? 'Exit' : 'Full screen'; kirja($('tais').lastChild, n); $('tais').setAttribute('aria-label', n); arka(); valvel(); };
$('tagasi').onclick = tagasi; $('edasi').onclick = edasi; $('paus').onclick = () => kaima(!kaib); $('tais').onclick = tais; for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, muutus); for (const e of ['pointermove', 'pointerdown', 'focusin']) EK.addEventListener(e, arka);
V.onclick = e => { const b = e.target.closest('.ekvalik button'); if (b) nyyd.vasta?.(+b.dataset.i, nyyd.el); else nyyd.vajuta?.(e.target); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, select, textarea, dialog') || !nahtav) return; const k = e.key, nupp = e.target.closest?.('button, a, summary');
  if (k === 'ArrowRight') edasi(); else if (k === 'ArrowLeft') tagasi(); else if (k === ' ' && !nupp) kaima(!kaib); else if (k === 'f' || k === 'F') tais(); else if (k === 'Escape' && EK.classList.contains('varu')) varu(false); else if (/^[1-3]$/.test(k)) nyyd?.vasta?.(k - 1, nyyd.el); else return; e.preventDefault(); arka();
});
// Näpuga küljele tõmmates vahetub vaade
let nihe = null; V.parentNode.addEventListener('pointerdown', e => { nihe = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }); V.parentNode.addEventListener('pointerup', e => { if (!nihe) return; const x = e.clientX - nihe[0], y = e.clientY - nihe[1]; nihe = null; if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) x < 0 ? edasi() : tagasi(); });
new IntersectionObserver(L => { nahtav = L.at(-1).isIntersecting; }, { threshold: .15 }).observe(EK); document.addEventListener('visibilitychange', valvel);

/* ---- Andmed ---- */
const lae = async L => { const enne = JSON.stringify([D.valimisohtu, D.erakonnad?.haaled]); await Promise.allSettled(L.map(async n => { delete malu[n]; D[n] = await andmed(n); })); return enne !== JSON.stringify([D.valimisohtu, D.erakonnad?.haaled]); };
/** Maakondade ning Tallinna ja Tartu kujud SVG radadena. */
async function piirid() { const [M, P] = await Promise.all([hangi('../yhis/maakonnad.json'), hangi('../rahvastik/piirid.json')]), rada = K => K.map(q => `M${q[0]} ${q[1]}l${q.slice(2).join(' ')}z`).join(''); D.kesk = Object.fromEntries(M.mk.map((n, i) => [`${n} maakond`, M.kesk[i]])); D.piirid = Object.fromEntries([...M.mk.map((n, i) => [`${n} maakond`, rada(M.k[i])]), ...['Tallinn', 'Tartu linn'].map(n => [n, rada(P.k[n])])]); }
/** Hääletamise ajal ja valimisõhtul küsib leht uued arvud ise; kui midagi muutus, on järgmine vaade uute arvudega. */
setInterval(async () => { if (document.hidden || !nyyd) return; kell(); const f = faas(); if (f === 'haaletus' || f === 'lugemine') { if (Date.now() - viimati < 12e4) return; viimati = Date.now(); if (await lae(['valimisohtu', 'erakonnad'])) { versioon++; if (nyyd.k === 'kokku') kulus = Math.min(kulus, VAATED.kokku.kest - 20); else kiire = 'kokku'; } } riba(); }, 1e4); let viimati = Date.now();
/** Jagamispildi ja esilehe plaadi jaoks: seisev kaart. */
Lemmikud.kuula(m => {      // read vahetavad kohta samas vaates, vaade jääb veel mõneks ajaks ette
  const u = nyyd?.el.querySelector('.ekread:not(.v-kohad .ekread)'); if (!u) return; u.append(...Lemmikud.ette([...u.children].sort((a, b) => a.firstChild.textContent.localeCompare(b.firstChild.textContent, 'et')), e => e.firstChild.textContent)); kulus = Math.min(kulus, 8);
  if (m) raagi(m.on ? `<b>${esc(m.nimi)}</b> is now first. Your choice stays on this device only.` : `<b>${esc(m.nimi)}</b> is no longer a favourite.`);
});
window.pildiks = async () => { while (!VAATED.kaart.kas()) await new Promise(r => setTimeout(r, 50)); kaima(false); document.body.classList.add('pildil'); pane('kaart'); };
(async () => {
  kaima(true); kell(); pane(VAATED.kokku.kas() ? 'kokku' : 'loendur'); requestAnimationFrame(tiks); if (location.hash === '#ekraan') varu(true);
  await Promise.allSettled([lae(FAILID), piirid()]); if (D.valimisohtu) $('seis').textContent = `As of ${kp(D.valimisohtu.seis)}.`; if (faas() !== 'enne') pane(jargmine()); else { jrk = 1; seis = 'enne'; riba(); }
})();
