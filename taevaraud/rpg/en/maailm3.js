/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm3.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 9. peatüki neli ala: Hülgerand lumes, Lumised talud, Kinnikülmunud soo ja Laev jääs (rpg/MAAILM3.md).
   Paariline on maailm.js: see fail lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Laetakse kõige viimasena, sest lõpus avatakse 9. peatükk (L.peatykk9, lugu3.js).

   TALV. Kolm esimest on kangelase ENDA rand, talud ja raba: sama seeme, sama põhjaplaan, samad kivid. Ala kirjes on alus (kelle ehitaja ja seeme) ja talv: 1.
     Ehitaja teeb suvise ala valmis ja talveks() muudab selle enne lõpetamist: vesi läheb jääks ja kannab, suvised asjad kaovad, väljapääsud viivad mujale.
     Lumi ise ei ole kaardil, vaid graafikas: ilm.talv 0…1 (mootor.js, LUMEL). Väli ilm.lumi lülitab sisse jälgede reegli (sim-jalg.js).
     Ala tõuseb kangelasega kaasa nagu teine saar, aga oma arvuga: E.saabus3.
   KÜLA. Kuni 9. peatükk käib, on ka külas talv ja selle kolm väravat viivad lumistele aladele; vana tee läheb värava kõrvalt. Pärast peatükki on vastupidi.
   ala.jaljed [[x, y, suund, tugevus, pool, suurus], …]: jäljed, mis olid lumes enne sind. Ainult pilt; reegel neid ei loe. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot, F = Math.floor;
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };

/* ---------- Alad ---------- */
const PTK = { peatykk: [9, 99] };
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, peatykk: 9, tase, sees: 0, teekivi: 1, naabrid, kaart, talv: 1, kui: PTK }, v);
lisa(M.alad, {
  lumerand:  A('Seal Shore in Snow', 'The tracks lead out onto the ice. The sea holds.', [50, 51], [14.7, 93.3], ['kyla', 'jaalaev'], { alus: 'rand' }),
  lumetalud: A('Snowbound Farms', 'One window is lit. Nobody admits to being home.', [51, 52], [14.6, 67.8], ['kyla', 'lumesoo'], { alus: 'talud' }),
  lumesoo:   A('The Frozen Bog', 'No need for the boardwalk now. Step where you like.', [52, 53], [22.4, 76.3], ['lumetalud', 'kyla'], { alus: 'raba' }),
  jaalaev:   A('The Ship in the Ice', 'Seventeen trails lead out. One leads back.', [53, 54], [22.3, 89.3], ['lumerand'], { teekivi: 1, boss: 'ukseta' })
});
lisa(M.kohad, {
  lumerand: {
    paadid: { n: 'Frozen Boats', t: 'The boats are frozen in, and a trail runs between them.' }, vrakk: { n: 'The Hope in Ice', t: 'The wreck looks better in ice than in water. Now you can walk all the way round it.' },
    hylgekivid: { n: 'Seal Rocks', t: 'The seals left before the snow. They knew.' }, marutuli: { n: 'Beacon', t: 'Three winters ago a fire burned here. That is how they found the shore.' }, laid: { n: 'The Islet', t: 'Until now you needed a boat to get here. Now you can walk.' } },
  lumetalud: {
    teerist: { n: 'Crossroads', t: 'The drifts reach the door. It is shut, but not locked.' }, rehi: { n: 'Burnt Barn', t: 'The snow has covered the soot. It is easier to look at now.' },
    korsten: { n: 'Chimney Without a House', t: 'The hearth is warm. In the melted ring stands one pair of footprints.' }, pulmalaud: { n: 'The Snowy Table', t: 'The table is laid. With snow.' }, lagendik: { n: 'Narrow Clearing', t: 'Nobody has come here since the snow.' } },
  lumesoo: {
    laudtee: { n: 'Start of the Boardwalk', t: 'The boards are iced over. Beside them is a chest, its lid clear of snow.' }, turbaaugud: { n: 'Peat Pits', t: 'The pits are full of ice. At the bottom you can see lantern glass.' },
    kell: { n: 'Sunken Bell', t: 'The ice holds the bell. It has nowhere left to sink.' }, onn: { n: 'Bog-keeper’s Hut', t: 'No smoke. The snow by the door has been trodden.' }, saar: { n: 'The Island Beyond the Boardwalk', t: 'The boardwalk never got this far. The cold did.' } },
  jaalaev: {
    laev: { n: 'The Ship in the Ice', t: 'The door is open and the gangway is down on the ice. That is what you do when you are expecting someone.' }, rajad: { n: 'Seventeen Trails', t: 'They all lead one way. One came back and set out again.' },
    laager: { n: 'The Campfire', t: 'They waited here for everyone to get out. Then they counted.' }, pragu: { n: 'The Crack', t: 'Someone tested the ice here with a staff. Three times, as you should.' } }
});

