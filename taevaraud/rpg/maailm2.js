'use strict';
/* Taevaraud, teise saare (Päevasaar) alad, nimega kohad, ilm, heli, koletised alade kaupa ja teede pikkused.
   Paariline on maailm.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Laetakse pärast faile maailm-asustus.js ja maailm-kyla.js; ehitajad on failides maailm2-sadam.js, maailm2-valjas.js ja maailm2-sees.js.

   Uued väljad ala andmetes (M.tee tulemus), mida teised loevad:
     ala.suurvari   Uint8Array(w · h), 1 = panga, torni või rehe suur vari: seal sul oma varju ei ole (mootor teeb maa tumedaks, R.vari.on loeb reeglit)
     ala.riba       { x, y, suund, l, w } rehealuse valgusriba: algab idaväravast (x, y), suund on see, kuhu valgus langeb. Pillimees ribast ei lahku
     ala.varjud     [{ x, y, kunst, suund, m }] varjud ilma omanikuta (suund radiaanides): keegi seisis siin esimesel õhtul. Ainult pilt
     ala.tornid     [{ x0, y0, x1, y1 }] müürist kokku pandud torn: mootor laseb ta madalaks korraga ja ainult siis, kui kangelane on ise tema taga (muidu läheksid nurgad tükkhaaval, nagu toa seinad)
     ala.lavastus   (S, dt) => {}: väike ajakava alal (ülesõit, hanerida, loo jäljed kail); sim.js kutsub seda igal sammul
     ala.asjad[].vari 1 = sama pildi teine eksemplar loo asja all, ainult varju pärast (V2.valmis) */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {};
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };      // olemasolevat kirjet ei muudeta kunagi

/* ---------- Alad ----------
   Väljad on kirjas failis maailm.js. Ülesõidul välja kaart ei ole: seda paika kaardil ega loendites ei näidata ja tagasi sinna ei saa.
   Tee läheb valgusele vastu: kaardil itta, ekraanil üles paremale. Linnupank, Kadakavälja neljas naaber, tuleb järgmise peatükiga; seni on pangatee kinni. */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, saar: 2, peatykk: 6, tase, sees: 0, teekivi: 1, naabrid, kui: { on: ['lopp'] } }, kaart ? { kaart } : null, v);
lisa(M.alad = M.alad || {}, {
  ylesoit:    A('Öö ja päeva vahel', 'Siin on meres sirge joon.', [38, 38], null, [], { teekivi: 0 }),
  sadam:      A('Õhtu sadam', 'Saarel on ainult üks õhtu ja see on sadama nimi.', [38, 38], [14, 60], ['kyla', 'kadakavali'], { rahulik: 1 }),
  kadakavali: A('Kadakaväli', 'Siin on rohkem varje kui kadakaid.', [38, 39], [31, 56], ['sadam', 'uustalu', 'tuletorn']),
  tuletorn:   A('Tuletorn', 'Tuli süüdatakse siis, kui pimedaks läheb.', [39, 40], [22, 39], ['kadakavali'], { teekivi: 0, lisa: 1 }),
  uustalu:    A('Uustalu', 'Kõik on kutsutud. Keegi ei taha esimesena koju minna.', [40, 42], [45, 67], ['kadakavali', 'ollekelder'], { boss: 'pillimees' }),
  ollekelder: A('Õllekelder', 'Kõnest on jäänud ainult lõpusõnad.', [40, 41], [51, 77], ['uustalu'], { teekivi: 0, lisa: 1, sees: 1 })
});

