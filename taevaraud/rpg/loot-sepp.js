'use strict';
/* Taevaraud: sepikoda (Laas), Elli tööd, pood (Rein, Viiu, Laas) ja õnnemäng „Põrsas kotis". Puhas loogika.
   Teisel saarel teevad samu töid teised inimesed (R.maailm.TEENIJAD): nimi lauses tuleb alati funktsioonist L.kes(K, roll) ja pood teab kaupa müüja töö järgi.
   P = profiil (marked, tooraine, aidakast), K = kangelane, e = ese kotist, seljast või aidakastist.

   SEPIKODA  L.sepp.tood = [{ id, n, roll: 'sepp'|'mall', mote }] nuppude ja selgituste jaoks · L.sepp.mote(id, K) selgitus selle saare tegija nimega
     vaata(too, P, K, e, o) → { ok, miks, hind: { taaler, raud, kiri, hing, taevas } }   midagi ei muuda (nupu olek ja hind)
     sulata(P, K, e) · sulataMitu(P, K, list) mitu korraga · hoia(K, e) miks ese võib veel vaja minna · saakKokku(list) · taienda(P, K, e) · koo(P, K, e, kirjaId, rnd) → valikud: [{ ki, m, tekst }] · kooVali(P, K, e, i) (i = −1 jätab vana) · avaPesa(P, K, e)
     votaKiri(P, K, e, kirjaId) → ese: lõngakera (algne ese kaob) · paneKiri(P, K, e, long) · paneMark(P, K, e, pesa, mark) → side, uus · votaMark(P, K, e, pesa)
     karasta(P, K, e, rnd) → tulemus: 'taevaraud'|'vaikus'|'needus' · votaNeedus(P, K, e)
     Kõik tagastavad { ok, miks, hind, ese, argas: [{ ese, osa }] } (argas = mälestused, mis tehinguga avanesid).
     kirjadValikuks(e) → [{ ki, tekst, saab, miks }] kirjade loend koo ja votaKiri jaoks · hindTekst(hind) → „120 taalrit, 2 rauda"
   POOD      pood(npc, K, rnd) → [{ e|jook|mark|tooraine, n, hind }] · osta(K, kaup, P) · myy(K, e, P) (peremärgid tulevad tagasi) · myyVaata(K, e) → { ok, hind | miks } · myydavad(K, maxH) · myyMitu(K, list, P) → { ok, n, taaler, marke, jai } · myyRamps(K, maxH, P) sama kuni haruldusega maxH, ilma asjadeta, mida võib veel vaja minna · tagasi(K) → [{ e, hind }] · ostaTagasi(K, i)
     porsiHind(K) · porsiLiigid(K) → [liik] · pors(K, liik, rnd) → { ok, miks, hind, ese } */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, Z = L.sepp = L.sepp || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), juhu = r => r || R.juhus(Math.floor(Math.random() * 4294967296)), U = t => L.TAALER(Math.max(1, Math.min(60, t)));
const TOO = ['raud', 'kiri', 'hing', 'taevas'];
/* Hinna üks ühik on keskmine taalrikuhi sellel tasemel (umbes 12 sekundit jahti) */
L.hinnaYhik = U;
const ymar = n => (n < 20 ? Math.round(n) : n < 200 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10);
const hind = (taaler, x) => Object.assign({ taaler: Math.max(0, ymar(taaler)) }, x);
Z.hindTekst = h => { if (!h) return ''; const v = []; if (h.taaler) v.push(L.taalrit(h.taaler)); for (const t of TOO) if (h[t]) v.push(h[t] === 1 ? 'üks ' + { raud: 'raud', kiri: 'kirilõng', hing: 'hingeraud', taevas: 'taevaraud' }[t] : h[t] + ' ' + L.tooraine[t].os); return v.length ? v.join(', ') : 'tasuta'; };
const varu = P => (P.tooraine = P.tooraine && typeof P.tooraine === 'object' ? P.tooraine : { raud: 0, kiri: 0, hing: 0, taevas: 0 });
const puudu = (P, K, h) => { if (num(K.taaler) < num(h.taaler)) return 'Vaja on ' + L.taalrit(h.taaler) + '.'; const T = varu(P); for (const t of TOO) if (num(h[t]) > num(T[t])) return 'Vaja on ' + (h[t] === 1 ? { raud: 'ühte rauda', kiri: 'ühte kirilõnga', hing: 'ühte hingerauda', taevas: 'ühte taevarauda' }[t] : h[t] + ' ' + L.tooraine[t].os) + '. Sul on ' + num(T[t]) + '.'; return null; };
const maksa = (P, K, h) => { K.taaler = num(K.taaler) - num(h.taaler); const T = varu(P); for (const t of TOO) if (h[t]) T[t] = num(T[t]) - h[t]; return num(h.taaler) > 0 ? L.syndmus(K, { k: 'kulu', n: h.taaler }) : []; };
const teata = (K, e, a) => { const v = L.syndmus(K, e); if (a) a.push(...v); return v; };
/* Kust ese tuleb: kott, seljas või aidakast. Tagastab eemaldaja. */
const asukoht = (P, K, e) => {
  if (!e) return null; const k = (K.kott || []).find(q => q.e === e || q.e.id === e.id); if (k) return { e: k.e, kus: 'kott', koht: k, ara: () => K.kott.splice(K.kott.indexOf(k), 1), pane: x => { k.e = x; } };
  for (const p in K.varustus) { const x = K.varustus[p]; if (x && (x === e || x.id === e.id)) return { e: x, kus: 'seljas', ara: () => { K.varustus[p] = null; }, pane: z => { K.varustus[p] = z; } }; }
  const a = ((P && P.aidakast) || []).find(q => q.e === e || q.e.id === e.id); if (a) return { e: a.e, kus: 'ait', koht: a, ara: () => P.aidakast.splice(P.aidakast.indexOf(a), 1), pane: x => { a.e = x; } }; return null;
};
L.asukoht = asukoht;
const uuenda = (K, e) => { e.nimi = L.nimeta(e); e.hind = L.vaartus(e); L.markLeid(K, e); };
/* Mitu korda saab eset täiendada: nimega asjad käivad kaasas terve mängu, teised mitte */
const TAIEN = Z.taiendusi = [1, 1, 2, 5, 8, 8];
const HK = [.8, 1, 1.4, 1.8, 2.2, 3];                                 // haruldus teeb töö kallimaks
const omaKirjad = e => (e.ki || []).filter((k, i, a) => k && a.indexOf(k) === i);
const kiriTekst = m => { const s = m.map(x => L.modTekst(x)).filter(Boolean).join(', '); return s && s[0].toUpperCase() + s.slice(1); };
Z.kirjaModid = (e, ki) => e.om.filter((m, i) => e.ki[i] === ki);
const maxKirju = e => (e.h <= 1 ? 2 : e.h === 2 ? 5 : e.h === 5 && !e.u && !e.tk ? 6 : 0);