/* Lumistel aladel saare kaardil oma joonist ei ole: märk ja tee pannakse peale siin (plaadi pikslites: x, tee ots y, märgi y) */
const KAARDIL = { lumerand: [779, 1266, 1256], lumetalud: [777, 944, 930], lumesoo: [902, 1052, 1038], jaalaev: [900, 1215, 1200] }, KAARDITEED = { 'kyla-lumerand': 14, 'lumerand-jaalaev': -16, 'kyla-lumetalud': -18, 'kyla-lumesoo': 16, 'lumetalud-lumesoo': 14 };
M.kaardile = p => { if (!p.kohad || p.kohad.lumerand) return; Object.assign(p.kohad, KAARDIL); if (p.teed) for (const v in KAARDITEED) { const [a, b] = v.split('-').map(k => p.kohad[k]), l = H(b[0] - a[0], b[1] - a[1]), T = []; for (let i = 0; i <= 12; i++) { const t = i / 12, k = Math.sin(t * Math.PI) * KAARDITEED[v]; T.push([Math.round((a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * k) * 10) / 10]); } p.teed[v] = T; } };

/* ---------- Ilm ja heli ---------- */
const ilm = (id, taust, varv, tugevus, uduV, uduT, v) => { M.ILM[id] = Object.assign({ taust, suund: [-.58, -.46, .55], varv, tugevus, udu: { v: uduV, tihedus: uduT }, sadu: 'lumi', toon: 'talv', talv: 1, lumi: {} }, v); };
ilm('lumerand', [.150, .180, .245], [.60, .72, .98], .74, [.46, .54, .66], .085);
ilm('lumetalud', [.145, .165, .230], [.66, .74, .95], .70, [.44, .50, .62], .075);
ilm('lumesoo', [.130, .165, .225], [.52, .70, .95], .66, [.40, .50, .60], .110);
ilm('jaalaev', [.140, .175, .250], [.56, .72, 1], .80, [.44, .53, .68], .080);
ilm('kylatalv', [.155, .175, .235], [.70, .76, .95], .72, [.46, .51, .62], .060, { talv: .95 });
lisa(M.HELI, { lumerand: { muusika: 'rand', taust: 'tuul' }, lumetalud: { muusika: 'talud', taust: 'tuul' }, lumesoo: { muusika: 'raba', taust: 'tuul' }, jaalaev: { muusika: 'sulg', taust: 'tuul' } });

/* ---------- Koletised, pakid ja teede pikkused ---------- */
lisa(M.LIIGID, {
  lumerand: [[3, 'kannulkaija'], [2.5, 'uppunu'], [2, 'kodukaija'], [1, 'harmatanu', 1]], lumetalud: [[3, 'harmatanu'], [2.5, 'kannulkaija'], [2.5, 'marukoer'], [2, 'kodukaija']],
  lumesoo: [[3, 'uppunu'], [2.5, 'kannulkaija'], [2.5, 'harmatanu'], [1.2, 'kodukaija']], jaalaev: [[4, 'kannulkaija'], [2, 'harmatanu'], [2, 'uppunu']]
});
lisa(M.KAMBAD, { kannulkaija: { n: [2, 4], meel: ['seisab', 'rändab'] }, harmatanu: { n: [2, 4], meel: ['seisab'] } });
lisa(M.KAMBA_SUURUS, { lumerand: .85, lumetalud: .85, lumesoo: .85, jaalaev: .9 });
lisa(M.PAKID, { lumerand: ['yhis', 'talv', 'rand', 'talud', 'kyla', 'raba'], lumetalud: ['yhis', 'talv', 'talud', 'kyla', 'raba', 'rand'], lumesoo: ['yhis', 'talv', 'raba', 'rand', 'ussi'], jaalaev: ['yhis', 'talv', 'rand', 'talud'] });

