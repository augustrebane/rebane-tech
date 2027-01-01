// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Minu valimised: ülal külastaja enda poliitikud, erakonnad ja piirkonnad, all kõik tulemused, kus tema valikud on ees ja oranžid. Valik on ainult selles seadmes (yhis/minu.js ja yhis/lemmikerakond.js).
// Uusi andmeid leht ei kogu: saadikud on failist riigikogu.json, kandidaadid ja numbrid failidest kandidaadid.json ja kandidaadinimed.json, erakonnad failist erakonnad.json, valdade 2023. aasta hääled failist valimised.json. Ainult selle lehe fail on ringkonnatulemus.json (tooriistad/avaandmed/valimine.py): ringkondade ja kandidaatide hääled.
// Neutraalne: edetabelit, ennustusi ega hinnanguid ei ole. Erakonnad on tähestiku järjekorras, külastaja enda valitud ees.
let D = {}, INIMESED = [], KOHAD = [], dialoog = null, kysitud = Date.now(), enneArvud = {}, kandRingkond = 0, koikKand = false; const lahti = new Set(), LAI = matchMedia('(min-width: 1000px)'), VAIKNE = matchMedia('(prefers-reduced-motion: reduce)');
const PAEV = 864e5, P0 = Date.UTC(2027, 0, 1), summa = V => V.reduce((a, b) => a + b, 0), sada = v => `${kymnendik(v)}%`, suur = t => t[0].toUpperCase() + t.slice(1), kuup = d => new Date(P0 + d * PAEV).toLocaleDateString(INGLISE ? 'en-GB' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const tana = () => Math.round((Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })) - P0) / PAEV);
/** Loetud jaoskonnad [loetud, kokku, kas e-hääled on loetud] või undefined. */
const loetud = () => D.ringkonnatulemus?.loetud, eHaaled = () => (loetud()?.[2] ? 'Online votes have been counted' : 'Online votes have not been counted yet').replace('E-', 'E-\u2060'), koikLoetud = () => !!loetud() && loetud()[0] >= loetud()[1] && !!loetud()[2];
const faas = () => { const t = Date.now(); return t < Otse.ALGUS ? 'enne' : t < Otse.KINNI ? 'haaletus' : koikLoetud() || t > Otse.LOPP ? 'labi' : 'lugemine'; };
const ALLA = '<svg class="mvnool" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', RIST = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', PLUSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', SUURENDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
/** Erakonnad failis valimised.json. */
const TAHT = Minu.TAHT.replace('<svg ', '<svg class="omataht" ');
const NIMI = ['Reformierakond', 'EKRE', 'Keskerakond', 'Eesti 200', 'Sotsiaaldemokraadid', 'Isamaa', 'Vasakliit', 'Parempoolsed', 'Rohelised', 'KOOS', ''];
const VALIK = ['for', 'against', 'abstained', 'did not vote', 'absent'], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, link = (leht, h = '') => `../${leht}/${INGLISE ? 'en.html' : ''}${h ? '#' + encodeURIComponent(h) : ''}`;

/* ---- Kes ja mis on valikus ---- */
/** Kõik poliitikud, keda saab valida: { id, n, s: saadik, k: kandidaadi rida }. Sama nimega saadik ja kandidaat on üks rida, kui kummagi nimega on ainult üks inimene. */
function koostaInimesed() {
  const n = HA.R.length - 1, K = D.nimed?.read || [], mitu = {}, saadik = new Map(HA.S.filter(s => haal(s, n) >= 0).map(s => [s.n, s])), pere = q => q.n.replace(/^(.*) (\S+)$/, '$2 $1'), vorrelda = new Intl.Collator('et').compare; for (const q of K) mitu[q[0]] = (mitu[q[0]] || 0) + 1;
  INIMESED = K.map(q => { const s = mitu[q[0]] === 1 && saadik.get(q[0]); if (s) saadik.delete(q[0]); return { id: `k:${q[1]}`, n: q[0], k: q, ...(s ? { s } : {}) }; }).concat([...saadik.values()].map(s => ({ id: `s:${s.n}`, n: s.n, s }))).sort((a, b) => vorrelda(pere(a), pere(b)));
}
const inimene = id => (id[0] === 'k' ? INIMESED.find(q => q.k && q.k[1] === +id.slice(2)) : INIMESED.find(q => q.s && q.n === id.slice(2))) || { id, n: id[0] === 'k' ? `Candidate no. ${id.slice(2)}` : id.slice(2), s: HA.S.find(s => s.n === id.slice(2)), endine: true };
/** Külastaja poliitikud, igaüks üks kord: [salvestatud tunnus, inimene]. */
const omad_ = () => { const N = new Set(); return Minu.loe().p.map(id => [id, inimene(id)]).filter(([, q]) => !N.has(q.id) && N.add(q.id)); };
const kandErakond = k => D.nimed.erakonnad[k[2]] || 'Independent', ringkonnaNimi = r => `No. ${r}, ${RINGKOND[r - 1]}`;
/** Linnad ja vallad ning ringkonnad: { id, n, r: ringkondade numbrid, mk: maakondade read osaluse failis }. */
function koostaKohad() {
  const M = Object.keys(MAAKOND), read = (n, i) => n === 'Tallinn' || n === 'Tartu linn' ? [n] : [`${M[i]} maakond`];
  KOHAD = D.rahvastik.ov.map((n, i) => { const r = ringkonnas({ n, mk: D.rahvastik.mk[i] }); return { id: n, n, r: r ? [r] : [1, 2, 3], osalus: read(n, D.rahvastik.mk[i]) }; }).sort((a, b) => a.n.localeCompare(b.n, 'et')).concat(RINGKOND.map((n, i) => ({ id: `r${i + 1}`, n: `District no.\u00a0${i + 1}`, alla: n, r: [i + 1], osalus: i < 3 ? ['Tallinn'] : i === 9 ? ['Tartu linn'] : M.filter((_, j) => MAAKONNA_RINGKOND[j] === i + 1).map(m => `${m} maakond`) })));
}
const leiaKoht = id => KOHAD.find(q => q.id === id), minuKohad = () => Minu.loe().k.map(leiaKoht).filter(Boolean), minuErakonnad = () => D.erakonnad.read.filter(q => Lemmikud.on(q.n));
/** Kodu vald või Tallinna ringkond, kui aadress on selles seadmes meeles. */
function kodukoht() { const k = omaKoht(); if (!k?.kov) return null; if (k.kov !== 'Tallinn') return leiaKoht(k.kov === 'Toila vald' ? 'Jõhvi vald' : k.kov); const l = (k.asula || '').replace(/ linnaosa$/, '').replace(/^(Kesklinn|Põhja-Tallinn)a$/, '$1'), i = l ? RINGKOND.findIndex((n, j) => j < 3 && n.includes(l)) : -1; return leiaKoht(i < 0 ? 'Tallinn' : `r${i + 1}`); }

