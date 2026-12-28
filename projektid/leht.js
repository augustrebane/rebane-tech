'use strict';
/* Projektide töölaud. Kõik andmed tulevad Firestore'ist pärast omaniku sisselogimist, siin failis neid ei ole.
   laud/projektid {seis, p: {id: {nimi, v, l|t, s, eur, tok, vest, algus, viimati, repo, haru, link, o, oa, e: [[nimi, kuupäev]]}}}   kogusummad kuni kuupäevani `seis`
   kulu/<aasta-kuu> {päev: {id: {e, t, v}}}      eurod, miljonid tokenid ja uued vestlused pärast seda
   kulud/<vestlus>_<päev> {repo, usd, tok, esimene}      sama, aga tuleb ise: iga vestlus saadab oma kulu (tooriistad/agendid/teataja.mjs)
   laud/github {voti}      ainult lugemise õigusega võti, millega leht küsib viimased muudatused
   taotlused/<leht>_<uid>      kes tahab lukus lehele      votmed/<leht>      lukus lehe võti */
const $ = i => document.getElementById(i), NB = '\u00a0', SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', S = window.TOOLAUA_SEADED;
const KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], NP = ['P', 'E', 'T', 'K', 'N', 'R', 'L'];
const SEIS = { ootab: ['Ootab sind', '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 .8a7.200 7.200 0 1 0 0 14.400A7.200 7.200 0 0 0 8 .8zM7 4h2v5H7zm0 6.200h2v2H7z"/></svg>'], toos: ['Töös', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="var(--roh)"/></svg>'], paus: ['Pausil', '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>'], valmis: ['Valmis', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500 6.500 12 13 4.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'] };
const TEHTUD = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill="var(--roh)"/><path d="M6.500 11.500 9.800 14.600 15.500 7.900" fill="none" stroke="light-dark(#fff,#10163a)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAEV = 864e5, D = s => Date.parse(s + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), tana = () => D(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })); let TANA = tana();
const dd = t => { const d = new Date(t); return d.getUTCDate() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); }, pikk = t => { const d = new Date(t); return d.getUTCDate() + '.' + NB + KUUD[d.getUTCMonth()] + (d.getUTCFullYear() !== new Date(TANA).getUTCFullYear() ? NB + d.getUTCFullYear() : ''); };
const arv = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, NB), eur = n => (n > 0 && n < 1 ? 'alla 1' : arv(n)) + NB + '€', tok = m => m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + NB + 'mld' : (m > 0 && m < 1 ? 'alla 1' : arv(m)) + NB + 'mln';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), millal = t => t === TANA ? 'täna' : t === TANA - PAEV ? 'eile' : dd(t), suurelt = s => s[0].toUpperCase() + s.slice(1), mitu = (n, uks, palju) => `${arv(n)} ${n === 1 ? uks : palju}`;
const varv = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '#4a5488', aadress = u => /^https:\/\//.test(u || '') ? u : '';

/* ---------- Andmed ---------- */
let P = [], KOKKU = 0, TOKKU = 0, VEST = 0, BAAS = 0, laud = null, kulu = {}, taotlused = [], lukud = [], muudatused = {}, nadalad = [], ALGUS = 0;
let kulud = [], sidumata = new Map(); const KURSS = 1.0695, paevEE = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }), lihtne = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
/** Projekt, mille repost teade tuli: kõigepealt „Muuda“ all kirjas repo, siis sama nimi. */
const repost = r => { const n = lihtne(r); return n ? P.find(p => lihtne((p.repo || '').split('/')[1]) === n && !p.haru) || P.find(p => lihtne((p.repo || '').split('/')[1]) === n) || P.find(p => lihtne(p.id) === n || lihtne(p.nimi) === n) : null; };
function arvuta() {
  TANA = tana(); BAAS = laud?.seis ? D(laud.seis) : 0;
  P = Object.entries(laud?.p || {}).map(([id, q]) => ({ e: [], ...q, id, v: varv(q.v), eur: +q.eur || 0, tok: +q.tok || 0, vest: +q.vest || 0, algus: D(q.algus) || TANA, viimati: D(q.viimati) || D(q.algus) || TANA, paevad: new Map(), tpaevad: new Map(), vpaevad: new Map() }));
  for (const p of P) { const n = Math.round((p.viimati - p.algus) / PAEV) + 1; for (let i = 0; i < n; i++) { p.paevad.set(p.algus + i * PAEV, p.eur / n); p.tpaevad.set(p.algus + i * PAEV, p.tok / n); } } // enne `seis` on teada ainult kogusumma: jaotame selle ühtlaselt ja ütleme seda ka lehel
  const S2 = new Map(P.map(p => [p.id, p])); for (const [kuu, K] of Object.entries(kulu)) for (const [pv, R] of Object.entries(K)) { const t = D(`${kuu}-${pv.padStart(2, '0')}`); if (!t || t <= BAAS) continue; for (const [id, r] of Object.entries(R)) { const p = S2.get(id); if (!p) continue; const e = +r.e || 0, k = +r.t || 0; p.eur += e; p.tok += k; p.vest += +r.v || 0; p.vpaevad.set(t, (p.vpaevad.get(t) || 0) + (+r.v || 0)); p.paevad.set(t, (p.paevad.get(t) || 0) + e); p.tpaevad.set(t, (p.tpaevad.get(t) || 0) + k); if (e || k) p.viimati = Math.max(p.viimati, t); } }
  sidumata = new Map(); for (const k of kulud) { const t = D(k.paev); if (!t || t <= BAAS) continue; const p = repost(k.repo), e = (+k.usd || 0) / KURSS, q = (+k.tok || 0) / 1e6; if (!p) { sidumata.set(k.repo, (sidumata.get(k.repo) || 0) + e); continue; } p.eur += e; p.tok += q; const u = (M, x) => M.set(t, (M.get(t) || 0) + x); u(p.paevad, e); u(p.tpaevad, q); if (k.esimene) { p.vest++; u(p.vpaevad, 1); } p.viimati = Math.max(p.viimati, t); }
  for (const a of agendid) { const p = repost(a.repo); if (!p) continue; p.viimati = Math.max(p.viimati, D(paevEE(a.aeg)) || 0); if (p.s === 'paus' && a.seis !== 'valmis' && Date.now() - a.aeg < PAEV) p.s = 'toos'; }
  for (const p of P) { p.m = muudatused[p.id]?.m || []; if (p.m[0]?.[0]) p.viimati = Math.max(p.viimati, p.m[0][0]); if (p.o) p.s = 'ootab'; else if (p.s === 'ootab') p.s = 'toos'; }
  KOKKU = P.reduce((s, p) => s + p.eur, 0); TOKKU = P.reduce((s, p) => s + p.tok, 0); VEST = P.reduce((s, p) => s + p.vest, 0); ALGUS = Math.min(TANA, ...P.map(p => p.algus)); ALGUS -= (new Date(ALGUS).getUTCDay() + 6) % 7 * PAEV; nadalad = []; for (let d = ALGUS; d <= TANA; d += 7 * PAEV) nadalad.push(vahe(d, Math.min(d + 6 * PAEV, TANA)));
}
const vahe = (a, b) => { let e = 0, t = 0; const o = []; for (const p of P) { let s = 0; for (let d = a; d <= b; d += PAEV) { s += p.paevad.get(d) || 0; t += p.tpaevad.get(d) || 0; } if (s) { e += s; o.push([p.nimi, s]); } } return { a, b, e, t, o: o.sort((x, y) => y[1] - x[1]) }; };
const vali = b => { for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); };