/* Teede pikkused juhatusele (yl.js, Y.TEED; trükib f6-ylesanded.js teed) */
M.TEED3 = {
  kyla: { 'lumerand lumetalud': 68, 'lumerand lumesoo': 68, 'lumerand sadam': 33, 'lumerand rand': 5, 'lumerand talud': 66, 'lumerand raba': 62, 'lumerand *': 32, 'lumerand @': 42, 'lumetalud lumesoo': 61, 'lumetalud sadam': 69, 'lumetalud rand': 67, 'lumetalud talud': 5, 'lumetalud raba': 55, 'lumetalud *': 43, 'lumetalud @': 30, 'lumesoo sadam': 58, 'lumesoo rand': 65, 'lumesoo talud': 59, 'lumesoo raba': 6, 'lumesoo *': 36, 'lumesoo @': 35 },
  lumerand: { 'kyla jaalaev': 79, 'kyla *': 37, 'jaalaev *': 44 }, lumetalud: { 'kyla lumesoo': 101, 'kyla *': 51, 'lumesoo *': 53 }, lumesoo: { 'kyla lumetalud': 127, 'kyla *': 62, 'lumetalud *': 66 }, jaalaev: { 'lumerand *': 14 }
};

/* ---------- Reeglid ---------- */
M.talv = id => !!(M.alad[id] && M.alad[id].talv);
/* Kas külas on praegu talv: 9. peatüki algusest kuni lõpuni ja 10. peatükis kuni kuju on koju toodud */
M.talvel = K => { const L = R.lugu, l = (K && K.edu && K.edu.lipud) || {}; return !!(K && L && L.ylesanded && L.ylesanded.lumi && L.peatykk && (l.peatykk9_labi ? L.ylesanded.oled && !l.peatykk10_labi : L.peatykk(K) >= 9)); };

/* ---------- Jäljed ---------- */
/* Käidav rada punktist punkti (kaheksa naabrit): asjadest ja veest minnakse mööda. Tagastab sileda joone punktid iga ,5 m järel või null */
const teekond = (E, a, b) => {
  const w = E.w, s = E.i(a[0], a[1]), e = E.i(b[0], b[1]); if (s < 0 || e < 0) return null; const T = new Int32Array(E.n).fill(-2), Q = new Int32Array(E.n); let h = 0, n = 0; T[s] = -1; Q[n++] = s; const ok = i => i >= 0 && !E.tokk[i] && !E.vesi[i];
  while (h < n && T[e] === -2) { const i = Q[h++], x = i % w, y = (i - x) / w; for (const [u, v] of M._abi.N8) { const j = E.i(x + u, y + v); if (j < 0 || T[j] !== -2 || (!ok(j) && j !== e) || (u && v && (!ok(E.i(x + u, y)) || !ok(E.i(x, y + v))))) continue; T[j] = i; Q[n++] = j; } }
  if (T[e] === -2) return null; const P = []; for (let i = e; i >= 0; i = T[i]) P.push([i % w + .5, F(i / w) + .5]); P.reverse(); const V = P.filter((_, k) => k % 4 === 0 || k === P.length - 1); return M._abi.tihedaks(M._abi.siledaks(V, 3), .5);
};
/* Jäljerida mööda joont. o: tugevus, samm, m (suurus), lopuni: 0…1 (kui suure osa pealt rida hääbub), nihe [x, y], tagasi */
const JALATA = { jaa: 1, laudtee: 1, meri: 1, rabavesi: 1, paas: 1 };
const jaljed = (E, P, o) => {
  o = Object.assign({ tugevus: .75, samm: .62, m: 1, hajub: .15, nihe: [0, 0] }, o); if (!P || P.length < 2) return 0; const L = E.jaljed = E.jaljed || [], V = o.tagasi ? P.slice().reverse() : P; let d = o.samm, pool = 1, n = 0, kokku = 0, kaidud = 0; for (let k = 1; k < V.length; k++) kokku += H(V[k][0] - V[k - 1][0], V[k][1] - V[k - 1][1]);
  for (let k = 1; k < V.length; k++) {
    const a = V[k - 1], b = V[k], l = H(b[0] - a[0], b[1] - a[1]); if (!l) continue; let t = o.samm - d; if (t < 0) t = 0;
    for (; t < l; t += o.samm) { const x = a[0] + (b[0] - a[0]) * t / l + o.nihe[0], y = a[1] + (b[1] - a[1]) * t / l + o.nihe[1], i = E.i(x, y), u = (kaidud + t) / kokku, h = Math.min(1, u / .03 + .3, (1 - u) / Math.max(.02, o.hajub)); pool = -pool; if (i < 0 || (E.tokk[i] && E.omanik[i]) || E.vesi[i] || JALATA[E.pinnad[E.pind[i]]] || h < .08) continue; L.push([x, y, Math.atan2(b[1] - a[1], b[0] - a[0]), Math.round(o.tugevus * h * 100) / 100, pool, o.m]); n++; }
    d = l - (t - o.samm); if (d < 0) d = 0; kaidud += l;
  } return n;
};