/* ---------- Kohad ---------- */
lisa(M.kohad = M.kohad || {}, {
  ylesoit: {
    serv: { n: 'Päeva serv', t: 'Vesi on siin kahte värvi. Vahe on sirge.' }
  },
  sadam: {
    kai: { n: 'Kai', t: 'Kai ots ulatub varjust välja. Seal seistakse järjekorras ja vaadatakse maha.' },
    paat: { n: 'Pulmapaat', t: 'Aerud tilguvad. Nii tilkusid need ka siis, kui paat maikuus teele läks.' },
    korts: { n: 'Proua kõrts', t: 'Akna ees on lina ja lina ees on kapp. Kõik istuvad seljaga kapi poole.' },
    sepikoda: { n: 'Oti sepikoda', t: 'Ott taob ümber pööratud laeva all. Kõige suurema konksu küljes ei ripu midagi.' },
    kirst: { n: 'Hilja veimekirst', t: 'Kui siit vöö ära võtta, on kirst ikka ääreni täis.' },
    ravi: { n: 'Ingeli maja', t: 'Põrandal on kriidijoon. Võõras vari ei tohi sellest üle minna.' },
    serv: { n: 'Varju serv', t: 'Paekalda vari lõpeb siin. Serv on sirge ja lapsed sellest üle ei astu.' }
  },
  kadakavali: {
    algus: { n: 'Päeva algus', t: 'Siit algab valgus. Ühel jalal on veel jahe, teisel juba palav.' },
    varjud: { n: 'Peremeheta varjud', t: 'Kadakaid on siin kakskümmend. Varje on kolmkümmend üks.' },
    kell: { n: 'Päikesekell', t: 'Vari on peaaegu kuue peal. Peaaegu on see olnud neljandat aastat.' },
    kool: { n: 'Kool lageda taeva all', t: 'Tahvlil on kodutöö. Koju ei ole veel kedagi lubatud.' },
    karjus: { n: 'Lambatara', t: 'Karjus hakkas lambaid lugema, et uni tuleks. Ta loeb ikka veel.' },
    niitja: { n: 'Pooleli kaar', t: 'Vikat käib. Rohi niitja selja taga on jälle püsti.' },
    pesa: { n: 'Pesa kadakas', t: 'Lind istub munade peal neljandat kevadet. Ta ei tea, mida ta valesti teeb.', saladus: 1 }
  },
  tuletorn: {
    torn: { n: 'Tuletorn', t: 'Torn on seest täis kivi. Vahil ei ole mujale minna kui üles.' },
    vari: { n: 'Torni vari', t: 'Saare kõige pikem vari. Siin istuvad need, kellel oma vari on mujal.' }
  },
  uustalu: {
    varav: { n: 'Kaskedega värav', t: 'Kased toodi metsast kolm aastat tagasi. Lehed on värsked.' },
    vankrid: { n: 'Külaliste vankrid', t: 'Hobused on rakkes. Iga külaline lubas minna pärast järgmist lugu.' },
    laud: { n: 'Pikk laud', t: 'Iga taldriku kõrval on müts. Nii hoitakse kohta, kui minnakse korraks tantsima.' },
    plats: { n: 'Tantsuplats', t: 'Kõigi kingad on nagu uued. Keegi ei taha neid jalast võtta ja vaadata.' },
    ait: { n: 'Pruudi ait', t: 'Tanu on varnas ja nõel on sees. Pruut läks korraks õue hingama.' },
    kolle: { n: 'Rehe kolle', t: 'Tuhahoidja istub, kirves põlvedel, ja valvab tuhka. Tuhka ei ole.' },
    rehi: { n: 'Rehealune', t: 'Väravast langeb põrandale valgus. Keegi ei tantsi selle serva peal.' },
    kamber: { n: 'Kinkide kamber', t: 'Seitse paari kindaid, igal paaril nimi. Kõik on ühe talu tütarde omad.', saladus: 1 }
  },
  ollekelder: {
    vaadid: { n: 'Õllevaadid', t: 'Vaadid ei saa tühjaks. Esimesel nädalal peeti seda õnneks.' },
    laud: { n: 'Isamehe laud', t: 'Isamees tõusis lõpusõnu ütlema. Viisakas inimene ei lähe kõne ajal ära.' }
  }
});
for (const a in M.kohad) for (const k in M.kohad[a]) M.kohad[a][k].id = k;

