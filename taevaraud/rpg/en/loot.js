/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: lootimise loogika. Andmed: loot-andmed.js, loot-nimega.js; eriväed: loot-eri.js; sepikoda ja pood: loot-sepp.js. Puhas loogika, töötab Node'is.
   Failide järjekord: alus.js, loot-andmed.js, loot-nimega.js, siis loot.js, loot-eri.js, loot-sepp.js.

   ESE (ainult see fail tõlgendab): { id, b, h, t, om: [[mod…]], ki: [kirja id | 0], d: [min, max], k: kaitse, u: nimega eseme või Seitsme id, kp + tk: komplekt ja tükk,
     tv: taevaväe id, kuld: 1 (kullatud: jaotis „Kuld“), pesad: [märk|null], side, tundmatu: 1, nid + neetud: needus, malu: { n, o, a }, karast, kandja: [nimi, talu], kootud: kirja id, valik: pooleli ümberkudumine, lukus: 1, nimi, hind }

   LOOMINE   tee({ tase, h, liik, baas, klass, u, K, rnd, tundmatu, neetud, kuld, kus (kangelane, kelle paiga järgi otsustatakse, mis kukkuda võib; vaikimisi K) }) · langetus({ t, liik, tase, eliit, boss, nid, K, raskus, leid, rnd }) · kirst({ tase, liik, K, rnd, leid, raskus }) · loe('u:hundiema' | 'h2' | 'h2:sormus', { tase, K, rnd })
   VAADE     nimi(e) varv(e) suurus(e) ikoon(e) liik(e) pesad(e) nouTase(e) kirjeldus(e, K) modTekst(m) vordle(K, e, pesa) erivagi(e) → tekst · teguTekst(tegu, n) · margiTekst(e, märk) · osaTekstid(e, K, 2 | 3)
   MÕJU      modid(e, K) koik(K) relv(K) → { d, kiirus, liik, kaks, r } · kannab(K, id) → kas nimega ese on seljas
   KANDMINE  sobib(K, e, pesa) varusta(K, e, pesa) votaMaha(K, pesa) kotti(K, e) tosta(K, e, x, y) → { ok, miks, vahetus } viska(K, e) korrasta(K) lukk(e)
   AIDAKAST  aita(P, K, e, x, y, riiul) (kotist kasti; riiul 0 | 1: kumb on telefonis lahti) · aidast(P, K, e, x, y) (kastist kotti) · tostaAidas(P, e, x, y) · korrastaAit(P)
   MÄLU      tunne(e, K) · syndmus(K, e, S) → [{ ese, osa }] (anna S kaasa: siis loevad ka elu ja kaugus) · koodeks(P)
   KORJAMINE korjatud(P, e): sündmus 'korjas' { mark | tooraine, n } → profiili märgid ja tooraine (ese, taaler ja jook lisab simulatsioon ise) · kogu(P, K, S.maas) → { ese, maha, taaler }: kõik maast kaasa, kui mängija ise enam korjata ei saa
   SALVESTUS kontrolli(e) → ese | null · kontrolliK(K) · kontrolliP(P) */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), P2 = R.piira;
L.KOTT = [10, 6]; L.AIT = [10, 12];
const VAHK = { raudK: 1, tuliK: 1, kylmK: 1, pikneK: 1, myrkK: 1, hingK: 1 }, TAIS = { lask: 1, labi: 1, osk: 1, haru: 1, oskK: 1, vesi: 1 };
/* Andmetabelitel ei ole prototüüpi: salvestusest tulnud võti „constructor" ei tohi midagi leida */
for (const k of ['baasid', 'LIIGID', 'kirjad', 'margid', 'sidemed', 'needused', 'nimega', 'seitse', 'eriesemed', 'tykid', 'komplektid', 'taevavaed', 'tooraine', 'oskuseKlass', 'SKAALA', 'SKAALA_OSKM', 'VAHEMIK', 'LISAKAHJU', 'KYMNENDIK', 'bossid', 'lisakohad', 'nimegaSaak', 'NIMEGA_KOHT']) if (L[k]) Object.setPrototypeOf(L[k], null);
for (const k in L.OSKUSED) Object.setPrototypeOf(L.OSKUSED[k], null);
const on = (o, k) => !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const PESAD = ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'];
L.KANNAB = PESAD;

/* ================= Skaala ================= */
const koverik = (s, t) => { let u = (P2(t, 1, L.T_MAX) - 1) / 39; if (s[2] === 1) u = Math.min(u, 1.2); return s[0] + (s[1] - s[0]) * Math.pow(u, s[2]); };
L.skaala = (mod, t) => { const s = L.SKAALA[mod]; return s ? koverik(s, t) : 0; };
L.skaalaOskm = (mis, t) => { const s = L.SKAALA_OSKM[mis]; return s ? koverik(s, t) : 0; };
const umar = (mod, v) => { if (L.KYMNENDIK[mod]) { const r = Math.round(v * 10) / 10; return r === 0 ? (v < 0 ? -.1 : .1) : r; } const r = Math.round(v); return r === 0 ? (v < 0 ? -1 : 1) : r; };
/* Kordajast päris omaduseks. d: ['mod', kordaja, …] või { f: [mod…] }; q = õnn (1 = keskmine); liik = relva liik (lame lisakahju sõltub sellest) */
const teeMod = L.teeMod = (d, t, q, rnd, klass, liik) => {
  if (d.f) return d.f.slice(); const id = d[0], k = d[1] * (q === undefined ? 1 : q);
  if (id === 'oskm') { const v = L.skaalaOskm(d[3], t) * k; return ['oskm', d[2], d[3], d[3] === 'lask' || d[3] === 'korda' ? Math.max(1, Math.round(v)) : Math.round(v)]; }
  if (id === 'osk' || id === 'haru') { let o = d[2]; if (o === '?') o = juhuOskus(klass, rnd || Math.random); return [id, P2(Math.round(L.skaala(id, t) * k), 1, id === 'haru' ? 4 : 6), o]; }          // samad piirid on salvestuse kontrollis (modOk)
  if (TAIS[id]) return [id, Math.max(1, Math.round(L.skaala(id, t) * k))];
  if (VAHK[id]) { const v = L.skaala(id, t) * k * (L.LISAKAHJU[liik] || 1), w = L.VAHEMIK[id], a = Math.max(1, Math.round(v * w[0])); return [id, a, Math.max(a + 1, Math.round(v * w[1]))]; }
  return [id, umar(id, L.skaala(id, t) * k)];
};
const juhuOskus = (klass, rnd) => { const v = Object.keys(L.oskuseKlass).filter(o => !klass || L.oskuseKlass[o] === klass); return v[Math.floor(rnd() * v.length)]; };
/* Omaduse arvu suurendamine (karastus, Ihalemb, vasak sõrmus) */
const korruta = (m, k) => {
  const id = m[0]; if (id === 'eri' || TAIS[id]) return m; if (id === 'oskm') return m[2] === 'lask' || m[2] === 'korda' || m[2] === 'liik' ? m : ['oskm', m[1], m[2], Math.round(m[3] * k)];
  if (VAHK[id]) return [id, Math.round(m[1] * k), Math.round(m[2] * k)]; return [id, umar(id, m[1] * k)];
};
L.korruta = korruta;
/* Lameda lisakahju arv teisele relvaliigile (lõngakeras on see raske relva arvuna) */
L.lisakahjuKordaja = (m, liik) => (m && VAHK[m[0]] ? L.LISAKAHJU[liik] || 1 : 1);

/* ================= Eseme põhiandmed ================= */
const baas = e => (e && L.baasid[e.b]) || L.baasid.sormus1;
const liigiInfo = e => L.LIIGID[baas(e).liik];
const uAndmed = id => L.nimega[id] || L.seitse[id] || (L.eriesemed && L.eriesemed[id]) || null;
const omaU = e => (e && e.u ? uAndmed(e.u) : null);
L.nimegaAndmed = uAndmed;
const omaT = e => (e && e.tk ? L.tykid[e.tk] || null : null);
const onSeitse = e => { const u = omaU(e); return !!(u && (u.seitse || u.kasvab)); };                 // kasvab koos kangelasega
L.liik = e => baas(e).liik;
L.liigiNimi = (e, suur) => { const n = liigiInfo(e).n; return suur ? n[0].toUpperCase() + n.slice(1) : n; };
L.mitmus = e => !!liigiInfo(e).m;
L.suurus = e => liigiInfo(e).s.slice();
L.varv = e => (R.HARULDUS[P2(num(e && e.h), 0, 5)] || R.HARULDUS[0]).varv;
/* Pildi nimi pakis `ikoonid`. Tundmatu nimega ese näitab ainult oma liiki. Kui paki oma pilti ei ole, siis baasi pilt. */
L.ikoon = e => {
  if (!e) return null; const oma = e.tundmatu ? e.b : e.u || e.tk || e.b; if (oma === e.b) return baas(e).muster && !e.tundmatu && e.h > 0 ? e.b + (e.h === 1 ? '_s' : '_k') : oma; let pakke = 0;
  for (const p in R.pakid || {}) if (/^ikoonid/.test(p) && R.pakid[p].nimed) { pakke++; if (R.pakid[p].nimed[oma]) return oma; } return pakke ? e.b : oma;
};
L.pesad = e => { const p = liigiInfo(e).pesa; if (p === 'sorm') return ['sorm1', 'sorm2']; if (baas(e).liik === 'nuga') return ['relv', 'vasak']; return p ? [p] : []; };
L.kaheKae = e => !!liigiInfo(e).kaks;
/* Eseme tase: Seitse kasvavad koos kangelasega */
const tase = (e, K) => (onSeitse(e) && K ? P2(num(K.tase), 1, L.T_MAX) : P2(num(e.t) || 1, 1, L.T_MAX));
L.nouTase = (e, K) => (onSeitse(e) ? 1 : P2(Math.max(num(e.nou), tase(e, K) - (e.kuld ? 4 : 2)), 1, 50));
/* Relva kahju ja rüü kaitse taseme järgi; q = õnn 0,94–1,06 */
const kahjuArv = (b, t, q) => { const l = L.LIIGID[b.liik]; if (!l.kk) return null; const v = L.RELVAJOUD(t) * l.kk * b.x / l.ki * (q || 1), a = Math.round(v * (1 - l.lai) * 10) / 10; return [a, Math.max(a + 1, Math.round(v * (1 + l.lai) * 10) / 10)]; };
const kaitseArv = (b, t, q) => { const l = L.LIIGID[b.liik]; return l.k ? Math.max(1, Math.round(L.KAITSEJOUD(t) * l.k * b.x * (q || 1))) : 0; };
L.kahjuArv = kahjuArv; L.kaitseArv = kaitseArv;
const D = (e, K) => (onSeitse(e) ? kahjuArv(baas(e), tase(e, K), 1.03) : e.d || null), KA = (e, K) => (onSeitse(e) ? kaitseArv(baas(e), tase(e, K), 1.05) : num(e.k));

/* ================= Kuld (Päevasaar) =================
   Raud kasvab, kuld mitte. Kullatud ese (e.kuld = 1, haruldus 1–4) on kohe parima veeretusega ja kaks taset kõrgem kui raudne, mida saab kanda samal tasemel. Rohkem temaga midagi ei juhtu:
   nimega ese jääb teise mälestuse väe juurde ja mälestused ei avane, pesi, needust ega kandja nime ei ole, sepp teda ei puutu (loot-sepp.js), müügihind on topelt. Umbes iga kümnes ese, mis Päevasaarel maha jääb. */
const PARIM = { kiri: 1.45, halb: .8, oma: 1.12, alus: 1.06 }, KULLAOSA = .1;                       // kirja, kahe otsaga kirja halva poole, nimega eseme ja pärandi omaduse, relva kahju või rüü kaitse parim veeretus
const osaNr = e => (e.kuld ? 2 : P2(num(e.malu && e.malu.o), 1, 3));                              // mitmenda mälestuse jõud eseme väel on
/* Salvestusest tulnud kullatud ese: väli jääb alles; kõik, mida kullal olla ei saa (pesad, needus, sepa pooleli või tehtud töö), läheb ära */
const kullaks = n => { if (n.h < 1 || n.h > 4 || n.b === 'long' || onSeitse(n) || (n.h === 1 && !L.kirju(n))) return; n.kuld = 1; n.pesad = []; for (const k of ['side', 'nid', 'neetud', 'neetudHea', 'karast', 'kandja', 'valik', 'kootud', 'koo', 'taien', 'lisatud', 'nou']) delete n[k]; if (n.malu) n.malu = { n: 0, o: n.tundmatu ? 0 : 1 }; };

/* ================= Nimi ================= */
const vaike = s => s[0].toLowerCase() + s.slice(1), suur = s => s[0].toUpperCase() + s.slice(1);
L.nimeta = (e, rnd) => {
  const b = baas(e), l = L.LIIGID[b.liik], u = omaU(e), t = omaT(e);
  if (u) return u.seitse && !(e.malu && (e.malu.o >= 3 || e.malu.nimi)) ? u.nimetu : u.n; if (t) return t.n;
  if (e.b === 'long') return 'Ball of yarn'; if (e.algne && ALGNIMI[b.liik]) return ALGNIMI[b.liik]; if (e.side === 'kolmruutu') return '———';
  const ki = (e.ki || []).map(k => L.kirjad[k]).filter(Boolean);
  if (e.h <= 1) {
    if (!ki.length) return b.n;                                    // hall ese on lihtsalt see, mis ta on
    const id = e.ki.find(k => L.kirjad[k]), k = L.kirjad[id], V = L.NALI[id] || (k.klass && L.NALI['~' + k.klass]) || L.NALI['~muu'];
    const M = V.filter(v => v.length + b.n.length < 32), W = M.length ? M : [V.reduce((x, y) => (y.length < x.length ? y : x))];      // silt peab telefoni mahtuma
    return W[Math.floor(R.juhus(e.id + id)() * W.length)] + ' ' + vaike(b.n);      // eseme id järgi: sama ese kannab alati sama nime
  }
  const oma = L.nimeKeel(e.nimi, b.liik); if (oma) return oma;      // nimi jääb samaks ka siis, kui vahepeal vahetati keelt
  const r = rnd || R.juhus(e.id), v = L.NIMI2[L.NIMERYHM[b.liik] || b.liik] || L.NIMI2.loh; return L.NIMI1[Math.floor(r() * L.NIMI1.length)] + ' ' + v[Math.floor(r() * v.length)];
};
L.nimi = e => (!e ? '' : e.tundmatu ? (L.mitmus(e) ? 'Unknown ' : 'Unknown ') + L.liigiNimi(e) : e.nimi || L.nimeta(e));