/* ---------- Jää ja hanged ---------- */
/* Rüsijää: ruudud, kus keelatud(x, y) on tõsi, on kinni; nende serva kuhjuvad jääpangad */
const KUHI = { jaapank: 1, hang: 1 }, vabaks = (E, x, y, r) => !E.asjad.some(q => { if (KUHI[q.p]) return false; const d = R.ASJAD[q.p]; if (!d || d.m) return false; const s = (d.a ? Math.max(d.a[0], d.a[1]) / 2 + .2 : d.r || 0) * (q.m || 1); return H(q.x - x, q.y - y) < s + r - .3; });      // kuhjad võivad olla üksteise sees, kivi või paadi sees mitte
const rysi = (E, keelatud, o) => {
  o = o || {}; const K = new Uint8Array(E.n), r = E.rnd; for (let i = 0; i < E.n; i++) { const x = i % E.w, y = (i - x) / E.w; if ((!o.ainult || o.ainult(i)) && keelatud(x + .5, y + .5)) K[i] = 1; }
  for (let i = 0; i < E.n; i++) if (K[i]) { const x = i % E.w, y = (i - x) / E.w; let serv = 0; for (const [u, v] of M._abi.N8) { const j = E.i(x + u, y + v); if (j >= 0 && !K[j] && !E.tokk[j]) serv = 1; } if (serv && !E.omanik[i] && r() < (o.tihe || .62) && vabaks(E, x + .5, y + .5, .8)) E.asi('jaapank', x + .5, y + .5, { jouga: 1, tapne: 1, m: r.v(.75, 1.3), peegel: r() < .5 }); else if (!serv && r() < .035 && vabaks(E, x + .5, y + .5, 1)) E.asi('jaapank', x + .5, y + .5, { jouga: 1, tapne: 1, m: r.v(.8, 1.7) }); if (!E.tokk[i]) E.tokk[i] = 2; }
};
/* Tee, mida mööda enam ei saa: hanged üle tee. Väljapääs ja selle koht kaovad */
const kinni = (E, ala) => {
  const v = E.valjad.find(q => q.ala === ala); if (!v) return; E.valjad.splice(E.valjad.indexOf(v), 1); delete E.kohad[ala]; delete E.kohad['uks_' + ala]; for (const q of E.teed) { const k = q.P.findIndex(p => H(p[0] - v.x, p[1] - v.y) < 8), n = q.P.length; if (k >= 0) q.P = k > n / 2 ? q.P.slice(0, k) : q.P.slice(n - q.P.slice().reverse().findIndex(p => H(p[0] - v.x, p[1] - v.y) < 8)); } const t = v.tulek || v, l = H(v.x - t.x, v.y - t.y) || 1, a = (v.x - t.x) / l, b = (v.y - t.y) / l;
  if (!v.teel) { for (const q of E.asjad.slice()) if (q.p === 'luugike' && H(q.x - v.x, q.y - v.y) < 1.5) E.eemalda(q); E.asi('hang', v.x, v.y, { jouga: 1, tapne: 1, v: 1, m: 1.15 }); return; }
  E.kast(v.x - 9, v.y - 9, v.x + 9, v.y + 9, (i, x, y) => { const s = (x + .5 - v.x) * a + (y + .5 - v.y) * b, k = Math.abs((x + .5 - v.x) * b - (y + .5 - v.y) * a); if (s < -1 || s > 1.6 || k > 8) return; if (!E.omanik[i] && k < 6.5 && s < 1.2 && (F(k * 2) % 2 === 0 || E.rnd() < .5) && vabaks(E, x + .5, y + .5, .9)) E.asi('hang', x + .5, y + .5, { jouga: 1, tapne: 1, m: E.rnd.v(1, 1.5), peegel: E.rnd() < .5 }); if (!E.tokk[i]) E.tokk[i] = 2; });
};
/* Sama väljapääs viib nüüd mujale */
const umber = (E, vana, uus) => { const v = E.valjad.find(q => q.ala === vana); if (!v) return; v.id = v.ala = uus; v.silt = M.alad[uus].nimi; delete v.lukus; for (const k of ['', 'uks_']) if (E.kohad[k + vana]) { E.kohad[k + uus] = E.kohad[k + vana]; delete E.kohad[k + vana]; } };
/* Laterna valge aknas või uksel: ainult valgus ja jäljed */
const SUVI = { kapsad: 1, seened: 1, korkjad: 1, virvakas: 1, pilliroog: .7, rohi: .72, poosas: .45, matas: .35, taru: 0 }, RAAGU = { kask: ['kuivpuu', 1.25], leinakask: ['kuivpuu', 1.2], ounapuu: ['kuivpuu', .72] };