/* ---------- Ilm ----------
   Valgus tuleb kogu saarel ühest suunast, ülalt paremalt (V). ilm.vari = 1: selles alas on kangelasel õhtu, vari 8 × 2 m valgusest eemale.
   Ülesõit algab ööga ja läheb päevaks (M.ILM2.paev), ajakava on failis maailm2-sadam.js. */
const V = [-.38, .92, .45], P = [1.06, .80, .42], I = (taust, suund, varv, tugevus, uv, ut, sadu, toon, v) => Object.assign({ taust, suund, varv, tugevus, udu: { v: uv, tihedus: ut }, sadu, toon }, v);
M.VALGUS2 = V;
lisa(M.ILM = M.ILM || {}, {
  ylesoit:    I([.10, .12, .20], V, [.50, .60, .95], .60, [.20, .24, .34], .16, null, 'paev'),
  sadam:      I([.21, .21, .24], V, P, 1.35, [.56, .54, .52], .07, null, 'sadam', { vari: 1 }),
  kadakavali: I([.30, .27, .20], V, P, 1.35, [.76, .62, .40], .07, 'tolm', 'paev', { vari: 1 }),
  uustalu:    I([.30, .26, .18], V, [1.10, .80, .40], 1.40, [.78, .62, .38], .05, 'oied', 'paev', { vari: 1 }),
  tuletorn:   I([.30, .28, .23], V, P, 1.40, [.76, .66, .48], .12, null, 'paev', { vari: 1 }),
  ollekelder: I([.080, .064, .050], [.4, -.6, .7], [.80, .54, .30], .18, [.20, .15, .10], .06, 'tolm', 'rauakoda')
});
/* Kuhu ülesõidu ilm jõuab, kui päeva serv on üle paadi libisenud */
M.PAEV2 = I([.30, .29, .24], V, P, 1.30, [.72, .68, .56], .08, 'oied', 'paev', { vari: 1 });
lisa(M.HELI = M.HELI || {}, {
  ylesoit: { muusika: 'rand', taust: 'meri' }, sadam: { muusika: 'sadam', taust: 'meri' }, kadakavali: { muusika: 'paev', taust: 'tuul_ohuke' }, tuletorn: { muusika: 'paev', taust: 'meri' }, uustalu: { muusika: 'pulm', taust: 'tuul_ohuke' }, ollekelder: { muusika: 'pulm', taust: 'maja' }
});