/* Teise saare asjad (saar: 2 eseme, pärandi tüki või märgi küljes) kukuvad seal kolm korda sagedamini ja vanad pärandid seal harvem. Loojasaarel neid ei ole, põhjatus kaevus tulevad ainult need, mis on juba kord leitud */
/* 9. peatüki asjad (saar: 3) kukuvad ainult lumistel aladel ja kaevus, kui need on juba leitud */
L.lumes = ala => { const A = R.maailm && R.maailm.alad && R.maailm.alad[ala]; return !!A && A.peatykk === 9; };
L.mandril = ala => { const A = R.maailm && R.maailm.alad && R.maailm.alad[ala]; return !!A && (A.peatykk >= 10 && A.peatykk <= 13); };
L.kellamaal = ala => { const A = R.maailm && R.maailm.alad && R.maailm.alad[ala]; return !!A && (A.peatykk >= 11 && A.peatykk <= 13); };
L.liivamaal = ala => { const A = R.maailm && R.maailm.alad && R.maailm.alad[ala]; return !!A && (A.peatykk === 12 || A.peatykk === 13); };
L.tuulemaal = ala => { const A = R.maailm && R.maailm.alad && R.maailm.alad[ala]; return !!A && A.peatykk === 13; };
L.saareKaal = (x, K, id) => { const E = (K && K.edu) || {}; if (x.saar === 7) return L.tuulemaal(E.ala) ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; if (x.saar === 6) return L.tuulemaal(E.ala) ? 1 : L.liivamaal(E.ala) ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; if (x.saar === 5) return L.liivamaal(E.ala) ? 1 : L.kellamaal(E.ala) ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; if (x.saar === 4) return L.kellamaal(E.ala) ? 1 : L.mandril(E.ala) ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; if (x.saar === 3) return L.lumes(E.ala) ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; const siin = !!(R.maailm && R.maailm.saar && R.maailm.saar(E.ala) > 1); if (!(x.saar > 1)) return siin && x.kp ? .4 : 1; return siin ? 3 : E.ala === 'kaev' && E.leitud && E.leitud[id] ? 1 : 0; };
const saareKaal = (x, K, id) => (!x.saar && !x.kp ? 1 : L.saareKaal(x, K, id));
/* Kas kangelane on teisel saarel juba käinud: siis on sealsed asjad ka raamatus ja arvudes */
L.baasLahti = K => { const E = (K && K.edu) || {}; return E.saabus2 > 0 || !!(E.kaidud && E.kaidud.sadam) || !!(R.maailm && R.maailm.saar && R.maailm.saar(E.ala) > 1); };

/* ================= Loomine ================= */
let loendur = 0;
const uusId = rnd => 'e' + Math.floor(rnd() * 4294967296).toString(36) + (loendur = (loendur + 1) % 46656).toString(36);
const juhuRnd = () => R.juhus(Math.floor(Math.random() * 4294967296));
const KLASSID = ['sulane', 'kytt', 'noid'], KLASSIRELV = { sulane: ['koot', 'vikat', 'oda', 'kirves', 'nui', 'mook'], kytt: ['vibu', 'amb', 'pyss', 'nuga'], noid: ['sau', 'sirp'] }, KLASSIVASAK = { sulane: ['kilp'], kytt: ['nuga'], noid: ['raamat', 'latern', 'sarv'] };
const PEAOM = { sulane: 'joud', kytt: 'osav', noid: 'tark' };
L.KLASSIRELV = KLASSIRELV; L.KLASSIVASAK = KLASSIVASAK;
/* Millisest liigist ese tuleb. klass: kellele sobiv (null = ükskõik); K: eelistab relva, mis tal käes on */
L.valiLiik = (rnd, klass, K, relvi) => {
  const maas = p => { const e = K && K.varustus && K.varustus[p]; return e ? Math.max(0, num(K.tase) - 3 - num(onSeitse(e) ? K.tase : e.t)) : 0; };        // mitu taset on selle pesa ese maha jäänud (kuni 3 ei loe)
  const w = (p, k) => { if (!K || !K.varustus) return k; const e = K.varustus[p], v = K.varustus.relv; if (!e) return p === 'vasak' && v && L.kaheKae(v) ? k * .6 : k * 1.8; const j = maas(p); return k * (1 + (p === 'relv' ? Math.min(3, j * .3) : Math.min(1.8, j * .16))); };   // tühi või vananenud pesa saab midagi sagedamini, eriti relv
  const p = rnd.kaal([[w('relv', 1.55) * (relvi || 1), 'relv'], [w('vasak', .85) * (relvi || 1), 'vasak'], [w('pea', 1), 'pea'], [w('keha', 1), 'ryy'], [w('kasi', 1), 'kindad'], [w('jalg', 1), 'saapad'], [w('voo', 1), 'voo'], [w('solg', .95), 'solg'], [w('sorm1', .75) + w('sorm2', .75), 'sormus']]); if (p !== 'relv' && p !== 'vasak') return p;
  const kl = klass || rnd.vali(KLASSID); if (p === 'vasak') return rnd.vali(KLASSIVASAK[kl]);
  const kaes = K && K.klass === kl && K.varustus && K.varustus.relv ? L.liik(K.varustus.relv) : null; return kaes && KLASSIRELV[kl].includes(kaes) && rnd() < Math.min(.75, .4 + maas('relv') * .07) ? kaes : rnd.vali(KLASSIRELV[kl]);
};
const valiBaas = (liik, t, rnd, kus) => { const v = Object.keys(L.baasid).filter(b => L.baasid[b].liik === liik && L.baasid[b].al <= t && t <= (L.baasid[b].kuni || 99) && (!L.baasid[b].saar || L.baasLahti(kus))); if (!v.length) return Object.keys(L.baasid).find(b => L.baasid[b].liik === liik); v.sort((a, b) => L.baasid[b].al - L.baasid[a].al); return liik === 'ryy' ? rnd.vali(v.slice(0, 3)) : v.length > 1 && rnd() < .22 ? v[1] : v[0]; };
/* Millised kirjad võivad sellele esemele tulla. keelud: { rühm: 1 } */
L.lubatudKirjad = (e, klass, keelud, tMax, kus) => {
  const liik = L.liik(e), t = tMax || e.t, kl = liigiInfo(e).klass || klass, v = [];
  for (const id in L.kirjad) { const k = L.kirjad[id]; if (!k.l.includes(liik) || k.al > t || (keelud && keelud[k.r]) || (k.klass && k.klass !== kl)) continue; let w = k.w * saareKaal(k, kus, id); if (!w) continue; const m = k.m[0][0]; if (m === 'joud' || m === 'osav' || m === 'tark') w *= kl && PEAOM[kl] === m ? 1.7 : .45; if (kl === 'sulane' && /^(loitsuk|vagip|tulip|kylmp|piknep|hingp)$/.test(m)) w *= .3; if (kl === 'noid' && /^(kiirus|raudp|raudK)$/.test(m) && liik !== 'sirp') w *= .5; if (kl && kl !== 'noid' && kl !== 'kytt' && k.r === 'kaasl') w *= .25; v.push([w, id]); }
  return v;
};
/* Kui hästi kiri välja tuli: enamasti 0,8–1,2, harva (sagedamini kõrgel tasemel) kuni 1,45 */
const onnestus = (rnd, t) => (rnd() < .05 + Math.min(.1, t * .0025) ? 1.22 + .23 * rnd() : .8 + .4 * rnd());
/* Paneb kirja esemele: arvud veeretatakse. rohk = kordaja (kirjatud esemel on kirjad tugevamad) */
L.kirjaArvud = (id, e, t, rnd, rohk) => { const k = L.kirjad[id], relvas = !!liigiInfo(e).kk, osa = relvas ? 1 : k.e || 1, q = (e.kuld ? PARIM.kiri : onnestus(rnd, t)) * (rohk || 1) * osa, kl = liigiInfo(e).klass; return k.m.map(m => teeMod(m, t, m[1] < 0 ? (e.kuld ? PARIM.halb * osa : q / (rohk || 1)) : q, rnd, kl, baas(e).liik)); };
const ryhmad = e => { const v = {}; for (const k of e.ki || []) if (L.kirjad[k]) v[L.kirjad[k].r] = 1; return v; };
L.ryhmad = ryhmad;
L.kirju = e => new Set((e.ki || []).filter(Boolean)).size;
const lisaKirjad = (e, n, klass, rnd, rohk, kus) => {
  const keelud = ryhmad(e); let oskusi = 0;
  for (let i = 0; i < n; i++) { let v = L.lubatudKirjad(e, klass, keelud, 0, kus); if (oskusi >= 2) v = v.filter(q => !/^(osk|oskm|haru)$/.test(L.kirjad[q[1]].r)); if (!v.length) break; const id = rnd.kaal(v); keelud[L.kirjad[id].r] = 1; if (/^(osk|oskm|haru)$/.test(L.kirjad[id].r)) oskusi++; for (const m of L.kirjaArvud(id, e, e.t, rnd, rohk)) { e.om.push(m); e.ki.push(id); } }
};
const teePesad = (e, rnd) => {
  if (e.kuld) { e.pesad = []; return; }
  const om = liigiInfo(e).om, u = omaU(e); let n = 0; if (u && u.pesi) n = u.pesi; else if (e.h === 0) n = rnd.kaal([[42, 0], [30, 1], [19, 2], [9, 3]]); else n = rnd() < [0, .26, .24, .4, .3, .6][e.h] ? 1 : 0;
  n = Math.min(om, n); e.pesad = []; for (let i = 0; i < n; i++) e.pesad.push(null);
};
const TALUD = Object.keys(L.margid || {}).filter(id => !L.margid[id].saar), TALUD2 = Object.keys(L.margid || {}).filter(id => L.margid[id].saar);
/* Kelle talust eseme kandja oli: Päevasaarel pooltel kordadel sealsest talust */
const kandjaTalu = (rnd, kus) => (TALUD2.length && L.paevasaarel(kus) && rnd() < .5 ? rnd.vali(TALUD2) : rnd.vali(TALUD));
/* Needus eseme külge */
L.nea = (e, nid, rnd, klass) => {
  const n = L.needused[nid]; if (!n) return e; const kl = liigiInfo(e).klass || klass, q = () => .9 + .2 * rnd(); e.nid = nid; e.neetud = []; for (const m of n.hea) e.neetud.push(teeMod(m, e.t, q(), rnd, kl, baas(e).liik)); e.neetudHea = e.neetud.length; for (const m of n.hind) e.neetud.push(teeMod(m, e.t, q(), rnd, kl)); if (n.eri) e.neetud.push(['eri'].concat(n.eri)); return e;
};
L.tee = v => {
  v = v || {}; const rnd = v.rnd || juhuRnd(), K = v.K || null, kus = v.kus || K, klass = v.klass || (K && K.klass) || null; let t = Math.round(P2(num(v.tase) || 1, 1, L.T_MAX)), h = v.h === undefined ? 1 : P2(Math.round(num(v.h)), 0, 5), u = v.u || null; const e = { id: uusId(rnd), b: null, h, t, om: [], ki: [], pesad: [] };
  if (u && L.komplektid[u] && !L.nimega[u] && !L.tykid[u]) { const v2 = Object.keys(L.komplektid[u].tykid); u = v2[Math.floor(rnd() * v2.length)]; }
  if (u && !uAndmed(u) && !L.tykid[u]) u = null;
  if (!u && h === 3) u = valiTykk(rnd, t, klass, v.liik, K); if (!u && (h === 4 || (h === 5 && rnd() < .6))) u = valiNimega(rnd, t, klass, v.liik, null, K);
  if (!u && (h === 3 || h === 4)) e.h = h = 2;
  { const x = u && uAndmed(u); if ((v.kuld || (x && x.kuld)) && h >= 1 && h <= 4 && !(x && (x.seitse || x.kasvab))) { e.kuld = 1; e.t = t = Math.min(L.T_MAX, t + 2); } }
  if (u) {
    const x = uAndmed(u) || L.tykid[u]; e.b = x.b; if (L.tykid[u]) { e.tk = u; e.kp = x.kp; e.h = 3; } else { e.u = u; if (h !== 5) e.h = 4; e.malu = { n: 0, o: 0 }; if (L.seitse[u]) e.kp = 'seitse'; }
    if (!onSeitse(e)) { e.t = t = Math.max(t, Math.min(x.al || 1, 40)); const kl = L.LIIGID[L.baasid[e.b].liik].klass || klass; for (const m of x.m) { e.om.push(teeMod(m, t, (e.kuld ? PARIM.oma : .88 + .24 * rnd()) * (L.tykid[u] ? 1.05 : 1.14), rnd, kl, baas(e).liik)); e.ki.push(0); } }
  } else {
    e.b = v.baas && L.baasid[v.baas] ? v.baas : valiBaas(v.liik && L.LIIGID[v.liik] ? v.liik : L.valiLiik(rnd, klass, K), t, rnd, kus); const kl = liigiInfo(e).klass || klass || rnd.vali(KLASSID);
    if (h === 1) lisaKirjad(e, rnd() < .42 ? 1 : 2, kl, rnd, 1.25, kus); else if (h === 2) lisaKirjad(e, rnd.kaal(t < 10 ? [[62, 3], [33, 4], [5, 5]] : t < 25 ? [[36, 3], [44, 4], [20, 5]] : [[20, 3], [45, 4], [35, 5]]), kl, rnd, 1, kus); else if (h === 5) lisaKirjad(e, 5, kl, rnd, 1.1, kus);
    if (h === 2 && !e.kuld && rnd() < .65) e.kandja = [rnd.vali(L.KANDJAD), kandjaTalu(rnd, kus)];
    if (h === 2 && !e.kuld && (v.neetud || (v.neetud === undefined && t >= 6 && rnd() < .08))) { const nid = typeof v.neetud === 'string' ? v.neetud : rnd.vali(Object.keys(L.needused)); L.nea(e, nid, rnd, kl); }
  }
  if (h === 5) { e.h = 5; e.tv = v.tv && L.taevavaed[v.tv] ? v.tv : rnd.vali(Object.keys(L.taevavaed)); }
  const b = baas(e), q = e.kuld ? PARIM.alus : .94 + .12 * rnd(); if (!onSeitse(e)) { const d = kahjuArv(b, t, q); if (d) e.d = d; const k = kaitseArv(b, t, q); if (k) e.k = k; }
  teePesad(e, rnd); e.nimi = L.nimeta(e, rnd);
  if (v.tundmatu !== undefined ? v.tundmatu : e.h >= 3 || (e.h === 2 && rnd() < .25)) e.tundmatu = 1; else if (e.malu) e.malu.o = 1;
  e.hind = L.vaartus(e); return e;
};
/* Saar, kus kangelane on; kodudes ei võidelda */
const rahulik = id => { const A = R.maailm && R.maailm.alad && R.maailm.alad[id]; return A ? !!A.rahulik : id === 'kyla'; };
/* Kes seda tööd sellel saarel teeb: { id, n, o, os, le, tais, taiso } (lugu.js). Ilma loota, ainult testides, on nimi tühi */
const kes = L.kes = (K, roll) => (R.lugu && R.lugu.kes ? R.lugu.kes(K, roll) : { id: '', n: '', o: '', os: '', le: '', tais: '', taiso: '' });
/* Nimega eseme valik. allikas: { t, koht, boss } – sihitud jaht: kindlad kohad annavad oma asju palju sagedamini */
const valiNimega = (rnd, t, klass, liik, allikas, K) => {
  const v = [], leitud = (K && K.edu && K.edu.leitud) || {};
  for (const id in L.nimega) {
    const u = L.nimega[id], b = L.baasid[u.b], kl = L.LIIGID[b.liik].klass; if (u.al > t + 1 || u.valik || (liik && b.liik !== liik)) continue; let w = (u.w || 1) * saareKaal(u, K, id); if (!w) continue;
    if (klass) w *= kl ? (kl === klass ? 2.1 : .28) : 1.2; if (!leitud[id]) w *= 1.7; const vahe = t - u.al; if (vahe > 14) w *= .75;
    if (allikas) { if (allikas.boss && u.kust.includes(allikas.boss)) w *= 14; else if (allikas.koht && u.kust.includes(allikas.koht)) w *= 14; if (allikas.t && u.kust.includes(allikas.t)) w *= 4; }
    v.push([w, id]);
  }
  return v.length ? rnd.kaal(v) : null;
};
const valiTykk = (rnd, t, klass, liik, K) => {
  // kui pärandist on midagi juba leitud, tulevad puuduvad tükid palju sagedamini: nii saab selle ühe läbimänguga kokku
  const v = [], leitud = (K && K.edu && K.edu.leitud) || {}, alga = {}; for (const id in L.tykid) if (leitud[id]) alga[L.tykid[id].kp] = 1;
  for (const id in L.tykid) { const x = L.tykid[id], k = L.komplektid[x.kp], b = L.baasid[x.b], oma = !k.klass || k.klass === klass || !klass, sk = saareKaal(x, K, id); if (!sk || x.al > t + 1 || (liik && b.liik !== liik)) continue; v.push([(!k.klass ? 1.3 : oma ? 1.6 : .3) * (leitud[id] ? .25 : alga[x.kp] && oma ? 5 : 1) * sk, id]); }
  return v.length ? rnd.kaal(v) : null;
};
L.valiNimega = valiNimega; L.valiTykk = valiTykk;
/* Uue kangelase asjad: tuttav tööriist ja takune särk. P (profiil) võib puududa; kui seal on `koodeks.kellegiMantel`, ootab kotis pärandus. */
const ALGNIMI = { koot: 'Father’s flail', vibu: 'Home-made bow', sau: 'Walking stick' };
L.algvarustus = (K, P) => {
  const rnd = R.juhus('alg' + K.id), l = { sulane: 'koot', kytt: 'vibu', noid: 'sau' }[K.klass] || 'koot', e = L.tee({ tase: 1, h: 0, liik: l, baas: l + '1', klass: K.klass, rnd, tundmatu: 0 }), s = L.tee({ tase: 1, h: 0, liik: 'ryy', baas: 'ryy1', klass: K.klass, rnd, tundmatu: 0 }); e.pesad = []; s.pesad = [];
  K.varustus = K.varustus || {}; K.varustus.relv = e; K.varustus.keha = s; e.algne = 1; e.nimi = L.nimeta(e); if (P && P.koodeks && P.koodeks.kellegiMantel) L.kotti(K, L.tee({ u: 'kellegimantel', h: 4, tase: 1, K, klass: K.klass, rnd, tundmatu: 0 })); return K;
};
/* Tasu kirjeldus lugu-failidest: 'u:hundiema', 'h2', 'h2:sormus', 'kp:meremehed' */
L.loe = (s, o) => { o = o || {}; const K = o.K, t = o.tase || (K && K.tase) || 1, m = String(s).split(':'), v = { tase: t, K, klass: K && K.klass, rnd: o.rnd }; if (m[0] === 'u') return L.tee(Object.assign(v, { u: m[1], h: 4, tundmatu: o.tundmatu ? 1 : 0 })); if (m[0] === 'kp') return L.tee(Object.assign(v, { h: 3, u: m[1], tundmatu: 0 })); const h = /^h(\d)$/.exec(m[0]); return L.tee(Object.assign(v, { h: h ? +h[1] : 2, liik: L.LIIGID[m[1]] ? m[1] : undefined, tundmatu: 0 })); };
/* Väärtus taalrites (müügihind) */
L.MYYDUID = 12;                                  // mitu viimati müüdud eset saab tagasi osta
L.vaartus = e => { if (e.b === 'long') return Math.round(4 + num(e.t) * .8); const t = P2(num(e.t) || 1, 1, L.T_MAX), k = [.45, 1, 2.7, 7, 11, 26][P2(num(e.h), 0, 5)]; return Math.max(1, Math.round((2 + t * .62 + t * t * .007) * k * (.85 + .06 * L.kirju(e)) * (e.nid ? .8 : 1))) * (e.kuld ? 2 : 1); };

