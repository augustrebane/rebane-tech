// Minu valimised: ülal külastaja enda poliitikud, erakonnad ja piirkonnad, all kõik tulemused, kus tema valikud on ees ja oranžid. Valik on ainult selles seadmes (yhis/minu.js ja yhis/lemmikerakond.js).
// Uusi andmeid leht ei kogu: saadikud on failist riigikogu.json, kandidaadid ja numbrid failidest kandidaadid.json ja kandidaadinimed.json, erakonnad failist erakonnad.json, valdade 2023. aasta hääled failist valimised.json. Ainult selle lehe fail on ringkonnatulemus.json (tooriistad/avaandmed/valimine.py): ringkondade ja kandidaatide hääled.
// Neutraalne: edetabelit, ennustusi ega hinnanguid ei ole. Erakonnad on tähestiku järjekorras, külastaja enda valitud ees.
let D = {}, INIMESED = [], KOHAD = [], dialoog = null, kysitud = Date.now(), enneArvud = {}, kandRingkond = 0, koikKand = false; const lahti = new Set(), LAI = matchMedia('(min-width: 1000px)'), VAIKNE = matchMedia('(prefers-reduced-motion: reduce)');
const PAEV = 864e5, P0 = Date.UTC(2027, 0, 1), summa = V => V.reduce((a, b) => a + b, 0), sada = v => `${kymnendik(v)}%`, suur = t => t[0].toUpperCase() + t.slice(1), kuup = d => new Date(P0 + d * PAEV).toLocaleDateString(INGLISE ? 'en-GB' : 'et-EE', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const tana = () => Math.round((Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })) - P0) / PAEV);
/** Loetud jaoskonnad [loetud, kokku, kas e-hääled on loetud] või undefined. */
const loetud = () => D.ringkonnatulemus?.loetud, eHaaled = () => (loetud()?.[2] ? 'E-hääled on loetud' : 'E-hääli ei ole veel loetud').replace('E-', 'E-\u2060'), koikLoetud = () => !!loetud() && loetud()[0] >= loetud()[1] && !!loetud()[2];
const faas = () => { const t = Date.now(); return t < Otse.ALGUS ? 'enne' : t < Otse.KINNI ? 'haaletus' : koikLoetud() || t > Otse.LOPP ? 'labi' : 'lugemine'; };
const ALLA = '<svg class="mvnool" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', RIST = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', PLUSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', SUURENDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
/** Erakonnad failis valimised.json. */
const TAHT = Minu.TAHT.replace('<svg ', '<svg class="omataht" ');
const NIMI = ['Reformierakond', 'EKRE', 'Keskerakond', 'Eesti 200', 'Sotsiaaldemokraadid', 'Isamaa', 'Vasakliit', 'Parempoolsed', 'Rohelised', 'KOOS', ''];
const VALIK = ['poolt', 'vastu', 'erapooletu', 'ei hääletanud', 'puudus'], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, link = (leht, h = '') => `../${leht}/${INGLISE ? 'en.html' : ''}${h ? '#' + encodeURIComponent(h) : ''}`;