/* Suvisest alast talvine; kutsutakse Ehitaja.lopeta alguses (maailm-asustus.js) */
const talveks = (E, o) => {
  const id = E.id, r = R.juhus(R.rasi('talv/' + id + '/' + E.o.seeme)), ise = E.rnd; E.rnd = r; const LL = M.LIIGID[id].map(q => q[1]);
  // vesi on jää: sama koht, aga kannab
  const vana = E.vesi.slice(); for (const p of ['meri', 'rabavesi']) { const k = E.pinnad.indexOf(p); if (k >= 0) E.pinnad[k] = 'jaa'; }
  const jaa = vana.includes(1) ? E.P('jaa') : 0; for (let i = 0; i < E.n; i++) if (E.vesi[i]) { E.vesi[i] = 0; E.lahti[i] = 1; E.pind[i] = jaa; if (E.tokk[i] === 3) E.tokk[i] = 0; }
  for (const k in E.kohad) delete E.kohad[k].vesi; for (const q of E.obj) delete q.vesi; for (const v of E.valjad) delete v.vesi;
  // suvi ära, lehed maha
  for (const a of E.asjad.slice()) { const s = SUVI[a.p]; if (s && r() < s) { E.eemalda(a); continue; } const q = RAAGU[a.p]; if (q) { a.p = q[0]; a.v = r.t(1, 3); a.m = Math.round((a.m || 1) * q[1] * 100) / 100; delete a.peegel; } }
  for (const q of E.kambakohad) if (q.liik) { const L = [].concat(q.liik).filter(t => LL.includes(t)); if (L.length) q.liik = L; else { delete q.liik; delete q.n; } }
  TALV[id](E, r, vana, o); E.rnd = ise;
};
const TALV = {
  lumerand(E, r, vana) {
    const W = E.w, p = E.kohad.paadid, kx = p.x + 1, lahti = M.nahtav(E.o.K, 'jaalaev'), tx = kx + 17 < W - 15 ? kx + 17 : kx - 17, teele = !!M.alad.jaatee && M.nahtav(E.o.K, 'jaatee'); kinni(E, 'laev');      // tx: 10. peatükis läheb siit Jäätee üle mere (maailm4.js)
    rysi(E, (x, y) => !(lahti && Math.abs(x - kx) < 2.2 && y < 8) && !(teele && Math.abs(x - tx) < 2.2 && y < 8) && (y < 3.4 + (E.myra(x, y, .13, 51) - .5) * 5 || x < 11 + (E.myra(x, y, .13, 52) - .5) * 6 || x > W - 11 - (E.myra(x, y, .13, 53) - .5) * 6), { ainult: i => vana[i] });
    if (lahti) { const v = E.valja('jaalaev', kx, 2.6, { r: 1.8 }); v.tulek = { x: kx, y: 6.4 }; E.kohad.jaalaev = { x: kx, y: 6.4, r: 2 }; for (const s of [-1, 1]) E.asi('jaapank', kx + s * 2.7, 2.8, { jouga: 1, tapne: 1, m: 1.35, peegel: s > 0 }); }
    if (teele) { const v = E.valja('jaatee', tx, 2.6, { r: 1.8 }); v.tulek = { x: tx, y: 6.4 }; E.kohad.jaatee = { x: tx, y: 6.4, r: 2 }; for (const s of [-1, 1]) for (const y of [3, 7.4, 11.8]) E.asi('jaaoks', tx + s * 2.1, y, { jouga: 1, tapne: 1, v: s > 0 ? 1 : 2 }); }
    // rada külast paatide vahelt jääle: üks inimene, ainult minek
    const K = E.kohad.kyla; jaljed(E, teekond(E, [K.x, K.y], [p.x, p.y]), { tugevus: .85, hajub: .02 }); jaljed(E, teekond(E, [p.x, p.y - 1], [kx, 8]), { tugevus: .85, hajub: .3 });
    const vr = E.kohad.vrakk; for (const n of [-.55, 0, .55]) jaljed(E, teekond(E, [vr.x - 12, vr.y + 5], [vr.x + 2, vr.y + 2]), { nihe: [n * .5, n], tugevus: .7 });      // Kolmekordne: kolm rada kõrvuti
    E.kohad.lopp = Object.assign({ r: 4 }, lahti ? { x: kx, y: 6.4 } : { x: vr.x, y: vr.y });
  },
  lumetalud(E, r) {
    umber(E, 'mets', 'lumesoo'); kinni(E, 'katkumagi'); kinni(E, 'kelder'); const t = E.kohad.teerist, K = E.kohad.kyla, L = E.kohad.lumesoo, k = E.kohad.korsten;
    // hanged talude vahel ja teeristi ümber
    let n = 26; for (let q = 0; q < 400 && n; q++) { const i = F(r() * E.n), x = i % E.w, y = F(i / E.w); if (!E.lahti[i] || E.tee[i] || E.hoitud[i] || E.teeK[i] < 2.2 || E.teeK[i] > 9) continue; if (E.asi('hang', x + .5, y + .5, { m: r.v(.8, 1.5), peegel: r() < .5 })) n--; }
    jaljed(E, teekond(E, [K.x, K.y], [t.x, t.y]), { tugevus: .8, hajub: .02 }); if (k) jaljed(E, teekond(E, [t.x, t.y], [k.x, k.y]), { tugevus: .7, hajub: .02 }); if (k && L) jaljed(E, teekond(E, [k.x, k.y], [L.x, L.y]), { tugevus: .8 });
    E.kohad.lopp = { x: L.x, y: L.y, r: 4 };
  },
  lumesoo(E, r) {
    umber(E, 'uppunud', 'lumetalud'); kinni(E, 'roosaar'); const s = E.kohad.laudtee, K = E.kohad.kyla, L = E.kohad.lumetalud, o = E.kohad.onn; let n = 46; for (let q = 0; q < 700 && n; q++) { const x = r.v(10, E.w - 10), y = r.v(10, E.h - 10), i = E.i(x, y); if (E.pinnad[E.pind[i]] !== 'jaa' || E.teeK[i] < 3) continue; if (E.asi(r() < .6 ? 'jaapank' : 'hang', x, y, { m: r.v(.55, 1) })) n--; }
    jaljed(E, teekond(E, [L.x, L.y], [s.x, s.y]), { tugevus: .75 }); jaljed(E, teekond(E, [s.x, s.y], [K.x, K.y]), { tugevus: .8 }); if (o) jaljed(E, teekond(E, [s.x, s.y], [o.x, o.y]), { tugevus: .6 });
    E.kohad.lopp = { x: s.x, y: s.y, r: 4 };
  }
};
for (const id in TALV) X[id] = (rnd, o) => X[M.alad[id].alus](rnd, Object.assign({}, o, { talv: id, talveks }));