/* ================= Mõjud ================= */
/* Kõik eseme mõjud koos allikaga: [{ m, s: 'imp'|'kiri'|'oma'|'malu'|'eri'|'taevas'|'mark'|'side'|'hea'|'needus', ki, i }] */
const tukeldus = L.osad = (e, K) => {
  const v = [], b = baas(e), li = b.liik, t = tase(e, K), u = omaU(e), pane = (m, s, x) => { if (m) v.push(Object.assign({ m, s }, x)); };
  const k = KA(e, K); if (k) pane(['kaitse', k], 'pohi'); if (b.blokk) pane(['blokk', b.blokk], 'pohi'); for (const m of b.imp || []) pane(teeMod(m, t), 'imp'); if (e.tundmatu) return v;
  for (let i = 0; i < (e.om || []).length; i++) pane(e.om[i], e.ki && e.ki[i] ? 'kiri' : 'oma', { ki: e.ki ? e.ki[i] : 0, i });
  if (u) {
    const o = osaNr(e); if (u.seitse || u.kasvab) for (const m of u.m) pane(teeMod(m, t, 1.12, null, null, li), 'oma');
    for (let i = 0; i < (e.kuld ? 0 : o - 1); i++) for (const m of (u.osad && u.osad[i]) || []) pane(teeMod(m, t, 1.1, null, null, li), 'malu', { osa: i + 2 });
    if (R.eri[u.id] && u.p && (!u.seitse || o >= 2)) pane(['eri', u.id].concat(u.p[o - 1]), 'eri');
    if (u.id === 'poolikvoo') { const p = u.p[o - 1][0], n = p >= 2 ? 2 : 1; for (const m of L.poolikKiri(e, K, n, p === 1.4 ? 1.4 : 1)) pane(m, 'ala'); }
  }
  if (e.tv && L.taevavaed[e.tv]) pane(['eri', e.tv].concat(L.taevavaed[e.tv].p), 'taevas');
  const pesi = (e.pesad || []).filter(Boolean), r = liigiInfo(e).r; (e.pesad || []).forEach((id, i) => { const q = L.margid[id]; if (!q || !r) return; const kodu = e.kandja && e.kandja[1] === id ? 1.5 : 1; for (const m of q[r]) pane(teeMod(m, t, kodu, null, null, li), 'mark', { mark: id, i, kodu: kodu > 1 }); });
  const s = pesi.length > 1 && L.leiaSide(pesi); if (s) { for (const m of s.m) pane(teeMod(m, t, 1, null, null, li), 'side', { side: s.id }); if (s.eri) pane(['eri'].concat(s.eri), 'side', { side: s.id }); }
  if (e.neetud) { const n = e.nid ? num(e.neetudHea) : e.neetud.length; e.neetud.forEach((m, i) => pane(m, i < n || (m[0] === 'eri' && !/^needus_/.test(m[1])) ? 'hea' : 'needus')); }
  return v;
};
/* Pooleli jäänud kirivöö: igas piirkonnas uus kiri, sama paik annab sama kirja */
L.poolikKiri = (e, K, n, rohk) => {
  const ala = (K && K.edu && K.edu.ala) || 'kyla', rnd = R.juhus('vöö' + e.id + ala), klass = K && K.klass, v = [], x = { b: e.b, t: tase(e, K), ki: [], om: [], kuld: e.kuld }, keelud = { om1: 1 };
  for (let i = 0; i < n; i++) { const l = L.lubatudKirjad(x, klass, keelud).filter(q => !/^(osk|haru)$/.test(L.kirjad[q[1]].r)); if (!l.length) break; const id = rnd.kaal(l); keelud[L.kirjad[id].r] = 1; for (const m of L.kirjaArvud(id, x, x.t, rnd, 1.1 * rohk)) v.push(m); } return v;
};
/* Millise sideme annavad need märgid (kolmene võidab kahese) */
L.leiaSide = margid => {
  let p = null; for (const id in L.sidemed) { const s = L.sidemed[id], x = margid.slice(); let ok = true; for (const t of s.talud) { const i = x.indexOf(t); if (i < 0) { ok = false; break; } x.splice(i, 1); } if (ok && (!p || s.talud.length > p.talud.length)) p = s; } return p;
};
L.modid = (e, K) => (e ? tukeldus(e, K).map(q => q.m) : []);
/* Mitu tükki komplektist on seljas */
L.komplektiArv = (K, kp) => { const v = new Set(); for (const p of PESAD) { const e = K && K.varustus && K.varustus[p]; if (e && e.kp === kp && !e.tundmatu) v.add(e.tk || e.u); } return v; };
L.kannab = (K, id) => { let n = 0; for (const p of PESAD) { const e = K && K.varustus && K.varustus[p]; if (e && !e.tundmatu && (e.u === id || e.tk === id || e.tv === id)) n++; } return n; };
const komplektiModid = (k, n, t) => { const v = []; for (const x in k.osad) if (n >= +x) for (const m of k.osad[x]) v.push(teeMod(m, t, 1)); if (n >= k.taisosa && k.eri) v.push(['eri'].concat(k.eri)); return v; };
/* Kogu varustuse mõjud (loeb reeglid) */
L.koik = K => {
  const v = [], W = (K && K.varustus) || {}, iga = {}, kp = {}; const on = id => { for (const p of PESAD) { const e = W[p]; if (e && e.u === id && !e.tundmatu) return e; } return null; };
  for (const p of PESAD) if (W[p]) { iga[p] = tukeldus(W[p], K); const e = W[p]; if (e.kp && !e.tundmatu) (kp[e.kp] = kp[e.kp] || new Set()).add(e.tk || e.u); }
  // kaks korda antud sõrmus: kaks sellist annavad topelt
  if (W.sorm1 && W.sorm2 && W.sorm1.u === 'kaksantud' && W.sorm2.u === 'kaksantud' && !W.sorm1.tundmatu && !W.sorm2.tundmatu) for (const p of ['sorm1', 'sorm2']) iga[p] = iga[p].map(q => Object.assign({}, q, { m: korruta(q.m, 2) }));
  // Ihalembi kindad: teiste esemete kirjad on tugevamad
  const ih = on('ihalemb_kindad'); if (ih && ih.malu && ih.malu.o >= 2) { const k = 1 + L.seitse.ihalemb_kindad.p[ih.malu.o - 1][0] / 100; for (const p in iga) if (W[p] !== ih) iga[p] = iga[p].map(q => (q.s === 'kiri' || q.s === 'oma' ? Object.assign({}, q, { m: korruta(q.m, k) }) : q)); }
  // paariline: vasaku sõrmuse omadused loevad veel korra
  const pa = on('paariline'); if (pa && iga.sorm1) { const o = osaNr(pa), k = L.nimega.paariline.p[o - 1][0] / 100; for (const q of iga.sorm1) if (q.m[0] !== 'eri' && !TAIS[q.m[0]]) v.push(korruta(q.m, k)); }
  for (const p in iga) for (const q of iga[p]) v.push(q.m);
  for (const id in kp) v.push(...komplektiModid(L.komplektid[id], kp[id].size, P2(num(K.tase), 1, L.T_MAX)));
  // sama erivägi loeb ühe korra (parim)
  const eri = {}, r = []; for (const m of v) { if (m[0] !== 'eri') { r.push(m); continue; } const e = eri[m[1]]; if (!e) { eri[m[1]] = m; r.push(m); } else if (num(m[2]) > num(e[2])) { r[r.indexOf(e)] = m; eri[m[1]] = m; } } return r;
};
L.relv = K => { const e = K && K.varustus && K.varustus.relv; if (!e) return null; const l = liigiInfo(e); if (!l.kk) return null; return { d: (D(e, K) || [1, 2]).slice(), kiirus: l.ki, liik: baas(e).liik, kaks: l.kaks ? 1 : 0, r: l.ul }; };