/* ---- Kes ja mis on valikus ---- */
/** Kõik poliitikud, keda saab valida: { id, n, s: saadik, k: kandidaadi rida }. Sama nimega saadik ja kandidaat on üks rida, kui kummagi nimega on ainult üks inimene. */
function koostaInimesed() {
  const n = HA.R.length - 1, K = D.nimed?.read || [], mitu = {}, saadik = new Map(HA.S.filter(s => haal(s, n) >= 0).map(s => [s.n, s])), pere = q => q.n.replace(/^(.*) (\S+)$/, '$2 $1'), vorrelda = new Intl.Collator('et').compare; for (const q of K) mitu[q[0]] = (mitu[q[0]] || 0) + 1;
  INIMESED = K.map(q => { const s = mitu[q[0]] === 1 && saadik.get(q[0]); if (s) saadik.delete(q[0]); return { id: `k:${q[1]}`, n: q[0], k: q, ...(s ? { s } : {}) }; }).concat([...saadik.values()].map(s => ({ id: `s:${s.n}`, n: s.n, s }))).sort((a, b) => vorrelda(pere(a), pere(b)));
}
const inimene = id => (id[0] === 'k' ? INIMESED.find(q => q.k && q.k[1] === +id.slice(2)) : INIMESED.find(q => q.s && q.n === id.slice(2))) || { id, n: id[0] === 'k' ? `Kandidaat nr ${id.slice(2)}` : id.slice(2), s: HA.S.find(s => s.n === id.slice(2)), endine: true };
/** Külastaja poliitikud, igaüks üks kord: [salvestatud tunnus, inimene]. */
const omad_ = () => { const N = new Set(); return Minu.loe().p.map(id => [id, inimene(id)]).filter(([, q]) => !N.has(q.id) && N.add(q.id)); };
const kandErakond = k => D.nimed.erakonnad[k[2]] || 'Üksikkandidaat', ringkonnaNimi = r => `Nr ${r}, ${RINGKOND[r - 1]}`;
/** Linnad ja vallad ning ringkonnad: { id, n, r: ringkondade numbrid, mk: maakondade read osaluse failis }. */
function koostaKohad() {
  const M = Object.keys(MAAKOND), read = (n, i) => n === 'Tallinn' || n === 'Tartu linn' ? [n] : [`${M[i]} maakond`];
  KOHAD = D.rahvastik.ov.map((n, i) => { const r = ringkonnas({ n, mk: D.rahvastik.mk[i] }); return { id: n, n, r: r ? [r] : [1, 2, 3], osalus: read(n, D.rahvastik.mk[i]) }; }).sort((a, b) => a.n.localeCompare(b.n, 'et')).concat(RINGKOND.map((n, i) => ({ id: `r${i + 1}`, n: `Ringkond nr\u00a0${i + 1}`, alla: n, r: [i + 1], osalus: i < 3 ? ['Tallinn'] : i === 9 ? ['Tartu linn'] : M.filter((_, j) => MAAKONNA_RINGKOND[j] === i + 1).map(m => `${m} maakond`) })));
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
const kus = n => n === 'Tallinn' ? 'Tallinnas' : n === 'Tartu linn' ? 'Tartus' : `${MAAKOND[n.replace(' maakond', '')]}l`;

/* ---- Kaardid ---- */
/** Üks valik: vajutades avanevad selle andmed. */
function kaart(id, liik, { n, et, alla, arv, silt, varv, sisu, lingid }) {
  const v = `${liik}|${id}`, on = lahti.has(v), uus = enneArvud[v] != null && enneArvud[v] !== arv; enneArvud[v] = arv;
  return `<li class="mvkaart${on ? ' on' : ''}"><button type="button" class="mvpea" data-ava="${esc(v)}" aria-expanded="${on}"><span class="mvnimi"><b${et ? ' lang="et"' : ''}>${liik === 'e' ? poolita(esc(n)) : esc(n)}</b><small>${alla}</small></span><span class="mvarv${uus ? ' uus' : ''}"><b>${varv != null ? MARK(varv) : ''}${arv}</b><small>${silt}</small></span>${ALLA}</button><div class="mvsisu"${on ? '' : ' hidden'}>${sisu}<div class="mvjalg">${lingid.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<button type="button" data-ara="${esc(v)}" aria-label="Eemalda: ${esc(n)}">Eemalda</button></div></div></li>`;
}
/** Kõik hääletused ühe ribana, osad alati samas järjekorras. */
const virn = A => `<div class="mvvirn" aria-hidden="true">${A.map((v, i) => v ? `<i style="--c:${HAALEVARV[i]};flex-grow:${v}"></i>` : '').join('')}</div><ul class="mvseletus">${A.map((v, i) => `<li>${MARK(i)}${VALIK[i]} <b>${v}</b></li>`).join('')}</ul>`;
function inimesekaart([id, q]) {
  const { s, k, endine } = q, n = HA.R.length - 1, I = s ? omad(s) : [], y = HA.D.kuni.slice(0, 4), h = k && D.ringkonnatulemus.kand?.[k[1]], valitud = k && D.ringkonnatulemus.valitud?.includes(k[1]), fr = s && (f => f.muud ? liikmeKohta(f) : f.et)(fraktsioon(viimati(s))), viimane = I.at(-1);
  const read = k ? [['Ringkond', ringkonnaNimi(k[3])], ...(h != null ? [[`Ringkonnas loetud${Otse.mark('haaled')}`, loetudTekst(D.ringkonnatulemus.read[k[3] - 1][1])]] : [['Hääli', 'loetakse 7. märtsi õhtul']])] : D.nimed && s && !endine ? [['Kandidaat 2027', D.nimed.read.some(t => t[0] === q.n) ? 'sama nimega kandidaate on mitu, vali õige loendist' : 'selle nimega kandidaati ei ole']] : [];
  const haaled = I.length ? `<h3>${y}. aasta lõpphääletused <small>kokku ${I.length}</small></h3>${virn(I.reduce((A, i) => (A[haal(s, i)]++, A), [0, 0, 0, 0, 0]))}` : '';
  return kaart(id, 'p', { n: q.n, et: true, alla: endine ? s ? 'Ei ole praegu Riigikogu liige' : 'Selle nime kohta praegu andmeid ei ole' : k ? `${h != null ? `Nr ${k[1]}, ` : ''}${esc(kandErakond(k))}${valitud ? '<strong>Valiti Riigikokku</strong>' : ''}` : `Riigikogu liige, ${esc(fr)}`,
    ...(h != null ? { arv: nf(h), silt: h === 1 ? 'hääl' : 'häält' } : k ? { arv: `nr ${k[1]}`, silt: 'kandidaat' } : viimane != null && !endine ? { arv: VALIK[haal(s, viimane)], silt: haalepaev(viimane), varv: haal(s, viimane) } : { arv: '–', silt: '' }),
    sisu: `${read.length ? faktid(read) : ''}${haaled}${k && s ? '<p class="mut">Saadiku ja kandidaadi andmed panime kokku nime järgi.</p>' : ''}`, lingid: s ? [[saadikuLink(s), 'Kõik hääled']] : k ? [[link('kandidaadid'), 'Kõik kandidaadid']] : [] });
}
/** Hääletuse kuupäev; aasta on juures, kui see ei ole tänavune (aasta algul on failis veel eelmise aasta hääletused). */
const haalepaev = i => { const d = HA.R[i][0], y = d.slice(0, 4); return paev(d) + (+y === new Date().getFullYear() ? '' : ` ${y}`); };
const loetudTekst = t => `${nf(t[0])} ${t[0] === 1 ? 'jaoskond' : 'jaoskonda'} ${nf(t[1])}-\u2060st`;
function erakonnakaart(q) {
  const h = D.erakonnad.haaled?.[1][q.k], tulemus = (t, k) => t ? `${sada(t[1])}${t[2] ? ` (${t[2]} ${t[2] === 1 ? 'koht' : k})` : ''}` : 'oma nimekirja ei olnud';
  return kaart(q.n, 'e', { n: q.n, alla: h ? `${nf(h[0])} häält` : q.f ? `Fraktsioonis ${q.f} saadikut` : 'Riigikogus fraktsiooni ei ole', ...(h ? { arv: sada(h[1]), silt: 'häältest' } : { arv: nf(q.l[0]), silt: 'liiget' }),
    sisu: `${faktid([['Kandidaate 2027. aastal', q.kand ? nf(q.kand) : D.nimed ? 'oma nimekirja ei ole' : 'selgub jaanuari lõpus'], ...(h && D.ringkonnatulemus.valitud ? [['Kohti Riigikogus, 2027', nf(h[2])]] : []), ['Riigikogu 2023', tulemus(q.rk, 'kohta')], ['Vallad ja linnad 2025', tulemus(q.kov && [0, q.kov[1]])], ['Euroopa Parlament 2024', tulemus(q.ep, 'kohta')], ...(h ? [['Liikmeid', nf(q.l[0])]] : [])])}`, lingid: [[link('erakonnad'), 'Erakondade leht']] });
}
function kohakaart(q) {
  const f = faas(), kohti = summa(q.r.map(r => D.kandidaadid.aasta === 2027 ? D.kandidaadid.kohti[r - 1] : KOHTI27[r - 1])), H = haaledKohas(q), o = osalusKohas(q), mitu = D.nimed?.read.filter(k => q.r.includes(k[3])).length;
  const p = H.loetud && H.loetud[1] ? Math.floor(H.loetud[0] / H.loetud[1] * 100) : null, arv = f === 'lugemine' && p != null ? { arv: `${p}%`, silt: 'jaoskondadest loetud' } : o != null ? { arv: sada(o), silt: q.alla && !q.osalus.includes('Tallinn') ? 'on hääletanud' : `${kus(q.osalus[0])} on hääletanud` } : { arv: kohti, silt: 'kohta, 2027' };
  return kaart(q.id, 'k', { n: q.n, et: !q.alla, alla: q.alla || (q.r.length > 1 ? 'Ringkonnad nr 1, 2 ja 3' : `Ringkond nr\u00a0${q.r[0]}`), ...arv,
    sisu: `${faktid([['Kohti Riigikogus, 2027', kohti], ...(mitu ? [['Kandidaate', nf(mitu)]] : []), ...(o != null ? [[`Osalus <small>${q.osalus.map(n => n.replace(/^(\S+) maakond$/, (a, m) => MAAKOND[m] || a)).join(', ')}</small>${f === 'haaletus' ? Otse.mark('osalus') : ''}`, sada(o)]] : [])])}${H.loetud ? faktid([['Ringkonnas loetud', loetudTekst(H.loetud)], ['E-hääled', loetud()[2] ? 'loetud' : 'lugemata']]) : ''}`, lingid: [[link('haaletuskoht'), 'Kus hääletada?'], [link('valimised'), 'Tulemused kaardil']] });
}
/* ---- Kõik tulemused, külastaja valikud ees ja oranžid ---- */
/** Võrdlustabel. veerud: [pealkiri, kas külastaja valik, kas ainult laias tabelis]; read: [nimi, lahtrid, kas külastaja valik]. Esimene veerg jääb kerides paigale. */
const tabel = (nimi, veerud, read) => `<div class="mvtabel" role="region" tabindex="0" aria-label="${nimi}"><table><thead><tr>${veerud.map(([t, oma, lai]) => `<th scope="col"${oma ? ' class="oma"' : lai ? ' class="lai"' : ''}>${t}</th>`).join('')}</tr></thead><tbody>${read.map(([n, L, oma]) => `<tr${oma ? ' class="oma"' : ''}><th scope="row"><span>${oma ? TAHT : ''}<span>${n}</span></span></th>${L.map((q, i) => `<td${veerud[i + 1][2] ? ' class="lai"' : ''}>${q ?? '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** Protsent ja selle all riba; `mx` on kõige pikema riba arv. */
const lahter = (v, mx, all = '') => v == null ? null : `<span class="mvriba" style="--p:${Math.max(0, Math.min(100, v / mx * 100))}%">${sada(v)}${all}</span>`;
const poolita = n => n.replace(/(\S)(erakond|demokraadid|kandidaadid|poolsed)/, '$1&shy;$2'), kohanimi = q => q.alla ? `Nr ${q.r[0]}` : q.n === 'Tartu linn' ? RINGKOND[9] : q.n, ette = (L, oma) => [...L.filter(oma), ...L.filter(q => !oma(q))], kastis = (id, h, alla, sisu) => `<section class="mvkoik${id === vaade ? ' valitud' : ''}" id="koik-${id}" aria-labelledby="kh-${id}"><button type="button" class="mvsuurenda" aria-label="Täisekraan" data-tais="${id}">${SUURENDA}</button><h3 id="kh-${id}">${h}</h3><p class="mut">${alla}</p>${sisu}</section>`;
/** Kõik erakonnad: kogu Eesti ja külastaja piirkonnad kõrvuti. */
function erakonnatabel() {
  const uus = !!loetud(), eesti = { r: RINGKOND.map((_, i) => i + 1) }, enne = {}; for (const [V] of D.ringkonnatulemus.read) for (const n in V) enne[n] = (enne[n] || 0) + V[n]; const S = summa(Object.values(enne)), P = minuKohad(), K = [eesti, ...P], O = K.map(q => { const { V } = haaledKohas(q), s = summa(Object.values(V)); return n => s && V[n] != null ? V[n] / s * 100 : null; }), { V } = haaledKohas(eesti), kohad = n => { const e = D.erakonnad.read.find(q => q.n === n); return e ? uus ? D.erakonnad.haaled?.[1][e.k]?.[2] : e.rk?.[2] : null; };
  const N = Object.keys(V).filter(n => n && V[n]).sort((a, b) => a.localeCompare(b, 'et')); if (V['']) N.push(''); const mx = Math.max(...N.flatMap(n => O.map(f => f(n) || 0))), jagatud = !uus || D.ringkonnatulemus.valitud;
  return kastis('erakonnad', `${uus ? 'Kuidas hääled jagunevad?' : 'Kuidas hääled jagunesid?'}${Otse.mark('haaled')}`, uus ? `Osa loetud häältest, Riigikogu valimised 2027. ${eHaaled()}. Väike arv on 2023. aasta tulemus.` : `Osa häältest, Riigikogu valimised 2023. Uued arvud tulevad 7. märtsi õhtul.`,
    tabel('Erakondade tulemused', [['Erakond'], ['Kogu Eesti'], ...(jagatud ? [['Kohti', false, P.length > 1]] : []), ...P.map(q => [esc(kohanimi(q)), true])], ette(N, n => !!n && Lemmikud.on(n)).map(n => [`<span>${poolita(esc(n || 'Üksikkandidaadid'))}${jagatud && P.length > 1 ? `<small>${kohad(n) || 0} ${+kohad(n) === 1 ? 'koht' : 'kohta'}</small>` : ''}</span>`, [lahter(O[0](n), mx, uus && enne[n] ? `<small>${sada(enne[n] / S * 100)}</small>` : ''), ...(jagatud ? [kohad(n) || '0'] : []), ...O.slice(1).map(f => lahter(f(n), mx))], !!n && Lemmikud.on(n)]))
    + (P.length ? P.some(q => q.n === 'Jõhvi vald') && !uus ? '<p class="mut">Jõhvi ja Toila valla hääled on siin kokku. Valdade ja linnade veergudes ei ole hääli, mis ei ole ühegi valla juures kirjas, näiteks välismaal antud hääli.</p>' : !uus && P.some(q => !q.alla) ? '<p class="mut">Valdade ja linnade veergudes ei ole hääli, mis ei ole ühegi valla juures kirjas, näiteks välismaal antud hääli.</p>' : uus && P.some(q => !q.alla) ? '<p class="mut">Valla või linna veerus on kogu ringkonna hääled, sest valdade kaupa tulevad arvud hiljem.</p>' : '' : `<button type="button" class="mvlisa" data-lisa="k">${PLUSS}<span>Lisa oma piirkond ja võrdle</span></button>`));
}
const OSALUSE_AEG = ['esmaspäeva õhtu', 'teisipäeva õhtu', 'kolmapäeva õhtu', 'neljapäeva õhtu', 'reede õhtu', 'laupäeva õhtu', 'valimispäev kell 12.00', 'valimispäev kell 16.00', 'valimispäev kell 20.00'];
/** Osalus kõigis maakondades; püstkriips on 2023. aasta samal ajal. */
function osalusread() {
  const [[y, A], B] = D.valimisohtu.read, uus = y === 2027, i = A.TOTAL.length - 1, oma = new Set(minuKohad().flatMap(q => q.osalus)), N = Object.keys(A).filter(n => !['TOTAL', 'FOREIGN'].includes(n)).sort((a, b) => a.localeCompare(b, 'et')), nimi = n => n === 'Harju maakond' ? 'Harjumaa<small>ilma Tallinnata</small>' : n === 'Tartu maakond' ? 'Tartumaa<small>ilma Tartuta</small>' : n === 'Tartu linn' ? RINGKOND[9] : n.replace(/^(\S+) maakond$/, (a, m) => MAAKOND[m] || a), hetk = OSALUSE_AEG[i], rida = n => `<li${oma.has(n) ? ' class="oma"' : ''}><span>${oma.has(n) ? TAHT : ''}<span>${n === 'TOTAL' ? 'Kogu Eesti' : nimi(n)}</span></span><i style="--p:${A[n].at(-1)[1]}%${uus ? `;--k:${B[1][n][i][1]}%` : ''}"></i><b>${sada(A[n].at(-1)[1])}</b></li>`;
  return kastis('osalus', uus ? `Kui paljud on hääletanud?${Otse.mark('osalus')}` : 'Kui paljud hääletasid?', uus ? `Osa valijatest, seis: ${hetk}. Püstkriips on 2023. aasta samal ajal.` : 'Osa valijatest, Riigikogu valimised 2023. Uued arvud tulevad alates 1. märtsist.', `<ul class="mvosalus${uus ? ' vordlus' : ''}">${['TOTAL', ...ette(N, n => oma.has(n))].map(rida).join('')}</ul>`);
}
/** Kõik 12 ringkonda: kohad, loetud osa ja külastaja erakondade tulemus. */
function ringkonnatabel() {
  const uus = !!loetud(), oma = new Set(minuKohad().flatMap(q => q.r)), E = minuErakonnad().map(q => q.n), lai = E.length > 0, R = KOHAD.filter(q => q.alla), O = R.map(q => { const { V } = haaledKohas(q), s = summa(Object.values(V)); return { s, f: n => s && V[n] != null ? V[n] / s * 100 : null }; }), mx = Math.max(1, ...O.flatMap(o => E.map(n => o.f(n) || 0)));
  return kastis('ringkonnad', `Kõik 12 ringkonda${Otse.mark('haaled')}`, `Riigikogu valimised ${uus ? 2027 : 2023}. ${E.length ? 'Näed, kui suure osa häältest said igas ringkonnas sinu erakonnad.' : 'Vali erakond ja näed, kui palju hääli see igas ringkonnas sai.'}`,
    tabel('Ringkonnad', [['Ringkond'], [uus ? 'Kohti' : 'Kohti 2023', false, lai], ...(uus ? [['Loetud', false, lai]] : []), ['Hääli', false, lai], ...E.map(n => [poolita(esc(n)), true])], ette(R.map((q, i) => [q, O[i]]), ([q]) => oma.has(q.r[0])).map(([q, o]) => { const t = D.ringkonnatulemus.read[q.r[0] - 1][1], kohti = (uus ? KOHTI27 : KOHTI23)[q.r[0] - 1], osa = t?.[1] ? `${Math.floor(t[0] / t[1] * 100)}%` : null; return [`<em>${q.r[0]}</em><span>${q.alla}${lai ? `<small>${uus ? `${kohti} kohta${osa ? `, loetud ${osa}` : ''}` : `${kohti} kohta, ${nf(o.s)} häält`}</small>` : ''}</span>`, [kohti, ...(uus ? [osa] : []), nf(o.s), ...E.map(n => lahter(o.f(n), mx))], oma.has(q.r[0])]; })) + (E.length ? '' : `<button type="button" class="mvlisa" data-lisa="e">${PLUSS}<span>Lisa oma erakond ja võrdle</span></button>`));
}
/** Viimased lõpphääletused: kogu Riigikogu ja külastaja saadikud. */
function haaletusread() {
  const n = HA.R.length, S = omad_().map(([, q]) => q).filter(q => q.s && !q.endine), I = Array.from({ length: Math.min(5, n) }, (_, i) => n - 1 - i);
  return kastis('riigikogu', 'Viimased hääletused Riigikogus', S.length ? 'Riba näitab kogu Riigikogu, selle all on sinu saadikud.' : 'Riba näitab, kuidas hääletas kogu Riigikogu. Lisa saadik ja näed ka tema häält.', `<ul class="mvhaaled">${I.map(i => { const A = HA.R[i][3]; return `<li><a href="${haaletuseLink(i)}"><span>${esc(lyhem(lihtne(HA.R[i])[0], 110).replace(/,? (ja|ning|või|and|or) …$/, ' …'))}</span><small>${haalepaev(i)}: poolt ${A[0]}, vastu ${A[1]}, erapooletuid ${A[2]}</small></a><div class="mvvirn" aria-hidden="true">${A.map((v, k) => v ? `<i style="--c:${HAALEVARV[k]};flex-grow:${v}"></i>` : '').join('')}</div>${S.length ? `<p class="mvomad">${S.map(q => { const z = haal(q.s, i); return `<span>${z < 0 ? '' : MARK(z)}<b lang="et">${esc(q.n)}</b> ${z < 0 ? 'ei olnud saadik' : VALIK[z]}</span>`; }).join('')}</p>` : ''}</li>`; }).join('')}</ul><ul class="mvseletus">${VALIK.map((v, i) => `<li>${MARK(i)}${v}</li>`).join('')}</ul>`);
}
/** Ühe ringkonna kõik kandidaadid numbri järgi, külastaja omad ees. */
function kandidaadiread() {
  const oma = new Set(omad_().map(([, q]) => q.k?.[1]).filter(Boolean)), r = kandRingkond || omad_().find(([, q]) => q.k)?.[1].k[3] || minuKohad()[0]?.r[0] || 1, H = D.ringkonnatulemus.kand, on = new Set(D.ringkonnatulemus.valitud || []), L = ette(D.nimed.read.filter(k => k[3] === r), k => oma.has(k[1])), n = koikKand ? L.length : Math.max(12, L.filter(k => oma.has(k[1])).length + 5), t = D.ringkonnatulemus.read[r - 1][1];
  return kastis('kandidaadid', `Kõik kandidaadid${H ? Otse.mark('haaled') : ''}`, H ? `Hääled ringkonnas. Loetud on ${loetudTekst(t)}. ${eHaaled()}. Järjekord on kandidaadi numbri järgi.` : 'Hääled tulevad siia 7. märtsi õhtul. Järjekord on kandidaadi numbri järgi.', `${ringkonnavalik(r)}<ul class="mvkand">${L.slice(0, n).map(k => `<li${oma.has(k[1]) ? ' class="oma"' : ''}><i>${k[1]}</i><span><b lang="et">${oma.has(k[1]) ? TAHT : ''}${esc(k[0])}</b><small>${esc(kandErakond(k))}${on.has(k[1]) ? '. <strong>Valiti Riigikokku</strong>' : ''}</small></span><b>${H ? nf(H[k[1]] || 0) : ''}</b></li>`).join('')}</ul>${n < L.length ? `<button type="button" class="mvlisa" data-koik="1"><span>Näita kõiki ${L.length} kandidaati</span></button>` : ''}`);
}
const KOHTI23 = [10, 13, 8, 16, 6, 5, 6, 7, 7, 8, 8, 7], KOHTI27 = [10, 13, 8, 16, 6, 5, 6, 6, 8, 8, 8, 7];      // Vabariigi Valimiskomisjon, 3.12.2026; pärast jaanuari on samad arvud failis kandidaadid.json

/** Tulemuste osad: tunnus, lühike nimi, selgitus aknas ja sisu. Külastaja saab iga osa ära peita. */
const OSAD = [['erakonnad', 'Erakonnad', 'Kuidas hääled jagunevad', erakonnatabel], ['ringkonnad', 'Ringkonnad', 'Kohad ja hääled 12 ringkonnas', ringkonnatabel], ['kandidaadid', 'Kandidaadid', 'Kõik kandidaadid ja nende hääled', kandidaadiread], ['osalus', 'Osalus', 'Kui paljud on hääletanud', osalusread], ['riigikogu', 'Riigikogu', 'Viimased hääletused', haaletusread]];
/* ---- Leht ---- */
/** Kaks kasti kõige üleval: mis on praegu kõige tähtsam. */
function praegu() {
  const f = faas(), d = tana(), o = osalusEestis(), L = loetud(), jargmine = SUNDMUS.find(q => q[0] >= d + (d !== 59)), kast = (a, t, m = '', h = '') => `<${h ? `a href="${h}"` : 'div'} class="mvkast"><b>${a}${m}</b><span>${t}</span></${h ? 'a' : 'div'}>`, osalus = o == null ? kast('Osalus', 'Esimesed arvud tulevad täna õhtul.', '', link('valimisohtu')) : kast(sada(o), 'valijatest on hääletanud', Otse.mark('osalus'), link('valimisohtu'));
  if (f === 'enne') return kast(`${65 - d} ${65 - d === 1 ? 'päev' : 'päeva'}`, 'valimispäevani, 7. märtsini') + kast(jargmine[0] === d ? 'Täna kell 9' : kuup(jargmine[0]), jargmine[2][0].toLowerCase() + jargmine[2].slice(1), '', link('valimiskalender'));
  if (f === 'haaletus') return osalus + kast(d < 65 ? kuup(65) : '20.00', d < 65 ? 'on valimispäev' : 'suletakse jaoskonnad', '', link('haaletuskoht'));
  return kast(L ? `${Math.floor(L[0] / L[1] * 100)}%` : '–', L ? koikLoetud() ? 'jaoskondadest ja kõik e-hääled on loetud' : L[2] ? 'jaoskondadest ja e-hääled on loetud' : 'jaoskondadest on loetud, e-hääled veel mitte' : 'Hääled on lugemisel', Otse.mark('haaled'), link('valimisekraan')) + osalus;
}
const LIIK = {
  p: { kysi: 'Milliseid poliitikuid jälgid?', miks: () => D.nimed ? 'Näed nende hääli ja seda, kuidas nad Riigikogus hääletasid.' : 'Näed, kuidas nad Riigikogus hääletavad. Kandidaadid lisanduvad jaanuari lõpus.', h: 'Poliitikud', lisa: 'Lisa poliitik', vali: 'Vali poliitikud', otsi: 'Kirjuta nimi', tyhi: () => D.nimed ? 'Kandidaat või Riigikogu liige. Valimisõhtul näed siin tema hääli.' : 'Näed, kuidas Riigikogu liige hääletab. Kandidaadid lisanduvad jaanuari lõpus.' },
  e: { kysi: 'Milliseid erakondi jälgid?', miks: () => 'Need on kõigis tabelites ees ja oranžid.', h: 'Erakonnad', lisa: 'Lisa erakond', vali: 'Vali erakonnad', tyhi: () => 'Näed liikmeid, kohti ja hääli, ka oma piirkonnas.' },
  x: { kysi: 'Milliseid tulemusi näitame?', miks: () => 'Kõike seda saad hiljem muuta nupuga „Muuda valikuid“.' },
  k: { kysi: 'Kus sa hääletad?', miks: () => 'Vali oma vald, linn või ringkond. Võid valida ka mitu.', h: 'Piirkonnad', lisa: 'Lisa piirkond', vali: 'Vali piirkonnad', otsi: 'Kirjuta vald, linn või linnaosa', tyhi: () => 'Näed, kuidas sinu vallas, linnas või ringkonnas hääletati.' }
};
/** Kui midagi ei ole veel valitud, on valiku kohal üks rida, mis avab valimise akna. */
const lisarida = (mis, b, alla) => `<li><button type="button" class="mvlisarida" ${mis}><span class="mvnimi"><b>${b}</b><small>${alla}</small></span><i>${PLUSS}</i></button></li>`;
function osa(k, L) {
  const q = LIIK[k], kodu = k === 'k' && !L.length && kodukoht();
  return `<section class="mvosa" aria-labelledby="mv-${k}"><div class="mvh"><h2 id="mv-${k}">${q.h}</h2>${L.length ? `<button type="button" class="mvlisa" data-lisa="${k}" aria-label="${q.lisa}">${PLUSS}<span>Lisa</span></button>` : ''}</div>${L.length ? `<ul class="mvloend">${L.join('')}</ul>` : `<ul class="mvloend">${kodu ? lisarida(`data-kodu="${esc(kodu.id)}"`, `Lisa ${esc(kodu.alla || kodu.n)}`, 'Sinu kodukoht') + lisarida(`data-lisa="${k}"`, 'Vali muu piirkond', 'Vald, linn või ringkond') : lisarida(`data-lisa="${k}"`, q.lisa, q.tyhi())}</ul>`}</section>`;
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
  const K = TAIS.kast ||= Object.assign(document.createElement('div'), { id: 'mvtais', innerHTML: `<header><b>Minu valimised</b><span class="mvmark"><img src="/favicon.svg" alt="" width="26" height="26">rebane<i>.tech</i></span><button type="button" data-seadista aria-label="Muuda valikuid">${$('seadista').querySelector('svg').outerHTML}<span>Muuda valikuid</span></button><button type="button" data-valju aria-label="Välju täisekraanilt">${RIST}<span>Välju</span></button></header><div class="mvrida"><section class="mvminu" aria-label="Sinu valikud"></section></div>` });
  K.setAttribute('role', 'dialog'); K.setAttribute('aria-modal', 'true'); K.setAttribute('aria-label', 'Minu valimised täisekraanil'); main.append(K); const R = K.querySelector('.mvrida');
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
  document.querySelectorAll('.mvtabel').forEach(q => { keritud[q.getAttribute('aria-label')] = q.scrollLeft; }); document.querySelectorAll('.mvkoik').forEach(q => { keritud[q.id] = q.scrollTop; }); $('praegu').innerHTML = praegu(); const kokku = Minu.loe(), O = OSAD.filter(q => (q[0] !== 'kandidaadid' || D.nimed) && !kokku.x.includes(q[0])), V = ['erakonnad', 'ringkonnad', ...(D.nimed ? ['osalus'] : [])], veerud = [O.filter(q => V.includes(q[0])), O.filter(q => !V.includes(q[0]))]; for (const [a, b] of [[0, 1], [1, 0]]) if (!veerud[a].length && veerud[b].length > 1) veerud[a].push(veerud[b].pop()); const J = veerud.flat(); if (!J.some(q => q[0] === vaade)) vaade = J[0]?.[0]; $('tulemused').innerHTML = veerud.filter(q => q.length).map(q => `<div>${q.map(o => o[3]()).join('')}</div>`).join(''); $('koik').hidden = !O.length; $('seadista').hidden = $('taisnupp').hidden = false; $('seadista').lastElementChild.textContent = kokku.p.length + kokku.k.length + minuErakonnad().length ? 'Muuda valikuid' : 'Vali, mida näed'; $('mvselgitus').textContent = kokku.p.length + kokku.k.length + minuErakonnad().length ? 'Sinu valikud on ees ja oranžid.' : 'Kui lisad ülal oma valikud, on need siin ees ja oranžid.'; document.querySelectorAll('.mvtabel').forEach(q => { q.scrollLeft = keritud[q.getAttribute('aria-label')] || 0; }); $('hypped').dataset.n = O.length; $('hypped').innerHTML = [['minu', 'Valikud'], ...J].map(([k, t]) => `<button type="button" data-hype="${k}" aria-pressed="${k === (TAIS.on ? TAIS.osa : vaade)}">${t}</button>`).join(''); TAIS.read = J.map(q => q[0]); if (TAIS.on) paiguta();
  $('laud').innerHTML = osa('p', omad_().map(inimesekaart)) + osa('e', minuErakonnad().map(erakonnakaart)) + osa('k', minuKohad().map(kohakaart));
  document.querySelectorAll('.mvkoik').forEach(q => { q.scrollTop = keritud[q.id] || 0; }); const t = Otse.andmed()?.kontrollitud; $('mvseis').textContent = faas() === 'enne' || !t ? '' : `Uusi arve küsisime ${Otse.millal(t)}.${loetud() ? ' Tulemus on esialgne, kuni valimiskomisjon selle kinnitab.' : ''}`; if (v && !f.isConnected) document.querySelectorAll(v[0])[v[1]]?.focus({ preventScroll: true });
}

/* ---- Eemaldamine ja tagasivõtmine ---- */
let teade, kell; function teata(tekst, tagasi) {
  if (!teade) { teade = document.createElement('div'); teade.className = 'lemmikteade'; teade.innerHTML = '<span role="status"></span><button type="button">Võta tagasi</button>'; document.body.append(teade); }
  const [s, b] = teade.children; s.textContent = tekst; b.hidden = !tagasi; b.onclick = () => { teade.classList.remove('on'); tagasi(); }; void teade.offsetWidth; teade.classList.add('on'); clearTimeout(kell); kell = setTimeout(() => teade.classList.remove('on'), 5000);
}
function eemalda(v) {
  const [liik, id] = [v[0], v.slice(2)]; if (liik === 'e') { Lemmikud.vaheta(id); return teata(`Eemaldatud: ${id}`, () => Lemmikud.on(id) || Lemmikud.vaheta(id)); }
  const i = Minu.loe()[liik].indexOf(id), n = liik === 'k' ? leiaKoht(id)?.n : inimene(id).n; Minu.vaheta(liik, id); teata(`Eemaldatud: ${n}`, () => Minu.on(liik, id) || Minu.vaheta(liik, id, i));
}

/* ---- Valimise aken ---- */
/** Read: { id, n, alla, on, sona: otsingu sõnad, ryhm }. */
function valikud(k) {
  if (k === 'e') return D.erakonnad.read.map(q => ({ id: q.n, n: q.n, alla: q.f ? `Fraktsioonis ${q.f} saadikut` : 'Riigikogus fraktsiooni ei ole', on: Lemmikud.on(q.n), sona: q.n }));
  if (k === 'k') { const oma = Minu.loe().k, kodu = kodukoht()?.id; return KOHAD.map(q => ({ id: q.id, n: q.alla || q.n, alla: `${q.alla ? q.n : q.r.length > 1 ? 'Ringkonnad nr 1, 2 ja 3' : `Ringkond nr ${q.r[0]}`}${q.id === kodu ? ', sinu kodu' : ''}`, on: oma.includes(q.id), sona: `${q.n} ${q.alla || ''} ${q.r[0] < 4 ? 'Tallinn' : ''}`, ryhm: q.alla ? 'Valimisringkonnad' : 'Linnad ja vallad', ees: q.id === kodu })).sort((a, b) => b.ees - a.ees); }
  if (k === 'x') { const X = Minu.loe().x; return OSAD.filter(q => q[0] !== 'kandidaadid' || D.nimed).map(([id, n, alla]) => ({ id, n, alla, on: !X.includes(id), sona: n })); }
  const oma = new Map(omad_().map(([id, q]) => [q.id, id])), R = new Set(minuKohad().flatMap(q => q.r)), ryhm = q => D.nimed && R.size ? q.k && R.has(q.k[3]) ? 'Sinu ringkonna kandidaadid' : 'Teised' : undefined; return INIMESED.map(q => ({ ryhm: ryhm(q), id: q.id, salv: oma.get(q.id), n: q.n, alla: q.k ? `Nr ${q.k[1]}, ${kandErakond(q.k)}, ringkond nr ${q.k[3]}${q.s ? ', Riigikogu liige' : ''}` : suur(liikmeKohta(fraktsioon(viimati(q.s)))), on: oma.has(q.id), sona: `${q.n} ${q.k ? q.k[1] : ''}` })).sort((a, b) => (a.ryhm === 'Teised') - (b.ryhm === 'Teised'));
}
/** Aken: üks samm („Lisa“) või mitu järjest (esimene seadistamine ja „Muuda valikuid“). Iga vajutus jääb kohe meelde, seepärast võib akna igal hetkel sulgeda. */
function avaAken(sammud) {
  const mitu = sammud.length > 1, d = dialoog = document.createElement('dialog'), n = 150, kust = document.activeElement?.dataset?.lisa || ''; let nr = 0; d.className = 'tutvustus klaas sammuaken mvvalik'; d.setAttribute('aria-labelledby', 'mvvali-nimi'); document.body.append(d);
  const samm = () => {
    const k = sammud[nr], q = LIIK[k]; d.innerHTML = `<button type="button" class="sulge" aria-label="Sulge">${RIST}</button>${mitu ? `<p class="samm"><span>${nr + 1}/${sammud.length}</span>${sammud.map((_, i) => `<i${i <= nr ? ' class="on"' : ''}></i>`).join('')}</p>` : ''}<h2 id="mvvali-nimi" tabindex="-1">${mitu ? q.kysi : q.vali}</h2>${mitu ? `<p class="sammujutt">${q.miks()}</p>` : ''}${q.otsi ? `<input id="mvotsi" type="search" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" placeholder="${q.otsi}" aria-label="${q.otsi}">` : ''}<ul id="mvvastused"></ul><div class="sammunupud">${nr ? '<button type="button" class="nupp vaikne" data-tagasi>Tagasi</button>' : ''}<button type="button" class="nupp" data-edasi></button></div>`;
    const ul = d.querySelector('ul'), inp = d.querySelector('input'), nupp = () => { d.querySelector('[data-edasi]').textContent = nr === sammud.length - 1 ? 'Valmis' : valikud(k).some(r => r.on) ? 'Edasi' : 'Jäta vahele'; }, loend = () => {
      const Q = lame(inp?.value || '').split(/[ -]/).filter(Boolean), A = valikud(k).filter(r => { const S = lame(r.sona).split(/[ -]/); return Q.every(t => S.some(s => s.startsWith(t))); }); let r0;
      ul.innerHTML = A.length ? A.slice(0, n).map(r => { const h = r.ryhm && r.ryhm !== r0 && !r.ees ? `<li class="mvryhm">${r0 = r.ryhm}</li>` : ''; return `${h}<li><button type="button" data-id="${esc(r.id)}" ${k === 'x' ? `role="switch" aria-checked="${r.on}"` : `aria-pressed="${r.on}"`}><span><b lang="et">${esc(r.n)}</b><small>${esc(r.alla)}</small></span>${k === 'x' ? '<s></s>' : Minu.TAHT}</button></li>`; }).join('') + (A.length > n ? `<li class="mut">Veel ${nf(A.length - n)}. Kirjuta nime algus.</li>` : '') : '<li class="mut">Sellist nime siin ei ole. Kontrolli kirjapilti.</li>';
    }; loend(); nupp(); inp?.addEventListener('input', () => { loend(); ul.scrollTop = 0; }); inp?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    ul.onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const r = valikud(k).find(q => q.id === b.dataset.id); if (k === 'e') Lemmikud.vaheta(r.id); else if (!Minu.vaheta(k, r.salv || r.id)) teata('Brauser ei lase valikut meelde jätta'); b.setAttribute(k === 'x' ? 'aria-checked' : 'aria-pressed', !r.on); nupp(); };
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