/* ===================================================================== Laev jääs =====================================================================
   Lage jääväli, ümber rüsijää. Tullakse kalda poolt (+y), laeva vööri tagant mööda. Laev seisab küljega vaataja poole, lahtine uks keskel; selle ees on lage võitluseks. */
const LAEV = { x: 45, y: 41, hx: 8.6, hy: 2.7 };
X.jaalaev = (rnd, o) => {
  const W = 80, HH = 68, E = M._v.alusta('jaalaev', W, HH, rnd, o, 'hall', [['jaa', .075, .66, 3]]), j = E.j, D = LAEV; E.peegelda = 0; let T, k;
  E.lagend(42, 26, 25, 15, { kare: .22 }); E.lagend(64, 36, 9, 12, { kare: .2 }); E.lagend(66, 52, 7, 12, { kare: .2 }); E.lagend(17, 38, 8, 8, { kare: .25 }); E.varvi(43, 34, 8, 6, 'hall', { kare: .2 });      // ukse ees on lumi: jälg peab ukseni jõudma
  const A = E.rada([[66, 68], [66, 60], [65, 48], [61, 37], [52, 31], [45, 29]], { pea: 1, lahti: 9, laius: 2.6, pind: null, serv: null, looge: .8 }), B = E.rada([[45, 29], [30, 28], [18, 37]], { lahti: 7, pind: null, serv: null, looge: 1 }); M._v.varav(E, 'lumerand', A, 1, 5, { kus: 8 }); E.algus = { x: E.kohad.lumerand.x, y: E.kohad.lumerand.y };
  // Laev
  E.kast(D.x - D.hx - 1, D.y - D.hy - 2, D.x + D.hx + 1, D.y + D.hy + 1, i => { E.hoitud[i] = 1; }); E.asi('talvelaev', D.x, D.y, { metsa: 1, jouga: 1, tapne: 1 }); const ux = D.x + .4, uy = D.y - D.hy; E.koht('laev', ux, uy - 2.6, 6); E.kohad.uks = { x: ux, y: uy - 1.2, r: 1.6 }; E.valgus(ux, uy - .5, { r: 7, v: [1, .66, .32], h: 1.3, vir: .12 }); E.valgus(D.x - 5, uy - .3, { r: 3, v: [1, .60, .28], h: 2.2, vir: .1 });
  // Lõkkease: tünnid, kast istmeks, üks koht vaba
  k = [27, 27]; T = E.raam(k[0], k[1], 0); T.koht('laager', 0, 0, 5); T.laik(.5, .5, 1.9, 1.6, 'tuhk', { kare: .25 }); for (let q = 0; q < 6; q++) { const b = q / 6 * R.TAU + .2; T.asi('kivi', .5 + Math.cos(b) * 1.5, .5 + Math.sin(b) * 1.3, { m: .7 }); } T.asi('puunott', -2.4, 1.6); T.asi('kast', 2.8, 1.8); T.asi('puuriit', -1, 4.2); T.kraam(4.2, 3.2, ['tynn', 'tynn', 'kotid']); T.kamp(0, -2, { liik: 'kannulkaija', kaal: 2 });
  // Pragu: siin prooviti jääd
  k = [17, 40]; T = E.raam(k[0], k[1], 0); T.laik(0, 0, 4.6, 3.6, 'jaa', { kare: .3 }); T.koht('pragu', 0, 0, 5); T.asi('jaapank', -3.4, 2.4, { m: 1.1 }); T.asi('jaapank', 3, 3.4, { m: .9 }); S().peidik(E, k[0] - 3, k[1] + 1, 0); T.kamp(1, -2, { liik: 'uppunu', meel: 'varitseb', kaal: 2 }); E.kohad.saladus = { x: k[0], y: k[1], r: 4 };
  S().teekivi(E, 69, 48, 0); T = E.raam(33, 38, 0); T.asi('paat', 0, 0, { otsi: 1 }); T.asi('ankur', 2.4, -1.6); T.asi('latern', -1.6, -2.4); T.kraam(-3, -1.4, ['kast', 'tynn']); T.kirst(-4.6, 1.2);
  E.koht('rajad', 57, 32, 5);
  // rüsijää ümber lageda
  const kaugel = E.kaugus(i => E.lahti[i] === 1, 6); rysi(E, (x, y) => kaugel[E.i(x, y)] > 0 && !E.omanik[E.i(x, y)], { tihe: .55 }); E.kambakoht(52, 18, { kaal: 2 }); E.kambakoht(34, 17, { kaal: 2 }); E.kambakoht(63, 30, { kaal: 1.4 });
  // Seitseteist rada välja, üks tagasi: tagasi tulnu seisab ukse kõrval, mitte uksel
  const V = E.kohad.lumerand; for (let q = 0; q < 17; q++) { const u = q / 16 - .5, a = -Math.PI / 2 + u * 2.2, z = 4.5 + (q % 3) * 1.1, P = [[ux + u * .8, uy - .4], [ux + Math.cos(a) * z, uy + Math.sin(a) * z * .8], [54 + u * 5, 29.5 - u * 7], [62 + u * 5, 38 - u * 4], [65 + u * 6, 50], [V.x + u * 4.6, V.y + 1]]; jaljed(E, M._abi.tihedaks(M._abi.siledaks(P, 3), .5), { tugevus: rnd.v(.5, .85), m: rnd.v(.85, 1.15), hajub: .12 }); }
  jaljed(E, M._abi.tihedaks(M._abi.siledaks([[ux + 2.6, uy - .7], [ux + 5, uy - 3.4], [59, 33], [66, 42], [V.x + 3.4, V.y]], 3), .5), { tugevus: .95, tagasi: 1, hajub: .01 });
  E.kohad.lopp = { x: ux, y: uy - 2.6, r: 4 }; const l = (o.K && o.K.edu && o.K.edu.lipud) || {}, bossiga = !o.K || M.kehtib({ yl: 'lumi', etapp: ['laev', 'ukseta'] }, o.K) || !!l.peatykk9_labi;      // boss tuleb alles siis, kui küla kolm ust on lahti
  E.kohad.boss = { x: ux - 5.4, y: uy - 6.6, r: 7 }; E.asusta(); const ala = E.lopeta({ kambad: { arv: [5, 7], eliite: [1, 1] }, boss: () => { if (bossiga) E.olend('ukseta', ux - 5.4, uy - 6.6, { boss: 1, suund: 1, grupp: 900 }); }, rahu: { x0: 32, y0: 21, x1: 59, y1: 38 } }); ala.uksel = { x: ux, y: uy - 1.2 }; return ala;
};
const S = () => M.S;