/* ================= Tekstid ================= */
const F = v => String(Math.round(v * 10) / 10).replace('.', '.').replace('-', '−');
L.arv = F;
L.taalrit = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (Math.round(n) === 1 ? ' thaler' : ' thalers');
const MIINUS = { kahjup: '−#% damage', elup: '−#% life', jook: 'draughts work #% worse', valgus: '−# m of light', liik: '−#% movement speed', kiirus: '−#% attack speed', loitsuk: '−#% casting speed', vahem: 'you take #% more damage', eluT: 'you lose # life per second', vagiT: 'you lose # power per second', kaitsep: '−#% armour', kaaslK: 'companions deal #% less damage', kaaslE: 'companions have #% less life', vtuli: '−#% fire resistance', vkylm: '−#% cold resistance', vpikne: '−#% lightning resistance', vmyrk: '−#% poison resistance', vhing: '−#% soul resistance', vkoik: '−#% resistance to everything but iron', xp: '−#% experience', raha: '−#% thalers', taast: 'skills recover #% slower', kestus: 'effects last #% shorter', leid: '−#% chance to find rare items', krit: '−#% critical hit chance' };
L.modTekst = m => { if (!m) return ''; if (m[0] !== 'eri' && m[0] !== 'oskm' && num(m[1]) < 0 && MIINUS[m[0]]) return MIINUS[m[0]].replace('#', F(-m[1])); if (m[0] === 'labi' && m[1] >= 20) return 'shots pierce all enemies'; if (m[0] === 'labi' && m[1] === 1) return 'shots pierce one more enemy'; return R.modTekst(m); };
const KESKSONA = { 0: ['Common', 'Common'], 1: ['Patterned', 'Patterned'], 2: ['Mighty', 'Mighty'], 4: ['Named', 'Named'], 5: ['Sky-iron', 'Sky-iron'] };
const OSASTAV = { kodukaija: 'revenants', kondine: 'skeletons', rott: 'plague rats', kaaren: 'carrion ravens', leinaja: 'mourners', marukoer: 'mad dogs', uppunu: 'drowned ones', nakk: 'nixes', virvatuli: 'will-o’-the-wisps', rastik: 'vipers', mudakoll: 'mud trolls', libahunt: 'werewolves', luupainaja: 'nightmares', kannukoll: 'stump trolls', tuulispask: 'whirlwinds', mesikapp: 'honeypaws', koerakoon: 'dogsnouts', laskur: 'dead musketeers', kubjas: 'overseers', raudkratt: 'iron kratts', peegelneid: 'mirror maidens', nimetu: 'nameless', soekoll: 'coal trolls', rauauss: 'iron worms', kild: 'sun shards', sulevaht: 'seal wardens' };
L.OSASTAV = OSASTAV;
const LIIGIOS = { koolnu: 'undead', loom: 'beasts', olend: 'creatures', raud: 'iron things', nimetu: 'nameless', unetu: 'sleepless' }, STTEGU = { uim: 'Stun', jaat: 'Freeze', polet: 'Ignite', myrk: 'Poison', hirm: 'Scare', veri: 'Bleed', aegl: 'Slow' };
const OSKOS = { rehering: 'Threshing ring', kaksiknool: 'Twin arrow', piksenool: 'Lightning bolt', needmine: 'Cursing', hingekutse: 'Call of souls' }, ALAS = { krypt: 'in St Martin’s Church', uppunud: 'in the Drowned Village', hiis: 'in the Silent Grove', mets: 'in Crow Wood', rauakoda: 'in the Ironworks', talud: 'in the Empty Farms' };
/* Mida tuleb teha, et järgmine mälestus avaneks */
L.teguTekst = g => {
  const n = g.n, kord = n === 1 ? '' : ' ' + n + ' times'; if (g.tekst) return g.tekst;
  switch (g.k) {
    case 'tapa': return g.boss ? (n === 1 ? 'Defeat a boss' : 'Defeat ' + n + ' bosses') : g.eliit ? 'Kill ' + n + ' elites' : g.t ? 'Kill ' + n + ' ' + g.t.map(x => OSASTAV[x] || x).join(' or ') : g.liik ? 'Kill ' + n + ' ' + LIIGIOS[g.liik] : 'Kill ' + n + ' enemies';
    case 'loits': return !g.osk ? 'Use skills ' + n + ' times' : g.osk.length > 1 ? 'Set ' + n + ' traps' : 'Use ' + (OSKOS[g.osk[0]] || g.osk[0]) + kord;
    case 'krit': return 'Make ' + n + ' critical hits'; case 'torje': return 'Block' + kord; case 'poige': return 'Dodge' + kord; case 'jook': return 'Drink ' + n + ' draughts'; case 'kirst': return 'Open ' + n + ' chests'; case 'loe': return 'Read ' + n + ' letters or signs';
    case 'samm': return 'Walk ' + n + ' steps'; case 'raha': return 'Pick up ' + n + ' thalers from the ground'; case 'kulu': return 'Spend ' + n + ' thalers in the village'; case 'pihta': return g.liik === 'kylm' ? 'Be hit by cold' + kord : g.liik === 'tuli' ? 'Be hit by fire' + kord : 'Be hit' + kord;
    case 'st': return '' + ((STTEGU[g.st] || 'Mõjuta') + (g.st === 'veri' ? '' : '')) + ' ' + n + ' enemies'; case 'ravi': return 'Heal yourself for ' + n + ' life in all'; case 'tase': return n === 1 ? 'Gain one level' : 'Gain ' + n + ' levels'; case 'surm': return 'Die while wearing it';
    case 'hyya': return n === 1 ? 'Call a boss by its right name' : 'Call ' + n + ' bosses by their right names'; case 'boss': return 'Defeat the ' + (L.bossid[g.id] || 'boss'); case 'bossmadal': return 'Defeat a boss with less than a quarter of your life left'; case 'bossjoogita': return 'Defeat a boss without drinking a single draught';
    case 'kiire': return 'Kill ' + n + ' enemies within ' + g.s + ' seconds'; case 'puutumatu': return 'Kill ' + n + ' enemies in a row without being hit'; case 'joogita': return 'Kill ' + n + ' enemies in a row without drinking anything';
    case 'mark': return g.id ? 'Put a ' + L.margid[g.id].n + ' house mark in a socket' : 'Put ' + n + ' house marks in items'; case 'side': return 'Put two marks that make a marriage in the sockets'; case 'ala': return 'Kill ' + n + ' enemies ' + (ALAS[g.ala[0]] || g.ala[0]); case 'alad': return 'Visit ' + n + ' different places';
    case 'leid': return 'Find ' + n + (g.liik === 'sormus' ? ' mighty rings' : ' mighty or better items'); case 'kaugel': return 'Kill ' + n + ' enemies from at least ' + g.m + ' metres away'; case 'sulata': return 'Melt ' + n + ' items at the smithy'; case 'koo': return 'Swap ' + (n === 1 ? 'one property' : '' + n + ' properties') + ' at the smithy'; case 'karasta': return 'Temper one item in sky-iron'; case 'paar': return 'Kill ' + n + ' enemies while wearing two such rings at once';
    case 'vagi': return 'Use the item’s power' + kord; case 'raagi': return 'Talk in the village'; default: return 'Wear it';
  }
};
L.erivagi = (e, K) => tukeldus(e, K).filter(q => q.m[0] === 'eri').map(q => R.modTekst(q.m));
/* Seitsme omaniku nimi tuleb kolmandast mälestusest või kõrvalloost (K.edu.nimed; kelle ese see on, ütleb R.lugu.seitse). Kes nime teab, sellele ei ole ese enam „Nimetu …". */
const omanikuNimi = id => { const s = R.lugu && R.lugu.seitse && R.lugu.seitse[id]; return s && s.nimi ? s.nimi : String(L.seitse[id].kelle || '').split(',')[0]; };
const teabNime = (K, id) => { const n = K && enda(K).nimed; return Array.isArray(n) && n.includes(omanikuNimi(id)); };
const annaNimi = (K, e) => { if (e && e.malu && !e.tundmatu && !e.malu.nimi && num(e.malu.o) < 3 && on(L.seitse, e.u) && teabNime(K, e.u)) { e.malu.nimi = 1; e.nimi = L.nimeta(e); } };
/* Mida peremärk sellel esemel annab (arv oleneb eseme tasemest ja relva liigist, kodumärk loeb poolteist korda) */
L.margiTekst = (e, id) => { const q = on(L.margid, id) ? L.margid[id] : null, r = e && liigiInfo(e).r; if (!q || !r || !q[r]) return ''; const kodu = e.kandja && e.kandja[1] === id ? 1.5 : 1; return q[r].map(m => L.modTekst(teeMod(m, tase(e), kodu, null, null, baas(e).liik))).join(', '); };
/* Mida 2. või 3. mälestus juurde annab (lisaks eriväe kasvule), täpsete arvudega */
L.osaTekstid = (e, K, osa) => { const u = omaU(e); return ((u && u.osad && u.osad[osa - 2]) || []).map(m => L.modTekst(teeMod(m, tase(e, K), 1.1, null, null, baas(e).liik))); };
/* Kirjeldus liidesele: read järjekorras */
L.kirjeldus = (e, K) => {
  const v = [], pane = (t, s, c) => { t = R.yksus(t); if (t) v.push(c ? { t, c, s } : { t, s }); }; if (!e) return v;
  const HALL = '#a9a08c', VALGE = '#efe7d3', SININE = '#a9c6ff', KULD = '#ffcf7d', TAEV = '#ff9a7a', PUNA = '#ff7a66', ROHE = '#8fe0ae', LILLA = '#d8b4ff', TUHM = '#8d8574', LUGU = '#d9c08a';
  const b = baas(e), l = L.LIIGID[b.liik], u = omaU(e), tk = omaT(e), i = l.m ? 1 : 0, O = tukeldus(e, K), t = tase(e, K), rida = (q, s, c) => pane(suur(L.modTekst(q.m)), s, c);
  annaNimi(K, e); pane(L.nimi(e), 'nimi', L.varv(e));
  if (e.b === 'long') { pane('Keeps a property for another item', 'liik', HALL); for (const m of e.om) pane(suur(L.modTekst(m)), 'kiri', SININE); const k = L.kirjad[e.ki[0]]; if (k) { pane('Fits: ' + k.l.map(x => L.LIIGID[x].n).join(', '), 'arv', HALL); if (VAHK[k.m[0][0]]) pane('The number is larger on a heavy weapon and smaller on a quick weapon or jewellery.', 'arv', HALL); else if (k.e && k.e !== 1 && k.l.some(x => L.LIIGID[x].kk) && k.l.some(x => !L.LIIGID[x].kk)) pane('The number is larger on a weapon, smaller elsewhere.', 'arv', HALL); } pane(b.lause, 'lugu', TUHM); pane('Sells for ' + L.taalrit(L.vaartus(e)), 'hind', HALL); return v; }
  if (e.tundmatu) { pane((e.h === 3 ? 'Heirloom' : KESKSONA[e.h][i]) + (e.h === 3 ? ' that no one has recognised yet' : ' ' + l.n + ' that no one has recognised yet'), 'liik', HALL); }
  else pane((e.h === 3 ? 'Heirloom: ' + L.komplektid[e.kp].n : KESKSONA[e.h][i] + ' ' + (u || e.h === 0 ? l.n : vaike(b.n))) + (e.nid ? ', cursed' : '') + (l.kaks ? ' · two-handed weapon' : ''), 'liik', HALL);
  if (e.kuld) pane('Gilded. You have it all at once, and no more will come.', 'kuld', '#f3c34b');
  const d = D(e, K), k = KA(e, K); if (d) { const n = x => (d[1] >= 10 ? String(Math.round(x)) : F(x)); pane('Damage ' + n(d[0]) + '–' + n(d[1]) + ' · ' + F(l.ki) + (F(l.ki) === '1' ? ' blow' : ' blows') + ' per second', 'arv', VALGE); if (l.ul < 4) pane('Reach ' + F(l.ul) + ' m' + (l.klass === 'sulane' ? (l.kaks ? ' · no room for a shield' : ' · a shield fits too') : ''), 'arv', VALGE); } if (k) pane('Armour ' + k, 'arv', VALGE); if (b.blokk) pane('Block ' + b.blokk + '%', 'arv', VALGE);
  const nou = L.nouTase(e, K), kl = l.klass; if (nou > 1 || kl) { const liiga = K && num(K.tase) < nou, vale = K && kl && K.klass !== kl; const x = []; if (kl) x.push('Only for ' + { sulane: 'a farmhand', kytt: 'a hunter', noid: 'a witch' }[kl]); if (nou > 1) x.push((x.length ? 'requires level ' : 'Requires level ') + nou); pane(x.join(' · '), 'arv', liiga || vale ? PUNA : HALL); }
  for (const q of O) if (q.s === 'imp') rida(q, 'arv', VALGE);
  if (e.tundmatu) { pane('' + kes(K, 'mall').n + ' can tell what it is. You may also wear it: ' + kannaTekst(e) + '.', 'lugu', LUGU); return v; }
  for (const q of O) if (q.s === 'kiri' || q.s === 'oma' || q.s === 'malu') rida(q, 'kiri', q.s === 'malu' ? KULD : SININE);
  for (const q of O) if (q.s === 'eri') pane(R.modTekst(q.m), 'erivagi', KULD);
  for (const q of O) if (q.s === 'ala') pane('In this place: ' + L.modTekst(q.m), 'erivagi', KULD);
  for (const q of O) if (q.s === 'taevas') pane(L.taevavaed[e.tv].n + ': ' + vaikeEsi(R.modTekst(q.m)), 'erivagi', TAEV);
  if (e.neetud && e.neetud.length) { const n = L.needused[e.nid]; if (n) pane(n.n + '. ' + n.tekst, 'needus', PUNA); for (const q of O) if (q.s === 'hea') q.m[0] === 'eri' ? pane(R.modTekst(q.m), 'needus', LILLA) : rida(q, 'needus', LILLA); for (const q of O) if (q.s === 'needus') q.m[0] === 'eri' ? pane(R.modTekst(q.m), 'needus', PUNA) : rida(q, 'needus', PUNA); }
  if (e.pesad && e.pesad.length) { e.pesad.forEach((id, j) => { if (!id) { pane('Empty socket', 'mark', TUHM); return; } const m = O.filter(q => q.s === 'mark' && q.i === j).map(q => L.modTekst(q.m)); pane('' + L.margid[id].n + ' mark: ' + m.join(', ') + (e.kandja && e.kandja[1] === id ? ' (50% stronger at home)' : ''), 'mark', ROHE); });
    const s = O.filter(q => q.s === 'side'); if (s.length) { const x = L.sidemed[s[0].side]; pane((x.n === '———' ? '———' : x.n) + ' (' + L.SIDELIIGID[x.liik].toLowerCase() + ')', 'side', LILLA); for (const q of s) q.m[0] === 'eri' ? pane(R.modTekst(q.m), 'side', LILLA) : rida(q, 'side', num(q.m[1]) < 0 ? PUNA : LILLA); pane(x.miks, 'lugu', LUGU); } }
  if (tk || (u && u.seitse)) { const kp = L.komplektid[e.kp], on = L.komplektiArv(K, e.kp); pane(kp.n + ' ' + on.size + '/' + Object.keys(kp.tykid).length, 'komplekt', ROHE); for (const id in kp.tykid) { const x = kp.tykid[id]; if (x.seitse) { const oma = PESAD.map(p => K && K.varustus && K.varustus[p]).find(z => z && z.u === id); pane('· ' + (oma ? L.nimi(oma) : id === e.u ? L.nimi(e) : teabNime(K, id) ? x.n : x.nimetu), 'komplekt', on.has(id) ? ROHE : TUHM); } else pane('· ' + x.n, 'komplekt', on.has(id) ? ROHE : TUHM); } const tt = K ? num(K.tase) || 1 : t; for (const x in kp.osad) pane('' + x + ' pieces: ' + kp.osad[x].map(m => L.modTekst(teeMod(m, tt, 1))).join(', '), 'komplekt', on.size >= +x ? ROHE : TUHM); if (kp.eri) pane('' + kp.taisosa + ' pieces: ' + vaikeEsi(R.modTekst(['eri'].concat(kp.eri))), 'komplekt', on.size >= kp.taisosa ? KULD : TUHM); }
  if (u && e.kuld) { if (u.kuld) pane(u.omanik, 'lugu', LUGU); pane('Gold remembers no one.', 'lugu', LUGU); } else if (u) {
    const o = P2(num(e.malu && e.malu.o), 1, 3), lood = (R.lugu && R.lugu.esemed && R.lugu.esemed[u.id]) || null;
    if (lood) { for (let j = 0; j < o; j++) pane(lood[j], 'lugu', LUGU); } else pane(u.omanik, 'lugu', LUGU);
    if (o < 3) { const g = u.teod[o - 1]; pane('' + (o === 1 ? 'Second' : 'Third') + ' memory: ' + vaikeEsi(L.teguTekst(g)) + (g.n > 1 ? ' (' + Math.min(g.n, Math.floor(num(e.malu.n))) + '/' + g.n + ')' : '') + '.', 'malu', KULD); const m = L.osaTekstid(e, K, o + 1), p = u.p && R.eri[u.id] && JSON.stringify(u.p[o]) !== JSON.stringify(u.p[o - 1]) ? R.modTekst(['eri', u.id].concat(u.p[o])) : null; pane('Then: ' + m.concat(p ? [vaikeEsi(p)] : []).join('; ').replace(/\.$/, '') + '.', 'malu', TUHM); if (u.seitse && o === 2 && !e.malu.nimi) pane('Then the item gets its name back.', 'malu', TUHM); }
    else pane('All three memories are awake.', 'malu', TUHM);
  } else if (tk) pane(tk.lause, 'lugu', LUGU); else { if (e.kandja) pane('Worn by ' + e.kandja[0] + ' of ' + L.margid[e.kandja[1]].n + ' farm.', 'lugu', LUGU); pane(b.lause, 'lugu', TUHM); }
  if (e.karast) pane(e.karast > 0 ? 'Tempered in sky-iron.' : 'The tempering failed.', 'arv', HALL);
  if (e.lukus) pane('Locked: it will not be sold or melted by accident.', 'arv', HALL);
  pane('Sells for ' + L.taalrit(L.vaartus(e)), 'hind', HALL); return v;
};
const vaikeEsi = s => (/^[A-ZÕÄÖÜŠŽ][a-zõäöüšž]/.test(s) && !PARISNIMI.some(n => s.startsWith(n)) ? vaike(s) : s);
const PARISNIMI = ['Threshing ring', 'Twin arrow', 'Lightning bolt', 'Fireball', 'Ice bolt', 'Hound', 'Call of souls', 'Cursing'];
const TUNDMATU_N = 15, kannaTekst = e => 'it will speak for itself after ' + Math.max(1, TUNDMATU_N - Math.floor(num(e.tn))) + ' kills';