/* ================= Tööd: mõte ja tingimused ================= */
Z.tood = [
  { id: 'sulata', n: 'Sulata', roll: 'sepp', mote: 'Ese läheb tooraineks. Laas ütleb enne kõva häälega, kelle oma see oli.' },
  { id: 'taienda', n: 'Täienda', roll: 'sepp', mote: 'Laas taob eseme sinu tasemele järele. Kõik arvud kasvavad, kirjad jäävad samaks.' },
  { id: 'koo', n: 'Koo ümber', roll: 'sepp', mote: 'Üks kiri harutatakse lahti ja saad valida kolme uue vahel. Edaspidi saab ümber kududa ainult sedasama kohta.' },
  { id: 'avaPesa', n: 'Ava pesa', roll: 'sepp', mote: 'Esemesse tehakse koht peremärgi jaoks. Mida rohkem pesi juba on, seda kallim on järgmine.' },
  { id: 'paneMark', n: 'Pane peremärk', roll: 'sepp', mote: 'Märk annab igas esemes eri jõu. Kaks või kolm märki, mille talusid miski sidus, loovad sideme.' },
  { id: 'votaMark', n: 'Võta märk välja', roll: 'sepp', mote: 'Märk tuleb tervena välja. Proovi julgelt: märgid ei kulu.' },
  { id: 'votaKiri', n: 'Võta kiri lõngaks', roll: 'sepp', mote: 'Üks kiri jääb alles lõngakerana, ese ise läheb kaotsi.' },
  { id: 'paneKiri', n: 'Koo kiri sisse', roll: 'sepp', mote: 'Lõngakera kiri läheb esemesse, kus on veel ruumi. Nii saab ka harilikust esemest asja.' },
  { id: 'karasta', n: 'Karasta taevarauas', roll: 'sepp', mote: 'Iga eset ainult üks kord. Pooltel kordadel saab esemest taevaraud. Muidu jääb raud vait või vastab needusega.' },
  { id: 'tunne', n: 'Tunne ära', roll: 'mall', mote: 'Ell võtab eseme kätte ja ütleb, mis see on. Raha ta selle eest ei võta.' },
  { id: 'votaNeedus', n: 'Võta needus maha', roll: 'mall', mote: 'Ell harutab needuse lahti. Halb kaob, aga koos sellega ka pool jõust.' }
];
/* Lausetes on tegija ainult nimetavas käändes, seega saab nime vahetada */
Z.mote = (id, K) => { const t = Z.tood.find(q => q.id === id), a = R.lugu && R.lugu.kes ? R.lugu.kes(K, t.roll, 1).n : '', b = L.kes(K, t.roll).n; return a && b && a !== b ? t.mote.split(a).join(b) : t.mote; };
const KARAST = { taevaraud: 50, vaikus: 20, needus: 30 };
Z.karastus = KARAST;
/* Kullatud ese (loot.js, jaotis „Kuld") jääb selliseks, nagu ta on: sepp ei tee temaga midagi, ära tunda saab. Esimene lause seisab tööde loendis üksi, sellepärast on see lühike; teise ütleb sepp, kes sellel saarel taob */
const KULLATUD = (K, sula) => (sula ? 'Kullatud eset sulatada ei saa. ' : 'Kullatud eset muuta ei saa. ') + (L.paevasaarel && L.paevasaarel(K) ? 'Ott: „Kulda ma ei tao. See on pehme, aga lahti ei lase.“' : 'Laas: „See ei ole raud. Raud küsiks midagi.“');
/* Kontroll ja hind. o: { ki, pesa, mark, long } */
Z.vaata = (too, P, K, e, o) => {
  o = o || {}; const ei = (miks, h) => ({ ok: false, miks, hind: h || null }), kus = asukoht(P, K, e); if (!e || !kus) return ei('Vali ese.'); e = kus.e; const l = L.LIIGID[L.liik(e)], t = L.nouTase(e, K) > 1 ? num(e.t) : num(e.t), u = U(Math.max(num(e.t), 1)), hk = HK[e.h] || 1, loppu = h => { const p = puudu(P, K, h); return p ? ei(p, h) : { ok: true, hind: h }; };
  if (too !== 'tunne' && too !== 'sulata' && e.tundmatu) return ei(L.kes(K, 'mall').id === 'kreet' ? 'Enne tuleb teada saada, mis see on. Kreet tunneb selle ära.' : 'Enne tuleb teada saada, mis see on. Ell aitab.');
  if (e.b === 'long' && too !== 'sulata') return ei('Lõngakera pannakse teisele esemele.');
  const seitse = !!(L.nimegaAndmed(e.u) && (L.nimegaAndmed(e.u).seitse || L.nimegaAndmed(e.u).kasvab));
  if (e.kuld && too !== 'tunne') return ei(KULLATUD(K, too === 'sulata'));
  switch (too) {
    case 'sulata': if (e.lukus) return ei('Ese on lukus.'); if (seitse) return ei('Seda ' + L.kes(K, 'sepp').n + ' ei sulata. Ta paneb haamri käest.'); if (kus.kus === 'seljas') return ei('Võta see enne seljast.'); return { ok: true, hind: hind(0), saak: Z.saak(e) };
    case 'taienda': { if (seitse) return ei('See kasvab ise koos sinuga.'); const siht = Math.min(L.T_MAX, num(K.tase) + 1); if (e.t >= siht) return ei('See on juba sinu tasemel.'); if (num(e.taien) >= TAIEN[e.h]) return ei('Rohkem seda tugevdada ei saa. Raud on väsinud.'); const n = Math.min(5, siht - e.t); const h = hind(U(e.t + n) * (2 + n * 2.1) * hk, { raud: Math.ceil(n / 2) + (e.h > 1 ? 1 : 0) }); if (e.h === 2) h.kiri = 1; if (e.h >= 3) h.hing = 1; return Object.assign(loppu(h), { tase: e.t + n }); }
    case 'koo': { if (e.valik) return { ok: true, hind: hind(0), pooleli: 1 }; if (e.u || e.tk || !omaKirjad(e).length) return ei(e.u || e.tk ? 'Selle eseme omadusi vahetada ei saa. See on kellegi oma.' : 'Sellel esemel ei ole omadusi.'); const ki = o.ki; if (ki && !omaKirjad(e).includes(ki)) return ei('Sellist omadust siin ei ole.'); if (ki && e.kootud && e.kootud !== ki) return ei('Vahetada saab ainult seda omadust, mida on juba kord vahetatud.'); return loppu(hind(u * 9 * hk * Math.pow(1.3, Math.min(12, num(e.koo))), { kiri: e.h > 1 ? 2 : 1 })); }
    case 'avaPesa': { const n = (e.pesad || []).length; if (!l.om) return ei('Siia pesa teha ei saa.'); if (n >= l.om) return ei('Rohkem pesi siia ei mahu.'); const h = hind(u * [8, 20, 42][n], { raud: 2 + n }); if (n === 2) h.hing = 1; return loppu(h); }
    case 'paneMark': { if (!(e.pesad || []).length) return ei('Sellel esemel ei ole pesa.'); if (o.mark !== undefined) { if (!L.margid[o.mark]) return ei('Sellist märki ei ole.'); if (!(num((P.marked || {})[o.mark]) >= 1)) return ei('Seda märki sul ei ole.'); } if (o.pesa !== undefined && !(o.pesa in e.pesad)) return ei('Sellist pesa ei ole.'); return { ok: true, hind: hind(0) }; }
    case 'votaMark': { if (!(e.pesad || []).some(Boolean)) return ei('Pesades ei ole märke.'); if (o.pesa !== undefined && !e.pesad[o.pesa]) return ei('See pesa on tühi.'); return loppu(hind(u * 1.2)); }
    case 'votaKiri': { if (e.lukus) return ei('Ese on lukus.'); if (e.u || e.tk || !omaKirjad(e).length) return ei(e.u || e.tk ? 'Siit omadust võtta ei saa.' : 'Sellel esemel ei ole omadusi.'); if (kus.kus === 'seljas') return ei('Võta see enne seljast.'); if (o.ki && !omaKirjad(e).includes(o.ki)) return ei('Sellist omadust siin ei ole.'); return loppu(hind(u * 9, { kiri: 1 })); }
    case 'paneKiri': {
      const m = maxKirju(e), n = omaKirjad(e).length; if (!m) return ei('Siia omadust lisada ei saa.'); if (n >= m) return ei('Siia rohkem omadusi ei mahu.'); if (num(e.lisatud) >= 2) return ei('Kaks omadust on juba lisatud.');
      const h = hind(u * 11 * (1 + n * .35), { kiri: 1 }); if (n >= 3) h.hing = 1; if (o.long) { const x = asukoht(P, K, o.long); if (!x || x.e.b !== 'long') return ei('Vali lõngakera.'); const k = L.kirjad[x.e.ki[0]]; if (!k || !k.l.includes(L.liik(e))) return ei('See omadus siia ei sobi.', h); if (L.ryhmad(e)[k.r]) return ei('Sarnane omadus on siin juba olemas.', h); if (k.klass && l.klass && k.klass !== l.klass) return ei('See omadus siia ei sobi.', h); } return loppu(h);
    }
    case 'karasta': { if (e.karast) return ei('Teist korda see kuuma ei kannata.'); if (seitse) return ei('See on juba taevarauast.'); if (e.h === 5) return ei('See on juba taevarauast.'); if (e.h < 2) return ei('Ese peab olema vähemalt vägev.'); if (e.nid) return ei('Enne tuleb needus maha võtta.'); return Object.assign(loppu(hind(u * 32 * (e.h > 2 ? 1.4 : 1), { taevas: 1, hing: 1 })), { voimalus: KARAST }); }
    case 'votaNeedus': return e.nid ? loppu(hind(u * 12)) : ei('Siin ei ole needust.');
    case 'tunne': return e.tundmatu ? { ok: true, hind: hind(0) } : ei('Seda teame juba.');
  }
  return ei('Sellist tööd ei ole.');
};
/* Mida sulatamine annab */
Z.saak = e => { const s = { raud: 0, kiri: 0, hing: 0, taevas: 0 }, l = L.LIIGID[L.liik(e)]; if (e.b === 'long') { s.kiri = 1; return s; } s.raud = l.kk || l.k > .2 ? 2 : 1; if (e.h === 1) s.kiri = 1; if (e.h === 2) { s.kiri = 2; } if (e.h === 3) { s.kiri = 2; s.hing = 1; } if (e.h === 4) { s.kiri = 2; s.hing = 2; } if (e.h === 5) { s.hing = 3; s.taevas = 1; } return s; };
Z.sulata = (P, K, e) => { const v = Z.vaata('sulata', P, K, e); if (!v.ok) return v; const kus = asukoht(P, K, e), T = varu(P), s = Z.saak(kus.e); for (const m of kus.e.pesad || []) if (m) { P.marked = P.marked || {}; P.marked[m] = num(P.marked[m]) + 1; } kus.ara(); for (const t of TOO) T[t] = num(T[t]) + s[t]; return { ok: true, hind: v.hind, saak: s, argas: L.syndmus(K, { k: 'sulata', n: 1 }) }; };
/* Mida võib veel vaja minna: miks kiirvalik seda eset sulatada ei võta. Tagastab null (tavaline ese) või { liik, t }; käsitsi saab ka sellise eseme sulatada, aken näitab seda siis küsimuses eraldi. Piir .005 on sama mis rohelisel noolel kotis (L.vordlus).
   liik: 'parem' (parem kui see, mis on ükskõik kummas sobivas pesas, või on see koht tühi) | 'hiljem' (parem, aga tase on veel madal) | 'haruldane' | 'tundmatu' | 'long' | 'pooleli' | 'tehtud' (omaduse vahetamise või lisamise eest on makstud) | 'pesad' (kolm pesa: nende avamine maksaks palju rohkem, kui sulatamine annab) */