/* ---------- Koletised alade kaupa ja nende kambad (kujud nagu failis maailm-asustus.js) ---------- */
lisa(M.LIIGID = M.LIIGID || {}, {
  ylesoit: [[1, 'uppunu']],
  kadakavali: [[4, 'unetu'], [2.5, 'peremeheta'], [2, 'rastik'], [1.5, 'marukoer'], [1, 'kuldkagu']],
  tuletorn: [[3, 'unetu'], [3, 'peremeheta']],
  uustalu: [[4, 'pulmaline'], [2.5, 'unetu'], [1.5, 'tuhahoidja'], [1.5, 'kuldkagu']],
  ollekelder: [[3, 'pulmaline'], [3, 'rott']]
});
lisa(M.KAMBAD = M.KAMBAD || {}, {
  unetu: { n: [4, 7], meel: ['seisab', 'seisab', 'rändab'] },
  pulmaline: { n: [5, 7], meel: ['seisab', 'rändab'] },
  tuhahoidja: { n: [1, 1], kaasa: [['unetu', .6, [2, 3]]], meel: ['valvab'] },
  kuldkagu: { n: [1, 1], kaasa: [['unetu', 1, [3, 5]]], meel: ['seisab'] },      // kägu üksi ei tee midagi: tema „kuku" paneb võru kellelegi teisele
  peremeheta: { n: [2, 4], meel: ['varitseb'] }
});
lisa(M.KAMBA_SUURUS = M.KAMBA_SUURUS || {}, { ylesoit: 1, kadakavali: .95, tuletorn: .95, uustalu: .9, ollekelder: .9 });
/* Varuks nimega koletised, kuni R.lugu.nimegaKoletised neid ei anna */
lisa(M.NIMEGA = M.NIMEGA || {}, {
  kadakavali: { nimi: 'Niitja Andrus', t: 'unetu', koht: 'niitja' }, tuletorn: { nimi: 'Tulevaht Evert', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], koht: 'torn' }, ollekelder: { nimi: 'Isamees', t: 'pulmaline', koht: 'laud' }
});
/* Ülempiir pakkidest, kui ala ise ei ole veel teada (valmis ala puhul loetakse asjad ükshaaval) */
lisa(M.PAKID = M.PAKID || {}, {
  ylesoit: ['yhis', 'soit', 'paev', 'rand'], sadam: ['yhis', 'sadam', 'paemajad', 'kodu', 'paev', 'rand', 'kyla', 'talud'], kadakavali: ['yhis', 'paev', 'talud', 'mets', 'kyla', 'kirik', 'katku'],
  tuletorn: ['yhis', 'paev', 'rand', 'talud', 'kyla'], uustalu: ['yhis', 'uustalu', 'paev', 'kyla', 'talud', 'mets'], ollekelder: ['yhis', 'uustalu', 'kyla', 'kirik']
});

/* ---------- Ühised ehitusvõtted (neid kasutavad maailm2-*.js) ----------
   Peegeldust teisel saarel ei ole: valgus peab alati tulema ülalt paremalt ja tee minema valgusele vastu. */