/* ================= Võrdlus ================= */
/* Kangelase kokkuvõte: kahju sekundis, oskuste kahju, vastupidavus */
L.tugevus = K => {
  const Q = R.reeglid, A = Q && Q.arvuta ? Q.arvuta(K) : L.lihtArvuta(K), ra = Math.min(75, num(A.vastu && A.vastu.raud)), el = A.vastu ? (['tuli', 'kylm', 'pikne', 'myrk', 'hing'].reduce((s, l) => s + num(A.vastu[l]), 0) / 5) : 0, sisse = (.62 * (1 - ra / 100) + .38 * (1 - el / 100)) * (1 - num(A.vahem) / 100) * (1 - num(A.vaist) / 100) * (1 - .75 * num(A.blokk) / 100);
  let o = 0; if (A.oalus) for (const l in A.oalus) o += (A.oalus[l][0] + A.oalus[l][1]) / 2 * num(A.kord[l]); o *= (1 + num(A.krit) / 100 * (num(A.kritk) - 100) / 100) * (K.klass === 'noid' ? num(A.loits) || 1 : 1 + (num(A.kiirusK) - 1) * .5) * (1 + num(A.taast) / 160);
  let os = 0, n = 0; for (const id of new Set((K.nupud || []).concat(K.parem, K.suur))) if (id && A.osk && A.osk[id]) { n++; const x = (A.oskm && A.oskm[id]) || {}; os += (1 + num(x.kahju) / 100) * (1 + num(x.lask) * .3) * (1 + num(x.ala) / 250) * (1 + .09 * A.osk[id]); } if (n) o *= os / n;
  return { kahju: num(A.dps), osk: o, vastup: num(A.elu) / Math.max(.05, sisse) * (1 + num(A.eluT) * 6 / Math.max(1, num(A.elu))), elu: num(A.elu), vagi: num(A.vagi), liik: num(A.liik), A };
};
/* Varuarvutus, kui reegleid ei ole laaditud */
L.lihtArvuta = K => {
  const m = {}; for (const q of L.koik(K)) { if (typeof q[1] !== 'number') continue; m[q[0]] = num(m[q[0]]) + (VAHK[q[0]] ? (q[1] + q[2]) / 2 : q[1]); } const g = k => num(m[k]), w = L.relv(K) || { d: [1, 3], kiirus: 1.4 }, t = num(K.tase) || 1, pea = { sulane: 'joud', kytt: 'osav', noid: 'tark' }[K.klass] || 'joud', om = 1 + (20 + 4 * t + g(pea) + g('omad')) / 100, f = g('raudK') + g('tuliK') + g('kylmK') + g('pikneK') + g('myrkK') + g('hingK');
  const krit = 5 + g('krit'), kritk = 150 + g('kritk'), a = (w.d[0] + w.d[1]) / 2 + f, dps = a * om * (1 + g('kahjup') / 100) * w.kiirus * (1 + g('kiirus') / 100) * (1 + krit / 100 * (kritk - 100) / 100), ka = g('kaitse') * (1 + g('kaitsep') / 100), v = l => Math.min(75, g(l) + g('vkoik'));
  return { dps, elu: (50 + 14 * t + g('elu') + (g('visa') + g('omad')) * 4) * (1 + g('elup') / 100), vagi: 100 + g('vagi'), krit, kritk, kiirusK: 1 + g('kiirus') / 100, loits: 1 + g('loitsuk') / 100, taast: g('taast'), vahem: g('vahem'), vaist: g('vaist'), blokk: g('blokk'), eluT: g('eluT'), liik: 5 * (1 + g('liik') / 100), vastu: { raud: Math.min(75, ka / (ka + 40 + 14 * t) * 100), tuli: v('vtuli'), kylm: v('vkylm'), pikne: v('vpikne'), myrk: v('vmyrk'), hing: v('vhing') }, oalus: { raud: [w.d[0] * w.kiirus * om, w.d[1] * w.kiirus * om] }, kord: { raud: 1 + g('kahjup') / 100 } };
};
/* Kuidas kangelane muutub, kui ta eseme selga paneb. pesa võib puududa: siis valitakse parem vahetus */
L.vaheta = (K, e, pesa) => { const v = Object.assign({}, K.varustus); if (e && L.kaheKae(e)) v.vasak = null; if (pesa === 'vasak' && v.relv && L.kaheKae(v.relv)) v.relv = null; v[pesa] = e; return Object.assign({}, K, { varustus: v }); };
L.parimPesa = (K, e) => { const p = L.pesad(e); if (p.length < 2) return p[0] || null; for (const x of p) if (K.varustus[x] === e) return x; if (L.liik(e) === 'nuga') { const r = K.varustus.relv; if (!r) return 'relv'; if (L.liik(r) !== 'nuga' || !K.varustus.vasak) return 'vasak'; if (L.liik(K.varustus.vasak) !== 'nuga') return 'relv'; }      // kaks nuga käes: see käsi, kus uus annab rohkem
  for (const x of p) if (!K.varustus[x]) return x; let b = p[0], bv = -1e9; for (const x of p) { const q = L.tugevus(L.vaheta(K, e, x)), s = Math.log(q.kahju + 1) + Math.log(q.osk + 1) + Math.log(q.vastup + 1); if (s > bv) { bv = s; b = x; } } return b; };
L.vordle = (K, e, pesa) => {
  if (!K || !e || !L.pesad(e).length) return []; pesa = pesa || L.parimPesa(K, e); const a = L.tugevus(K), seljas = K.varustus[pesa] === e, b = L.tugevus(L.vaheta(K, seljas ? null : e, pesa)), s = seljas ? -1 : 1, v = [];
  const rida = (n, x, y, voti) => { const d = (y - x) * s, p = x > 0 ? (y / x - 1) * 100 * s : 0; if (Math.abs(p) >= .05 || (x <= 0 && y > 0)) v.push({ n, v: Math.round(d * 10) / 10, protsent: Math.round(p * 10) / 10, voti }); };
  rida('Damage per second', a.kahju, b.kahju, 'kahju'); rida('Skill damage', a.osk, b.osk, 'osk'); rida('Endurance', a.vastup, b.vastup, 'vastup'); rida('Life', a.elu, b.elu, 'elu'); rida('Power', a.vagi, b.vagi, 'vagi'); rida('Movement speed', a.liik, b.liik, 'liik');
  if (!e.tundmatu && tukeldus(e, K).some(q => q.m[0] === 'eri')) v.push({ n: 'Special power', v: 0, protsent: 0, voti: 'eri', tekst: 'The special power is not included in these numbers.' });
  return v;
};
/* Üks arv eseme headuse kohta (botid, automaatne soovitus): > 0 on parem kui praegune */
L.hinnang = (K, e, pesa) => { if (!L.sobib(K, e, pesa).ok) return -1; pesa = pesa || L.parimPesa(K, e); const a = L.tugevus(K), b = L.tugevus(L.vaheta(K, e, pesa)), l = (x, y) => Math.log((y + 1) / (x + 1)); return .3 * l(a.kahju, b.kahju) + .35 * l(a.osk, b.osk) + .35 * l(a.vastup, b.vastup); };

/* ================= Kott ja kast ================= */
const mahub = (list, W, H, w, h, x, y, valja) => { if (!(x >= 0 && y >= 0) || x + w > W || y + h > H || x !== Math.floor(x) || y !== Math.floor(y)) return false; for (const q of list) { if (valja && valja.includes(q)) continue; const [a, b] = L.suurus(q.e); if (x < q.x + a && q.x < x + w && y < q.y + b && q.y < y + h) return false; } return true; };
/* aidakastil (12 rida) on telefonis kaks riiulit, korraga näha 6 rida: koht otsitakse enne riiuli r seest, siis teiselt riiulilt ja alles viimaks üle nende piiri */
const koht = (list, W, H, w, h, valja, r) => { const otsi = (a, b) => { for (let x = 0; x <= W - w; x++) for (let y = a; y <= b - h; y++) if (mahub(list, W, H, w, h, x, y, valja)) return { x, y }; return null; }; return (H > 6 && (r ? otsi(6, 12) || otsi(0, 6) : otsi(0, 6) || otsi(6, 12))) || otsi(0, H); };
const leia = (list, e) => list.find(q => q.e === e || (e && q.e.id === (e.id || e))) || null;
const kattuvad = (list, w, h, x, y, valja) => list.filter(q => { if (q === valja) return false; const [a, b] = L.suurus(q.e); return x < q.x + a && q.x < x + w && y < q.y + b && q.y < y + h; });
L.kotis = (K, e) => leia(K.kott, e);
L.kotti = (K, e, x, y) => { if (!K || !e || !L.baasid[e.b]) return false; if (!Array.isArray(K.kott)) K.kott = []; if (leia(K.kott, e)) return false; const [w, h] = L.suurus(e); const p = x !== undefined && mahub(K.kott, 10, 6, w, h, x, y) ? { x, y } : koht(K.kott, 10, 6, w, h); if (!p) return false; K.kott.push({ e, x: p.x, y: p.y }); markLeid(K, e); return true; };
L.mahub = (K, e) => { const [w, h] = L.suurus(e); return !!koht(K.kott, 10, 6, w, h); };
/* Tõstab eseme ruutudesse. Kui seal on täpselt üks teine ese: kotisisesel tõstmisel vahetavad kohad, väljast tulnud ese annab selle tagasi (vahetus). */
const tosta = (list, W, H, e, x, y) => {
  const [w, h] = L.suurus(e), oma = leia(list, e); if (!(x >= 0 && y >= 0) || x + w > W || y + h > H) return { ok: false, miks: 'It does not fit here.' }; const k = kattuvad(list, w, h, x, y, oma);
  if (!k.length) { if (oma) { oma.x = x; oma.y = y; } else list.push({ e, x, y }); return { ok: true, vahetus: null }; } if (k.length > 1) return { ok: false, miks: 'More than one item is in the way.' };
  const q = k[0]; if (!oma) { list.splice(list.indexOf(q), 1); list.push({ e, x, y }); return { ok: true, vahetus: q.e }; }
  const [a, b] = L.suurus(q.e), x0 = oma.x, y0 = oma.y; oma.x = x; oma.y = y; let p = mahub(list, W, H, a, b, x0, y0, [q]) ? { x: x0, y: y0 } : koht(list, W, H, a, b, [q], y >= 6); if (!p) { oma.x = x0; oma.y = y0; return { ok: false, miks: 'There would be no room for the other item.' }; } q.x = p.x; q.y = p.y; return { ok: true, vahetus: null };
};
L.tosta = (K, e, x, y) => { const r = tosta(K.kott, 10, 6, e, x, y); if (r.ok) markLeid(K, e); return r; };
const korda = (list, W, H) => {
  const JRK = PESAD.concat(['long']), voti = e => JRK.indexOf(L.pesad(e)[0] || 'long') * 10 + (5 - e.h); const proov = f => { const v = list.map(q => q.e).sort(f), uus = []; for (const e of v) { const [w, h] = L.suurus(e), p = koht(uus, W, H, w, h); if (!p) return null; uus.push({ e, x: p.x, y: p.y }); } return uus; };
  const s = e => { const [w, h] = L.suurus(e); return [h, w]; }, u = proov((a, b) => s(b)[0] - s(a)[0] || s(b)[1] - s(a)[1] || voti(a) - voti(b) || b.t - a.t || (a.id < b.id ? -1 : 1)) || proov((a, b) => s(b)[0] * s(b)[1] - s(a)[0] * s(a)[1] || voti(a) - voti(b) || (a.id < b.id ? -1 : 1)); if (!u) return false; list.length = 0; list.push(...u); return true;
};
L.korrasta = K => korda(K.kott, 10, 6); L.korrastaAit = P => korda(P.aidakast, 10, 12);
L.viska = (K, e) => { const q = leia(K.kott, e); if (!q) return null; K.kott.splice(K.kott.indexOf(q), 1); return q.e; };
L.lukk = e => { if (e.lukus) delete e.lukus; else e.lukus = 1; return !!e.lukus; };
L.aita = (P, K, e, x, y, riiul) => { if (!Array.isArray(P.aidakast)) P.aidakast = []; const q = leia(K.kott, e); if (!q) return { ok: false, miks: 'It is not in the bag.' }; const [w, h] = L.suurus(q.e), p = x !== undefined ? (mahub(P.aidakast, 10, 12, w, h, x, y) ? { x, y } : null) : koht(P.aidakast, 10, 12, w, h, null, riiul); if (!p) return { ok: false, miks: 'There is no room in the stash.' }; K.kott.splice(K.kott.indexOf(q), 1); P.aidakast.push({ e: q.e, x: p.x, y: p.y }); return { ok: true }; };
L.aidast = (P, K, e, x, y) => { const q = leia(P.aidakast || [], e); if (!q) return { ok: false, miks: 'It is not in the stash.' }; const [w, h] = L.suurus(q.e), p = x !== undefined ? (mahub(K.kott, 10, 6, w, h, x, y) ? { x, y } : null) : koht(K.kott, 10, 6, w, h); if (!p) return { ok: false, miks: 'There is no room in the bag.' }; P.aidakast.splice(P.aidakast.indexOf(q), 1); K.kott.push({ e: q.e, x: p.x, y: p.y }); markLeid(K, q.e); return { ok: true }; };
L.tostaAidas = (P, e, x, y) => tosta(P.aidakast, 10, 12, e, x, y);

/* ================= Kandmine ================= */
L.sobib = (K, e, pesa) => {
  if (!e || !L.baasid[e.b]) return { ok: false, miks: 'There is no such item.' }; const p = L.pesad(e), l = liigiInfo(e); if (!p.length) return { ok: false, miks: 'This is not worn; it is put on another item at the smithy.' }; if (pesa && !p.includes(pesa)) return { ok: false, miks: 'It does not go here.' };
  if (l.klass && l.klass !== K.klass) return { ok: false, miks: 'Only a ' + R.KLASSID[l.klass].toLowerCase() + ' can use this.' }; const n = L.nouTase(e, K); if (num(K.tase) < n) return { ok: false, miks: 'You need level ' + n + '.' };
  if (e.u && pesa && onSeitse(e)) for (const x of PESAD) if (x !== pesa && K.varustus[x] && K.varustus[x] !== e && K.varustus[x].u === e.u) return { ok: false, miks: 'There is no other like it.' };
  return { ok: true };
};
L.varusta = (K, e, pesa) => {
  const v = K.varustus; e = (leia(K.kott, e) || {}).e || e; pesa = pesa || L.parimPesa(K, e); const s = L.sobib(K, e, pesa); if (!s.ok) return s; const q = leia(K.kott, e), juba = PESAD.find(p => v[p] === e);
  if (juba) { if (juba === pesa) return { ok: true, pesa }; const t = v[pesa]; if (t && !L.pesad(t).includes(juba)) return { ok: false, miks: 'These cannot be swapped.' }; v[pesa] = e; v[juba] = t || null; return { ok: true, pesa }; }
  const maha = []; if (v[pesa]) maha.push(pesa); if (L.kaheKae(e) && pesa === 'relv' && v.vasak) maha.push('vasak'); if (pesa === 'vasak' && v.relv && L.kaheKae(v.relv)) maha.push('relv');
  const uus = K.kott.filter(z => z !== q).map(z => ({ e: z.e, x: z.x, y: z.y })); for (const p of maha) { const [w, h] = L.suurus(v[p]), c = q && mahub(uus, 10, 6, w, h, q.x, q.y) ? { x: q.x, y: q.y } : koht(uus, 10, 6, w, h); if (!c) return { ok: false, miks: 'There is no room in the bag for what you are wearing now.' }; uus.push({ e: v[p], x: c.x, y: c.y }); }
  for (const p of maha) v[p] = null; v[pesa] = e; K.kott.length = 0; K.kott.push(...uus); markLeid(K, e); return { ok: true, pesa };
};
L.votaMaha = (K, pesa) => { const e = K.varustus[pesa]; if (!e) return { ok: false, miks: 'There is nothing here.' }; if (!L.kotti(K, e)) return { ok: false, miks: 'There is no room in the bag.' }; K.varustus[pesa] = null; return { ok: true, ese: e }; };

/* ================= Mälu: leiud, tundmine, mälestuste teod ================= */
const edu = K => (K.edu = K.edu || {}), enda = K => (K && typeof K.toJSON === 'function' ? K.toJSON().edu : K && K.edu) || {};      // enda: kangelase oma lugu ka külas, kus K.edu on võõrustaja loo koopia