Z.hoia = (K, e) => {
  const v = (liik, t) => ({ liik, t }); if (e.b === 'long') return v('long', kiriTekst(e.om)); if (e.tundmatu) return v('tundmatu', 'tundmatu');
  const l = L.LIIGID[L.liik(e)], n = L.nouTase(e, K), kohe = L.sobib(K, e).ok, hin = k => Math.max(...L.pesad(e).map(p => L.hinnang(k, e, p))), pesa = L.parimPesa(K, e), kaks = pesa === 'vasak' && K.varustus.relv && L.kaheKae(K.varustus.relv), tyhi = kohe && !K.varustus[pesa] && !kaks && L.hinnang(K, e) > -.005, parem = kohe ? tyhi || hin(K) > .005 : (!l.klass || l.klass === K.klass) && n > num(K.tase) && hin(Object.assign({}, K, { tase: n })) > .005, miks = !parem ? '' : tyhi ? 'see koht on sul tühi' : kohe ? 'parem kui seljas olev' : 'parem alates tasemest ' + n;
  if (e.h >= 3) return v('haruldane', { 3: 'pärand', 4: 'nimega ese', 5: 'taevaraud' }[e.h] + (miks ? ', ' + miks : '')); if (e.valik) return v('pooleli', 'omaduse vahetus on pooleli'); if (num(e.koo) || num(e.lisatud)) return v('tehtud', 'oled selle omadusi ise muutnud'); if (parem) return v(kohe ? 'parem' : 'hiljem', miks); return (e.pesad || []).length >= 3 ? v('pesad', 'kolm pesa peremärkidele') : null;
};
Z.saakKokku = list => { const s = { raud: 0, kiri: 0, hing: 0, taevas: 0 }; for (const e of list) { const q = Z.saak(e); for (const t of TOO) s[t] += q[t]; } return s; };
/* Mitu eset korraga: iga ese läbib sama kontrolli mis üksi ja iga ese on omaette sündmus (mälestused loevad esemeid). Mida enam kotis ei ole või sulatada ei tohi, jääb alles.
   Tagastab { ok, n, saak, marke, argas, jai: [{ ese, miks }] } */