/* ---------- Ajavahemik: kehtib kõigile arvudele, graafikule ja tabelile ---------- */
let vahemik = 0, tulbad = [], valitud = 0, geo = null, vaade = 'too', filter = 'koik', otsing = '', jarg = { k: 'seis', d: 1 }, PER = { a: 0, e: 0, t: 0 };
const SEISAB = 7, uus = () => Object.keys(kulu).length > 0 || kulud.some(k => D(k.paev) > BAAS), pr = (x, k = 0) => x.toFixed(k).replace('.', ','), hind = x => pr(x, 2) + NB + '€';
const summa = (M, a, b) => { let s = 0; for (const [t, x] of M) if (t >= a && t <= b) s += x; return s; };
function periood() {
  const a = vahemik ? TANA - (vahemik - 1) * PAEV : ALGUS;
  for (const p of P) { p.pe = vahemik ? summa(p.paevad, a, TANA) : p.eur; p.pt = vahemik ? summa(p.tpaevad, a, TANA) : p.tok; p.pv = !vahemik ? p.vest : a > BAAS ? summa(p.vpaevad, a, TANA) : null; }
  PER = { a, e: P.reduce((s, p) => s + p.pe, 0), t: P.reduce((s, p) => s + p.pt, 0), hinnang: vahemik > 0 && BAAS >= a };
  if (vahemik && a - vahemik * PAEV > BAAS) PER.enne = P.reduce((s, p) => s + summa(p.paevad, a - vahemik * PAEV, a - PAEV), 0);
  tulbad = []; if (vahemik && vahemik < 31) for (let d = a; d <= TANA; d += PAEV) tulbad.push(vahe(d, d)); else for (let d = a - (new Date(a).getUTCDay() + 6) % 7 * PAEV; d <= TANA; d += 7 * PAEV) tulbad.push(vahe(Math.max(a, d), Math.min(d + 6 * PAEV, TANA)));
  if (!uus() && BAAS >= a) tulbad = tulbad.filter(t => t.a <= BAAS); // tühja tulpa ei näita, kui neid päevi ei ole veel loetud
  for (const t of tulbad) t.h = t.a > BAAS ? 0 : t.b <= BAAS ? t.e : vahe(t.a, BAAS).e; // h = osa, mis on kokkuvõttest ühtlaselt jaotatud
  valitud = tulbad.length - 1; while (valitud > 0 && !tulbad[valitud].e) valitud--;
}