const markLeid = (K, e) => { if (!K || !e || e.tundmatu) return; const E = edu(K); if (on(L.seitse, e.u) && e.malu) { if (num(e.malu.o) < 3) annaNimi(K, e); else if (!teabNime(K, e.u)) { const N = enda(K); if (!Array.isArray(N.nimed)) N.nimed = []; N.nimed.push(omanikuNimi(e.u)); } } if (e.u || e.tk) { const id = e.u || e.tk; E.leitud = E.leitud || {}; if (!E.leitud[id]) E.leitud[id] = 1; if (e.u) { E.malestused = E.malestused || {}; E.malestused[e.u] = Math.max(num(E.malestused[e.u]), num(e.malu && e.malu.o)); } } if (e.tv) { E.taevad = E.taevad || {}; E.taevad[e.tv] = 1; } if (e.nid) { E.needused = E.needused || {}; E.needused[e.nid] = 1; } if (e.side) { E.sidemed = E.sidemed || {}; E.sidemed[e.side] = 1; } };
L.markLeid = markLeid;
/* Eseme äratundmine (Ell või ise kandes). Nimega ese ütleb esimese osa oma loost. */
L.tunne = (e, K) => { if (!e) return e; delete e.tundmatu; delete e.tn; if (e.malu) { const oli = K && K.edu && K.edu.malestused ? num(K.edu.malestused[e.u]) : 0; e.malu.o = Math.max(1, num(e.malu.o)); e.malu.n = 0; if (oli > 1 && !e.kuld) e.malu.kiire = 1; } e.nimi = L.nimeta(e); e.hind = L.vaartus(e); if (K) markLeid(K, e); return e; };
const LOEND = {}, loend = K => LOEND[K.id] || (LOEND[K.id] = { kiire: {}, jook: -999, bossT: -1, viimane: '' });
/* Kui palju sündmus tegu edasi viib. −1 = järjestus katkes. */
const loeTegu = (g, e, K, S, ese, D) => {
  const tapp = e.k === 'surm' && (e.kes === undefined || e.kes === 'kuri'), ala = K.edu && K.edu.ala, minul = e.siht === undefined || (S && S.me ? e.siht === S.me.id : e.siht === 1);
  switch (g.k) {
    case 'tapa': if (!tapp) return 0; if (g.boss) return e.boss || L.bossid[e.t] ? 1 : 0; if (g.eliit) return num(e.eliit) >= g.eliit ? 1 : 0; if (g.t) return g.t.includes(e.t) ? 1 : 0; return !g.liik || g.liik === e.liik ? 1 : 0;
    case 'boss': return tapp && e.t === g.id ? 1 : 0; case 'bossmadal': return tapp && (e.boss || L.bossid[e.t]) && (!S || !S.me || S.me.elu < S.me.eluMax * .25) ? 1 : 0; case 'bossjoogita': return tapp && (e.boss || L.bossid[e.t]) && D.jook < D.bossT ? 1 : 0;
    case 'loits': return e.k === 'loits' && (!g.osk || g.osk.includes(e.osk)) ? 1 : 0; case 'krit': return e.k === 'tabas' && e.krit && !e.minule ? 1 : 0; case 'torje': return e.k === 'torje' ? 1 : 0; case 'poige': return e.k === 'poige' ? 1 : 0; case 'jook': return e.k === 'jook' ? 1 : 0;
    case 'kirst': return e.k === 'objekt' && e.tegu === 'ava' && /^kirst/.test(e.p || 'kirst') ? 1 : 0; case 'loe': return e.k === 'objekt' && e.tegu === 'loe' ? 1 : 0; case 'samm': return e.k === 'samm' && (!g.pind || /vesi|meri/.test(e.pind || '')) ? 1 : 0; case 'raha': return e.k === 'korjas' && e.taaler ? num(e.taaler) : 0;
    case 'pihta': return e.k === 'tabas' && e.minule && (!g.liik || e.liik === g.liik) ? 1 : 0; case 'st': return e.k === 'st' && e.st === g.st && !minul ? 1 : 0; case 'ravi': return e.k === 'ravi' ? num(e.n) : 0; case 'tase': return e.k === 'tase' ? 1 : 0; case 'surm': return e.k === 'minusurm' ? 1 : 0;
    case 'hyya': return e.k === 'hyyti' && e.ok && (!g.id || !S || !S.boss || S.boss.t === g.id) ? 1 : 0;
    case 'kiire': { if (!tapp) return 0; const a = D.kiire[ese.id] || (D.kiire[ese.id] = []), t = S ? num(S.aeg) : num(K.aeg); a.push(t); while (a.length && t - a[0] > g.s) a.shift(); return a.length > num(ese.malu.n) ? a.length - num(ese.malu.n) : 0; }
    case 'puutumatu': return tapp ? 1 : e.k === 'tabas' && e.minule && !e.dot && num(e.n) > 0 ? -1 : 0; case 'joogita': return tapp ? 1 : e.k === 'jook' ? -1 : 0;
    case 'mark': return e.k === 'mark' && (g.id ? e.ese === ese.id && e.id === g.id : 1) ? 1 : 0; case 'side': return e.k === 'side' && e.ese === ese.id && (!g.liik || e.liik === g.liik) ? 1 : 0; case 'ala': return tapp && g.ala.includes(ala) ? 1 : 0;
    case 'alad': { if (!ala || rahulik(ala)) return 0; const a = ese.malu.a || (ese.malu.a = []); if (a.includes(ala)) return 0; a.push(ala); return 1; }
    case 'leid': return e.k === 'korjas' && e.ese && num(e.ese.h) >= g.h && (!g.liik || L.liik(e.ese) === g.liik) ? 1 : 0; case 'kaugel': return tapp && (!S || !S.me || Math.hypot(e.x - S.me.x, e.y - S.me.y) >= g.m) ? 1 : 0;
    case 'kulu': return e.k === 'kulu' ? num(e.n) : 0; case 'sulata': case 'koo': case 'karasta': return e.k === g.k ? num(e.n) || 1 : 0; case 'paar': return tapp && K.varustus.sorm1 && K.varustus.sorm2 && K.varustus.sorm1.u === 'kaksantud' && K.varustus.sorm2.u === 'kaksantud' ? 1 : 0;
    case 'vagi': return e.k === 'erivagi' && e.id === ese.u ? 1 : 0; case 'raagi': return (e.k === 'raagi' || (e.k === 'objekt' && e.tegu === 'raagi')) && e.npc === g.npc ? 1 : 0;
  }
  return 0;
};
/* Iga sündmus (simulatsioonist, külast, sepikojast). Tagastab, mis ärkas: [{ ese, osa }] või [{ ese, tuntud: 1 }] */
L.syndmus = (K, e, S) => {
  const v = []; if (!K || !e || !K.varustus) return v; const DD = loend(K); if (e.k === 'fx' || e.k === 'kukkus') return v; const teada = Array.isArray(enda(K).nimed) ? enda(K).nimed.length : 0; if (DD.nimesid !== teada) { DD.nimesid = teada; for (const p of PESAD) annaNimi(K, K.varustus[p]); for (const q of Array.isArray(K.kott) ? K.kott : []) annaNimi(K, q && q.e); } const t = S ? num(S.aeg) : num(K.aeg);
  if (e.k === 'boss' && !e.lopp && num(e.jark) <= 1) DD.bossT = t; if (e.k === 'jook') DD.jook = t; if (e.k === 'korjas' && e.ese) markLeid(K, e.ese);
  if (e.k === 'surm' && (e.boss || L.bossid[e.t])) { const E = edu(K); E.jaht = E.jaht || {}; E.jaht[e.t] = num(E.jaht[e.t]) + 1; } if (e.k === 'surm' && num(e.eliit) === 3 && e.kes !== 'kaaslane') { const E = edu(K), a = nimegaKoht(e, E.ala); if (a) { E.jaht = E.jaht || {}; E.jaht[a] = num(E.jaht[a]) + 1; } }
  for (const p of PESAD) {
    const x = K.varustus[p]; if (!x) continue;
    if (x.tundmatu) { if (e.k === 'surm' && (e.kes === undefined || e.kes === 'kuri')) { x.tn = num(x.tn) + 1; if (x.tn >= TUNDMATU_N) { L.tunne(x, K); v.push({ ese: x, osa: 1, tuntud: 1 }); } } continue; }
    const u = omaU(x); if (!u || x.kuld || !x.malu || x.malu.o >= 3 || !u.teod) continue; let g = u.teod[x.malu.o - 1]; if (!g) continue; if (g.k === 'surm' && K.karm) g = { k: 'bossmadal', n: 1 };
    const d = loeTegu(g, e, K, S, x, DD); if (!d) continue; if (d < 0) { x.malu.n = 0; continue; } x.malu.n = num(x.malu.n) + d * (x.malu.kiire && !/^(kiire|puutumatu|joogita)$/.test(g.k) ? 2 : 1);
    if (x.malu.n >= g.n) { x.malu.o++; x.malu.n = 0; delete x.malu.a; delete DD.kiire[x.id]; x.nimi = L.nimeta(x); x.hind = L.vaartus(x); markLeid(K, x); v.push({ ese: x, osa: x.malu.o }); }
  }
  return v;
};
/* Maast korjatud peremärk ja tooraine on kogu profiili omad. Juhtkood kutsub seda sündmuse 'korjas' peale; tagastab true, kui midagi lisandus. */
L.korjatud = (P, e) => {
  if (!P || !e) return false; const n = P2(Math.round(num(e.n)) || 1, 1, 999); let uus = false;
  const lisa = (kuhu, id) => { if (!P[kuhu] || typeof P[kuhu] !== 'object') P[kuhu] = {}; P[kuhu][id] = Math.max(0, num(P[kuhu][id])) + n; uus = true; };
  if (on(L.margid, e.mark)) lisa('marked', e.mark); if (on(L.tooraine, e.tooraine)) lisa('tooraine', e.tooraine); return uus;
};
/* Kõik maast kaasa, kui piirkonnast viiakse ära enne, kui mängija korjata jõudis (lõpp pärast Vana Päikest). maas = S.maas; mis kotti ei mahu, läheb aidakasti.
   Tagastab { ese: [kaasa saadud], maha: [ei mahtunud kuhugi], taaler }. */
L.kogu = (P, K, maas) => {
  const r = { ese: [], maha: [], taaler: 0 }; if (!P || !K || !Array.isArray(maas)) return r; const J = K.joogid && typeof K.joogid === 'object' ? K.joogid : (K.joogid = { elu: 0, vagi: 0 }), piir = (R.reeglid && R.reeglid.JOOKE) || 8;
  for (const m of maas.splice(0).sort((a, b) => num(b && b.ese && b.ese.h) - num(a && a.ese && a.ese.h))) {
    if (!m) continue; if (m.taaler > 0) { const n = Math.round(m.taaler); K.taaler = num(K.taaler) + n; r.taaler += n; } else if (m.jook === 'elu' || m.jook === 'vagi') J[m.jook] = Math.min(Math.max(piir, num(J[m.jook])), num(J[m.jook]) + 1); else if (m.mark || m.tooraine) L.korjatud(P, m);
    else if (m.ese && L.baasid[m.ese.b]) { if (L.kotti(K, m.ese)) { r.ese.push(m.ese); continue; } if (!Array.isArray(P.aidakast)) P.aidakast = []; const [w, h] = L.suurus(m.ese), p = koht(P.aidakast, 10, 12, w, h); if (p) { P.aidakast.push({ e: m.ese, x: p.x, y: p.y }); markLeid(K, m.ese); r.ese.push(m.ese); } else r.maha.push(m.ese); }
  }
  return r;
};
/* Mis on leitud (kõigi kangelaste peale; jääb profiili ka siis, kui kangelane kustutatakse) */
L.koodeks = P => {
  P.koodeks = P.koodeks && typeof P.koodeks === 'object' ? P.koodeks : {}; const C = P.koodeks.loot = P.koodeks.loot && typeof P.koodeks.loot === 'object' ? P.koodeks.loot : {}; for (const k of ['leitud', 'malestused', 'sidemed', 'taevad', 'needused', 'jaht', 'margid', 'nimed']) if (!C[k] || typeof C[k] !== 'object') C[k] = {};
  for (const K of P.kangelased || []) { for (const id in L.seitse) if (teabNime(K, id)) C.nimed[id] = 1; if (K && K.varustus) for (const p of PESAD) if (K.varustus[p]) markLeid(K, K.varustus[p]); if (K && Array.isArray(K.kott)) for (const q of K.kott) markLeid(K, q.e); const E = (K && K.edu) || {}; for (const k of ['leitud', 'malestused', 'sidemed', 'taevad', 'needused', 'jaht']) for (const id in E[k] || {}) C[k][id] = Math.max(num(C[k][id]), num(E[k][id])); } for (const id in P.marked || {}) if (P.marked[id] > 0) C.margid[id] = 1;
  // Päevasaare asjad ja kohad tulevad nimekirja siis, kui mõni kangelane on seal käinud või midagi sealset on leitud: enne loevad arvud ainult Loojasaart
  const paev = (P.kangelased || []).some(K => !!L.baasLahti && L.baasLahti(K)) || [[L.nimega, C.leitud], [L.tykid, C.leitud], [L.margid, C.margid], [L.sidemed, C.sidemed]].some(([T, c]) => Object.keys(T).some(id => T[id].saar === 2 && c[id])), lumi = (P.kangelased || []).some(K => K && K.edu && Object.keys(K.edu.kaidud || {}).some(L.lumes)) || Object.keys(L.nimega).some(id => L.nimega[id].saar === 3 && C.leitud[id]), mander = (P.kangelased || []).some(K => K && K.edu && Object.keys(K.edu.kaidud || {}).some(L.mandril)) || Object.keys(L.nimega).some(id => L.nimega[id].saar === 4 && C.leitud[id]), kellad = (P.kangelased || []).some(K => K && K.edu && Object.keys(K.edu.kaidud || {}).some(L.kellamaal)) || Object.keys(L.nimega).some(id => L.nimega[id].saar === 5 && C.leitud[id]), liiv = (P.kangelased || []).some(K => K && K.edu && Object.keys(K.edu.kaidud || {}).some(L.liivamaal)) || Object.keys(L.nimega).some(id => L.nimega[id].saar === 6 && C.leitud[id]), tuuled = (P.kangelased || []).some(K => K && K.edu && Object.keys(K.edu.kaidud || {}).some(L.tuulemaal)) || Object.keys(L.nimega).some(id => L.nimega[id].saar === 7 && C.leitud[id]), read = T => Object.keys(T).filter(id => !T[id].saar || (T[id].saar === 7 ? tuuled : T[id].saar === 6 ? liiv : T[id].saar === 5 ? kellad : T[id].saar === 4 ? mander : T[id].saar === 3 ? lumi : paev));
  const jaht = []; const pane = (id, nimi, boss) => { if ((!paev && L.paevaKohad && L.paevaKohad[id]) || (!lumi && L.lumeKohad && L.lumeKohad[id]) || (!mander && L.mandriKohad && L.mandriKohad[id]) || (!kellad && L.kellaKohad && L.kellaKohad[id]) || (!liiv && L.liivaKohad && L.liivaKohad[id]) || (!tuuled && L.tuuleKohad && L.tuuleKohad[id])) return; const n = num(C.jaht[id]), saak = Object.keys(L.nimega).filter(u => L.nimega[u].kust.includes(id)).map(u => ({ id: u, nimi: L.nimega[u].n, liik: L.LIIGID[L.baasid[L.nimega[u].b].liik].n, al: L.nimega[u].al, leitud: !!C.leitud[u] })); jaht.push({ id, nimi, boss, voidetud: n, teada: n > 0, saak }); };
  const nk = (R.lugu && R.lugu.nimegaKoletised) || {}, kohaNimi = {}; for (const n in L.NIMEGA_KOHT) if (nk[n]) kohaNimi[L.NIMEGA_KOHT[n]] = nk[n].nimi; for (const id in L.bossid) pane(id, L.bossid[id], 1); for (const id in L.lisakohad) pane(id, kohaNimi[id] || L.lisakohad[id], 0); for (const id in L.nimegaSaak) pane(id, (nk[id] && nk[id].nimi) || id, 0);
  const loe = (o, c) => Object.keys(o).filter(id => c[id]).length;
  return { nimega: read(L.nimega).map(id => ({ id, nimi: L.nimega[id].n, leitud: !!C.leitud[id], osi: num(C.malestused[id]) })), seitse: Object.keys(L.seitse).map(id => ({ id, nimi: num(C.malestused[id]) >= 3 || C.nimed[id] ? L.seitse[id].n : L.seitse[id].nimetu, leitud: !!C.leitud[id], osi: num(C.malestused[id]) })),
    komplektid: read(L.komplektid).filter(k => k !== 'seitse').map(k => ({ id: k, nimi: L.komplektid[k].n, lugu: L.komplektid[k].lugu, tykid: Object.keys(L.komplektid[k].tykid).map(t => ({ id: t, nimi: L.tykid[t].n, leitud: !!C.leitud[t] })) })),
    sidemed: read(L.sidemed).map(id => ({ id, nimi: L.sidemed[id].n, liik: L.SIDELIIGID[L.sidemed[id].liik], leitud: !!C.sidemed[id], talud: C.sidemed[id] ? L.sidemed[id].talud : null, miks: C.sidemed[id] ? L.sidemed[id].miks : null })), margid: read(L.margid).map(id => ({ id, nimi: L.margid[id].n, leitud: !!C.margid[id], n: num(P.marked && P.marked[id]) })), taevavaed: Object.keys(L.taevavaed).map(id => ({ id, nimi: L.taevavaed[id].n, leitud: !!C.taevad[id] })), jaht,
    kokku: { nimega: [loe(L.nimega, C.leitud), read(L.nimega).length], parandid: [loe(L.tykid, C.leitud), read(L.tykid).length], sidemed: [loe(L.sidemed, C.sidemed), read(L.sidemed).length], seitse: [loe(L.seitse, C.leitud), 7] } };
};