Z.sulataMitu = (P, K, list) => {
  const r = { ok: false, n: 0, saak: { raud: 0, kiri: 0, hing: 0, taevas: 0 }, marke: 0, argas: [], jai: [] };
  for (const e of list) { const kotis = (K.kott || []).some(q => q.e.id === e.id), marke = (e.pesad || []).filter(Boolean).length, q = kotis ? Z.sulata(P, K, e) : { ok: false, miks: 'Seda ei ole kotis.' }; if (!q.ok) { r.jai.push({ ese: e, miks: q.miks }); continue; } r.n++; r.marke += marke; for (const t of TOO) r.saak[t] += q.saak[t]; r.argas.push(...q.argas); }
  r.ok = r.n > 0; return r;
};
/* Kõik eseme arvud uuele tasemele */
const tostaTase = (e, t2) => {
  const t1 = e.t, b = L.baasid[e.b], suhe = m => { const id = m[0]; if (id === 'eri') return m; if (id === 'oskm') { if (m[2] === 'lask' || m[2] === 'korda' || m[2] === 'liik') return m; return ['oskm', m[1], m[2], Math.round(m[3] * L.skaalaOskm(m[2], t2) / L.skaalaOskm(m[2], t1))]; } if (id === 'osk' || id === 'haru') return [id, Math.max(m[1], Math.round(L.skaala(id, t2) * .92)), m[2]]; if (id === 'vesi' || id === 'oskK' || id === 'lask' || id === 'labi') return m; const k = L.skaala(id, t2) / L.skaala(id, t1); if (!(k > 1)) return m; if (typeof m[2] === 'number') return [id, Math.round(m[1] * k), Math.round(m[2] * k)]; return L.korruta(m, k); };
  e.om = e.om.map(suhe); if (e.neetud) e.neetud = e.neetud.map(suhe); if (e.d) { const k = L.RELVAJOUD(t2) / L.RELVAJOUD(t1); e.d = e.d.map(x => Math.round(x * k * 10) / 10); } if (e.k) e.k = Math.round(e.k * L.KAITSEJOUD(t2) / L.KAITSEJOUD(t1)); e.t = t2; return b;
};
L.tostaTase = tostaTase;
Z.taienda = (P, K, e) => { const v = Z.vaata('taienda', P, K, e); if (!v.ok) return v; e = asukoht(P, K, e).e; const a = maksa(P, K, v.hind); tostaTase(e, v.tase); e.taien = num(e.taien) + 1; uuenda(K, e); return { ok: true, hind: v.hind, ese: e, argas: a }; };
/* Kirjade loend: mida saab ümber kududa või lõngaks võtta */
Z.kirjadValikuks = e => omaKirjad(e).map(ki => ({ ki, tekst: kiriTekst(Z.kirjaModid(e, ki)), saab: !e.kootud || e.kootud === ki, miks: !e.kootud || e.kootud === ki ? '' : 'Vahetada saab ainult seda omadust, mida on juba kord vahetatud.' }));
const vahetaKiri = (e, vana, uus, m) => { const i = e.ki.indexOf(vana), om = [], ki = []; let tehtud = 0; e.om.forEach((x, j) => { if (e.ki[j] === vana) { if (!tehtud) { tehtud = 1; for (const q of m) { om.push(q); ki.push(uus); } } return; } om.push(x); ki.push(e.ki[j]); }); if (i < 0) for (const q of m) { om.push(q); ki.push(uus); } e.om = om; e.ki = ki; };
Z.koo = (P, K, e, ki, rnd) => {
  const v = Z.vaata('koo', P, K, e, { ki }); if (!v.ok) return v; e = asukoht(P, K, e).e; if (v.pooleli) return { ok: true, hind: v.hind, ese: e, valikud: e.valik.v.map(q => Object.assign({ tekst: kiriTekst(q.m) }, q)), vana: e.valik.ki, argas: [] };
  if (!ki) return { ok: false, miks: 'Vali, milline omadus välja läheb.' }; rnd = juhu(rnd); const a = maksa(P, K, v.hind), keelud = L.ryhmad(e); delete keelud[L.kirjad[ki].r]; const kl = K.klass, valikud = [], rohk = e.h === 1 ? 1.25 : e.h === 5 ? 1.1 : 1; let l = L.lubatudKirjad(e, kl, keelud).filter(q => q[1] !== ki);
  for (let i = 0; i < 3 && l.length; i++) { const id = i === 0 && rnd() < .3 ? ki : rnd.kaal(l); l = l.filter(q => q[1] !== id && L.kirjad[q[1]].r !== L.kirjad[id].r); valikud.push({ ki: id, m: L.kirjaArvud(id, e, e.t, rnd, rohk) }); }
  e.koo = num(e.koo) + 1; e.valik = { ki, v: valikud }; return { ok: true, hind: v.hind, ese: e, valikud: valikud.map(q => Object.assign({ tekst: kiriTekst(q.m) }, q)), vana: ki, argas: a };
};
Z.kooVali = (P, K, e, i) => { const kus = asukoht(P, K, e); if (!kus || !kus.e.valik) return { ok: false, miks: 'Midagi ei ole pooleli.' }; e = kus.e; if (e.kuld) return { ok: false, miks: KULLATUD(K) }; const q = e.valik, x = i >= 0 ? q.v[i] : null; if (i >= 0 && !x) return { ok: false, miks: 'Sellist valikut ei ole.' }; delete e.valik; if (x) { vahetaKiri(e, q.ki, x.ki, x.m); e.kootud = x.ki; } else e.kootud = q.ki; uuenda(K, e); return { ok: true, ese: e, argas: L.syndmus(K, { k: 'koo', n: 1 }) }; };
Z.avaPesa = (P, K, e) => { const v = Z.vaata('avaPesa', P, K, e); if (!v.ok) return v; e = asukoht(P, K, e).e; const a = maksa(P, K, v.hind); e.pesad = e.pesad || []; e.pesad.push(null); return { ok: true, hind: v.hind, ese: e, argas: a }; };
const sideme = (K, e, a) => { const s = L.leiaSide((e.pesad || []).filter(Boolean)), oli = e.side; if (s) e.side = s.id; else delete e.side; uuenda(K, e); if (s && s.id !== oli) { teata(K, { k: 'side', liik: s.liik, id: s.id, ese: e.id }, a); return s; } return null; };
Z.paneMark = (P, K, e, pesa, mark) => {
  const v = Z.vaata('paneMark', P, K, e, { pesa, mark }); if (!v.ok) return v; e = asukoht(P, K, e).e; if (mark === undefined) return { ok: false, miks: 'Vali märk.' }; if (pesa === undefined) pesa = Math.max(0, e.pesad.indexOf(null)); const vana = e.pesad[pesa], teada = Object.assign({}, K.edu && K.edu.sidemed); P.marked[mark]--; if (!P.marked[mark]) delete P.marked[mark]; if (vana) P.marked[vana] = num(P.marked[vana]) + 1; e.pesad[pesa] = mark;
  const a = teata(K, { k: 'mark', id: mark, ese: e.id }, null).slice(), s = sideme(K, e, a); return { ok: true, hind: v.hind, ese: e, side: s ? s.id : null, uus: !!(s && !teada[s.id]), kodu: !!(e.kandja && e.kandja[1] === mark), argas: a };
};
Z.votaMark = (P, K, e, pesa) => { if (pesa === undefined && e) { const x = asukoht(P, K, e); if (x) pesa = (x.e.pesad || []).findIndex(Boolean); } const v = Z.vaata('votaMark', P, K, e, { pesa }); if (!v.ok) return v; e = asukoht(P, K, e).e; const a = maksa(P, K, v.hind), m = e.pesad[pesa]; e.pesad[pesa] = null; P.marked = P.marked || {}; P.marked[m] = num(P.marked[m]) + 1; sideme(K, e, a); return { ok: true, hind: v.hind, ese: e, mark: m, argas: a }; };
Z.votaKiri = (P, K, e, ki) => {
  const v = Z.vaata('votaKiri', P, K, e, { ki }); if (!v.ok) return v; if (!ki) return { ok: false, miks: 'Vali, milline omadus alles jääb.' }; const kus = asukoht(P, K, e); e = kus.e; const a = maksa(P, K, v.hind), m = Z.kirjaModid(e, ki), relvas = !!L.LIIGID[L.liik(e)].kk;
  const n = { id: e.id + 'l', b: 'long', h: 1, t: e.t, om: m.map(x => { const q = L.lisakahjuKordaja(x, L.liik(e)); return q === 1 ? x.slice() : L.korruta(x, 1 / q); }), ki: m.map(() => ki), pesad: [], relvast: relvas ? 1 : 0 }; for (const x of e.pesad || []) if (x) { P.marked = P.marked || {}; P.marked[x] = num(P.marked[x]) + 1; } n.nimi = L.nimeta(n); n.hind = L.vaartus(n); kus.pane(n); return { ok: true, hind: v.hind, ese: n, argas: a };
};
Z.paneKiri = (P, K, e, long) => {
  const v = Z.vaata('paneKiri', P, K, e, { long: long || {} }); if (!v.ok) return v; const kus = asukoht(P, K, e), x = asukoht(P, K, long); e = kus.e; const a = maksa(P, K, v.hind), k = L.kirjad[x.e.ki[0]], ke = k.e || 1, f = (L.LIIGID[L.liik(e)].kk ? 1 : ke) / (x.e.relvast ? 1 : ke); for (const m of x.e.om) { const q = f * L.lisakahjuKordaja(m, L.liik(e)); e.om.push(q === 1 ? m.slice() : L.korruta(m, q)); e.ki.push(x.e.ki[0]); } e.nou = Math.max(num(e.nou), Math.min(50, x.e.t - 2)); if (e.h === 0) e.h = 1; e.lisatud = num(e.lisatud) + 1; x.ara(); uuenda(K, e); return { ok: true, hind: v.hind, ese: e, argas: a };
};
Z.karasta = (P, K, e, rnd) => {
  const v = Z.vaata('karasta', P, K, e); if (!v.ok) return v; rnd = juhu(rnd); e = asukoht(P, K, e).e; const a = maksa(P, K, v.hind), r = rnd() * 100, tulemus = r < KARAST.taevaraud ? 'taevaraud' : r < KARAST.taevaraud + KARAST.vaikus ? 'vaikus' : 'needus', k = tulemus === 'taevaraud' ? 1.1 : tulemus === 'vaikus' ? 1.05 : 1;
  if (k > 1) { e.om = e.om.map(m => (num(m[1]) < 0 ? m : L.korruta(m, k))); if (e.d) e.d = e.d.map(x => Math.round(x * (1 + (k - 1) * .6) * 10) / 10); if (e.k) e.k = Math.round(e.k * (1 + (k - 1) * .6)); }
  if (tulemus === 'taevaraud') { e.h = 5; e.tv = rnd.vali(Object.keys(L.taevavaed)); e.karast = 1; } else { e.karast = -1; if (tulemus === 'needus') L.nea(e, rnd.vali(Object.keys(L.needused)), rnd, L.LIIGID[L.liik(e)].klass || K.klass); }
  uuenda(K, e); a.push(...L.syndmus(K, { k: 'karasta', n: 1, tulemus })); return { ok: true, hind: v.hind, ese: e, tulemus, argas: a };
};
Z.votaNeedus = (P, K, e) => { const v = Z.vaata('votaNeedus', P, K, e); if (!v.ok) return v; e = asukoht(P, K, e).e; const a = maksa(P, K, v.hind), hea = e.neetud.slice(0, num(e.neetudHea)), jaab = []; for (const m of hea) { if (m[0] === 'eri') continue; if (typeof m[1] === 'number' && /^(osk|haru|oskK|lask|labi)$/.test(m[0])) { const n = Math.floor(m[1] / 2); if (n > 0) jaab.push([m[0], n].concat(m.slice(2))); continue; } jaab.push(L.korruta(m, .5)); } delete e.nid; delete e.neetudHea; if (jaab.length) e.neetud = jaab; else delete e.neetud; uuenda(K, e); return { ok: true, hind: v.hind, ese: e, argas: a }; };
Z.tunne = (P, K, e) => { const v = Z.vaata('tunne', P, K, e); if (!v.ok) return v; e = asukoht(P, K, e).e; L.tunne(e, K); return { ok: true, hind: v.hind, ese: e, argas: e.malu ? [{ ese: e, osa: 1 }] : [] }; };