/* ---- Arvud ---- */
/** Hääled kohas: { aasta, V: {erakond: hääli}, loetud }. Valimisõhtul on see kogu ringkonna seis. */
function haaledKohas(q) {
  const R = D.ringkonnatulemus.read, liida = L => L.reduce((o, V) => { for (const k in V) o[k] = (o[k] || 0) + V[k]; return o; }, {}); if (loetud()) { const Q = q.r.map(r => R[r - 1][1]); return { aasta: 2027, V: liida(Q.map(t => t[3])), loetud: [summa(Q.map(t => t[0])), summa(Q.map(t => t[1]))] }; }
  const v = D.valimised.read.find(t => t[0] === q.n); return { aasta: 2023, V: v ? Object.fromEntries(v[3].map((h, i) => [NIMI[i], h]).filter(t => t[1])) : liida(q.r.map(r => R[r - 1][0])) };
}
/** Osalus 2027: koha maakondade viimane seis protsentides. */
function osalusKohas(q) { const A = D.valimisohtu.read[0]; if (A[0] !== 2027) return null; const S = q.osalus.map(n => A[1][n]?.at(-1)).filter(Boolean); if (S.length < 2) return S[0]?.[1] ?? null; const valijaid = summa(S.map(([h, p]) => p ? h / p * 100 : 0)); return valijaid ? summa(S.map(t => t[0])) / valijaid * 100 : null; }
const osalusEestis = () => { const p = D.valimisohtu.praegu, A = D.valimisohtu.read[0]; return p ? p[3] : A[0] === 2027 ? A[1].TOTAL.at(-1)?.[1] ?? null : null; };

/** „Pärnumaal“, „Tallinnas“: kelle osalus see on. */
const kus = n => n === 'Tallinn' ? 'Tallinn' : n === 'Tartu linn' ? 'Tartu city' : MAAKOND[n.replace(' maakond', '')];