/* ================= Langetus ================= */
/* Sagedused: ese = võimalus, et tavaline vastane midagi pillab; h: haruldused [harilik, kirjatud, vägev, pärand, nimega, taevaraud] */
L.SAGEDUS = {
  tavaline: { ese: .05, taaler: .27, jook: .06, mark: .001, too: .003, h: [38, 47.5, 12, 1.2, .8, .03] },
  eliit: { h: [0, 73, 23, 2.4, 1.2, .05] }, nimega: { h: [0, 34, 55, 6.5, 4.5, .3] }, boss: { h: [0, 24, 59, 9, 6.5, .6] }, kirst: { h: [30, 51, 16.5, 1.4, .5, .02] }, suur: { h: [0, 51, 41, 5.5, 2.4, .15] }
};
/* Alguses kukub esemeid harvem (iga tase teeb niikuinii kõik uueks), hiljem sagedamini */
L.TASEKASV = t => R.piira(.4 + .03 * t, .4, 1.9);
L.TAALER = t => 2.4 + .62 * t + .012 * t * t;                       // keskmine kuhi
const onn = K => { const E = edu(K); return E.onn && typeof E.onn === 'object' ? E.onn : (E.onn = { n4: 0, n2: 0, leide: 0, naelu: 0 }); };
/* leid (%) kahaneva kasuga: 100% → +67%, 300% → +120% */
L.leiuKordaja = leid => { leid = Math.max(-90, num(leid)); return leid < 0 ? 1 + leid / 100 : 1 + leid * 2 / (leid + 200) ; };
const valiHaruldus = (rnd, h, k, abi, t) => { const w = h.slice(), g = R.piira(.6 + .022 * t, .6, 1.7); w[2] *= k * abi.v * g; w[3] *= k * abi.n * g; w[4] *= k * abi.n; w[5] *= k * g; let s = 0; for (const x of w) s += x; let r = rnd() * s; for (let i = 0; i < 6; i++) { r -= w[i]; if (r < 0) return i; } return 1; };
/* Kui palju ese kangelast praegu parandaks (tundmatu loeb nii, nagu oleks tuntud) */
const kohane = (K, e) => { const l = L.LIIGID[L.liik(e)]; if ((l.klass && l.klass !== K.klass) || L.nouTase(e, K) > num(K.tase) + 1) return -1; const x = Object.assign({}, e); delete x.tundmatu; if (L.nouTase(x, K) > num(K.tase)) x.t = Math.max(1, num(K.tase)); const p = L.parimPesa(K, x), v = K.varustus[p]; return L.hinnang(K, x, p) - (v && (v.u || v.tv) ? .08 : 0); };
/* Üks ese vastaselt või kirstust */
const yksEse = (o, h, allikas, vahim) => {
  const { rnd, K } = o, klass = K ? K.klass : null, tark = rnd() < .65, tase = P2(o.tase + rnd.kaal([[20, -1], [50, 0], [24, 1], [6, 2]]) + num(allikas && allikas.lisa), 1, L.T_MAX), S = K ? onn(K) : { n4: 0, n2: 0 };
  const abi = { v: 1 + Math.max(0, num(S.n2) - 45) / 30, n: 1 + Math.max(0, num(S.n4) - 260) / 160 }; let r = valiHaruldus(rnd, h, L.leiuKordaja(o.leid) * (1 + .35 * num(o.raskus)), abi, tase); if (vahim !== undefined && r < vahim) r = vahim;
  if (K && L.kannab(K, 'hobunael')) { S.naelu = num(S.naelu) + 1; const u = PESAD.map(p => K.varustus[p]).find(e => e && e.u === 'hobunael'), n = L.nimega.hobunael.p[(u ? osaNr(u) : 1) - 1][0]; if (S.naelu >= n) { S.naelu = 0; r = Math.min(5, r + 1); if (r === 3 && rnd() < .5) r = 4; } }
  const kuld = r >= 1 && r <= 4 && !!L.paevasaarel && L.paevasaarel(K) && rnd() < KULLAOSA;
  const kl = tark ? klass : rnd.vali(KLASSID); let e = null;
  if (r === 4 || r === 5) { const u = r === 5 && rnd() < .4 ? null : valiNimega(rnd, tase, klass, null, allikas, K); e = u ? L.tee({ u, h: r, tase, K, klass: kl, rnd, kuld }) : L.tee({ h: r === 5 ? 5 : 2, tase, K, klass: kl, rnd, kuld, liik: L.valiLiik(rnd, kl, K) }); if (r === 5 && !u) { /* vägev taevarauast */ } }
  else if (r === 3) { const u = valiTykk(rnd, tase, klass, null, K); e = u ? L.tee({ u, h: 3, tase, K, klass: kl, rnd, kuld }) : L.tee({ h: 2, tase, K, klass: kl, rnd, kuld, liik: L.valiLiik(rnd, kl, K) }); }
  else {
    e = L.tee({ h: r, tase, klass: kl, K: null, kus: K, rnd, kuld, liik: L.valiLiik(rnd, kl, tark ? K : null, tark ? 1 : 2.2) });
    // pikalt pole midagi paremat leitud: esemest tehakse mitu ja maha kukub see, mis kangelasele kõige rohkem sobib
    if (K && r >= 1 && tark && num(S.np) > 80) { let hea = kohane(K, e); for (let i = Math.min(6, 1 + Math.floor((S.np - 80) / 25)); i > 0; i--) { const x = L.tee({ h: r, tase, klass, K: null, kus: K, rnd, kuld, liik: L.valiLiik(rnd, klass, K) }), v = kohane(K, x); if (v > hea) { hea = v; e = x; } } }
  }
  if (K && e.h >= 1 && kohane(K, e) > .015) S.np = 0;
  if (K && e) { const sobiv = !L.LIIGID[L.liik(e)].klass || L.LIIGID[L.liik(e)].klass === klass; if (e.h >= 4) S.n4 = 0; if (e.h >= 3 || (e.h === 2 && sobiv)) S.n2 = 0; } return e;
};
/* Kangelase päris esimene suur kirst: vägev ese, mis sobib talle kohe ja on praegusest selgelt parem (tuntud, et arvud oleksid kohe näha) */
const esmaleid = q => { const K = q.K, t = P2(Math.min(q.tase, num(K.tase) + 2), 1, L.T_MAX); let hea = null, parim = -9; for (let i = 0; i < 7; i++) { const e = L.tee({ h: 2, tase: t, klass: K.klass, kus: K, rnd: q.rnd, liik: L.valiLiik(q.rnd, K.klass, K), tundmatu: 0, neetud: false }), v = kohane(K, e); if (v > parim) { parim = v; hea = e; } } onn(K).n2 = 0; onn(K).np = 0; return hea; };
/* Taseme leid (1.48): iga uue taseme järel annab esimene vastane kindlasti ühe vägeva eseme, mis sobib kangelasele ja läheb kõige kehvemasse pessa. onn.tl on tase, mille leid on juba käes; kes on tõusnud mitu taset korraga, saab ühe. Vana kangelane alustab oma praegusest tasemest. */
L.tasemeleid = (K, rnd) => {
  const S = onn(K), T = num(K.tase) || 1; if (!S.tl || S.tl > T) S.tl = T; if (S.tl >= T) return null; S.tl = T; let hea = null, parim = -9; for (let i = 0; i < 3; i++) { const e = L.tee({ h: 2, tase: P2(T, 1, L.T_MAX), klass: K.klass, kus: K, rnd, liik: L.valiLiik(rnd, K.klass, K), tundmatu: 0, neetud: false }), v = kohane(K, e); if (v > parim) { parim = v; hea = e; } } S.n2 = 0; if (parim > .015) S.np = 0; return hea;
};
const valiMark = (rnd, tase, K) => rnd.kaal(Object.keys(L.margid).map(id => [L.margid[id].w * (tase < 8 && (id === 'tuhja' || id === 'koidu') ? .3 : 1) * saareKaal(L.margid[id], K, id), id]).filter(q => q[0] > 0));
L.valiMark = valiMark;
const jookVaja = (K, l) => (K && K.joogid && num(K.joogid[l]) >= 5 ? .35 : K && K.joogid && num(K.joogid[l]) <= 1 ? 1.7 : 1);
L.langetus = o => {
  const v = [], rnd = o.rnd || juhuRnd(), K = o.K || null, F = L.SAGEDUS, t = P2(Math.round(num(o.tase) || 1), 1, 99), bossId = o.boss ? (typeof o.boss === 'string' ? o.boss : o.t) : null, eliit = num(o.eliit), q = { rnd, K, tase: Math.min(t, L.T_MAX), leid: o.leid !== undefined ? o.leid : 0, raskus: o.raskus }; const ala = K && K.edu && K.edu.ala;
  const allikas = { t: o.t, boss: bossId, koht: eliit === 3 ? nimegaKoht(o, ala) : null, lisa: bossId ? 1 : eliit === 3 ? 1 : 0 }; if (K) { const S = onn(K); S.n4 = num(S.n4) + 1; S.n2 = num(S.n2) + 1; S.np = num(S.np) + 1; S.kokku = num(S.kokku) + 1; }
  if (bossId) {
    const esimene = K && !(enda(K).bossid && enda(K).bossid[bossId]) && !num(onn(K)['b_' + bossId]); if (K) onn(K)['b_' + bossId] = num(onn(K)['b_' + bossId]) + 1; if (esimene) { const u = valiNimega(rnd, Math.max(t + 1, 6), K.klass, null, allikas, K); if (u) { v.push(L.tee({ u, h: bossId === 'vanapaike' ? 5 : 4, tase: t + 1, K, klass: K.klass, rnd })); onn(K).n4 = 0; } }          // Vana Päike annab esimesel korral kindlasti taevaraua eseme
    v.push(yksEse(q, F.boss.h, allikas, 2)); for (let i = 0; i < 3; i++) v.push(yksEse(q, F.boss.h, allikas)); for (let i = 0; i < 4; i++) v.push({ taaler: Math.round(L.TAALER(t) * rnd.v(1.6, 3)) }); v.push({ jook: 'elu' }, { jook: rnd() < .5 ? 'elu' : 'vagi' }, { mark: valiMark(rnd, t, K) }, { tooraine: 'hing', n: 1 }); if (rnd() < (esimene ? 1 : .22) && t >= 13) v.push({ tooraine: 'taevas', n: 1 }); return v.filter(Boolean);
  }
  if (eliit === 3) { const S = K ? onn(K) : {}, id = 'n_' + (o.nid || allikas.koht || o.t), esimene = K && !S[id]; if (K) S[id] = 1; v.push(yksEse(q, F.nimega.h, allikas, 2)); if (esimene && rnd() < .15) { const u = valiNimega(rnd, t + 1, K.klass, null, allikas, K); if (u) { v.push(L.tee({ u, h: 4, tase: t + 1, K, klass: K.klass, rnd })); S.n4 = 0; } } v.push(yksEse(q, F.eliit.h, allikas)); for (let i = 0; i < 2; i++) v.push({ taaler: Math.round(L.TAALER(t) * rnd.v(1.4, 2.4)) }); if (rnd() < (esimene ? .5 : .2)) v.push({ mark: valiMark(rnd, t, K) }); if (rnd() < .2) v.push({ tooraine: 'hing', n: 1 }); if (rnd() < .6) v.push({ jook: 'elu' }); return v.filter(Boolean); }
  if (eliit) { const n = eliit > 1 ? 2 : 1; v.push(yksEse(q, F.eliit.h, allikas, 1)); if (rnd() < (n > 1 ? .6 : .15) * Math.min(1, L.TASEKASV(t) + .1)) v.push(yksEse(q, F.eliit.h, allikas)); v.push({ taaler: Math.round(L.TAALER(t) * rnd.v(1, 2)) }); if (rnd() < .02 * n) v.push({ mark: valiMark(rnd, t, K) }); if (rnd() < .2) v.push({ tooraine: rnd() < .6 ? 'raud' : 'kiri', n: 1 }); if (rnd() < .3) v.push({ jook: rnd() < .7 ? 'elu' : 'vagi' }); return v.filter(Boolean); }
  const f = F.tavaline; if (rnd() < f.ese * L.TASEKASV(t)) v.push(yksEse(q, f.h, allikas)); if (rnd() < f.taaler) v.push({ taaler: Math.max(1, Math.round(L.TAALER(t) * rnd.v(.6, 1.4))) }); { const l = rnd() < .68 ? 'elu' : 'vagi'; if (rnd() < f.jook * jookVaja(K, l)) v.push({ jook: l }); } if (rnd() < f.mark) v.push({ mark: valiMark(rnd, t, K) }); if (rnd() < f.too) v.push({ tooraine: rnd() < .55 ? 'raud' : 'kiri', n: 1 }); return v.filter(Boolean);
};
/* Nimega koletise saak: tema enda nimekiri, lisakoha nimekiri või (tundmatu nime puhul) alati sama koha oma */
const nimegaKoht = (o, ala) => { if (o.nid && o.t === 'kirstuvalvaja') return L.VALVAJA_KUSTAS; if (o.nid && L.NIMEGA_KOHT[o.nid]) return L.NIMEGA_KOHT[o.nid]; if (o.nid && L.nimegaSaak[o.nid]) return o.nid; if (ala && L.lisakohad[ala]) return ala; const k = L.nimegaVanad || Object.keys(L.nimegaSaak), s = o.nid || o.nimi || o.t; return s ? k[R.rasi(String(s)) % k.length] : null; };
L.nimegaKoht = nimegaKoht;
L.kirst = o => {
  const v = [], rnd = o.rnd || juhuRnd(), K = o.K || null, t = P2(Math.round(num(o.tase) || 1), 1, 99), suur = o.liik === 'kirst_suur', h = suur ? L.SAGEDUS.suur.h : L.SAGEDUS.kirst.h, q = { rnd, K, tase: Math.min(t, L.T_MAX), leid: o.leid !== undefined ? o.leid : 0, raskus: o.raskus };
  const esmane = suur && K && !num(onn(K).suuri); if (suur && K) onn(K).suuri = num(onn(K).suuri) + 1;
  if (suur) { v.push(esmane ? esmaleid(q) : yksEse(q, h, { lisa: 1 }, rnd() < .5 ? 2 : 1), yksEse(q, h, {}, 1)); v.push({ taaler: Math.round(L.TAALER(t) * rnd.v(2, 3.5)) }, { taaler: Math.round(L.TAALER(t) * rnd.v(1, 2)) }); if (rnd() < .22) v.push({ mark: valiMark(rnd, t, K) }); if (rnd() < .3) v.push({ tooraine: rnd() < .85 ? 'kiri' : 'hing', n: 1 }); } else { if (rnd() < .85 * Math.min(1, L.TASEKASV(t) + .15)) v.push(yksEse(q, h, {})); v.push({ taaler: Math.round(L.TAALER(t) * rnd.v(1, 2.2)) }); if (rnd() < .05) v.push({ mark: valiMark(rnd, t, K) }); if (rnd() < .2) v.push({ tooraine: rnd() < .5 ? 'raud' : 'kiri', n: 1 }); }
  if (rnd() < .4) v.push({ jook: rnd() < .7 ? 'elu' : 'vagi' }); return v.filter(Boolean);
};