/* ================= Pood ================= */
const ostuHind = (e, K) => ymar(L.vaartus(e) * [9, 10, 12, 14, 16, 18][e.h] + U(num(e.t)) * .6);
L.jookHind = (K, liik) => ymar(U(num(K.tase)) * (liik === 'elu' ? 1 : .85));
/* Mida tegelane müüb, ütleb tema töö: ravija ainult jooke, sepp rauda ja harilikke asju, poepidaja jooke ja kõike muud */
const kauplus = L.kauplus = npc => { const T = (R.maailm && R.maailm.TEENIJAD) || { 1: { sepp: 'laas', pood: 'rein', ravi: 'viiu' } }; for (const s in T) for (const r of ['sepp', 'pood', 'ravi']) if (T[s][r] === npc) return r; return ''; };
/* Kaup püsib, kuni on tapetud 90 vastast või tõusnud tase: uksest sisse-välja käimine midagi uut ei too. Igal müüjal on oma kaup (K.edu['pood_' + npc]) */
L.pood = (npc, K, rnd) => {
  const roll = kauplus(npc); rnd = juhu(rnd); const t = num(K.tase) || 1, E = K.edu = K.edu || {}, jook = ['elu', 'vagi'].map(j => ({ jook: j, n: 1, hind: L.jookHind(K, j) })); if (roll === 'ravi') return jook;
  const arv = num(E.onn && E.onn.kokku), voti = 'pood_' + npc; let q = E[voti]; if (!q || typeof q !== 'object' || !Array.isArray(q.kaup) || arv - num(q.arv) >= 90 || q.tase !== t || arv < num(q.arv)) {
    const kaup = [], ese = v => { const e = L.tee(Object.assign({ tase: Math.max(1, t + rnd.t(-1, 1)), klass: K.klass, rnd, tundmatu: 0, neetud: false }, v)); kaup.push({ e, hind: ostuHind(e, K) }); };
    if (roll === 'sepp') { for (let i = 0; i < 4; i++) { const liik = L.valiLiik(rnd, K.klass, K); ese({ h: 0, liik }); const e = kaup[kaup.length - 1].e, om = L.LIIGID[liik].om; while (e.pesad.length < Math.min(om, i < 2 ? om : 1)) e.pesad.push(null); kaup[kaup.length - 1].hind = ymar(ostuHind(e, K) + U(t) * [0, 3, 8, 18][e.pesad.length]); } kaup.push({ tooraine: 'raud', n: 3, hind: ymar(U(t) * 3) }); }
    else { for (let i = 0; i < 4; i++) ese({ h: 1, liik: L.valiLiik(rnd, rnd() < .8 ? K.klass : null, K) }); ese({ h: 2, liik: L.valiLiik(rnd, K.klass, K) }); if (rnd() < .4) ese({ h: 2, liik: L.valiLiik(rnd, K.klass, K) }); if (t >= 8 && rnd() < .12) { ese({ h: 4 }); kaup[kaup.length - 1].leti_all = 1; } kaup.push({ mark: L.valiMark(rnd, t, K), n: 1, hind: ymar(U(t) * 20) }); if (rnd() < .5) kaup.push({ mark: L.valiMark(rnd, t, K), n: 1, hind: ymar(U(t) * 20) }); kaup.push({ tooraine: 'kiri', n: 2, hind: ymar(U(t) * 5) }); }
    q = E[voti] = { arv, tase: t, kaup };
  }
  return roll === 'pood' ? jook.concat(q.kaup) : q.kaup;
};
L.osta = (K, kaup, P) => {
  if (!kaup || !(num(kaup.hind) >= 0)) return { ok: false, miks: 'Seda ei ole müüa.' }; if (num(K.taaler) < kaup.hind) return { ok: false, miks: 'Vaja on ' + L.taalrit(kaup.hind) + '.', hind: kaup.hind }; const E = K.edu = K.edu || {};
  if (kaup.jook) { K.joogid = K.joogid || { elu: 0, vagi: 0 }; const max = (R.reeglid && R.reeglid.JOOKE) || 6; if (num(K.joogid[kaup.jook]) >= max) return { ok: false, miks: 'Rohkem jooke vööle ei mahu.' }; K.joogid[kaup.jook] = num(K.joogid[kaup.jook]) + 1; }
  else { const k = Object.keys(E).filter(v => v.indexOf('pood_') === 0).map(v => E[v] && E[v].kaup).find(l => Array.isArray(l) && l.includes(kaup)); if (!k) return { ok: false, miks: 'See on juba müüdud.' }; if (kaup.e) { if (!L.kotti(K, kaup.e)) return { ok: false, miks: 'Kotis ei ole ruumi.' }; } else if (kaup.mark) { if (!P) return { ok: false, miks: 'Seda ei saa praegu osta.' }; P.marked = P.marked || {}; P.marked[kaup.mark] = num(P.marked[kaup.mark]) + (kaup.n || 1); } else if (kaup.tooraine) { if (!P) return { ok: false, miks: 'Seda ei saa praegu osta.' }; const T = varu(P); T[kaup.tooraine] = num(T[kaup.tooraine]) + (kaup.n || 1); } k.splice(k.indexOf(kaup), 1); }
  K.taaler -= kaup.hind; return { ok: true, hind: kaup.hind, ese: kaup.e || null, argas: L.syndmus(K, { k: 'kulu', n: kaup.hind }) };
};
/* kas seda saab müüa: { ok, hind } või { ok: false, miks } */
L.myyVaata = (K, e) => { const q = (K.kott || []).find(z => z.e === e || (e && z.e.id === e.id)), D = (q && q.e.u && L.nimegaAndmed(q.e.u)) || {}; return !q ? { ok: false, miks: 'Seda ei ole kotis.' } : q.e.lukus ? { ok: false, miks: 'Ese on lukus.' } : D.seitse || D.kasvab ? { ok: false, miks: L.kes(K, 'pood').n + ' lükkab selle tagasi. „Seda ma ei osta. Sellel on keegi veel küljes.“' } : { ok: true, hind: L.vaartus(q.e) }; };
L.myy = (K, e, P) => { const v = L.myyVaata(K, e); if (!v.ok) return v; const q = K.kott.find(z => z.e === e || z.e.id === e.id), h = v.hind, E = K.edu = K.edu || {}; e = q.e; if (P && (e.pesad || []).some(Boolean)) { P.marked = P.marked || {}; e.pesad = e.pesad.map(m => { if (m) P.marked[m] = num(P.marked[m]) + 1; return null; }); delete e.side; e.nimi = L.nimeta(e); } K.kott.splice(K.kott.indexOf(q), 1); K.taaler = num(K.taaler) + h; E.myydud = (Array.isArray(E.myydud) ? E.myydud : []).concat([e]).slice(-L.MYYDUID); return { ok: true, hind: h }; };
/* Jupp viib külla kõik, mis on kuni astmeni maxH ja ei ole lukus */
/* mida saab korraga müüa: ilma piirita kõik, mis kotis müüdav on (nupp „Müü kõik"); piiriga ainult selle harulduseni ja ilma asjadeta, mida võib veel vaja minna (Z.hoia) */
L.myydavad = (K, maxH) => (K.kott || []).map(q => q.e).filter(e => L.myyVaata(K, e).ok && (maxH === undefined || (e.h <= maxH && !Z.hoia(K, e))));
/* Mitu eset korraga. Odavamad enne: „Müüdud" hoiab viimaseid, seega saab kõige kallimad alati tagasi osta. Tagastab { ok, n, taaler, marke, jai: [{ ese, miks }] } */
L.myyMitu = (K, list, P) => { const r = { ok: false, n: 0, taaler: 0, marke: 0, jai: [] }; for (const e of list.slice().sort((a, b) => L.vaartus(a) - L.vaartus(b))) { const marke = P ? (e.pesad || []).filter(Boolean).length : 0, q = L.myy(K, e, P); if (!q.ok) { r.jai.push({ ese: e, miks: q.miks }); continue; } r.n++; r.taaler += q.hind; r.marke += marke; } r.ok = r.n > 0; return r; };
L.myyRamps = (K, maxH, P) => L.myyMitu(K, L.myydavad(K, maxH), P);
L.tagasi = K => (((K.edu || {}).myydud) || []).map(e => ({ e, hind: L.vaartus(e) })).reverse();
L.ostaTagasi = (K, e) => { const m = (K.edu || {}).myydud || [], x = typeof e === 'number' ? m[m.length - 1 - e] : m.find(z => z === e || z.id === (e && e.id)); if (!x) return { ok: false, miks: 'Seda enam ei ole.' }; const h = L.vaartus(x); if (num(K.taaler) < h) return { ok: false, miks: 'Vaja on ' + L.taalrit(h) + '.' }; if (!L.kotti(K, x)) return { ok: false, miks: 'Kotis ei ole ruumi.' }; m.splice(m.indexOf(x), 1); K.taaler -= h; return { ok: true, hind: h, ese: x }; };
/* Põrsas kotis: valid liigi, kott on kinni. Põnev, aga harvem hea kui jaht. */
const PORS = [[0, 0], [60, 1], [33.5, 2], [3.4, 3], [2.9, 4], [.2, 5]];
L.porsiHind = K => ymar(U(num(K.tase)) * 24);
L.porsiLiigid = K => L.KLASSIRELV[K.klass].concat(L.KLASSIVASAK[K.klass].filter(x => !L.KLASSIRELV[K.klass].includes(x)), ['pea', 'ryy', 'kindad', 'saapad', 'voo', 'solg', 'sormus']);
L.pors = (K, liik, rnd) => {
  if (!L.porsiLiigid(K).includes(liik)) return { ok: false, miks: 'Sellist kotti Reinul ei ole.' }; const h = L.porsiHind(K); if (num(K.taaler) < h) return { ok: false, miks: 'Vaja on ' + L.taalrit(h) + '.', hind: h }; const [w, kh] = L.LIIGID[liik].s; if (!L.mahub(K, { b: Object.keys(L.baasid).find(b => L.baasid[b].liik === liik) })) return { ok: false, miks: 'Kotis ei ole ruumi (vaja on ' + w + ' × ' + kh + ' ruutu).', hind: h };
  rnd = juhu(rnd); const r = rnd.kaal(PORS), e = L.tee({ tase: Math.max(1, num(K.tase) + rnd.t(-1, 1)), h: r, liik, klass: K.klass, K, rnd, tundmatu: 1 }); if (!L.kotti(K, e)) return { ok: false, miks: 'Kotis ei ole ruumi.', hind: h }; K.taaler -= h; return { ok: true, hind: h, ese: e, argas: L.syndmus(K, { k: 'kulu', n: h }) };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