/* ---- Kaardid ---- */
/** Üks valik: vajutades avanevad selle andmed. */
function kaart(id, liik, { n, et, alla, arv, silt, varv, sisu, lingid }) {
  const v = `${liik}|${id}`, on = lahti.has(v), uus = enneArvud[v] != null && enneArvud[v] !== arv; enneArvud[v] = arv;
  return `<li class="mvkaart${on ? ' on' : ''}"><button type="button" class="mvpea" data-ava="${esc(v)}" aria-expanded="${on}"><span class="mvnimi"><b${et ? ' lang="et"' : ''}>${liik === 'e' ? poolita(esc(n)) : esc(n)}</b><small>${alla}</small></span><span class="mvarv${uus ? ' uus' : ''}"><b>${varv != null ? MARK(varv) : ''}${arv}</b><small>${silt}</small></span>${ALLA}</button><div class="mvsisu"${on ? '' : ' hidden'}>${sisu}<div class="mvjalg">${lingid.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<button type="button" data-ara="${esc(v)}" aria-label="Remove: ${esc(n)}">Remove</button></div></div></li>`;
}
/** Kõik hääletused ühe ribana, osad alati samas järjekorras. */
const virn = A => `<div class="mvvirn" aria-hidden="true">${A.map((v, i) => v ? `<i style="--c:${HAALEVARV[i]};flex-grow:${v}"></i>` : '').join('')}</div><ul class="mvseletus">${A.map((v, i) => `<li>${MARK(i)}${VALIK[i]} <b>${v}</b></li>`).join('')}</ul>`;
function inimesekaart([id, q]) {
  const { s, k, endine } = q, n = HA.R.length - 1, I = s ? omad(s) : [], y = HA.D.kuni.slice(0, 4), h = k && D.ringkonnatulemus.kand?.[k[1]], valitud = k && D.ringkonnatulemus.valitud?.includes(k[1]), fr = s && (f => f.muud ? liikmeKohta(f) : f.et)(fraktsioon(viimati(s))), viimane = I.at(-1);
  const read = k ? [['District', ringkonnaNimi(k[3])], ...(h != null ? [[`Counted in the district${Otse.mark('haaled')}`, loetudTekst(D.ringkonnatulemus.read[k[3] - 1][1])]] : [['Votes', 'counted on the evening of 7 March']])] : D.nimed && s && !endine ? [['Candidate in 2027', D.nimed.read.some(t => t[0] === q.n) ? 'several candidates share this name, pick the right one from the list' : 'no candidate has this name']] : [];
  const haaled = I.length ? `<h3>Final votes in ${y} <small>${I.length} in all</small></h3>${virn(I.reduce((A, i) => (A[haal(s, i)]++, A), [0, 0, 0, 0, 0]))}` : '';
  return kaart(id, 'p', { n: q.n, et: true, alla: endine ? s ? 'Not an MP at the moment' : 'No data for this name at the moment' : k ? `${h != null ? `No. ${k[1]}, ` : ''}${esc(kandErakond(k))}${valitud ? '<strong>Elected to the Riigikogu</strong>' : ''}` : `MP, ${esc(fr)}`,
    ...(h != null ? { arv: nf(h), silt: h === 1 ? 'vote' : 'votes' } : k ? { arv: `no. ${k[1]}`, silt: 'candidate' } : viimane != null && !endine ? { arv: VALIK[haal(s, viimane)], silt: haalepaev(viimane), varv: haal(s, viimane) } : { arv: '–', silt: '' }),
    sisu: `${read.length ? faktid(read) : ''}${haaled}${k && s ? '<p class="mut">We matched the MP and the candidate by name.</p>' : ''}`, lingid: s ? [[saadikuLink(s), 'All votes']] : k ? [[link('kandidaadid'), 'All candidates']] : [] });
}
/** Hääletuse kuupäev; aasta on juures, kui see ei ole tänavune (aasta algul on failis veel eelmise aasta hääletused). */
const haalepaev = i => { const d = HA.R[i][0], y = d.slice(0, 4); return paev(d) + (+y === new Date().getFullYear() ? '' : ` ${y}`); };
const loetudTekst = t => `${nf(t[0])} of ${nf(t[1])} polling stations`;
function erakonnakaart(q) {
  const h = D.erakonnad.haaled?.[1][q.k], tulemus = (t, k) => t ? `${sada(t[1])}${t[2] ? ` (${t[2]} ${t[2] === 1 ? 'seat' : 'seats'})` : ''}` : 'had no list of its own';
  return kaart(q.n, 'e', { n: q.n, alla: h ? `${nf(h[0])} votes` : q.f ? `${q.f} MPs in its group` : 'No group in the Riigikogu', ...(h ? { arv: sada(h[1]), silt: 'of votes' } : { arv: nf(q.l[0]), silt: 'members' }),
    sisu: `${faktid([['Candidates in 2027', q.kand ? nf(q.kand) : D.nimed ? 'no list of its own' : 'known in late January'], ...(h && D.ringkonnatulemus.valitud ? [['Seats in the Riigikogu, 2027', nf(h[2])]] : []), ['Riigikogu 2023', tulemus(q.rk, 'places')], ['Municipalities 2025', tulemus(q.kov && [0, q.kov[1]])], ['European Parliament 2024', tulemus(q.ep, 'places')], ...(h ? [['Members', nf(q.l[0])]] : [])])}`, lingid: [[link('erakonnad'), 'Parties page']] });
}
function kohakaart(q) {
  const f = faas(), kohti = summa(q.r.map(r => D.kandidaadid.aasta === 2027 ? D.kandidaadid.kohti[r - 1] : KOHTI27[r - 1])), H = haaledKohas(q), o = osalusKohas(q), mitu = D.nimed?.read.filter(k => q.r.includes(k[3])).length;
  const p = H.loetud && H.loetud[1] ? Math.floor(H.loetud[0] / H.loetud[1] * 100) : null, arv = f === 'lugemine' && p != null ? { arv: `${p}%`, silt: 'of stations counted' } : o != null ? { arv: sada(o), silt: q.alla && !q.osalus.includes('Tallinn') ? 'have voted' : `of voters in ${kus(q.osalus[0])} have voted` } : { arv: kohti, silt: 'seats, 2027' };
  return kaart(q.id, 'k', { n: q.n, et: !q.alla, alla: q.alla || (q.r.length > 1 ? 'Districts no. 1, 2 and 3' : `District no. ${q.r[0]}`), ...arv,
    sisu: `${faktid([['Seats in the Riigikogu, 2027', kohti], ...(mitu ? [['Candidates', nf(mitu)]] : []), ...(o != null ? [[`Voter turnout <small>${q.osalus.map(n => n.replace(/^(\S+) maakond$/, (a, m) => MAAKOND[m] || a)).join(', ')}</small>${f === 'haaletus' ? Otse.mark('osalus') : ''}`, sada(o)]] : [])])}${H.loetud ? faktid([['Counted in the district', loetudTekst(H.loetud)], ['Online votes', loetud()[2] ? 'counted' : 'not counted yet']]) : ''}`, lingid: [[link('haaletuskoht'), 'Where to vote'], [link('valimised'), 'Results on a map']] });
}
/* ---- Kõik tulemused, külastaja valikud ees ja oranžid ---- */
/** Võrdlustabel. veerud: [pealkiri, kas külastaja valik, kas ainult laias tabelis]; read: [nimi, lahtrid, kas külastaja valik]. Esimene veerg jääb kerides paigale. */
const tabel = (nimi, veerud, read) => `<div class="mvtabel" role="region" tabindex="0" aria-label="${nimi}"><table><thead><tr>${veerud.map(([t, oma, lai]) => `<th scope="col"${oma ? ' class="oma"' : lai ? ' class="lai"' : ''}>${t}</th>`).join('')}</tr></thead><tbody>${read.map(([n, L, oma]) => `<tr${oma ? ' class="oma"' : ''}><th scope="row"><span>${oma ? TAHT : ''}<span>${n}</span></span></th>${L.map((q, i) => `<td${veerud[i + 1][2] ? ' class="lai"' : ''}>${q ?? '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** Protsent ja selle all riba; `mx` on kõige pikema riba arv. */
const lahter = (v, mx, all = '') => v == null ? null : `<span class="mvriba" style="--p:${Math.max(0, Math.min(100, v / mx * 100))}%">${sada(v)}${all}</span>`;
const poolita = n => n.replace(/(\S)(erakond|demokraadid|kandidaadid|poolsed)/, '$1&shy;$2'), kohanimi = q => q.alla ? `No. ${q.r[0]}` : q.n === 'Tartu linn' ? RINGKOND[9] : q.n, ette = (L, oma) => [...L.filter(oma), ...L.filter(q => !oma(q))], kastis = (id, h, alla, sisu) => `<section class="mvkoik${id === vaade ? ' valitud' : ''}" id="koik-${id}" aria-labelledby="kh-${id}"><button type="button" class="mvsuurenda" aria-label="Full screen" data-tais="${id}">${SUURENDA}</button><h3 id="kh-${id}">${h}</h3><p class="mut">${alla}</p>${sisu}</section>`;
/** Kõik erakonnad: kogu Eesti ja külastaja piirkonnad kõrvuti. */
function erakonnatabel() {
  const uus = !!loetud(), eesti = { r: RINGKOND.map((_, i) => i + 1) }, enne = {}; for (const [V] of D.ringkonnatulemus.read) for (const n in V) enne[n] = (enne[n] || 0) + V[n]; const S = summa(Object.values(enne)), P = minuKohad(), K = [eesti, ...P], O = K.map(q => { const { V } = haaledKohas(q), s = summa(Object.values(V)); return n => s && V[n] != null ? V[n] / s * 100 : null; }), { V } = haaledKohas(eesti), kohad = n => { const e = D.erakonnad.read.find(q => q.n === n); return e ? uus ? D.erakonnad.haaled?.[1][e.k]?.[2] : e.rk?.[2] : null; };
  const N = Object.keys(V).filter(n => n && V[n]).sort((a, b) => a.localeCompare(b, 'et')); if (V['']) N.push(''); const mx = Math.max(...N.flatMap(n => O.map(f => f(n) || 0))), jagatud = !uus || D.ringkonnatulemus.valitud;
  return kastis('erakonnad', `${uus ? 'How are the votes split?' : 'How were the votes split?'}${Otse.mark('haaled')}`, uus ? `Share of the votes counted, parliamentary election 2027. ${eHaaled()}. The small number is the 2023 result.` : `Share of the vote, parliamentary election 2023. New numbers arrive on the evening of 7 March.`,
    tabel('Party results', [['Party'], ['All of Estonia'], ...(jagatud ? [['Seats', false, P.length > 1]] : []), ...P.map(q => [esc(kohanimi(q)), true])], ette(N, n => !!n && Lemmikud.on(n)).map(n => [`<span>${poolita(esc(n || 'Independent candidates'))}${jagatud && P.length > 1 ? `<small>${kohad(n) || 0} ${+kohad(n) === 1 ? 'seat' : 'seats'}</small>` : ''}</span>`, [lahter(O[0](n), mx, uus && enne[n] ? `<small>${sada(enne[n] / S * 100)}</small>` : ''), ...(jagatud ? [kohad(n) || '0'] : []), ...O.slice(1).map(f => lahter(f(n), mx))], !!n && Lemmikud.on(n)]))
    + (P.length ? P.some(q => q.n === 'Jõhvi vald') && !uus ? '<p class="mut">The votes of Jõhvi and Toila municipalities are combined here. The municipality columns leave out votes that are not recorded under any municipality, such as those cast abroad.</p>' : !uus && P.some(q => !q.alla) ? '<p class="mut">The municipality columns leave out votes that are not recorded under any municipality, such as those cast abroad.</p>' : uus && P.some(q => !q.alla) ? '<p class="mut">The column for a municipality or city shows votes for the whole district, because municipal figures arrive later.</p>' : '' : `<button type="button" class="mvlisa" data-lisa="k">${PLUSS}<span>Add your place and compare</span></button>`));
}
const OSALUSE_AEG = ['Monday evening', 'Tuesday evening', 'Wednesday evening', 'Thursday evening', 'Friday evening', 'Saturday evening', '12:00 on election day', '16:00 on election day', '20:00 on election day'];
/** Osalus kõigis maakondades; püstkriips on 2023. aasta samal ajal. */
function osalusread() {
  const [[y, A], B] = D.valimisohtu.read, uus = y === 2027, i = A.TOTAL.length - 1, oma = new Set(minuKohad().flatMap(q => q.osalus)), N = Object.keys(A).filter(n => !['TOTAL', 'FOREIGN'].includes(n)).sort((a, b) => a.localeCompare(b, 'et')), nimi = n => n === 'Harju maakond' ? 'Harju County<small>without Tallinn</small>' : n === 'Tartu maakond' ? 'Tartu County<small>without Tartu city</small>' : n === 'Tartu linn' ? RINGKOND[9] : n.replace(/^(\S+) maakond$/, (a, m) => MAAKOND[m] || a), hetk = OSALUSE_AEG[i], rida = n => `<li${oma.has(n) ? ' class="oma"' : ''}><span>${oma.has(n) ? TAHT : ''}<span>${n === 'TOTAL' ? 'All of Estonia' : nimi(n)}</span></span><i style="--p:${A[n].at(-1)[1]}%${uus ? `;--k:${B[1][n][i][1]}%` : ''}"></i><b>${sada(A[n].at(-1)[1])}</b></li>`;
  return kastis('osalus', uus ? `How many people have voted?${Otse.mark('osalus')}` : 'How many people voted?', uus ? `Share of voters, as of ${hetk}. The vertical line is 2023 at the same point.` : 'Share of voters, parliamentary election 2023. New numbers arrive from 1 March.', `<ul class="mvosalus${uus ? ' vordlus' : ''}">${['TOTAL', ...ette(N, n => oma.has(n))].map(rida).join('')}</ul>`);
}
/** Kõik 12 ringkonda: kohad, loetud osa ja külastaja erakondade tulemus. */
function ringkonnatabel() {
  const uus = !!loetud(), oma = new Set(minuKohad().flatMap(q => q.r)), E = minuErakonnad().map(q => q.n), lai = E.length > 0, R = KOHAD.filter(q => q.alla), O = R.map(q => { const { V } = haaledKohas(q), s = summa(Object.values(V)); return { s, f: n => s && V[n] != null ? V[n] / s * 100 : null }; }), mx = Math.max(1, ...O.flatMap(o => E.map(n => o.f(n) || 0)));
  return kastis('ringkonnad', `All 12 districts${Otse.mark('haaled')}`, `Parliamentary election ${uus ? 2027 : 2023}. ${E.length ? 'You can see what share of the vote your parties won in each district.' : 'Choose a party to see how many votes it won in each district.'}`,
    tabel('Districts', [['District'], [uus ? 'Seats' : 'Seats in 2023', false, lai], ...(uus ? [['Counted', false, lai]] : []), ['Votes', false, lai], ...E.map(n => [poolita(esc(n)), true])], ette(R.map((q, i) => [q, O[i]]), ([q]) => oma.has(q.r[0])).map(([q, o]) => { const t = D.ringkonnatulemus.read[q.r[0] - 1][1], kohti = (uus ? KOHTI27 : KOHTI23)[q.r[0] - 1], osa = t?.[1] ? `${Math.floor(t[0] / t[1] * 100)}%` : null; return [`<em>${q.r[0]}</em><span>${q.alla}${lai ? `<small>${uus ? `${kohti} seats${osa ? `, ${osa} counted` : ''}` : `${kohti} seats, ${nf(o.s)} votes`}</small>` : ''}</span>`, [kohti, ...(uus ? [osa] : []), nf(o.s), ...E.map(n => lahter(o.f(n), mx))], oma.has(q.r[0])]; })) + (E.length ? '' : `<button type="button" class="mvlisa" data-lisa="e">${PLUSS}<span>Add your party and compare</span></button>`));
}
/** Viimased lõpphääletused: kogu Riigikogu ja külastaja saadikud. */
function haaletusread() {
  const n = HA.R.length, S = omad_().map(([, q]) => q).filter(q => q.s && !q.endine), I = Array.from({ length: Math.min(5, n) }, (_, i) => n - 1 - i);
  return kastis('riigikogu', 'Latest votes in the Riigikogu', S.length ? 'The bar shows the whole Riigikogu; your MPs are below it.' : 'The bar shows how the whole Riigikogu voted. Add an MP to see their vote too.', `<ul class="mvhaaled">${I.map(i => { const A = HA.R[i][3]; return `<li><a href="${haaletuseLink(i)}"><span>${esc(lyhem(lihtne(HA.R[i])[0], 110).replace(/,? (ja|ning|või|and|or) …$/, ' …'))}</span><small>${haalepaev(i)}: ${A[0]} for, ${A[1]} against, ${A[2]} abstained</small></a><div class="mvvirn" aria-hidden="true">${A.map((v, k) => v ? `<i style="--c:${HAALEVARV[k]};flex-grow:${v}"></i>` : '').join('')}</div>${S.length ? `<p class="mvomad">${S.map(q => { const z = haal(q.s, i); return `<span>${z < 0 ? '' : MARK(z)}<b lang="et">${esc(q.n)}</b> ${z < 0 ? 'was not an MP' : VALIK[z]}</span>`; }).join('')}</p>` : ''}</li>`; }).join('')}</ul><ul class="mvseletus">${VALIK.map((v, i) => `<li>${MARK(i)}${v}</li>`).join('')}</ul>`);
}
/** Ühe ringkonna kõik kandidaadid numbri järgi, külastaja omad ees. */
function kandidaadiread() {
  const oma = new Set(omad_().map(([, q]) => q.k?.[1]).filter(Boolean)), r = kandRingkond || omad_().find(([, q]) => q.k)?.[1].k[3] || minuKohad()[0]?.r[0] || 1, H = D.ringkonnatulemus.kand, on = new Set(D.ringkonnatulemus.valitud || []), L = ette(D.nimed.read.filter(k => k[3] === r), k => oma.has(k[1])), n = koikKand ? L.length : Math.max(12, L.filter(k => oma.has(k[1])).length + 5), t = D.ringkonnatulemus.read[r - 1][1];
  return kastis('kandidaadid', `All candidates${H ? Otse.mark('haaled') : ''}`, H ? `Votes in the district. Counted: ${loetudTekst(t)}. ${eHaaled()}. Candidates are listed by number.` : 'Votes will appear here on the evening of 7 March. Candidates are listed by number.', `${ringkonnavalik(r)}<ul class="mvkand">${L.slice(0, n).map(k => `<li${oma.has(k[1]) ? ' class="oma"' : ''}><i>${k[1]}</i><span><b lang="et">${oma.has(k[1]) ? TAHT : ''}${esc(k[0])}</b><small>${esc(kandErakond(k))}${on.has(k[1]) ? '. <strong>Elected to the Riigikogu</strong>' : ''}</small></span><b>${H ? nf(H[k[1]] || 0) : ''}</b></li>`).join('')}</ul>${n < L.length ? `<button type="button" class="mvlisa" data-koik="1"><span>Show all ${L.length} candidates</span></button>` : ''}`);
}
const KOHTI23 = [10, 13, 8, 16, 6, 5, 6, 7, 7, 8, 8, 7], KOHTI27 = [10, 13, 8, 16, 6, 5, 6, 6, 8, 8, 8, 7];      // Vabariigi Valimiskomisjon, 3.12.2026; pärast jaanuari on samad arvud failis kandidaadid.json

/** Tulemuste osad: tunnus, lühike nimi, selgitus aknas ja sisu. Külastaja saab iga osa ära peita. */
const OSAD = [['erakonnad', 'Parties', 'How the votes are split', erakonnatabel], ['ringkonnad', 'Districts', 'Seats and votes in 12 districts', ringkonnatabel], ['kandidaadid', 'Candidates', 'All candidates and their votes', kandidaadiread], ['osalus', 'Voter turnout', 'How many people have voted', osalusread], ['riigikogu', 'Parliament', 'Latest votes', haaletusread]];
/* ---- Leht ---- */
/** Kaks kasti kõige üleval: mis on praegu kõige tähtsam. */
function praegu() {
  const f = faas(), d = tana(), o = osalusEestis(), L = loetud(), jargmine = SUNDMUS.find(q => q[0] >= d + (d !== 59)), kast = (a, t, m = '', h = '') => `<${h ? `a href="${h}"` : 'div'} class="mvkast"><b>${a}${m}</b><span>${t}</span></${h ? 'a' : 'div'}>`, osalus = o == null ? kast('Voter turnout', 'The first numbers arrive this evening.', '', link('valimisohtu')) : kast(sada(o), 'of voters have voted', Otse.mark('osalus'), link('valimisohtu'));
  if (f === 'enne') return kast(`${65 - d} ${65 - d === 1 ? 'day' : 'days'}`, 'until election day, 7 March') + kast(jargmine[0] === d ? 'Today at 9:00' : kuup(jargmine[0]), jargmine[2], '', link('valimiskalender'));
  if (f === 'haaletus') return osalus + kast(d < 65 ? kuup(65) : '20:00', d < 65 ? 'is election day' : 'polling stations close', '', link('haaletuskoht'));
  return kast(L ? `${Math.floor(L[0] / L[1] * 100)}%` : '–', L ? koikLoetud() ? 'of polling stations and all online votes counted' : L[2] ? 'of polling stations and the online votes are counted' : 'of polling stations counted, online votes not yet' : 'Votes are being counted', Otse.mark('haaled'), link('valimisekraan')) + osalus;
}
const LIIK = {
  p: { kysi: 'Which politicians do you follow?', miks: () => D.nimed ? 'You will see their votes and how they voted in the Riigikogu.' : 'You will see how they vote in the Riigikogu. Candidates will be added in late January.', h: 'Politicians', lisa: 'Add a politician', vali: 'Choose politicians', otsi: 'Type a name', tyhi: () => D.nimed ? 'A candidate or a member of parliament. On election night you will see their votes here.' : 'See how a member of parliament votes. Candidates will be added in late January.' },
  e: { kysi: 'Which parties do you follow?', miks: () => 'They come first in every table and are orange.', h: 'Parties', lisa: 'Add a party', vali: 'Choose parties', tyhi: () => 'See members, seats and votes, also in your own area.' },
  x: { kysi: 'Which results shall we show?', miks: () => 'You can change all of this later with the “Edit choices” button.' },
  k: { kysi: 'Where do you vote?', miks: () => 'Choose your municipality, city or district. You can choose more than one.', h: 'Places', lisa: 'Add a place', vali: 'Choose places', otsi: 'Type a municipality, city or city district', tyhi: () => 'See how people voted in your municipality or district.' }
};
/** Kui midagi ei ole veel valitud, on valiku kohal üks rida, mis avab valimise akna. */
const lisarida = (mis, b, alla) => `<li><button type="button" class="mvlisarida" ${mis}><span class="mvnimi"><b>${b}</b><small>${alla}</small></span><i>${PLUSS}</i></button></li>`;
function osa(k, L) {
  const q = LIIK[k], kodu = k === 'k' && !L.length && kodukoht();
  return `<section class="mvosa" aria-labelledby="mv-${k}"><div class="mvh"><h2 id="mv-${k}">${q.h}</h2>${L.length ? `<button type="button" class="mvlisa" data-lisa="${k}" aria-label="${q.lisa}">${PLUSS}<span>Add</span></button>` : ''}</div>${L.length ? `<ul class="mvloend">${L.join('')}</ul>` : `<ul class="mvloend">${kodu ? lisarida(`data-kodu="${esc(kodu.id)}"`, `Add ${esc(kodu.alla || kodu.n)}`, 'Your home area') + lisarida(`data-lisa="${k}"`, 'Choose another place', 'A municipality or a district') : lisarida(`data-lisa="${k}"`, q.lisa, q.tyhi())}</ul>`}</section>`;
}
/** Kuidas sama nuppu, linki või tabelit pärast uuendust üles leida: [valija, mitmes]. */
const fookus = f => { const k = Object.keys(f.dataset)[0], v = `main ${f.id ? `#${f.id}` : k ? `[data-${k}="${CSS.escape(f.dataset[k])}"]` : f.matches('.mvtabel') ? `.mvtabel[aria-label="${CSS.escape(f.getAttribute('aria-label'))}"]` : `a[href="${CSS.escape(f.getAttribute('href') || '')}"]`}`; return [v, [...document.querySelectorAll(v)].indexOf(f)]; };
let vaade = 'erakonnad'; const keritud = {};
/** Telefonis on korraga näha üks osa; täisekraanil libiseb õige osa ette. */
function vali(k, sujuvalt = true) {
  if (!TAIS.on) { vaade = k; document.querySelectorAll('.mvkoik').forEach(q => q.classList.toggle('valitud', q.id === `koik-${k}`)); const y = $('koik').getBoundingClientRect().top; if (y < 0) scrollBy({ top: y }); }
  else { TAIS.siht = k; if (k !== 'minu') vaade = k; const q = k === 'minu' ? TAIS.kast.querySelector('.mvminu') : $(`koik-${k}`), R = TAIS.kast.querySelector('.mvrida'); R.scrollTo({ left: q.offsetLeft - R.firstElementChild.offsetLeft, behavior: sujuvalt && !VAIKNE.matches ? 'smooth' : 'instant' }); TAIS.osa = k; }
  sakk();
}
/** Märgib valitud saki ja toob selle nähtavale. */
function sakk() {
  const N = $('hypped'), k = TAIS.on ? TAIS.osa : vaade; for (const b of N.children) { const on = b.dataset.hype === k; b.setAttribute('aria-pressed', on); if (on) N.scrollTo({ left: b.offsetLeft - (N.clientWidth - b.offsetWidth) / 2, behavior: VAIKNE.matches ? 'instant' : 'smooth' }); }
}

/* ---- Täisekraan: telefonis üks osa korraga (kõrvale libistades järgmine), arvutis ja teleris kõik ühel ekraanil ---- */
const TAIS = { on: false, osa: 'minu', siht: null, read: [] };
/** Suurel ekraanil: kes on kelle all. Ringkonnad ja osalus on pikad ja saavad terve veeru, lühemad on kahekaupa. Viis osa korraga ei mahu: siis jäävad viimased hääletused suurelt ekraanilt välja. */
function paiguta() {
  const on = k => TAIS.read.includes(k), L = ['erakonnad', 'kandidaadid', 'riigikogu'].filter(on), liigne = L.length > 2 && on('ringkonnad') && on('osalus') ? L.pop() : '', V = [...(L.length ? [[1.1, ...L.slice(0, 2)]] : []), ...(on('ringkonnad') ? [[1.1, 'ringkonnad']] : []), ...(on('osalus') ? [[.8, 'osalus']] : []), ...(L[2] ? [[.9, L[2]]] : [])];
  TAIS.kast.querySelector('.mvrida').style.setProperty('--veerud', ['.74', ...V.map(q => q[0])].map(w => `minmax(0, ${w}fr)`).join(' ')); if (liigne) $(`koik-${liigne}`).classList.add('liigne');
  V.forEach(([, a, b], i) => { const piir = !b ? 41 : a !== 'erakonnad' ? 21 : b === 'kandidaadid' ? 26 : 24, pane = (k, r) => { $(`koik-${k}`).style.gridArea = `${r} / ${i + 2} / ${k === a ? piir : 41} / auto`; $(`koik-${k}`).classList.toggle('all', r > 1); }; pane(a, 1); if (b) pane(b, piir); });
}
function avaTais(k) {
  if (TAIS.on) return; TAIS.on = true; TAIS.y = scrollY; TAIS.kust = document.activeElement; const main = document.querySelector('main');
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => { if (TAIS.on) TAIS.paris = true; else document.exitFullscreen(); }).catch(() => {});      // iPhone seda ei luba, siis katab töölaud lihtsalt kogu lehe
  const K = TAIS.kast ||= Object.assign(document.createElement('div'), { id: 'mvtais', innerHTML: `<header><b>My election</b><span class="mvmark"><img src="/favicon.svg" alt="" width="26" height="26">rebane<i>.tech</i></span><button type="button" data-seadista aria-label="Edit choices">${$('seadista').querySelector('svg').outerHTML}<span>Edit choices</span></button><button type="button" data-valju aria-label="Exit full screen">${RIST}<span>Exit</span></button></header><div class="mvrida"><section class="mvminu" aria-label="Your choices"></section></div>` });
  K.setAttribute('role', 'dialog'); K.setAttribute('aria-modal', 'true'); K.setAttribute('aria-label', 'My election in full screen'); main.append(K); const R = K.querySelector('.mvrida');
  TAIS.kohad = ['praegu', 'laud', 'mvseis', 'hypped', 'tulemused'].map(id => { const e = $(id), m = document.createComment(''); e.before(m); return [e, m]; });
  K.querySelector('.mvminu').append($('praegu'), $('laud'), $('mvseis')); R.before($('hypped')); R.append($('tulemused')); paiguta();
  TAIS.kinni = [...main.children, ...document.body.children].filter(e => e !== K && e !== main && !e.inert && !e.matches('script, .lemmikteade, dialog')); for (const e of TAIS.kinni) e.inert = true;
  document.documentElement.classList.add('mvtaiskraan'); history.pushState({ mvtais: 1 }, ''); addEventListener('popstate', suleTais); addEventListener('keydown', taisKlahv); document.addEventListener('fullscreenchange', taisMuutus); document.addEventListener('visibilitychange', valvel);
  R.onscroll = () => { if (TAIS.siht) return; const P = [K.querySelector('.mvminu'), ...K.querySelectorAll('.mvkoik')], x = R.scrollLeft, lopp = x + R.clientWidth > R.scrollWidth - 4 && x > 4, q = lopp ? P.at(-1) : P.reduce((a, b) => Math.abs(b.offsetLeft - P[0].offsetLeft - x) < Math.abs(a.offsetLeft - P[0].offsetLeft - x) ? b : a), k = q.id.slice(5) || 'minu'; if (k !== TAIS.osa) { TAIS.osa = k; if (k !== 'minu') vaade = k; sakk(); } }; R.onpointerdown = R.onwheel = R.ontouchstart = () => { TAIS.siht = null; };
  vali(k, false); K.querySelector('[data-valju]').focus({ preventScroll: true }); valvel();
}
function suleTais(e) {
  if (!TAIS.on) return; TAIS.on = TAIS.paris = false; removeEventListener('popstate', suleTais); removeEventListener('keydown', taisKlahv); document.removeEventListener('fullscreenchange', taisMuutus); document.removeEventListener('visibilitychange', valvel); valvel();
  for (const [q, m] of TAIS.kohad) m.replaceWith(q); for (const q of TAIS.kinni) q.inert = false; TAIS.kast.remove(); document.documentElement.classList.remove('mvtaiskraan'); naita(); scrollTo({ top: TAIS.y, behavior: 'instant' }); sakk(); (TAIS.kust?.isConnected ? TAIS.kust : $('taisnupp')).focus({ preventScroll: true });
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (e?.type !== 'popstate') history.back();
}
const taisMuutus = () => { if (TAIS.paris && !document.fullscreenElement) { TAIS.paris = false; if (!dialoog) suleTais(); } }, taisKlahv = e => { if (e.key === 'Escape' && !dialoog && !document.querySelector('dialog[open]')) { e.preventDefault(); suleTais(); } };
/** Hääletamise ja lugemise ajal ei lähe ekraan pimedaks, kui täisekraan on lahti. */
let valve = null; async function valvel() { const vaja = TAIS.on && !document.hidden && ['haaletus', 'lugemine'].includes(faas()); try { if (vaja && !valve) { valve = await navigator.wakeLock.request('screen'); valve.addEventListener('release', () => { valve = null; }); } else if (!vaja && valve) await valve.release(); } catch { /* seade ei luba */ } }

function naita() {
  const f = document.activeElement?.closest?.('main :is(a, button, select, .mvtabel)'), v = f && fookus(f);
  document.querySelectorAll('.mvtabel').forEach(q => { keritud[q.getAttribute('aria-label')] = q.scrollLeft; }); document.querySelectorAll('.mvkoik').forEach(q => { keritud[q.id] = q.scrollTop; }); $('praegu').innerHTML = praegu(); const kokku = Minu.loe(), O = OSAD.filter(q => (q[0] !== 'kandidaadid' || D.nimed) && !kokku.x.includes(q[0])), V = ['erakonnad', 'ringkonnad', ...(D.nimed ? ['osalus'] : [])], veerud = [O.filter(q => V.includes(q[0])), O.filter(q => !V.includes(q[0]))]; for (const [a, b] of [[0, 1], [1, 0]]) if (!veerud[a].length && veerud[b].length > 1) veerud[a].push(veerud[b].pop()); const J = veerud.flat(); if (!J.some(q => q[0] === vaade)) vaade = J[0]?.[0]; $('tulemused').innerHTML = veerud.filter(q => q.length).map(q => `<div>${q.map(o => o[3]()).join('')}</div>`).join(''); $('koik').hidden = !O.length; $('seadista').hidden = $('taisnupp').hidden = false; $('seadista').lastElementChild.textContent = kokku.p.length + kokku.k.length + minuErakonnad().length ? 'Edit choices' : 'Choose what you see'; $('mvselgitus').textContent = kokku.p.length + kokku.k.length + minuErakonnad().length ? 'Your choices come first and are orange.' : 'Once you add your choices above, they come first here and are orange.'; document.querySelectorAll('.mvtabel').forEach(q => { q.scrollLeft = keritud[q.getAttribute('aria-label')] || 0; }); $('hypped').dataset.n = O.length; $('hypped').innerHTML = [['minu', 'Choices'], ...J].map(([k, t]) => `<button type="button" data-hype="${k}" aria-pressed="${k === (TAIS.on ? TAIS.osa : vaade)}">${t}</button>`).join(''); TAIS.read = J.map(q => q[0]); if (TAIS.on) paiguta();
  $('laud').innerHTML = osa('p', omad_().map(inimesekaart)) + osa('e', minuErakonnad().map(erakonnakaart)) + osa('k', minuKohad().map(kohakaart));
  document.querySelectorAll('.mvkoik').forEach(q => { q.scrollTop = keritud[q.id] || 0; }); const t = Otse.andmed()?.kontrollitud; $('mvseis').textContent = faas() === 'enne' || !t ? '' : `We last checked for new numbers ${Otse.millal(t)}.${loetud() ? ' The result is provisional until the National Electoral Committee confirms it.' : ''}`; if (v && !f.isConnected) document.querySelectorAll(v[0])[v[1]]?.focus({ preventScroll: true });
}

/* ---- Eemaldamine ja tagasivõtmine ---- */
let teade, kell; function teata(tekst, tagasi) {
  if (!teade) { teade = document.createElement('div'); teade.className = 'lemmikteade'; teade.innerHTML = '<span role="status"></span><button type="button">Undo</button>'; document.body.append(teade); }
  const [s, b] = teade.children; s.textContent = tekst; b.hidden = !tagasi; b.onclick = () => { teade.classList.remove('on'); tagasi(); }; void teade.offsetWidth; teade.classList.add('on'); clearTimeout(kell); kell = setTimeout(() => teade.classList.remove('on'), 5000);
}
function eemalda(v) {
  const [liik, id] = [v[0], v.slice(2)]; if (liik === 'e') { Lemmikud.vaheta(id); return teata(`Removed: ${id}`, () => Lemmikud.on(id) || Lemmikud.vaheta(id)); }
  const i = Minu.loe()[liik].indexOf(id), n = liik === 'k' ? leiaKoht(id)?.n : inimene(id).n; Minu.vaheta(liik, id); teata(`Removed: ${n}`, () => Minu.on(liik, id) || Minu.vaheta(liik, id, i));
}

/* ---- Valimise aken ---- */
/** Read: { id, n, alla, on, sona: otsingu sõnad, ryhm }. */
function valikud(k) {
  if (k === 'e') return D.erakonnad.read.map(q => ({ id: q.n, n: q.n, alla: q.f ? `${q.f} MPs in its group` : 'No group in the Riigikogu', on: Lemmikud.on(q.n), sona: q.n }));
  if (k === 'k') { const oma = Minu.loe().k, kodu = kodukoht()?.id; return KOHAD.map(q => ({ id: q.id, n: q.alla || q.n, alla: `${q.alla ? q.n : q.r.length > 1 ? 'Districts no. 1, 2 and 3' : `District no. ${q.r[0]}`}${q.id === kodu ? ', your home' : ''}`, on: oma.includes(q.id), sona: `${q.n} ${q.alla || ''} ${q.r[0] < 4 ? 'Tallinn' : ''}`, ryhm: q.alla ? 'Electoral districts' : 'Municipalities and cities', ees: q.id === kodu })).sort((a, b) => b.ees - a.ees); }
  if (k === 'x') { const X = Minu.loe().x; return OSAD.filter(q => q[0] !== 'kandidaadid' || D.nimed).map(([id, n, alla]) => ({ id, n, alla, on: !X.includes(id), sona: n })); }
  const oma = new Map(omad_().map(([id, q]) => [q.id, id])), R = new Set(minuKohad().flatMap(q => q.r)), ryhm = q => D.nimed && R.size ? q.k && R.has(q.k[3]) ? 'Candidates in your district' : 'Others' : undefined; return INIMESED.map(q => ({ ryhm: ryhm(q), id: q.id, salv: oma.get(q.id), n: q.n, alla: q.k ? `No. ${q.k[1]}, ${kandErakond(q.k)}, district no. ${q.k[3]}${q.s ? ', MP' : ''}` : suur(liikmeKohta(fraktsioon(viimati(q.s)))), on: oma.has(q.id), sona: `${q.n} ${q.k ? q.k[1] : ''}` })).sort((a, b) => (a.ryhm === 'Teised') - (b.ryhm === 'Teised'));
}
/** Aken: üks samm („Lisa“) või mitu järjest (esimene seadistamine ja „Muuda valikuid“). Iga vajutus jääb kohe meelde, seepärast võib akna igal hetkel sulgeda. */
function avaAken(sammud) {
  const mitu = sammud.length > 1, d = dialoog = document.createElement('dialog'), n = 150, kust = document.activeElement?.dataset?.lisa || ''; let nr = 0; d.className = 'tutvustus klaas sammuaken mvvalik'; d.setAttribute('aria-labelledby', 'mvvali-nimi'); document.body.append(d);
  const samm = () => {
    const k = sammud[nr], q = LIIK[k]; d.innerHTML = `<button type="button" class="sulge" aria-label="Close">${RIST}</button>${mitu ? `<p class="samm"><span>${nr + 1}/${sammud.length}</span>${sammud.map((_, i) => `<i${i <= nr ? ' class="on"' : ''}></i>`).join('')}</p>` : ''}<h2 id="mvvali-nimi" tabindex="-1">${mitu ? q.kysi : q.vali}</h2>${mitu ? `<p class="sammujutt">${q.miks()}</p>` : ''}${q.otsi ? `<input id="mvotsi" type="search" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" placeholder="${q.otsi}" aria-label="${q.otsi}">` : ''}<ul id="mvvastused"></ul><div class="sammunupud">${nr ? '<button type="button" class="nupp vaikne" data-tagasi>Back</button>' : ''}<button type="button" class="nupp" data-edasi></button></div>`;
    const ul = d.querySelector('ul'), inp = d.querySelector('input'), nupp = () => { d.querySelector('[data-edasi]').textContent = nr === sammud.length - 1 ? 'Done' : valikud(k).some(r => r.on) ? 'Next' : 'Skip'; }, loend = () => {
      const Q = lame(inp?.value || '').split(/[ -]/).filter(Boolean), A = valikud(k).filter(r => { const S = lame(r.sona).split(/[ -]/); return Q.every(t => S.some(s => s.startsWith(t))); }); let r0;
      ul.innerHTML = A.length ? A.slice(0, n).map(r => { const h = r.ryhm && r.ryhm !== r0 && !r.ees ? `<li class="mvryhm">${r0 = r.ryhm}</li>` : ''; return `${h}<li><button type="button" data-id="${esc(r.id)}" ${k === 'x' ? `role="switch" aria-checked="${r.on}"` : `aria-pressed="${r.on}"`}><span><b lang="et">${esc(r.n)}</b><small>${esc(r.alla)}</small></span>${k === 'x' ? '<s></s>' : Minu.TAHT}</button></li>`; }).join('') + (A.length > n ? `<li class="mut">${nf(A.length - n)} more. Type the start of a name.</li>` : '') : '<li class="mut">There is no such name here. Check the spelling.</li>';
    }; loend(); nupp(); inp?.addEventListener('input', () => { loend(); ul.scrollTop = 0; }); inp?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    ul.onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const r = valikud(k).find(q => q.id === b.dataset.id); if (k === 'e') Lemmikud.vaheta(r.id); else if (!Minu.vaheta(k, r.salv || r.id)) teata('Your browser does not let us remember your choice'); b.setAttribute(k === 'x' ? 'aria-checked' : 'aria-pressed', !r.on); nupp(); };
    if (d.open) d.querySelector('h2').focus();
  };
  d.addEventListener('click', e => { if (aknaTaga(d, e) || e.target.closest('.sulge')) return d.close(); if (e.target.closest('[data-tagasi]')) { nr--; samm(); } else if (e.target.closest('[data-edasi]')) { if (++nr < sammud.length) samm(); else d.close(); } });
  d.addEventListener('close', () => { d.remove(); dialoog = null; naita(); (kust ? document.querySelector(`main [data-lisa="${kust}"]`) : TAIS.on ? TAIS.kast.querySelector('[data-seadista]') : $('seadista'))?.focus({ preventScroll: true }); }); samm(); d.showModal(); (!mitu && LAI.matches && d.querySelector('input') || d.querySelector('h2')).focus();
}
const SAMMUD = ['k', 'e', 'p', 'x'];

/* ---- Andmed ---- */
const FAILID = ['erakonnad', 'ringkonnatulemus', 'valimisohtu'];
const lae = L => Promise.allSettled(L.map(async n => { delete malu[n]; D[n] = await andmed(n); }));
(async () => {
  try {
    const L = ['erakonnad', 'ringkonnatulemus', 'valimisohtu', 'valimised', 'rahvastik', 'kandidaadid']; await Promise.all([laeHaaled(), ...L.map(async n => { D[n] = await andmed(n).catch(e => { if (n !== 'ringkonnatulemus') throw e; return hangi('../andmed/ringkonnatulemus.json'); }); })]);
    if (D.kandidaadid.aasta === 2027) D.nimed = await andmed('kandidaadinimed').catch(() => null);
  } catch (e) { return viga($('laud'), e); }
  koostaInimesed(); koostaKohad(); naita(); document.body.classList.add('valmis');
  document.querySelector('main').addEventListener('change', e => { if (e.target.id === 'ringkond') { kandRingkond = +e.target.value; koikKand = false; naita(); } });
  document.querySelector('main').addEventListener('click', e => {
    const b = e.target.closest('[data-ava], [data-lisa], [data-ara], [data-kodu], [data-koik], [data-hype], [data-tais], [data-seadista], [data-valju]'); if (!b) return; const { ava, lisa, ara, kodu, koik, hype, tais } = b.dataset; if (hype) return vali(hype); if (tais) return avaTais(tais); if ('seadista' in b.dataset) return avaAken(SAMMUD); if ('valju' in b.dataset) return suleTais(); if (koik) { koikKand = true; return naita(); } if (lisa) return avaAken([lisa]); if (kodu) return Minu.vaheta('k', kodu); if (ara) { eemalda(ara); return document.querySelector(`main [data-lisa="${ara[0]}"]`)?.focus({ preventScroll: true }); }
    const on = b.getAttribute('aria-expanded') !== 'true'; lahti[on ? 'add' : 'delete'](ava); b.setAttribute('aria-expanded', on); b.parentNode.classList.toggle('on', on); b.nextElementSibling.hidden = !on;
  });
  $('seadista').onclick = () => avaAken(SAMMUD); $('taisnupp').onclick = () => avaTais('minu'); if (!Minu.loe().p.length && !Minu.loe().k.length && !Minu.tuttav()) avaAken(SAMMUD);   // esimesel korral küsime kohe
  const uuesti = () => { if (!dialoog) naita(); }; Minu.kuula(uuesti); Lemmikud.kuula(uuesti);
  // Hääletamise nädalal ja valimisõhtul küsib leht uusi arve iga kahe minuti järel; muul ajal ainult siis, kui päev on vahetunud
  let paev0 = tana(); setInterval(async () => { if (document.hidden || dialoog || document.activeElement?.id === 'ringkond') return; const f = faas(); if (f === 'haaletus' || f === 'lugemine') { if (Date.now() - kysitud < 12e4) return; kysitud = Date.now(); await lae(FAILID); naita(); } else if (paev0 !== tana()) { paev0 = tana(); naita(); } }, 1e4);
})();

/** Plaadi ja jagamispildi jaoks (tooriistad/avaandmed/jagamispildid.cjs): Eesti ringkonnad, kolm on tähega. Külastaja seda ei näe. */
window.pildiks = async () => {
  dialoog?.close();
  const P = await hangi('../rahvastik/piirid.json'), k = document.createElement('canvas'), s = devicePixelRatio, w = innerWidth, h = innerHeight, x0 = w > 900 ? 640 : 0, c = k.getContext('2d'), m = Math.min((w - x0) / 3900, h / 2560); k.id = 'kaart'; k.width = w * s; k.height = h * s; k.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9'; document.body.append(k); c.scale(s, s);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b0f2d'); g.addColorStop(.6, '#232356'); g.addColorStop(1, '#51407a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.translate(x0 + (w - x0 - 3730 * m) / 2 - 90 * m, h / 2 + 1270 * m); c.scale(m, -m); c.lineJoin = 'round';
  const VARV = ['#5a5fb0', '#6f74c8', '#4c4f9b', '#6267bb', '#565aa8', '#7a7fd2', '#4f539f', '#686cc0', '#5d61b3', '#8387d6', '#6064b8', '#5357a4'], OMA = [5, 7, 11], tee = n => { const q = new Path2D; for (const K of P.k[n]) { let [x, y] = K; q.moveTo(x, y); for (let i = 2; i < K.length; i += 2) q.lineTo(x += K[i], y += K[i + 1]); q.closePath(); } return q; };
  const nr = q => q.r.length > 1 ? 1 : q.r[0], L = KOHAD.filter(q => !q.alla && P.k[q.n]).map(q => [nr(q), tee(q.n)]).sort((a, b) => OMA.includes(a[0]) - OMA.includes(b[0])); for (const [r, q] of L) { c.fillStyle = c.strokeStyle = OMA.includes(r) ? '#ff9a5c' : VARV[r - 1]; c.lineWidth = 5; c.fill(q); c.stroke(q); } c.lineWidth = 5; c.strokeStyle = 'rgba(11,15,45,.28)'; for (const [, q] of L) c.stroke(q);
  for (const [x, y] of [[580, 960], [3400, 1960], [2960, 380]]) { c.save(); c.translate(x, y); c.scale(17, -17); c.translate(-12, -12); const q = new Path2D('M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z'); c.lineWidth = 2.4; c.strokeStyle = '#10163a'; c.stroke(q); c.fillStyle = '#fff'; c.fill(q); c.restore(); }
};