/* ===================================================================== Küla talvel ===================================================================== */
const VARAV = [['rand', 'lumerand'], ['talud', 'lumetalud'], ['raba', 'lumesoo']];
M.talveKyla = (E, o) => {
  const K = o && o.K; if (!M.nahtav(K, 'lumerand') || !(R.lugu && R.lugu.ylesanded && R.lugu.ylesanded.lumi)) return; const talv = M.talvel(K);
  // Kõrvaltee iga värava juures: talvel vana ala, muidu lumine
  for (const [suvi, lumi] of VARAV) {
    const v = E.valjad.find(q => q.ala === suvi); if (!v || !v.tulek) continue; const l = H(v.x - v.tulek.x, v.y - v.tulek.y) || 1, a = (v.tulek.x - v.x) / l, b = (v.tulek.y - v.y) / l; let q = null;
    for (const d of [4.4, 3.8, 5.2, 3.2, 6]) for (const s of [1, -1]) for (const e of [1.5, 3, 0]) { const x = F(v.x + a * e - b * s * d) + .5, y = F(v.y + b * e + a * s * d) + .5; if (!q && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, w]) => { const i = E.i(x + u, y + w); return i >= 0 && !E.tokk[i] && !E.vesi[i]; }) && !E.valjad.some(z => H(z.x - x, z.y - y) < z.r + 1.3)) q = { x, y }; }
    if (!q) q = E.leia(v.x + a * 2, v.y + b * 2, 3.4, 8, null, { teel: 1 }); if (!q) continue;
    const t = { x: q.x + a * 2.2, y: q.y + b * 2.2 }, i = E.i(t.x, t.y); if (i < 0 || E.tokk[i]) { t.x = v.tulek.x; t.y = v.tulek.y; } const u = E.valja(lumi, q.x, q.y, { r: 1.1 }); u.tulek = t; E.kohad[lumi] = { x: t.x, y: t.y, r: 1.5 };
    if (talv) { u.id = u.ala = suvi; u.silt = M.alad[suvi].nimi; v.id = v.ala = lumi; v.silt = M.alad[lumi].nimi; const k = E.kohad[suvi]; E.kohad[suvi] = E.kohad[lumi]; E.kohad[lumi] = k; }
  }
  if (!talv) return;
  // Iga ukse eest läheb üks rada mere poole. Ainult ära
  const siht = E.kohad.lumerand; for (const n of ['sein', 'sepikoda', 'mardituba', 'saun', 'pood']) { const k = E.kohad[n]; if (k) jaljed(E, teekond(E, [k.x, k.y], n === 'saun' ? [27, 21.5] : [siht.x, siht.y]), { tugevus: .8, hajub: .06 }); }
};
Object.assign(M._v3 = M._v3 || {}, { jaljed, teekond, talveks, rysi, LAEV });

{ const seo0 = M.seo; M.seo = () => { if (seo0) seo0(); const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED3) T[a] = Object.assign({}, M.TEED3[a], T[a]); }; }
if (M.seo) M.seo();
if (R.lugu && R.lugu.peatykk9) R.lugu.peatykk9();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