/* ---------- Graafik ---------- */
const samm = m => { const s = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 5, 10].map(k => k * s).find(k => m / k <= 4); };
function joonista() {
  const J = $('joonis'), W = J.clientWidth, H = J.clientHeight; if (!W || !tulbad.length) return;
  const mx = Math.max(1, ...tulbad.map(d => d.e)), st = samm(mx), lagi = Math.ceil(mx / st) * st, x0 = 8 + Math.max(...[0, lagi].map(v => eur(v).length)) * 7.6, yb = H - 24, yt = 10, L = (W - x0) / tulbad.length, w = Math.min(24, Math.max(2, L - 2)), Y = v => yb - (yb - yt) * v / lagi; let s = '';
  for (let v = 0; v <= lagi + st / 2; v += st) s += `<line x1="${x0}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="vork"/><text x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? eur(v) : '0'}</text>`;
  const tulp = (x, y0, y1, k, r) => { const h = y0 - y1, q = Math.min(r, h, w / 2); return h <= 0 ? '' : `<path class="${k}" d="M${x},${y0}V${y1 + q}q0,${-q} ${q},${-q}H${x + w - q}q${q},0 ${q},${q}V${y0}Z"/>`; };
  const kuu = i => new Date(tulbad[i].a).getUTCMonth(); let eel = -99; tulbad.forEach((d, i) => {
    const x = x0 + L * i + (L - w) / 2, c = x + w / 2, t = d.e - d.h, yh = Y(d.h); s += `<g data-i="${i}">${tulp(x, yb, yh, 'hinnang', t > 0 ? 0 : 4)}${tulp(x, yh - (d.h > 0 && t > 0 ? 2 : 0), Y(d.e), 'tapne', 4)}</g>`;
    const e = new Date(d.a), silt = vahemik === 7 ? NP[e.getUTCDay()] + ' ' + dd(d.a) : vahemik === 30 ? ((tulbad.length - 1 - i) % 7 ? '' : dd(d.a)) : (i ? kuu(i) !== kuu(i - 1) : ![1, 2, 3].some(j => tulbad[j] && (kuu(j) !== kuu(0)) && L * j < 70)) ? KUUD[e.getUTCMonth()].slice(0, W < 480 ? 3 : 9) : ''; if (!silt) return;
    const l = silt.length * 7.2, z = Math.min(Math.max(c, x0 + l / 2), W - l / 2); if (z - l / 2 < eel + 8) return; eel = z + l / 2; s += `<text x="${z}" y="${yb + 18}" text-anchor="middle">${silt}</text>`;
  });
  J.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${s}</svg>`; geo = { x0, L }; naita(valitud);
}
function naita(i) {
  valitud = Math.max(0, Math.min(tulbad.length - 1, i)); const d = tulbad[valitud], J = $('joonis'), l = $('loe'); if (!d) return; for (const g of J.querySelectorAll('g')) g.classList.toggle('valitud', +g.dataset.i === valitud);
  const aeg = d.a === d.b ? (d.a === TANA ? 'Täna' : suurelt(['pühapäev', 'esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev'][new Date(d.a).getUTCDay()]) + ', ' + dd(d.a)) : dd(d.a) + '–' + dd(d.b), pole = !uus() && d.a > BAAS, b = document.createElement('b'); b.textContent = pole ? '–' : eur(d.e);
const kes = document.createElement('span'); kes.textContent = pole ? 'andmeid veel ei ole' : d.o.length ? d.o.slice(0, 3).map(o => `${o[0]} ${eur(o[1])}`).join(', ') + (d.o.length > 3 ? ` ja veel ${d.o.length - 3}` : '') : 'tööd ei olnud'; l.replaceChildren(b, ' ' + aeg, kes); // kõrgus on kindel, et leht hiire all ei hüppaks
  J.setAttribute('aria-valuemax', tulbad.length - 1); J.setAttribute('aria-valuenow', valitud); J.setAttribute('aria-valuetext', `${b.textContent} ${aeg}: ${kes.textContent}`);
}
const osuta = e => { if (geo) naita(Math.floor((e.clientX - $('joonis').getBoundingClientRect().left - geo.x0) / geo.L)); };
$('joonis').addEventListener('pointermove', osuta); $('joonis').addEventListener('pointerdown', osuta);
$('joonis').addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (k) { e.preventDefault(); naita(valitud + k); } });
$('vahemik').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vali(b); vahemik = +b.dataset.v; naitaKoik(); });
const maed=(p,h)=>{const n=24,v=[...p.paevad].sort((a,b)=>a[0]-b[0]).map(x=>x[1]),k=Array.from({length:n},(_,i)=>{const a=Math.floor(i*v.length/n),o=v.slice(a,Math.max(a+1,Math.floor((i+1)*v.length/n)));/* L/n */return o.reduce((x,y)=>x+y,0)/o.length||0});const z=k.map((x,i)=>((k[i-1]??x)+2*x+(k[i+1]??x))/4),mx=Math.max(...z)||1,q=(s,a)=>{let d=`M0,${h}`;z.forEach((x,i)=>{const X=i/(n-1)*300,Y=h-a-x/mx*h*s;d+=i?` S${X-6},${Y} ${X},${Y}`:`L0,${Y}`});return d+`L300,${h}Z`};return `<svg class="maed" viewBox="0 0 300 ${h}" preserveAspectRatio="none" aria-hidden="true"><rect width="300" height="${h}" fill="url(#mt)"/><path d="${q(.5,h*.34)}" fill="#fff" opacity=".13"/><path d="${q(.42,h*.12)}" fill="#0b0f2d" opacity=".26"/></svg>`};

/* ---------- Lehe osad ---------- */
const logo = p => `<span class="logo" style="--v:${p.v}" aria-hidden="true">${/^\/[\w\-./]+\.(svg|png|webp)$/.test(p.l || '') ? `<img src="${p.l}" alt="" class="${p.lt ? 'tais' : ''}">` : esc((p.t || p.nimi || '?').slice(0, 2))}</span>`;
const seis = p => `<span class="seis ${p.s === 'ootab' ? 'ootab-sind' : ''}">${(SEIS[p.s] || SEIS.toos)[1]}${(SEIS[p.s] || SEIS.toos)[0]}</span>`;
/** Senine tempo: päevi ühe tehtud etapi kohta. Ilma etappideta lõppu ei arvuta. */
const lopp = p => { const t = p.e.filter(e => e[1]), j = p.e.length - t.length; if (!j || !t.length || p.s === 'paus' || p.s === 'valmis') return null; const v = Math.max(...t.map(e => D(e[1]))), tempo = Math.max(1, (v - p.algus) / PAEV / t.length); return { j, tempo, aeg: Math.max(v + Math.round(j * tempo) * PAEV, TANA + PAEV) }; };
const paevi = t => Math.round((TANA - t) / PAEV), ootel = () => taotlused.filter(t => t.seis === 'ootab').sort((a, b) => a.t - b.t);
const kast = (id, v, all) => { $(id).textContent = v; $(id + '2').textContent = all; };
function naitaKoik() {
  arvuta(); periood(); const on = P.length > 0; $('o-tyhi').hidden = on; for (const i of ['o-arvud', 'o-ajas', 'o-proj']) $(i).hidden = !on;
  const viimane = Math.max(BAAS, ...Object.entries(kulu).flatMap(([k, K]) => Object.keys(K).map(d => D(`${k}-${d.padStart(2, '0')}`) || 0)), ...kulud.map(k => D(k.paev) || 0)), varske = Math.max(0, ...kulud.map(k => k.aeg)), vana = paevi(viimane);
  $('seisuga').textContent = on && varske && D(paevEE(varske)) >= BAAS ? `Kulu uueneb ise, viimati ${kell(varske)}` : on && viimane ? `Kulu on loetud kuni ${pikk(viimane)}${vana > 1 ? `, ${vana} päeva tagasi` : ''}` : '';
  tahelepanu(); const aktiivsed = P.filter(p => p.s === 'toos' || p.s === 'ootab'), seisvad = aktiivsed.filter(p => paevi(p.viimati) >= SEISAB).length, E = aktiivsed.flatMap(p => p.e), tehtud = P.flatMap(p => p.e).filter(e => e[1] && D(e[1]) >= PER.a).length, V = P.every(p => p.pv != null) ? P.reduce((s, p) => s + p.pv, 0) : 0;
  const m = PER.enne > 0 ? (PER.e / PER.enne - 1) * 100 : null;
  kast('k-kulu', eur(PER.e), m != null ? `${m >= 0 ? '+' : '−'}${pr(Math.abs(m))}% võrreldes eelmise ${vahemik} päevaga` : PER.hinnang ? 'hinnang, täpset päeva ei ole teada' : V ? `${mitu(V, 'vestlus', 'vestlust')}, keskmiselt ${eur(PER.e / V)}` : 'arvestuslik väärtus');
  kast('k-tok', tok(PER.t), PER.t ? `1 mln maksab keskmiselt ${hind(PER.e / PER.t)}` : 'kasutust ei olnud');
  kast('k-toos', arv(aktiivsed.length), seisvad ? `${mitu(seisvad, 'seisab', 'seisab')} üle ${SEISAB - 1} päeva` : `kokku ${mitu(P.length, 'projekt', 'projekti')}`);
  if (!P.some(p => p.e.length)) { const j = [...P].sort((a, b) => b.pe - a.pe), k = j.slice(0, 3).reduce((s, p) => s + p.pe, 0); $('t-etapid').textContent = 'Kolm kallimat'; kast('k-etapid', PER.e ? pr(k / PER.e * 100) + '%' : '–', PER.e ? j.slice(0, 3).map(p => p.nimi).join(', ') : 'kulu ei olnud'); } else $('t-etapid').textContent = 'Etappe valmis', kast('k-etapid', E.length ? `${E.filter(e => e[1]).length} / ${E.length}` : '–', E.length ? (vahemik ? `${tehtud} valmis ${vahemik} päevaga` : 'töös olevate projektide etapid') : 'etapid on kirja panemata');
  const h = tulbad.some(d => d.h), t = tulbad.some(d => d.e > d.h); $('voti-h').hidden = !h; $('voti-t').hidden = !t; joonista(); projektid();
  $('kust').innerHTML = `<b>Kust andmed tulevad.</b> ${BAAS ? `Kulu kuni ${dd(BAAS)} on kokkuvõttest. Sealt on teada ainult iga projekti kogusumma, seepärast on see graafikul jaotatud ühtlaselt projekti algusest lõpuni. ` : ''}${uus() ? 'Uuem kulu tuleb ise nendest vestlustest, mis saadavad oma seisu. Ülejäänud vestluste kulu siin ei ole. ' : 'Uuemat kulu veel ei loeta. '}Muudatused küsib leht GitHubist iga 5 minuti järel, kui võti on salvestatud. Etapid ja otsused muudad ise.`;
}
/** Kõik, mis vajab omanikku: otsused, ligipääsu küsijad ja seisma jäänud projektid. */
function tahelepanu() {
  const oot = P.filter(p => p.o).sort((a, b) => (a.oa || '').localeCompare(b.oa || '')), T = ootel(), S = P.filter(p => p.s === 'toos' && paevi(p.viimati) >= SEISAB).sort((a, b) => a.viimati - b.viimati), AG = agendid.filter(a => a.seis === 'ootab' && Date.now() - a.aeg < 2 * PAEV), n = oot.length + T.length + AG.length;
  const vanim = Math.max(0, ...oot.filter(p => p.oa).map(p => paevi(D(p.oa))), ...AG.map(a => Math.floor((Date.now() - a.aeg) / PAEV)), ...T.filter(t => t.t).map(t => Math.floor((Date.now() - t.t) / PAEV)));
  kast('k-ootab', arv(n), !n ? 'kõik on otsustatud' : vanim < 1 ? 'tänasest' : `vanim ootab ${mitu(vanim, 'päeva', 'päeva')}`); $('k-ootab').parentNode.classList.toggle('kiire', n > 0);
  $('ootel').innerHTML = T.map(taotlus).join(''); $('ootel').hidden = !T.length;
  $('ootab').innerHTML = oot.map(p => { const k = p.oa ? paevi(D(p.oa)) : 0, l = aadress(p.link); return `<li><button type="button" class="rida" data-p="${esc(p.id)}">${logo(p)}<span><b>${esc(p.o)}</b><small>${esc(p.nimi)}, ootab ${k < 1 ? 'tänasest' : k === 1 ? 'eilsest' : k + ' päeva'}</small></span></button>${l ? `<a class="nupp pea-nupp" href="${esc(l)}" target="_blank" rel="noopener" aria-label="Vasta: ${esc(p.nimi)}">Vasta</a>` : ''}</li>`; }).join('')
    + (AG.length ? `<li class="veel"><small>${AG.length === 1 ? 'Üks agent ootab' : AG.length + ' agenti ootavad'} sinu vastust, vaata kasti „Agendid praegu“.</small></li>` : '')
    + [...sidumata].map(([r, e]) => `<li class="veel"><small>Repo „${esc(r)}“ kulu (${eur(e)}) ei ole ühegi projekti all ega kogusummas. Ava õige projekt, vajuta „Muuda“ ja lisa repo.</small></li>`).join('')
    + S.slice(0, 4).map(p => `<li><button type="button" class="rida" data-p="${esc(p.id)}">${logo(p)}<span><b>${esc(p.nimi)} seisab</b><small>viimati tehti tööd ${paevi(p.viimati)} päeva tagasi</small></span></button></li>`).join('') + (S.length > 4 ? `<li class="veel"><small>Seisab veel ${mitu(S.length - 4, 'projekt', 'projekti')}, vaata tabelist.</small></li>` : '')
    || (T.length ? '' : `<li class="veel">${TEHTUD}<b>Miski ei oota sind.</b></li>`);
}

/* ---------- Projektide tabel ---------- */
const JRK = { ootab: 0, toos: 1, paus: 2, valmis: 3 }, osa = p => PER.e ? p.pe / PER.e * 100 : 0, jargmine = p => p.o || (p.e.find(e => !e[1]) || [''])[0], edu = p => p.e.length ? p.e.filter(e => e[1]).length / p.e.length : -1;
const V = { // võti: [pealkiri, väärtus järjestamiseks, lahtri sisu, arvuveerg]
  nimi: ['Projekt', p => p.nimi, p => `<button type="button" class="nimi" data-p="${esc(p.id)}">${logo(p)}<b>${esc(p.nimi)}</b></button>`],
  seis: ['Seis', p => JRK[p.s] ?? 1, seis],
  etapid: ['Etapid', edu, p => p.e.length ? `<span class="edu"><span class="jupid">${p.e.map(e => `<i class="${e[1] ? 't' : ''}"></i>`).join('')}</span><span class="num">${p.e.filter(e => e[1]).length}/${p.e.length}</span></span>` : '<span class="tuhm">kirja panemata</span>'],
  jargmine: ['Järgmine samm', jargmine, p => { const l = lopp(p); return `${esc(jargmine(p)) || '<span class="tuhm">–</span>'}${l ? `<small>valmis umbes ${pikk(l.aeg)}</small>` : ''}`; }],
  viimati: ['Viimati', p => p.viimati, p => `<span class="num">${millal(p.viimati)}</span>`, 1],
  kulu: ['Kulu', p => p.pe, p => `<b class="num">${eur(p.pe)}</b>`, 1],
  osa: ['Osa kulust', p => p.pe, p => `<span class="osa"><span class="r"><i style="width:${Math.max(...P.map(q => q.pe)) ? p.pe / Math.max(...P.map(q => q.pe)) * 100 : 0}%"></i></span><span class="num">${p.pe && osa(p) < 1 ? 'alla 1' : pr(osa(p))}%</span></span>`],
  tok: ['Tokenid', p => p.pt, p => `<span class="num">${tok(p.pt)}</span>`, 1],
  vest: ['Vestlusi', p => p.pv ?? -1, p => p.pv == null ? '–' : arv(p.pv), 1],
  vhind: ['Vestluse hind', p => p.pv ? p.pe / p.pv : -1, p => p.pv ? `<span class="num">${eur(p.pe / p.pv)}</span>` : '–', 1],
  mhind: ['1 mln tokenit', p => p.pt ? p.pe / p.pt : -1, p => p.pt ? `<span class="num">${hind(p.pe / p.pt)}</span>` : '–', 1]
}, VAATED = { too: ['nimi', 'seis', 'etapid', 'jargmine', 'viimati', 'kulu'], kulu: ['nimi', 'osa', 'kulu', 'tok', 'vest', 'vhind', 'mhind'] };
function projektid() {
  const E = P.some(p => p.e.length), K = VAATED[vaade].filter(k => k !== 'etapid' || E).filter(k => k !== 'jargmine' || P.some(jargmine)).concat(vaade === 'too' && !E ? ['tok', 'osa'] : []), arvud = { koik: P.length }; for (const p of P) arvud[p.s] = (arvud[p.s] || 0) + 1; if (!arvud[filter]) filter = 'koik'; if (!K.includes(jarg.k)) jarg = vaade === 'too' ? { k: 'seis', d: 1 } : { k: 'kulu', d: -1 };
  $('filter').innerHTML = [['koik', 'Kõik'], ...Object.entries(SEIS).map(([k, x]) => [k, x[0]])].filter(([k]) => arvud[k]).map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="${k === filter}">${n} <span class="num">${arvud[k]}</span></button>`).join('');
  const q = otsing.toLowerCase(), v = V[jarg.k][1], R = P.filter(p => (filter === 'koik' || p.s === filter) && (!q || `${p.nimi} ${jargmine(p)}`.toLowerCase().includes(q))).sort((a, b) => { const x = v(a), y = v(b); return (typeof x === 'string' ? x.localeCompare(y, 'et') : x - y) * jarg.d || b.viimati - a.viimati || b.pe - a.pe; });
  $('tpea').innerHTML = `<tr>${K.map(k => `<th scope="col" class="${V[k][3] ? 'a' : ''}" aria-sort="${jarg.k === k ? jarg.d > 0 ? 'ascending' : 'descending' : 'none'}"><button type="button" data-j="${k}">${V[k][0]}<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.500 9 7.500H1z" fill="currentColor"/></svg></button></th>`).join('')}</tr>`;
  $('tkeha').innerHTML = R.map(p => `<tr data-p="${esc(p.id)}">${K.map(k => `<td class="v-${k}${V[k][3] ? ' a' : ''}" data-n="${V[k][0]}">${V[k][2](p)}</td>`).join('')}</tr>`).join('') || `<tr class="tyhi"><td colspan="${K.length}">Sellist projekti ei ole.</td></tr>`;
  $('kokku').textContent = `${mitu(R.length, 'projekt', 'projekti')}, kokku ${eur(R.reduce((s, p) => s + p.pe, 0))} ja ${tok(R.reduce((s, p) => s + p.pt, 0))} tokenit${vahemik ? `, viimased ${vahemik} päeva` : ''}`; $('tabel').className = 'vaade-' + vaade;
  const J = $('jarjesta'); J.innerHTML = K.filter(k => k !== 'osa').map(k => `<option value="${k}" ${jarg.k === k ? 'selected' : ''}>${V[k][0]}</option>`).join('');
}
const suund = k => ['nimi', 'seis', 'jargmine'].includes(k) ? 1 : -1;
$('tpea').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b) return; const k = b.dataset.j; jarg = { k, d: jarg.k === k ? -jarg.d : suund(k) }; projektid(); $('tpea').querySelector(`[data-j=${k}]`).focus(); });
$('jarjesta').addEventListener('change', e => { jarg = { k: e.target.value, d: suund(e.target.value) }; projektid(); });
$('filter').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; projektid(); $('filter').querySelector(`[data-f=${filter}]`).focus(); });
$('vaade').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vali(b); vaade = b.dataset.w; projektid(); } });
$('otsi').addEventListener('input', e => { otsing = e.target.value.trim(); projektid(); }); $('otsi').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