const V2 = M._v2 = M._v2 || {}, F = Math.floor;
V2.VS = [.3818, -.9243];                                                // kuhu varjud langevad (V vastassuund maapinnal, pikkus 1)
V2.alusta = (id, w, h, rnd, o, pind, laigud) => { const E = M._v.alusta(id, w, h, rnd, Object.assign({}, o, { peegel: 0 }), pind, laigud); E.peegelda = 0; E.suurvari = new Uint8Array(E.n); E.varjud = []; return E; };
/* Müür, palksein või kaljusein: ruudud [x0, x1) × [y0, y1). V2.ava teeb sinna läbipääsu */
V2.sein = (E, x0, y0, x1, y1, nimi) => { const s = E.S(nimi); E.kast(x0, y0, x1, y1, i => { E.sein[i] = s; E.tokk[i] = 1; E.lahti[i] = E.vesi[i] = E.tee[i] = 0; E.hoitud[i] = 1; }); };
V2.ava = (E, x0, y0, x1, y1, pind) => { const p = pind ? E.P(pind) : -1; E.kast(x0, y0, x1, y1, i => { E.sein[i] = E.tokk[i] = E.vesi[i] = 0; E.lahti[i] = E.tee[i] = E.hoitud[i] = 1; if (p >= 0) E.pind[i] = p; }); };
/* Suur vari kõikjal, kus f(x, y) on tõsi (ruudu keskpunkt); k = 0 kustutab */
V2.vari = (E, f, k) => { for (let i = 0; i < E.n; i++) { const x = i % E.w; if (f(x + .5, (i - x) / E.w + .5)) E.suurvari[i] = k === 0 ? 0 : 1; } };
/* Kas punkt on ribas, mis algab lõigust (x0 … x1, y) ja läheb valguse suunas l meetrit: värava või ava valguslaik */
V2.laigus = (x, y, x0, x1, ya, l) => { const d = (ya - y) / -V2.VS[1]; return d >= 0 && d <= l && x >= x0 + d * V2.VS[0] && x <= x1 + d * V2.VS[0]; };
/* Varjud ilma omanikuta: n tükki lahtisele maale, kus parajasti midagi ei ole. o: kast { x0, y0, x1, y1 }, vahe, peale(x, y) = siia mitte */
V2.varjudeta = (E, n, o) => {
  o = o || {}; const r = E.rnd, B = o.kast || { x0: 6, y0: 6, x1: E.w - 6, y1: E.h - 6 }; for (let k = 0; k < n * 30 && n > 0; k++) {
    const x = r.v(B.x0, B.x1), y = r.v(B.y0, B.y1), i = E.i(x, y); if (i < 0 || !E.lahti[i] || E.omanik[i] || E.sein[i] || E.vesi[i] || E.suurvari[i] || (E.tee[i] && r() < .7) || (o.peale && o.peale(x, y))) continue;
    if (E.varjud.some(q => Math.hypot(q.x - x, q.y - y) < (o.vahe || 3.2))) continue; E.varjud.push(V2.vaimuvari(x, y, r)); n--;
  }
};
V2.vaimuvari = (x, y, r) => ({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, kunst: 'unetu', suund: Math.round(r.t(0, 7) * R.TAU / 8 * 1000) / 1000, m: Math.round(r.v(.92, 1.08) * 100) / 100 });
/* Koht, mis peab päikese käes olema: männid ja kuused, mille vari sinna ulatuks, muutuvad kadakateks. kohad: [[x, y, raadius], …]. Vari on 2,2 korda puust pikem */
V2.valgeks = (E, kohad) => {
  for (const a of E.asjad.filter(q => q.p === 'mand' || q.p === 'kuusk')) {
    const l = R.ASJAD[a.p].h * (a.m || 1) * 2.2; if (!kohad.some(([x, y, r]) => { const t = Math.max(0, Math.min(l, (x - a.x) * V2.VS[0] + (y - a.y) * V2.VS[1])); return Math.hypot(a.x + V2.VS[0] * t - x, a.y + V2.VS[1] * t - y) < r; })) continue;
    const m = .75 + (a.m || 1) * E.rnd.v(.2, .5); E.eemalda(a); E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m, peegel: E.rnd() < .5 ? 1 : 0 });
  }
};
/* Nimega koht peab näha olema: puu, mis seisab ekraanil tema ees ja katab ta kinni, läheb maha (peale pesa: see on meelega tihnikus). Kutsutakse pärast kõiki puid */
V2.vaade = (E, id, lisaks) => {
  for (const n of Object.keys(M.kohad[id]).concat(lisaks || [])) {
    const q = E.kohad[n]; if (!q || n === 'pesa') continue; for (const a of E.asjad.filter(z => z.p === 'mand' || z.p === 'kuusk' || z.p === 'oisounapuu')) {
      const h = R.ASJAD[a.p].h * (a.m || 1), d = (a.x - a.y) - (q.x - q.y); if (d < .3 || d > h * 2.45 + .4 || Math.abs(a.x + a.y - q.x - q.y) > (a.p === 'oisounapuu' ? 3.6 : 1.8 + h * .18)) continue; E.eemalda(a); if (a.p !== 'oisounapuu') E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m: E.rnd.v(.6, .85) });
    }
  }
};
/* Väikesed rühmad lahtisele maale: siin ei ole sügist, seega ainult see, mis mais õitseb või alati sama nägu on */
V2.salk = (E, liik, x, y) => {
  const r = E.rnd, T = E.raam(F(x), F(y), 0); switch (liik) {
    case 'kadakad': T.asi('kadakas', .5, .5, { m: r.v(.95, 1.2) }); T.asi('kadakas', 2.1, 1.3, { m: r.v(.7, .95) }); T.asi('kadakas', -.9, 1.8, { m: r.v(.8, 1.05) }); T.hajuta('rohi', .6, -.4, 1.6, 3); break;
    case 'kadakas': T.asi('kadakas', .5, .5, { m: r.v(1, 1.3) }); T.asi('kivi', 1.5, -.4, { m: .75 }); T.hajuta('rohi', .4, -.4, 1.4, 2); break;
    case 'paas': T.laik(.5, .5, 2.6, 2.2, 'paas', { kare: .3 }); T.asi('paeplaat', .5, .5); T.asi('paeplaat', 2.4, 1.1, { m: .8 }); T.asi('kivi', -1.2, 1, { m: .7 }); T.hajuta('rohi', .4, .2, 2, 3); break;
    case 'virn': T.asi('paevirn', .5, .5); T.asi('paeplaat', 1.9, -.5, { m: .8 }); T.asi('kivi', -.9, -.3, { m: .7 }); T.hajuta('rohi', .5, -.5, 1.5, 2); break;
    case 'rahn': T.asi('rahn', .5, .5, { m: r.v(.85, 1.1) }); T.asi('kivi', 2.2, -.6); T.asi('kivi', -1.4, -1.3, { m: .8 }); T.hajuta('rohi', .4, -1.4, 1.8, 3); break;
    case 'kivid': T.asi('kivi', .5, .5, { m: 1.2 }); T.asi('kivi', 1.6, .3); T.asi('kivi', .4, -.8, { m: .75 }); T.hajuta('rohi', .6, 0, 1.5, 2); break;
    case 'mannid': T.asi('mand', .5, .5); T.asi('mand', 2.3, 1.6, { m: .9 }); T.asi('kadakas', -1.2, .4, { m: .7 }); T.hajuta('rohi', .6, -.4, 1.8, 3); break;
    case 'kuused': T.asi('kuusk', .5, .5); T.asi('kuusk', 2.4, 1.5, { m: .75 }); T.asi('kivi', 1.2, -.7, { m: .7 }); break;
    case 'oied': T.asi('oisounapuu', .5, .5, { m: r.v(.9, 1.1) }); T.hajuta('rohi', .5, -.5, 1.7, 3); break;
    case 'rannakivid': T.asi('rannakivi', .5, .5, { m: 1.1 }); T.asi('rannakivi', 2.1, .9, { m: .8 }); T.asi('kivi', .9, -.9, { m: .8 }); break;
    case 'rohi': T.hajuta('rohi', 0, 0, 2.2, 5); break;
  }
};
/* Hajutab rühmi nagu S.hajuta; o.serv = kui tihti jäetakse vahele koht, mis on äärest kaugel */
V2.hajuta = (E, L, arv, o) => {
  o = o || {}; const P = [], D = E.kaugus(i => !E.lahti[i], 12); for (let k = 0; k < arv * 16 && P.length < arv; k++) {
    const i = F(E.rnd() * E.n), x = i % E.w, y = (i - x) / E.w; if (!E.lahti[i] || E.hoitud[i] || E.omanik[i] || E.tee[i] || E.teeK[i] < (o.tee || 2.6)) continue; if (D[i] > 3 && E.rnd() < (o.serv === undefined ? .45 : o.serv)) continue; if (E.myra(x, y, .06, 31) < .34) continue;
    if (P.some(q => Math.hypot(q[0] - x, q[1] - y) < (o.vahe || 4.5))) continue; V2.salk(E, E.rnd.kaal(L), x, y); P.push([x, y]);
  }
};
/* Loopealse serv: kadakad ees, männid ja kuused taga */
V2.aar = (E, o) => E.aar(Object.assign({ korge: [[4, 'mand', .85, 1.15], [3, 'kuusk', .75, 1.1]], kesk: [[4, 'kadakas', .9, 1.3], [1, 'kuusk', .42, .6]], madal: [[4, 'kadakas', .5, .95], [1.6, 'kivi', .8, 1.4]], alus: [[5, 'rohi', .9, 1.35]], pind: 'valgerohi' }, o || {}));
/* Hanerida (ala.lavastus): rühmad käivad ringi ilma peatusteta. Rännaku kood (sim-meel.js, _randab) laseb juhil igas punktis hinge tõmmata; tantsijad seda ei tee.
   Koos mängides tuleb rada igale olendile eraldi koopiana: sama rühm saab siin jälle ühe raja, muidu oleks igaüks ise juht. */