/* ================= Salvestuse kontroll ================= */
const puhasNimi = s => typeof s === 'string' && s.length <= 60 && /^[A-Za-zÕÄÖÜŠŽõäöüšž’ \-]+$/.test(s);
const modOk = (m, t) => {
  if (!Array.isArray(m) || !on(R.MOD, m[0])) return null; const id = m[0], a = v => typeof v === 'number' && isFinite(v);
  if (id === 'eri') { if (!on(R.eri, m[1])) return null; return ['eri', m[1]].concat(m.slice(2, 8).map(x => R.arv(x, -1000, 100000, 0))); }
  if (id === 'oskm') { if (!L.oskuseKlass[m[1]] || !L.SKAALA_OSKM[m[2]] || !a(m[3])) return null; const x = Math.abs(L.skaalaOskm(m[2], 60)) * 2.6; return ['oskm', m[1], m[2], P2(Math.round(m[3]), -x, m[2] === 'lask' || m[2] === 'korda' ? 3 : x)]; }
  if (id === 'osk') return L.oskuseKlass[m[2]] && a(m[1]) ? ['osk', P2(Math.round(m[1]), 1, 6), m[2]] : null; if (id === 'haru') { for (const k in L.OSKUSED) if (L.OSKUSED[k][m[2]]) return a(m[1]) ? ['haru', P2(Math.round(m[1]), 1, 4), m[2]] : null; return null; }
  if (!a(m[1])) return null; const x = id === 'labi' ? 60 : Math.max(TAIS[id] ? 3 : 0, Math.abs(L.skaala(id, Math.max(t || 1, 12))) * 4.2 + 2, id === 'jook' || id === 'vmyrk' || id === 'kiirus' ? 90 : 0); if (VAHK[id]) return a(m[2]) ? [id, P2(m[1], 0, x), P2(m[2], P2(m[1], 0, x), x * 2)] : null; return [id, P2(m[1], -x, x)];
};
L.kontrolli = e => {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null; const u = typeof e.u === 'string' ? uAndmed(e.u) : null, tk = typeof e.tk === 'string' ? L.tykid[e.tk] : null; if (e.u && !u) return null; if (e.tk && !tk) return null; if (!on(L.baasid, e.b)) { if (u) e.b = u.b; else if (tk) e.b = tk.b; else return null; }
  const t = Math.round(R.arv(e.t, 1, L.T_MAX, 1)), n = { id: typeof e.id === 'string' && /^[\w-]{2,40}$/.test(e.id) ? e.id : uusId(juhuRnd()), b: u ? u.b : tk ? tk.b : e.b, h: Math.round(R.arv(e.h, 0, 5, 0)), t, om: [], ki: [], pesad: [] }; if (u) { n.u = u.id; if (n.h < 4) n.h = 4; if (u.seitse) n.kp = 'seitse'; } else if (tk) { n.tk = tk.id; n.kp = tk.kp; n.h = n.h === 5 ? 5 : 3; } else if (n.h === 3 || n.h === 4) n.h = 2;
  const om = Array.isArray(e.om) ? e.om : [], ki = Array.isArray(e.ki) ? e.ki : [], tl = Math.max(t, Math.round(R.arv(e.nou, 0, 50, 0)) + 2); for (let i = 0; i < Math.min(om.length, 16); i++) { const m = modOk(om[i], tl), k = typeof ki[i] === 'string' && L.kirjad[ki[i]] ? ki[i] : 0; if (m && m[0] !== 'eri') { n.om.push(m); n.ki.push(k); } }
  const b = L.baasid[n.b], l = L.LIIGID[b.liik]; if (e.b === 'long' && !n.om.length) return null;
  if (u && !u.seitse && !u.kasvab && n.om.length < u.m.length) { n.om = u.m.map(m => teeMod(m, t, 1, null, null, L.baasid[n.b].liik)); n.ki = n.om.map(() => 0); } if (tk && n.om.length < tk.m.length) { n.om = tk.m.map(m => teeMod(m, t, 1, null, null, L.baasid[n.b].liik)); n.ki = n.om.map(() => 0); }
  if (!(u && (u.seitse || u.kasvab))) { const d = kahjuArv(b, t, 1); if (d) { const x = Array.isArray(e.d) ? e.d : d, a = R.arv(x[0], d[0] * .9, d[0] * 1.3, d[0]); n.d = [a, R.arv(x[1], Math.max(a + 1, d[1] * .9), d[1] * 1.3 + 1, d[1])]; } const k = kaitseArv(b, t, 1); if (k) n.k = Math.round(R.arv(e.k, k * .9 - 1, k * 1.3 + 1, k)); }
  if (Array.isArray(e.pesad)) n.pesad = e.pesad.slice(0, l.om).map(x => (typeof x === 'string' && L.margid[x] ? x : null)); const s = n.pesad.filter(Boolean).length > 1 && L.leiaSide(n.pesad.filter(Boolean)); if (s) n.side = s.id;
  if (n.h === 5) n.tv = L.taevavaed[e.tv] ? e.tv : Object.keys(L.taevavaed)[R.rasi(n.id) % Object.keys(L.taevavaed).length]; if (u) { const m = e.malu && typeof e.malu === 'object' ? e.malu : {}; n.malu = { n: R.arv(m.n, 0, 1e7, 0), o: Math.round(R.arv(m.o, e.tundmatu ? 0 : 1, 3, e.tundmatu ? 0 : 1)) }; if (Array.isArray(m.a)) n.malu.a = m.a.filter(x => typeof x === 'string').slice(0, 40); if (m.kiire) n.malu.kiire = 1; if (m.nimi && u.seitse && n.malu.o < 3) n.malu.nimi = 1; }
  if (Array.isArray(e.neetud)) { const v = e.neetud.slice(0, 8).map(m => modOk(m, t)).filter(Boolean); if (v.length) { n.neetud = v; if (L.needused[e.nid]) { n.nid = e.nid; n.neetudHea = Math.round(R.arv(e.neetudHea, 0, v.length, Math.min(v.length, L.needused[e.nid].hea.length))); } } }
  if (Array.isArray(e.kandja) && L.KANDJAD.includes(e.kandja[0]) && L.margid[e.kandja[1]]) n.kandja = [e.kandja[0], e.kandja[1]]; if (e.karast === 1 || e.karast === -1) n.karast = e.karast; if (e.tundmatu) { n.tundmatu = 1; if (e.tn) n.tn = Math.floor(R.arv(e.tn, 0, TUNDMATU_N - 1, 0)); } if (e.algne) n.algne = 1; if (e.lukus) n.lukus = 1; if (e.relvast) n.relvast = 1; if (e.nou) n.nou = Math.round(R.arv(e.nou, 1, 50, 1)); if (typeof e.kootud === 'string' && L.kirjad[e.kootud]) n.kootud = e.kootud; if (e.koo) n.koo = Math.round(R.arv(e.koo, 0, 99, 0)); if (e.taien) n.taien = Math.round(R.arv(e.taien, 0, 99, 0)); if (e.lisatud) n.lisatud = Math.round(R.arv(e.lisatud, 0, 9, 0));
  if (e.valik && Array.isArray(e.valik.v) && typeof e.valik.ki === 'string' && n.ki.includes(e.valik.ki)) { const v = e.valik.v.filter(q => q && L.kirjad[q.ki] && Array.isArray(q.m)).map(q => ({ ki: q.ki, m: q.m.map(m => modOk(m, t)).filter(Boolean) })).filter(q => q.m.length).slice(0, 3); if (v.length) n.valik = { ki: e.valik.ki, v }; }
  if (e.kuld || (u && u.kuld)) kullaks(n);
  if (n.h === 1 && !L.kirju(n) && e.b !== 'long') n.h = 0; if (n.h === 2 || n.h === 5) { if (puhasNimi(e.nimi)) n.nimi = e.nimi; } n.nimi = L.nimeta(n); n.hind = L.vaartus(n); return n;
};
/* yle: siia lähevad esemed, mis ruutudesse ei mahu */
const kontrolliRuudustik = (list, W, H, nahtud, yle) => {
  const v = [], tagavara = []; for (const q of Array.isArray(list) ? list : []) { const e = L.kontrolli(q && q.e); if (!e || nahtud[e.id]) continue; nahtud[e.id] = 1; const [w, h] = L.suurus(e), x = Math.floor(R.arv(q.x, 0, W, -1)), y = Math.floor(R.arv(q.y, 0, H, -1)); if (mahub(v, W, H, w, h, x, y)) v.push({ e, x, y }); else tagavara.push(e); }
  for (const e of tagavara) { const [w, h] = L.suurus(e), p = koht(v, W, H, w, h); if (p) v.push({ e, x: p.x, y: p.y }); else if (yle) yle.push(e); } return v;
};
/* Aidakasti ootel esemed (kahe seadme aidakast sai kokku ja kõik ei mahtunud) lähevad kasti kohe, kui ruumi on. Tagastab, mitu läks. */
L.ootelt = P => { const enne = Array.isArray(P.ootel) ? P.ootel : []; if (!Array.isArray(P.aidakast)) P.aidakast = []; P.ootel = enne.filter(e => { const [w, h] = L.suurus(e), p = koht(P.aidakast, 10, 12, w, h); if (p) P.aidakast.push({ e, x: p.x, y: p.y }); return !p; }).slice(0, 60); return enne.length - P.ootel.length; };
/* Kangelase esemed korda: vigased parandatakse või visatakse ära, korduvad jäävad ühekordseks */
L.kontrolliK = (K, nahtud, yle) => {
  if (!K || typeof K !== 'object') return K; nahtud = nahtud || {}; const W = K.varustus && typeof K.varustus === 'object' ? K.varustus : {}, v = {}; for (const p of ['pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2', 'relv', 'vasak']) { let e = L.kontrolli(W[p]); if (e && (nahtud[e.id] || !L.pesad(e).includes(p) || (L.LIIGID[L.liik(e)].klass && L.LIIGID[L.liik(e)].klass !== K.klass))) e = null; if (e) nahtud[e.id] = 1; v[p] = e; } if (v.relv && v.vasak && L.kaheKae(v.relv)) { v.vasak = null; }
  K.varustus = v; K.kott = kontrolliRuudustik(K.kott, 10, 6, nahtud, yle); K.taaler = Math.floor(R.arv(K.taaler, 0, 1e9, 0)); const E = edu(K); if (E.onn && typeof E.onn !== 'object') delete E.onn; if (Array.isArray(E.myydud)) E.myydud = E.myydud.map(L.kontrolli).filter(e => e && !nahtud[e.id]).slice(-L.MYYDUID); else delete E.myydud; for (const k in E) if (/^pood_/.test(k) && E[k] && Array.isArray(E[k].kaup)) E[k].kaup = E[k].kaup.filter(q => q && (!q.e || (q.e = L.kontrolli(q.e)))); for (const k of ['leitud', 'malestused', 'sidemed', 'taevad', 'needused', 'jaht']) if (E[k] !== undefined && (typeof E[k] !== 'object' || E[k] === null || Array.isArray(E[k]))) E[k] = {}; return K;
};
L.kontrolliP = P => {
  if (!P || typeof P !== 'object') return P; const nahtud = {}, yle = []; for (const K of Array.isArray(P.kangelased) ? P.kangelased : []) L.kontrolliK(K, nahtud, yle); P.aidakast = kontrolliRuudustik(P.aidakast, 10, 12, nahtud, yle);
  P.ootel = (Array.isArray(P.ootel) ? P.ootel : []).map(L.kontrolli).filter(e => e && !nahtud[e.id] && (nahtud[e.id] = 1)).concat(yle); L.ootelt(P); const m = {}; for (const id in P.marked && typeof P.marked === 'object' ? P.marked : {}) if (L.margid[id]) { const n = Math.floor(R.arv(P.marked[id], 0, 999, 0)); if (n > 0) m[id] = n; } P.marked = m; const t = P.tooraine && typeof P.tooraine === 'object' ? P.tooraine : {}; P.tooraine = {}; for (const id in L.tooraine) P.tooraine[id] = Math.floor(R.arv(t[id], 0, 9999, 0)); return P;
};
/* ---------- Varu vana lehe vastu ----------
   Vana leht (kuni 1.28) viskab lugedes ära esemed ja märgid, mida ta ei tunne. Sellepärast on Päevasaare asjad salvestuses ka väljal seaded.varu: seadeid hoiab vana leht muutmata alles (kontole need ei lähe).
   L.varu(P) → välja sisu; L.varust(P, v) paneb puuduvad asjad oma kohale tagasi (enne kontrolli) ja tagastab nende arvu.
   Leht 1.29 (salvestuse kood 2) kirjutab välja varu ise uuesti, ilma 7. peatüki asjadeta. Need (kirje väli kood: 3) on sellepärast ka väljal seaded.varu3: L.varu(P, 2) ja L.varust(P, v, 2) puudutavad ainult asju, mida kood 2 ei tunne. Samamoodi hoiab seaded.varu4 8. peatüki asju lehe 1.31–1.34 (kood 3) seaded.varu5 9. peatüki asju lehe 1.35–1.37 (kood 4) eest ja seaded.varu6 10. peatüki asju lehe 1.38–1.46 (kood 5) eest, seaded.varu7 11. peatüki asju lehe 1.47–1.48 (kood 6) eest, seaded.varu8 12. peatüki asju lehe 1.49–1.50 (kood 7) eest, seaded.varu9 13. peatüki asju lehe 1.51 (kood 8) eest. */
const saar2 = (T, id, kood) => !!id && (T[id] || {}).saar > 1 && ((T[id].kood || 2) > (kood || 0)), voorad = kood => e => !!e && (saar2(L.baasid, e.b, kood) || saar2(L.nimega, e.u, kood) || saar2(L.tykid, e.tk, kood));
L.varu = (P, kood) => { const k = {}, m = {}, vooras = voorad(kood); for (const K of P.kangelased) { const s = {}; for (const p in K.varustus) if (vooras(K.varustus[p])) s[p] = K.varustus[p]; k[K.id] = { s, kott: K.kott.filter(q => vooras(q.e)), hoiul: ((K.edu || {}).hoiul || []).filter(vooras) }; } for (const id in P.marked) if (saar2(L.margid, id, kood)) m[id] = P.marked[id]; return { k, kast: P.aidakast.filter(q => vooras(q.e)), ootel: P.ootel.filter(vooras), m }; };
L.varust = (P, v, kood) => {
  if (!v || typeof v !== 'object') return 0; const vooras = voorad(kood), on2 = new Set(), arr = a => (Array.isArray(a) ? a : []), E = K => arr((K.edu || {}).hoiul); for (const K of P.kangelased) for (const e of Object.values(K.varustus || {}).concat(arr(K.kott).map(q => q && q.e), E(K))) if (e) on2.add(e.id); for (const e of arr(P.aidakast).map(q => q && q.e).concat(arr(P.ootel))) if (e) on2.add(e.id);
  let n = 0; const uus = e => (vooras(e) && !on2.has(e.id) ? (on2.add(e.id), ++n) : 0);
  for (const K of P.kangelased) { const x = (v.k || {})[K.id]; if (!x) continue; for (const p in x.s) if (uus(x.s[p])) { if (K.varustus && !K.varustus[p]) K.varustus[p] = x.s[p]; else P.ootel.push(x.s[p]); } for (const q of arr(x.kott)) if (uus(q.e)) K.kott.push(q); for (const e of arr(x.hoiul)) if (uus(e)) P.ootel.push(e); }
  for (const q of arr(v.kast)) if (uus(q.e)) P.aidakast.push(q); for (const e of arr(v.ootel)) if (uus(e)) P.ootel.push(e); for (const id in v.m) if (saar2(L.margid, id, kood) && !(P.marked[id] > 0)) { P.marked[id] = v.m[id]; n++; } return n;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