/* ---------- Ligipääs lukus lehtedele ---------- */
/* Lukus leht on krüptitud pakk (16 B vaba, iv 12 B, AES-256-GCM). Võtme toob omaniku link /projektid/#yhenda=<leht>.<võti>: kui võti pakki avab, läheb see andmebaasi. #-osa serverisse ei jõua. */
const LUKUS = { pootsman: { nimi: 'Pootsman', v: '#1f5f8b' }, koostoo: { nimi: 'Katseprojekt', v: '#2f6b1f' }, maastik: { nimi: 'Maastikukaart', v: '#6b5a1f' } }; let yhenda = null;
{ const m = location.hash.match(/^#yhenda=([a-z]{3,20})\.([\w-]{43})$/); if (m && LUKUS[m[1]]) yhenda = { id: m[1], voti: m[2].replace(/-/g, '+').replace(/_/g, '/') + '=' }; if (/^#yhenda/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
addEventListener('hashchange', () => { if (/^#yhenda/.test(location.hash)) location.reload(); }); // link avati juba lahti oleval töölaual
async function yhendaLeht() {
  if (!yhenda) return; const { id, voti: k } = yhenda, U = LUKUS[id]; yhenda = null; teata(`Ühendan lehte „${U.nimi}“ …`);
  try {
    const r = await fetch(`/${id}/leht.bin`, { cache: 'no-cache' }); if (!r.ok) throw Error('vork'); const b = new Uint8Array(await r.arrayBuffer());
    try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(16, 28) }, await crypto.subtle.importKey('raw', Uint8Array.from(atob(k), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']), b.subarray(28)); } catch { return teata('See link ei sobi enam. Küsi uus.'); }
    await F.setDoc(F.doc(db, 'votmed', id), { ...U, voti: k }); teata(`Leht „${U.nimi}“ on ühendatud.`); $('h-lig').scrollIntoView({ block: 'center' });
  } catch (e) { e.code ? salvestusviga(e) : teata('Lehte ei saanud ühendada. Ava link uuesti.'); }
}
const olemas = {}, uuriLehti = () => Object.keys(LUKUS).forEach(id => fetch(`/${id}/leht.bin`, { method: 'HEAD', cache: 'no-cache' }).then(r => { olemas[id] = r.ok; if (!$('laud').hidden) ligipaas(); }, () => {}));
const LUKK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 10V7.500a5 5 0 0 1 10 0V10h1a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 18 21H6a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 6 10zm2.200 0h5.600V7.500a2.800 2.800 0 0 0-5.600 0z"/></svg>';
const LAHTI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500 10 17.500 19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lukus = id => lukud.find(l => l.id === id) || { nimi: id, v: '#4a5488' };
const taotlus = t => `<li><span class="logo" style="--v:${varv(lukus(t.leht).v)}" aria-hidden="true">${esc((t.nimi || t.epost || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><span><b>${esc(t.nimi || t.epost)}</b><small>${esc(t.epost)}</small><small>${t.seis === 'ootab' ? 'soovib näha lehte ' : ''}${esc(lukus(t.leht).nimi)}${t.t ? `, ${millal(D(new Date(t.t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })))}` : ''}</small></span><span class="teod">${t.seis === 'ootab' ? `<button type="button" class="nupp" data-t="${esc(t.id)}" data-o="keeldutud">Keeldu</button><button type="button" class="nupp pea-nupp" data-t="${esc(t.id)}" data-o="lubatud">Luba</button>` : `<span class="otsus">${t.seis === 'lubatud' ? TEHTUD + 'Lubatud' : 'Keeldusid'}</span><button type="button" class="nupp" data-t="${esc(t.id)}" data-o="">Võta tagasi</button>`}</span></li>`;
function ligipaas() {
  const T = taotlused.filter(t => t.seis !== 'ootab').sort((a, b) => b.t - a.t); $('taotlused').hidden = !T.length; if (!$('laud').hidden) tahelepanu();
  $('taotlused').innerHTML = T.map(taotlus).join('');
  const K = [...Object.entries(LUKUS).map(([id, l]) => ({ id, ...l })), ...lukud.filter(l => !LUKUS[l.id])]; // kõik lukus lehed on alati näha, ka enne ühendamist
  $('lukud').innerHTML = K.map(l => { const y = lukud.some(x => x.id === l.id), k = taotlused.filter(t => t.leht === l.id && t.seis === 'lubatud').length, pole = LUKUS[l.id] && olemas[l.id] === false; const a = LUKUS[l.id] && !pole ? ['a', ` href="/${l.id}/"`] : ['div', '']; return `<li><${a.join('')}><span class="logo" style="--v:${varv(l.v)}">${y && !pole ? LAHTI : LUKK}</span><span><b>${esc(l.nimi || l.id)}</b><small>${pole ? 'veel avaldamata: ootab sinu „Kinnitan“ Claude’i vestluses' : !y ? 'ava üks kord ühendamise link' : k ? `avatud sulle ja veel ${k === 1 ? 'ühele inimesele' : k + ' inimesele'}` : 'avaneb sinu Google’i kontoga, teistele ainult sinu loal'}</small></span>${a[1] ? '<span class="nupp">Ava</span>' : ''}</${a[0]}></li>`; }).join('');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const r = F.doc(db, 'taotlused', b.dataset.t); b.disabled = true; (b.dataset.o ? F.updateDoc(r, { seis: b.dataset.o }) : F.deleteDoc(r)).catch(salvestusviga).finally(() => { b.disabled = false; }); });

/* ---------- Agendid otse: agendid/<id> {nimi, repo, seis, mida, tehtud, kokku, algus, aeg}, saadab tooriistad/agendid/teataja.mjs ---------- */
let agendid = [], agMark = ''; const VAIKIB = 10 * 6e4, kestus = ms => { const m = Math.max(1, Math.round(ms / 6e4)), t = Math.floor(m / 60); return t ? `${t} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const kell = t => { const p = D(new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })), k = new Date(t).toLocaleTimeString('et-EE', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit' }); return p === TANA ? k : `${millal(p)} ${k}`; };
function agentideSeis() {
  const nyyd = Date.now(), J = { toos: 1, ootab: 0, vaikib: 2, valmis: 3 }, A = agendid.filter(a => nyyd - a.aeg < 2 * PAEV).map(a => ({ ...a, s: a.seis === 'toos' && nyyd - a.aeg > VAIKIB ? 'vaikib' : a.seis })).sort((a, b) => J[a.s] - J[b.s] || b.aeg - a.aeg), n = s => A.filter(a => a.s === s).length;
  $('agendidkokku').textContent = A.length ? [n('toos') && `${n('toos')} töötab`, n('ootab') && `${n('ootab')} ootab sind`].filter(Boolean).join(', ') || 'praegu keegi ei tööta' : '';
  $('agendid').innerHTML = A.slice(0, 12).map(a => {
    const jaanud = a.s === 'toos' && a.tehtud > 0 && a.kokku > a.tehtud ? (a.aeg - a.algus) / a.tehtud * (a.kokku - a.tehtud) : 0;
    const aeg = a.s === 'toos' ? `töötab ${kestus(nyyd - a.algus)}` : a.s === 'vaikib' ? `viimati nähtud ${kell(a.aeg)}` : `${a.s === 'ootab' ? 'ootab alates' : 'lõpetas'} ${kell(a.aeg)}`;
    const märk = { toos: seis({ s: 'toos' }), ootab: seis({ s: 'ootab' }), vaikib: '<span class="seis">Vaikib</span>', valmis: seis({ s: 'valmis' }) }[a.s];
    return `<li>${märk}<span class="kes"><b>${esc(a.nimi || a.repo || 'Nimeta vestlus')}</b><small>${esc(a.nimi && a.repo ? a.repo + ' · ' : '')}${esc(a.mida || '')}</small></span><span class="kaugel">${a.kokku ? `<span class="edu"><span class="r"><i style="width:${a.tehtud / a.kokku * 100}%"></i></span><span class="num">${a.tehtud}/${a.kokku}</span></span>` : a.s === 'toos' ? '<small>sammud teadmata</small>' : ''}</span><span class="aeg"><b class="num">${aeg}</b><small>${jaanud ? `hinnang: veel umbes ${kestus(jaanud)}` : a.s === 'toos' ? 'lõppu ei oska hinnata' : ''}</small></span></li>`;
  }).join('') || '<li class="veel"><small>Ükski agent ei ole viimase kahe päeva jooksul oma seisu saatnud.</small></li>';
}
setInterval(() => { if (!document.hidden && !$('laud').hidden) agentideSeis(); }, 20000);
/* Leht ise: iga 5 minuti järel ja lehele tagasi tulles küsib muudatused, vahetab päeva ja võtab uue versiooni, kui see on avaldatud */
let uuendatud = Date.now(); const VERSIOON = document.querySelector('script[src*="leht.js"]').getAttribute('src');
async function uuenda() {
  if (document.hidden || $('laud').hidden || Date.now() - uuendatud < 5 * 6e4) return; uuendatud = Date.now(); if (tana() !== TANA) naitaKoik(); if (voti) github();
  try { const r = await fetch(location.pathname, { cache: 'no-store' }), m = r.ok && (await r.text()).match(/leht\.js\?v=\w+/); if (m && m[0] !== VERSIOON && !muudab && !L.open && !document.activeElement?.matches('input,select')) location.reload(); } catch { /* võrku ei ole, proovib hiljem */ }
}
setInterval(uuenda, 6e4); document.addEventListener('visibilitychange', uuenda);

/* ---------- Ühe projekti leht ---------- */
const L = $('leht'); let lahti = null, muudab = false;
function ava(p) {
  lahti = p.id; const l = lopp(p), n = nadalad.map(w => { let s = 0; for (let d = w.a; d <= w.b; d += PAEV) s += p.paevad.get(d) || 0; return [w, s]; }).filter(([w]) => w.b >= p.algus && w.a <= p.viimati), mx = Math.max(1e-9, ...n.map(x => x[1])), nyyd = p.e.findIndex(e => !e[1]);
  const tegemata = a => `<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9.600" fill="none" stroke="${a ? 'var(--reb)' : 'var(--mut)'}" stroke-width="2.4" ${a ? '' : 'opacity=".5"'}/>${a ? '<circle cx="11" cy="11" r="4.500" fill="var(--reb)"/>' : ''}</svg>`, link = aadress(p.link), nupp = t => link ? `<a class="nupp pea-nupp" style="text-decoration:none" href="${esc(link)}" target="_blank" rel="noopener">${t}</a>` : '';
  L.style.setProperty('--v', p.v); L.innerHTML = `<div class="dpea">${maed(p, 132)}<div>${logo(p)}<button type="button" class="sulge" aria-label="Sulge" data-sulge><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></button></div></div><div class="dsisu" tabindex="-1"><div><h2 id="dnimi">${esc(p.nimi)}</h2>${seis(p)}</div>${muudab ? vorm(p) : `
  ${p.o ? `<div class="kysimus"><p>${esc(p.o)}</p><div class="teod2">${nupp('Vasta vestluses')}<button type="button" class="nupp" data-otsustatud>Otsustatud</button></div></div>` : ''}
  <section><h3>Etapid</h3>${p.e.length ? `<ol class="joon">${p.e.map((e, i) => `<li>${e[1] ? TEHTUD : tegemata(i === nyyd)}<b>${esc(e[0])}</b><small>${e[1] ? 'valmis ' + pikk(D(e[1])) : i === nyyd ? p.s === 'paus' ? 'järgmine, praegu pausil' : 'praegu töös' : 'ees'}</small></li>`).join('')}</ol>${l ? `<div class="lopp"><b>Valmis umbes ${pikk(l.aeg)}</b><span>Üks etapp on võtnud keskmiselt ${mitu(l.tempo, 'päeva', 'päeva')}, ees on veel ${l.j}.</span></div>` : p.s === 'paus' ? '<div class="lopp"><span>Projekt on pausil, seega lõppu ei arvutata.</span></div>' : ''}` : '<p class="vaike">Etapid on kirja panemata, seega lõppu ei arvutata.</p>'}</section>
  ${p.m.length ? `<section><h3>Viimased muudatused</h3><ul class="muud">${p.m.slice(0, 6).map(m => `<li><span>${millal(m[0])}</span>${esc(m[1])}</li>`).join('')}</ul></section>` : muudatused[p.id]?.viga ? `<section><h3>Viimased muudatused</h3><p class="vaike">${esc(muudatused[p.id].viga)}</p></section>` : ''}
  <section><h3>Kulu</h3><dl class="nelik"><div><dt>Arvestuslik väärtus</dt><dd>${eur(p.eur)}</dd></div><div><dt>Tokeneid</dt><dd>${tok(p.tok)}</dd></div><div><dt>Vestlusi</dt><dd>${arv(p.vest)}</dd></div><div><dt>Osa kogu summast</dt><dd>${KOKKU && p.eur / KOKKU >= .01 ? arv(p.eur / KOKKU * 100) : 'alla 1'}%</dd></div></dl>
  ${n.length > 2 && p.viimati > BAAS ? `<div class="tulbad" role="img" aria-label="Kulu nädalate kaupa, suurim nädal ${eur(mx)}">${n.map(([w, s]) => `<i class="${s ? '' : 'o'}" style="height:${s / mx * 100}%" title="${dd(w.a)}–${dd(w.b)}: ${eur(s)}"></i>`).join('')}</div><p class="otsad"><span>${dd(p.algus)}</span><span>nädalate kaupa</span><span>${dd(p.viimati)}</span></p>` : `<p class="vaike" style="margin-top:12px">${p.algus === p.viimati ? `Töö käis ühel päeval, ${pikk(p.algus)}.` : `Töö käis ${pikk(p.algus)} kuni ${pikk(p.viimati)}.`}</p>`}</section>
  <div class="teod2">${p.o ? '' : nupp('Ava vestlus')}<button type="button" class="nupp" data-muuda>Muuda</button></div>`}</div>`;
  if (!L.open) { L.showModal(); L.querySelector('.dsisu').scrollTop = 0; document.documentElement.style.overflow = 'hidden'; }
}
const etapiRida = e => `<div class="etapp"><input type="checkbox" aria-label="Etapp on valmis" ${e[1] ? 'checked' : ''} data-kp="${esc(e[1] || '')}"><input type="text" value="${esc(e[0])}" aria-label="Etapi nimi" maxlength="80"><button type="button" class="ara" aria-label="Eemalda etapp" data-ara><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>`;
const vorm = p => `<form class="vorm" id="muuda"><label><span>Seis</span><select name="s">${['toos', 'paus', 'valmis'].map(k => `<option value="${k}" ${(p.s === 'ootab' ? 'toos' : p.s) === k ? 'selected' : ''}>${SEIS[k][0]}</option>`).join('')}</select></label><label><span>Mis ootab sinu otsust?</span><textarea name="o" maxlength="200">${esc(p.o || '')}</textarea></label><div class="vali"><span>Etapid (linnuke = valmis)</span><div id="etapiread" style="display:grid;gap:8px">${p.e.map(etapiRida).join('')}</div><div><button type="button" class="nupp" data-lisa>Lisa etapp</button></div></div><label><span>Vestluse link</span><input name="link" type="url" inputmode="url" placeholder="https://claude.ai/…" value="${esc(p.link || '')}"></label><label><span>GitHubi repo</span><input name="repo" type="text" autocapitalize="none" spellcheck="false" placeholder="omanik/repo" value="${esc(p.repo || '')}"></label><label><span>Haru (tühi = põhiharu)</span><input name="haru" type="text" autocapitalize="none" spellcheck="false" value="${esc(p.haru || '')}"></label><p class="viga" id="vormiviga" role="status" hidden></p><div class="teod2"><button class="nupp pea-nupp">Salvesta</button><button type="button" class="nupp" data-loobu>Loobu</button></div></form>`;
const salvesta = (id, M) => F.updateDoc(F.doc(db, 'laud', 'projektid'), Object.fromEntries(Object.entries(M).map(([k, v]) => [`p.${id}.${k}`, v ?? F.deleteField()])));
L.addEventListener('close', () => { document.documentElement.style.overflow = ''; lahti = null; muudab = false; });
L.addEventListener('click', e => {
  const t = q => e.target.closest(q), p = P.find(q => q.id === lahti); if (e.target === L && !muudab || t('[data-sulge]')) L.close(); else if (!p) return; else if (t('[data-muuda]')) { muudab = true; ava(p); L.querySelector('.dsisu').scrollTop = 0; } else if (t('[data-loobu]')) { muudab = false; ava(p); }
  else if (t('[data-lisa]')) { $('etapiread').insertAdjacentHTML('beforeend', etapiRida(['', ''])); $('etapiread').lastElementChild.querySelector('[type=text]').focus(); } else if (t('[data-ara]')) t('.etapp').remove(); else if (t('[data-otsustatud]')) salvesta(p.id, { o: null, oa: null }).then(() => teata('Otsus on tehtud.'), salvestusviga);
});
L.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, p = P.find(q => q.id === lahti), V = n => f.elements[n].value.trim(), viga = t => { $('vormiviga').textContent = t; $('vormiviga').hidden = false; $('vormiviga').scrollIntoView({ block: 'nearest' }); }; if (V('repo') && !/^[\w.-]+\/[\w.-]+$/.test(V('repo'))) return viga('Repo kirjuta kujul omanik/repo.'); if (V('link') && !aadress(V('link'))) return viga('Link peab algama https://');
  const E = [...f.querySelectorAll('.etapp')].map(r => { const [c, n] = r.querySelectorAll('input'); return { n: n.value.trim(), a: c.checked ? c.dataset.kp || iso(TANA) : '' }; }).filter(x => x.n), o = V('o'); // Firestore ei luba loendit loendi sees
  const b = f.querySelector('.pea-nupp'); b.disabled = true; salvesta(p.id, { s: V('s'), o: o || null, oa: o ? o === p.o && p.oa || iso(TANA) : null, et: E, link: V('link') || null, repo: V('repo') || null, haru: V('haru') || null }).then(() => { muudab = false; const q = P.find(z => z.id === lahti); if (q) ava(q); teata('Salvestatud.'); github(); }, x => { b.disabled = false; salvestusviga(x); });
});
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'), p = b && P.find(q => q.id === b.dataset.p); if (p) { muudab = false; ava(p); } });
const TEADE = $('teade'); let tk; function teata(t) { const e = TEADE; (L.open ? L : document.body).append(e); e.textContent = t; e.hidden = false; clearTimeout(tk); tk = setTimeout(() => { e.hidden = true; }, 3200); }
const salvestusviga = e => { console.warn(e); teata(e?.code === 'permission-denied' ? 'Andmebaas ei lubanud seda. Logi uuesti sisse.' : 'Salvestamine ei õnnestunud. Proovi uuesti.'); };

/* ---------- GitHub: viimased muudatused otse, ainult lugemise õigusega võtmega ---------- */
let voti = '', ghJrk = 0;
async function github() {
  const nr = ++ghJrk, R = Object.entries(laud?.p || {}).filter(([, p]) => /^[\w.-]+\/[\w.-]+$/.test(p.repo || '')); $('ghara').hidden = !voti; let vead = 0;
  $('ghseis').textContent = !voti ? 'Viimaste muudatuste nägemiseks tee GitHubis võti (fine-grained token), mis saab ainult sinu repode sisu lugeda, ja kleebi see siia. Võti läheb sinu andmebaasi, kust seda näed ainult sina.' : R.length ? 'Küsin muudatusi …' : 'Võti on olemas. Lisa igale projektile „Muuda“ alt repo, siis tulevad ka muudatused.'; if (!R.length) return;
  await Promise.all(R.map(async ([id, p]) => { try { const r = await fetch(`https://api.github.com/repos/${p.repo}/commits?per_page=6${p.haru ? '&sha=' + encodeURIComponent(p.haru) : ''}`, { headers: { Accept: 'application/vnd.github+json', ...(voti ? { Authorization: 'Bearer ' + voti } : {}) }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); muudatused[id] = { m: (await r.json()).map(c => [D(new Date(c.commit.committer.date).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })), c.commit.message.split('\n')[0].slice(0, 140)]) }; } catch (e) { vead++; muudatused[id] = { m: [], viga: /401|403/.test(e.message) ? 'GitHub ei lubanud: kontrolli võtit.' : /404/.test(e.message) ? 'GitHub ei leidnud seda repot või harust. Kas võtmel on sellele õigus?' : 'GitHub praegu ei vasta.' }; } }));
  if (nr !== ghJrk) return; if (voti) $('ghseis').textContent = vead ? `${mitu(vead, 'repo', 'repo')} ei vastanud. Ava projekt, siis näed põhjust.` : `Muudatused on käes ${mitu(R.length, 'repost', 'repost')}.`; naitaKoik(); if (lahti && !muudab) ava(P.find(p => p.id === lahti));
}
$('ghvorm').addEventListener('submit', e => { e.preventDefault(); const v = $('ghvoti').value.trim(); if (!/^[\w]{20,255}$/.test(v)) return teata('See ei näe välja nagu GitHubi võti.'); F.setDoc(F.doc(db, 'laud', 'github'), { voti: v }).then(() => { $('ghvoti').value = ''; teata('Võti on salvestatud.'); }, salvestusviga); });
$('ghara').onclick = () => F.deleteDoc(F.doc(db, 'laud', 'github')).then(() => teata('Võti on eemaldatud.'), salvestusviga);

/* ---------- Esimesed andmed failist ---------- */
$('fail').addEventListener('change', async e => {
  const f = e.target.files[0], ei = t => { $('failiviga').textContent = t; $('failiviga').hidden = false; }; e.target.value = ''; if (!f) return; $('failiviga').hidden = true;
  try { const d = JSON.parse(await f.text()); if (!d || typeof d.p !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(d.seis) || !Object.keys(d.p).length || !Object.entries(d.p).every(([k, p]) => /^[a-z0-9]{1,30}$/.test(k) && p.nimi && p.eur >= 0)) return ei('See fail ei ole töölaua andmefail.'); const w = F.writeBatch(db); w.set(F.doc(db, 'laud', 'projektid'), { seis: d.seis, p: d.p }); await w.commit(); teata('Andmed on salvestatud.'); }
  catch (x) { if (x instanceof SyntaxError) ei('See fail ei ole töölaua andmefail.'); else { salvestusviga(x); ei('Andmeid ei saanud salvestada.'); } }
});

/* ---------- Sisselogimine ---------- */
let A, F, auth, db, lahkud = [];
const uks = (jutt, viga = '', nupp = true) => { $('laud').hidden = true; $('uks').hidden = false; $('uksejutt').textContent = jutt; $('sisse').hidden = !nupp; $('vale').hidden = !viga; $('vale').textContent = viga; };
const peata = () => { for (const f of lahkud) f(); lahkud = []; laud = null; kulu = {}; taotlused = []; lukud = []; agendid = []; kulud = []; muudatused = {}; voti = ''; P = []; if (L.open) L.close(); for (const i of ['agendid', 'agendidkokku', 'ootab', 'ootel', 'taotlused', 'lukud', 'tpea', 'tkeha', 'kokku', 'filter', 'joonis', 'loe', 'seisuga', ...['ootab', 'kulu', 'tok', 'toos', 'etapid'].flatMap(k => ['k-' + k, 'k-' + k + '2'])]) $(i).replaceChildren(); L.replaceChildren(); };
/** Kas see konto on omanik, ütleb andmebaas: võõras ei saa ühtegi rida lugeda. */
async function sees(u) {
  peata(); if (!u) return uks(yhenda ? `Logi sisse, siis ühendan lehe „${LUKUS[yhenda.id].nimi}“.` : 'See töölaud avaneb ainult omanikule.'); uks('Avan töölauda …', '', false); const minu = f => (...a) => { if (auth.currentUser?.uid === u.uid) f(...a); };
  try { const s = await F.getDocFromServer(F.doc(db, 'laud', 'projektid')); if (auth.currentUser?.uid !== u.uid) return; laud = s.data() || null; } catch (e) { if (auth.currentUser?.uid !== u.uid) return; if (e.code === 'permission-denied') { await A.signOut(auth); keelatud = true; return uks('See töölaud avaneb ainult omanikule.', 'Sellel kontol ei ole siia ligipääsu. Andmeid ei laaditud.'); } console.warn(e); return uks('See töölaud avaneb ainult omanikule.', 'Andmebaas praegu ei vasta. Proovi varsti uuesti.'); }
  lae(); $('uks').hidden = true; $('laud').hidden = false; scrollTo(0, 0); naitaKoik(); ligipaas(); uuriLehti(); yhendaLeht(); const ei = e => { console.warn(e); if (e.code !== 'permission-denied') teata('Ühendus andmebaasiga katkes.'); };
  let repod = null; lahkud = [
    F.onSnapshot(F.doc(db, 'laud', 'projektid'), minu(s => { laud = s.data() || null; lae(); naitaKoik(); if (lahti && !muudab) { const p = P.find(q => q.id === lahti); p ? ava(p) : L.close(); } const r = JSON.stringify(Object.entries(laud?.p || {}).map(([k, p]) => [k, p.repo, p.haru])); if (r !== repod) { repod = r; github(); } }), ei),
    F.onSnapshot(F.collection(db, 'kulu'), minu(s => { kulu = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); naitaKoik(); }), ei),
    F.onSnapshot(F.doc(db, 'laud', 'github'), minu(s => { voti = s.data()?.voti || ''; github(); }), ei),
    F.onSnapshot(F.collection(db, 'kulud'), minu(s => { kulud = s.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); return { ...x, aeg: x.aeg?.toMillis?.() || 0 }; }); naitaKoik(); }), ei),
    F.onSnapshot(F.query(F.collection(db, 'agendid'), F.where('aeg', '>', new Date(Date.now() - 2 * PAEV))), minu(s => { agendid = s.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); return { ...x, tehtud: +x.tehtud || 0, kokku: +x.kokku || 0, algus: x.algus?.toMillis?.() || 0, aeg: x.aeg?.toMillis?.() || 0 }; }); agentideSeis(); const j = JSON.stringify(agendid.map(a => [a.repo, a.seis, paevEE(a.aeg)]).sort()); if (j !== agMark) { agMark = j; naitaKoik(); } }), ei),
    F.onSnapshot(F.collection(db, 'taotlused'), minu(s => { taotlused = s.docs.map(d => ({ id: d.id, ...d.data(), t: d.data().aeg?.toMillis?.() || 0 })); ligipaas(); }), ei),
    F.onSnapshot(F.collection(db, 'votmed'), minu(s => { lukud = s.docs.map(d => ({ id: d.id, nimi: d.data().nimi, v: d.data().v })); ligipaas(); }), ei)];
}
const lae = () => { for (const p of Object.values(laud?.p || {})) if (p.et) p.e = p.et.map(x => [x.n, x.a]); }; let keelatud = false;
$('sisse').onclick = () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); keelatud = false; $('vale').hidden = true; A.signInWithPopup(auth, p).catch(e => { if (/popup-closed|cancelled-popup/.test(e.code)) return; console.warn(e); $('vale').hidden = false; $('vale').textContent = /popup-blocked/.test(e.code) ? 'Brauser ei lubanud Google’i akent avada. Luba hüpikaknad ja proovi uuesti.' : 'Sisselogimine ei õnnestunud. Proovi uuesti.'; }); }; // aken peab avanema kohe vajutuse peale
$('valja').onclick = () => A.signOut(auth).catch(salvestusviga);
new ResizeObserver(() => { if (!$('laud').hidden) joonista(); }).observe($('joonis')); document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('laud').hidden) { if (tana() !== TANA) naitaKoik(); agentideSeis(); } });
(async () => {
  if (!S) return uks('Töölaud ei ole veel andmebaasiga ühendatud.', '', false);
  try { const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(SDK + n + '.js'))); A = a; F = f; const { emulaator, ...s } = S, r = app.initializeApp(s); auth = A.getAuth(r); auth.languageCode = 'et'; db = F.getFirestore(r); if (emulaator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:' + emulaator.auth, { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', emulaator.firestore); window.__t = { A, F, auth, db }; } }
  catch (e) { console.warn(e); return uks('See töölaud avaneb ainult omanikule.', 'Sisselogimine ei laadinud. Värskenda lehte.', false); }
  A.onAuthStateChanged(auth, u => { if (!u && keelatud) return; sees(u); });
})();