V2.hanerida = grupid => (S, dt) => {
  if (!S._haned) { S._haned = 1; const J = {}; for (const o of S.kurjad) if (grupid.includes(o.grupp) && o.rada) { const j = J[o.grupp] || (J[o.grupp] = o.rada); o.rada = j; } }
  for (const o of S.kurjad) if (o.rada && !o.arkvel && o.ai.rp > 0 && grupid.includes(o.grupp)) o.ai.rp = 0;
};
/* Valmis ala: teise saare väljad juurde */
V2.valmis = (E, ala, lisad) => {
  if (E.suurvari.some(Boolean)) ala.suurvari = E.suurvari; if (E.varjud.length) ala.varjud = E.varjud;
  // Mootor paneb varjukaardile asjad (ala.asjad), aga mitte seda, mida saab kasutada (ala.obj). Päikesekell ilma varjuta ei ole kell: kõrged loo asjad saavad enda alla sama pildi teise eksemplari (väli vari)
  for (const b of ala.obj) if (HEIDAB.includes(b.p) && !b.peidus) { const a = { p: b.p, x: Math.round((b.x - .01) * 100) / 100, y: Math.round((b.y + .01) * 100) / 100, vari: 1 }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; ala.asjad.push(a); }
  return Object.assign(ala, lisad);
};
const HEIDAB = ['paikesekell', 'tahvel', 'jarjekorratahvel', 'teekivi'];
/* Tegelase kirje väljad, mida sim.js olendile ei anna: varv (õpilased on kolme värvi) ja vait (ei räägi: järjekord, õpilased, kirstukandjad). Kutsub ala ajakava, teeb töö üks kord */
V2.tegelased = (S, ala) => { if (S._npcVali) return; S._npcVali = 1; for (const n of ala.npc) if (n.varv || n.vait) { const o = S.olendid.find(z => z.npc === n.id); if (o) { if (n.varv) o.varv = n.varv; if (n.vait) o.vait = 1; } } };

/* ---------- Otseteede read ja tabelite sidumine ----------
   M.TEED: samad arvud, mis Y.TEED tabelis (yl.js): tee pikkus paiga kaupa ühe naabri juurest teise juurde, * teekivi, @ koht, kuhu koju tulles jõutakse. Kümne kaardi keskmine; uue tabeli trükib f6-ylesanded.js teed.
   yl.js laetakse pärast seda faili ja kutsub lõpus M.seo(): siis lähevad read tema tabelisse. Sama kutse toob kampade kuju failist koletised2.js, kui see seal kirjas on. */
M.TEED = lisa(M.TEED || {}, {
  sadam: { 'kadakavali kyla': 65, 'kadakavali *': 53, 'kadakavali @': 42, 'kyla *': 19, 'kyla @': 23, '* @': 11 },
  kadakavali: { 'sadam uustalu': 88, 'sadam tuletorn': 73, 'sadam linnupank': 106, 'sadam *': 16, 'uustalu tuletorn': 98, 'uustalu linnupank': 80, 'uustalu *': 74, 'tuletorn linnupank': 79, 'tuletorn *': 64, 'linnupank *': 92 },
  uustalu: { 'kadakavali ollekelder': 66, 'kadakavali *': 16, 'ollekelder *': 55 }
});
const seo0 = M.seo; M.seo = () => {
  if (seo0) seo0(); const K = R.koletised2 && R.koletised2.KAMBAD; if (K) Object.assign(M.KAMBAD, K);
  const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED) T[a] = Object.assign({}, M.TEED[a], T[a]);
};
M.seo();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
