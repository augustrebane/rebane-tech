/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-kangelane.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kangelase leht (omadused, punktid, näitajad selgitustega) ja oskused (kolm haru, astmed, nuppudele panek). Arvud tulevad R.reeglid'est. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v);

/* tegelase pilt: M.portree, kui mootor on, muidu nimekiri (kindakiri) */
U.portree = (L, pakk, px, nimi, kihid, ryy) => { const M = L.m.M; let c = null; if (M && M.portree) try { c = M.portree(pakk, Math.round(px * U.dpr()), kihid, ryy); } catch (e) { U.viga(e); } if (!c) c = U.pildid.nimePilt(nimi || String(pakk), Math.max(2, Math.round(px / 25))); c.style.width = c.style.height = px + 'px'; return c; };
U.minuPortree = (L, K, px) => { const q = R.reeglid && R.reeglid.kunst ? R.reeglid.kunst(K) : { kunst: 'k_' + K.klass + '_1', kihid: [] }; return U.portree(L, q.kunst, px, K.nimi, q.kihid, q.ryy); };

U.osad.kangelane = L => {
  const h = U.h, m = L.m, Q = () => R.reeglid || {};

  /* ---------- Leht ----------
     Vasak pool on sama mis kotil (L.minavaade): kangelane ja neli peamist arvu. Siin on ülejäänu: kogemus, omadused, siis rühmad. Peamisi arve rühmades ei korrata; iga arvu seletus tuleb hiirega peale minnes või puudutades (L.seletus).
     Laial ekraanil on kõik neli rühma korraga näha, kitsal vahetuvad need sakkidega. */
  Object.assign(U.IK, { pikne: 'M14 1.500L4 13.700h6.300L8.600 22.500 20 9.500h-6.800z', myrk: 'M12 2c1.200 4 6.200 7.300 6.200 12.600 0 4.100-2.700 7.200-6.200 7.200s-6.200-3.100-6.200-7.200C5.800 9.300 10.800 6 12 2zM9.700 13.200a1.400 1.500 0 1 0 .01 0zM14.300 13.200a1.400 1.500 0 1 0 .01 0zM10 18.200v1.300h4v-1.300z' });
  const VASTUIK = { tuli: 'leek', kylm: 'st_jaat', pikne: 'pikne', myrk: 'myrk', hing: 'hing' };
  let ryhm0 = 0;
  L.paneelid.leht = { nimi: 'Hero', lyhi: 'Hero', ikoon: 'leht', klahv: 'C', vaht: 1, tee(O) {
    const xp = h('div.tr-minapais'), sisu = h('div.tr-lehesisu.tr-kerib'), haju = L.hajuta(sisu); let voti = '';
    const rida = r => L.seletus(h('button.tr-naitaja', h('span', r.n), h('b.tr-num', String(r.v))), () => [r.n, r.selgitus]);
    const vastu = l => h('div.tr-vastu', l.map(r => { const k = R.KAHJU[r.vastu]; return L.seletus(h('button', { style: '--c:' + k.varv, 'aria-label': r.n + ' ' + r.v }, U.ik(VASTUIK[r.vastu]), h('b.tr-num', String(r.v)), h('span', k.n)), () => [r.n, r.selgitus]); }));
    const read = g => { const l = g.read.filter(r => !r.voti), V = l.filter(r => r.vastu); return [V.length ? vastu(V) : null, h('div.tr-naitajad', l.filter(r => !r.vastu).map(rida))]; };
    const V = L.minavaade(O, { parem: [xp, sisu], keri: 1, jalus: [['Hover', 'over a number to see what it means'], ['Drag', 'the hero to turn around']],
      uuenda(A, M) {
        const K = m.K, p = Q().xpPiir ? Q().xpPiir(K.tase) : 100, C = Q().KLASS && Q().KLASS[K.klass], leht = Q().leht ? Q().leht(K, A) : [], jagada = O.jagada = O.jagada || K.omPunkte > 0, pohi = leht[0] && leht[0].read[0] && leht[0].read[0].om ? leht[0] : null, ryhmad = leht.filter(g => g !== pohi), laiad = M.w2 >= 600 && M.kuju === 'lai';
        /* muutumatut sisu ei ehitata uuesti: seletus ja kerimine jäävad paigale */
        const v = JSON.stringify([M.kuju, M.w2, laiad, ryhm0, K.xp, K.tase, K.omPunkte, leht.map(g => g.read.map(r => r.v))]); if (v === voti) return; voti = v; const sc = [sisu.scrollTop, V && V.F.sisu.scrollTop]; L.seletusKinni();
        U.tyhjenda(xp).append(h('span', 'Experience'), h('div.tr-kude.kuld', h('i', { style: 'width:' + (isFinite(p) ? piira(K.xp / p, 0, 1) * 100 : 100).toFixed(1) + '%' })), h('span.tr-num', isFinite(p) ? [h('b', U.arv(K.xp)), '\u00a0/\u00a0' + U.arv(p)] : 'Highest level'));
        const om = h('div.tr-omad', { 'data-punkte': K.omPunkte, klass: (laiad ? '' : 'puntis') + (jagada ? ' jagada' : '') + (jagada && !laiad && M.w2 < 364 ? ' virn' : '') }, ['joud', 'osav', 'tark', 'visa'].map(id => { const r = pohi && pohi.read.find(z => z.om === id), n = (Q().OMADUSED || {})[id] || id; return h('div', { klass: C && C.pohi === id ? 'pohi' : '', 'data-om': id }, L.seletus(h('button', h('span', n), h('b.tr-num', U.arv(A[id]))), () => [n, r ? r.selgitus : '']), jagada ? L.nupp('', () => { const q = Q().panePunkt(K, id, 1); if (q.ok) { L.heli('klops'); L.muutus(); L.tapiAeg = 0; O.uuenda(); } }, { ikoon: 'pluss', ruut: 1, silt: 'Add: ' + n, heli: null, klass: 'tr-lisa' }) : null); }));
        U.tyhjenda(sisu).append(h('h4.tr-pealk', 'Attributes', jagada ? h('span.tr-punkte', K.omPunkte > 0 ? '' + U.mitu(K.omPunkte, 'point', 'points') + ' to spend' : '\u00a0') : null), om);
        const korgeim = Math.max(...ryhmad.map(g => { const l = g.read.filter(r => !r.voti), n = l.filter(r => r.vastu).length; return (l.length - n) * (L.puude ? 45 : 29) + (n ? 82 : 0); }));      // püsti keritakse terve leht: sakki vahetades ei tohi see hüpata
        if (laiad) sisu.append(h('div.tr-ryhmad', [[0, 3], [1, 2]].map(q => h('div', q.map(i => ryhmad[i]).filter(Boolean).map(g => h('div.tr-ryhm', h('h4.tr-pealk', g.ryhm), read(g)))))));
        else { ryhm0 = Math.min(ryhm0, ryhmad.length - 1); sisu.append(h('div.tr-harud', { role: 'tablist' }, ryhmad.map((g, i) => h('button', { role: 'tab', 'aria-selected': String(i === ryhm0), onclick: L.klops(() => { ryhm0 = i; L.heli('klops'); O.uuenda(); }) }, i === 2 ? 'Power' : g.ryhm))), h('div.tr-ryhm', { style: M.kuju === 'pysti' ? 'min-height:' + korgeim + 'px' : null }, read(ryhmad[ryhm0]))); }
        sisu.scrollTop = sc[0]; if (V) V.F.sisu.scrollTop = sc[1]; haju();
      } }); sisu.addEventListener('scroll', L.seletusKinni, { passive: true });
    return V.F.el; } };

  /* ---------- Oskused ----------
     Arvutis kolm haru kõrvuti ülalt alla, telefonis üks haru korraga vasakult paremale. Igas harus on neli tegusat oskust ühel joonel ja kaks alati mõjuvat kõrval poole sammu võrra nihkes,
     nii et järjekord on sama mis nõutaval tasemel. Kõrval (telefonis all) on valitud oskuse leht; nupud ja peamine tegu on alati samas kohas.
     Nuppudele panek (liides-nupud.js): hiirega on puude all sama nupurida mis mängus ja iga oskuse juures number, sõrmega avab „Paiguta nupud“ vaate, kus nupud on samas kaares mis mängus. */
  let haru0 = null, valik0 = null;
  const tee = id => { const o = R.oskused[id], K = m.K, a = K.osk[id] || 0, s = Q().saabOppida ? Q().saabOppida(K, id) : { ok: false }, A = L.A(), e = A && A.osk ? A.osk[id] || a : a; return { o, a, e, saab: s.ok, miks: s.miks, punkt: s.punkt, lukus: !a && !s.ok && !s.punkt }; };
  /* Järgmine aste samas lauses: „teeb 46–80 → 49–87 raudkahju“. Lause on igal astmel sama, muutuvad ainult arvud (ja nende järel mõnikord sõna: 1 raud → 2 rauda). Tagastab tükid või null, kui laused on eri kujuga. */
  const ARV = /[−+-]?\d+(?:[\u202f\u00a0,]\d{3}(?!\d))*(?:[.,]\d+)?(?:–\d+(?:[\u202f\u00a0,]\d{3}(?!\d))*(?:[.,]\d+)?)?%?/g, tykid = s => { const v = []; let i = 0; for (const q of s.matchAll(ARV)) { v.push(s.slice(i, q.index), q[0]); i = q.index + q[0].length; } v.push(s.slice(i)); return v; };
  const muutus = U.astmeMuutus = (enne, uus) => {
    const x = tykid(enne), y = tykid(uus), v = []; if (x.length !== y.length) return null;
    for (let i = 0; i < x.length; i += 2) if (x[i] !== y[i]) { const p = /^(\s*\S+)([^]*)$/.exec(x[i]), q = /^(\s*\S+)([^]*)$/.exec(y[i]); if (!i || !p || !q || p[2] !== q[2]) return null; x[i - 1] += p[1]; y[i - 1] += q[1]; x[i] = p[2]; }
    x.forEach((t, i) => { if (i % 2 && t !== y[i]) v.push([t, y[i]]); else if (t) v.push(t); }); return v;
  };
  /* oskuste kohad harus: [samm, rida]; tegusad on esimeses reas, alati mõjuvad teises poole sammu võrra nihkes */
  const kohad = hid => { const ids = Object.keys(R.oskused).filter(i => R.oskused[i].haru === hid).sort((a, b) => R.oskused[a].rida - R.oskused[b].rida), koht = {}; let n = 0, p = 1.5; for (const id of ids) koht[id] = R.oskused[id].passiivne ? [p++, 1] : [n++, 0]; return { ids, koht }; };
  /* Telefonis jätab puu täpselt nii palju ruumi, kui nimed vajavad (inglise keeles on mõni pikem): mitu rida on pikim nimi ja kas naabrid puutuksid kokku. Siis on iga teine nimi rea võrra madalamal.
     Mõõdud on klassi kõigis harudes samad, et sakki vahetades midagi ei nihkuks. */
  const loend0 = document.createElement('canvas').getContext('2d'), RIDA = 16;
  const read = (t, lai) => { loend0.font = '500 14.5px ' + getComputedStyle(L.juur).fontFamily; const w = s => loend0.measureText(s).width; let rida = '', n = 1, suurim = 0; for (const s of t.split(' ')) { const q = rida ? rida + ' ' + s : s; if (rida && w(q) > lai - 7) { n++; rida = s; } else rida = q; suurim = Math.max(suurim, w(rida)); } return [n, suurim]; };
  const madalam = (x, k) => (k ? x > 2 : x % 2 === 1);                     // iga teine nimi samas reas
  const mootmed = (harud, W, moot) => {
    const samm = W / 4, malle = [false, false], ridu = [1, 1], H = harud.map(kohad), nimi = id => read(R.oskused[id].n, samm - 2);
    for (const { ids, koht } of H) for (const k of [0, 1]) ids.filter(id => koht[id][1] === k).map(id => nimi(id)[1]).forEach((v, i, t) => { if (i && v + t[i - 1] > 2 * samm - 8) malle[k] = true; });
    for (const { ids, koht } of H) for (const id of ids) { const [x, k] = koht[id]; if (k || x) ridu[k] = Math.max(ridu[k], nimi(id)[0] + (malle[k] && madalam(x, k) ? 1 : 0)); }
    const alt = moot + (L.pysti && L.H >= 600 ? 17 : 12) + ridu[0] * RIDA; return { samm, malle, alt, h: alt + moot + 14 + ridu[1] * RIDA };
  };
  /* üks haru. M = telefoni mõõdud (vasakult paremale), muidu ülalt alla; W ja H on puu mõõdud, moot ikooni läbimõõt */
  const puu = (hid, W, H, moot, M, vali, valitud, haara) => {
    const { ids, koht } = kohad(hid), rohtsalt = !!M, samm = M ? M.samm : H / 4, nimi = 21, alt = M ? M.alt : 0, el = h('div.tr-harupuu', { style: 'width:' + W + 'px;height:' + (M ? M.h : H) + 'px' }), xy = id => (rohtsalt ? [(koht[id][0] + .5) * samm, 3 + koht[id][1] * alt] : [W * (koht[id][1] ? .755 : .29), 3 + koht[id][0] * samm]), r = 12; let j = '';
    for (const id of ids) {
      const e = R.oskused[id].eeldus; if (!koht[e]) continue; const [x1, y1] = xy(e), [x2, y2] = xy(id), m2 = moot / 2, sama = koht[e][1] === koht[id][1], kl = m.K.osk[id] ? 'on' : m.K.osk[e] ? 'lahti' : '';
      j += '<path class="' + kl + '" d="' + (rohtsalt ? (sama ? 'M' + (x1 + m2 + 2) + ' ' + (y1 + m2) + 'H' + (x2 - m2 - 2) : 'M' + (x1 + samm / 2) + ' ' + (y1 + m2) + 'V' + (y2 + m2 - r) + 'q0 ' + r + ' ' + r + ' ' + r + 'H' + (x2 - m2 - 1)) : sama ? 'M' + x1 + ' ' + (y1 + moot + 12 + nimi) + 'V' + (y2 - 2) : 'M' + (x1 + m2 + 2) + ' ' + (y1 + m2) + 'H' + (x2 - r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (y2 - 1)) + '"/>';
    }
    el.innerHTML = '<svg width="' + W + '" height="' + el.style.height.slice(0, -2) + '" aria-hidden="true">' + j + '</svg>';
    for (const id of ids) {
      const q = tee(id), [x, y] = xy(id), lai = rohtsalt ? samm - 2 : W * (koht[id][1] ? .49 : .56), silt = q.a ? [q.a + '/' + q.o.max, q.e > q.a ? h('em', '+' + (q.e - q.a)) : null] : m.K.tase < q.o.tase ? 'level ' + q.o.tase : '0/' + q.o.max;
      el.append(h('button.tr-oskus', { klass: (q.o.passiivne ? 'passiivne ' : '') + (q.a ? '' : q.lukus ? 'lukus ' : 'uus ') + (q.saab ? 'saab' : ''), 'data-id': id, 'aria-pressed': String(valitud === id), 'aria-label': q.o.n + ', rank ' + q.a, style: 'left:' + (x - lai / 2) + 'px;top:' + y + 'px;width:' + lai + 'px', onclick: L.klops(() => vali(id)), onpointerdown: e => haara(e, id) },
        h('div.pilt', { style: 'width:' + moot + 'px;height:' + moot + 'px' }, h('div.in', U.oskusEl(id)), q.saab ? h('i.juurde', { html: U.svg('pluss') }) : null, h('b.aste.tr-num', silt)), h('span', { style: M && M.malle[koht[id][1]] && madalam(...koht[id]) ? 'margin-top:' + (10 + RIDA) + 'px' : null }, q.o.n)));
    }
    return el;
  };
  L.paneelid.oskused = { nimi: 'Skills', ikoon: 'oskused', klahv: 'K', vaht: 1, tee(O) {
    const punktid = h('span.tr-raha'), F = L.raam(O, { pais: punktid, kinni: 1, klass: 'tr-oskuseaken', jalus: [['1–6', 'put the chosen skill on a button'], ['Right-click', 'put on the right mouse button'], ['K', 'close']] }), K = m.K, harud = R.harud ? Object.keys(R.harud).filter(q => R.harud[q].klass === K.klass) : []; if (!harud.includes(haru0)) { haru0 = harud[0]; valik0 = null; }
    const leht = h('div.tr-oskuseleht'), selgitus = h('span.tr-vaike.selgitus'); let naidatud = null, kaart = null;
    const vali = id => { valik0 = id; L.heli('klops'); if (haru0 !== R.oskused[id].haru) { haru0 = R.oskused[id].haru; if (!L.lai) { O.uuenda(); return; } } for (const b of F.sisu.querySelectorAll('.tr-oskus')) b.setAttribute('aria-pressed', String(b.dataset.id === id)); naita(); };
    /* nupurida hiirega mängijale; pärast muutust uued numbrid puusse */
    const rida = L.nupurida({ vali: () => valik0, valmis: () => { margid(); naita(); }, naita: id => vali(id) });
    const haara = (e, id) => { if (e.pointerType !== 'mouse' || L.puude) return; if (e.button === 2) { if (L.lukus()) return; if (L.oskNupule(6, id)) { L.lukusta(130); if (valik0 !== id) vali(id); margid(); naita(); } return; } rida.haara(e, id); };
    const margid = () => { for (const b of F.sisu.querySelectorAll('.tr-oskus')) { const k = L.puude ? [] : L.oskKus(b.dataset.id), v = b.querySelector('.nr'); if (v) v.remove(); if (k.length) b.querySelector('.pilt').append(h('i.nr', { 'aria-hidden': 'true' }, k.map(i => (i === 6 ? U.ik('paremnupp') : h('span', i + 1))))); } };
    /* telefoni vaade, kus nupud on samas kaares mis mängus. Oskus, millel nuppu veel ei ole, on seal kohe valitud */
    const paiguta = id => { kaart = L.nupukaart({ algne: L.oskNupuks(id) && !L.oskKus(id).length ? id : null, tagasi }); F.h2.textContent = 'Buttons'; U.tyhjenda(F.sisu).append(kaart.el); kaart.uuenda(); }, tagasi = () => { if (!kaart) return; L.oskKatki(); kaart = null; F.h2.textContent = 'Skills'; L.lukusta(200); uuenda(); };
    const opi = id => { const r = Q().opi(K, id); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.heli('leid1'); L.muutus(); O.uuenda(); const b = F.el.querySelector('.tr-oskus[aria-pressed=true] .pilt'); if (b && b.animate) b.animate([{ filter: 'brightness(3) drop-shadow(0 0 20px #ffcf7d)' }, { filter: 'none' }], { duration: 600 }); };
    const unusta = () => (Q().nulli && Object.keys(K.osk).length ? L.nupp('Forget all skills', () => { const hd = Q().nulliHind ? Q().nulliHind(K) : 0; L.kysi('Forget all skills?', 'All skill points come back and you can spend them again. ' + (hd ? 'This costs ' + U.taalrit(hd) + '.' : 'Right now it is free.'), hd ? 'Forget (' + U.arv(hd) + ')' : 'Forget', () => { const r = Q().nulli(K, 'osk'); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.heli('riie'); L.muutus(); O.uuenda(); }); }, { klass: 'vaikne oht tr-unusta' }) : null);
    /* valitud oskuse leht: mis see on, mida teeb praegu ja mis muutub järgmisel astmel */
    const sisu = id => {
      const q = tee(id), A = L.A(), read = Q().oskuseTekst(K, id, A), n = Math.max(1, q.e), nyyd = R.yksus(q.o.kirjeldus(n, A)), edasi = q.a && q.a < q.o.max ? R.yksus(q.o.kirjeldus(n + 1, A)) : null, v = edasi ? muutus(nyyd, edasi) : null, hind = read.find(r => /^Cost|^Always/.test(r)) || '', aste = read.find(r => /^Rank \d|^Not learned/.test(r)) || ''; let vaike = null;
      if (v && !v.some(Array.isArray) && q.o.arvud) { const a = q.o.arvud(n, A).k, b = q.o.arvud(n + 1, A).k; if (a > 0 && b > a) vaike = 'At the next rank damage grows by ' + Q().arv((b / a - 1) * 100, 0) + '%.'; }
      return [h('div.pea', h('div.pilt', { klass: q.o.passiivne ? 'passiivne' : '' }, h('div.in', U.oskusEl(id))), h('div', h('h3', q.o.n), h('p.aste.tr-num', aste.replace(/\.$/, '')), h('div.tr-astmed', { 'aria-hidden': 'true' }, Array.from({ length: q.o.max }, (_, i) => h('i', { klass: i < q.a ? 'on' : i < q.e ? 'lisa' : '' }))))),
        h('div.tr-kerib.jutt', q.o.tuum && !(L.pysti && L.H < 860) ? h('p.tuum', R.yksus(q.o.tuum)) : null, h('h4.tr-osa', h('span', 'Rank ' + n, edasi ? [' → ', h('b', n + 1)] : null)), h('p.mida', v ? v.map(t => (Array.isArray(t) ? h('span.tr-vahetus.tr-num', h('b', t[0]), ' → ', h('b.uus', t[1])) : t)) : nyyd), edasi && !v ? h('p.uus', edasi) : null, vaike ? h('p.uus', vaike) : null, q.o.passiivne && !(L.pysti && L.H < 720) ? null : h('p.hind.tr-num', hind.replace(/\.$/, '').split('. ').map(t => h('span', t))), q.o.koos ? h('p.koos', R.yksus(q.o.koos)) : null, q.o.tase === 1 && !q.o.passiivne && !(L.pysti && L.H < 640) ? h('p.koos.algoskus', 'Grows with your weapon: worth raising later on, too.') : null, L.lai && F.sisu.querySelector('.all .tr-unusta') ? null : unusta())];
    };
    const jalg = id => {
      const q = tee(id), on = !!q.a && !q.o.passiivne, nuputa = on && !L.oskKus(id).length, silt = q.o.passiivne ? 'Always on, it needs no button.' : !on ? 'Once learned, it can go on a button.' : nuputa ? 'Choose a button to use it with' : L.lai && !L.puude ? 'Drag a skill to a button or from button to button' : 'The button you use it with', b = L.nupp(q.a >= q.o.max ? 'Highest rank' : q.a ? 'Raise rank' : 'Learn', () => opi(id), { pea: q.saab ? 1 : 0, keelatud: q.saab ? null : q.miks || 'Not right now.', lisa: q.saab ? U.mitu(1, 'skill point', 'skill points') : q.a >= q.o.max ? null : (q.miks || '').replace(/\.$/, ''), heli: null, klass: 'tr-opi' });
      if (L.lai && !L.puude) { selgitus.textContent = silt; selgitus.classList.toggle('nuputa', nuputa); rida.uuenda(); return [null, b]; } if (!L.puude) { rida.uuenda(); return [h('div.nupule', h('span.tr-vaike', { klass: nuputa ? 'nuputa' : '' }, silt), rida.el), b]; }
      const p = L.nupp(nuputa ? 'Put on a button' : 'Arrange buttons', () => paiguta(id), { klass: 'tr-paiguta' + (nuputa ? ' nuputa' : '') }); p.insertAdjacentHTML('afterbegin', L.kaarePilt(id)); return [h('div.nupule', p), b];
    };
    const naita = () => { const vana = leht.querySelector('.jutt'), sc = vana && naidatud === valik0 ? vana.scrollTop : 0, [nupule, b] = jalg(valik0), madal = F.sisu.querySelector('.tr-nupukoht'); U.tyhjenda(leht).append(...sisu(valik0)); if (madal) U.tyhjenda(madal).append(nupule); else if (nupule) leht.append(nupule); leht.append(b); const jutt = leht.querySelector('.jutt'); jutt.scrollTop = sc; L.hajuta(jutt)(); leht.classList.toggle('uus', naidatud !== null && naidatud !== valik0); naidatud = valik0; };
    const uuenda = () => {
      if (kaart) { if (L.puude) { kaart.uuenda(); return; } kaart = null; F.h2.textContent = 'Skills'; } const W = F.sisu.clientWidth, H = F.sisu.clientHeight, napp = L.pysti && L.H < 720; if (!W || !H) return; F.sisu.style.padding = napp ? '4px 12px 9px' : ''; U.tyhjenda(F.sisu); U.tyhjenda(punktid).append(h('span', { klass: K.oskPunkte > 0 ? 'tr-punkte' : 'tr-vaike' }, L.W < 350 ? U.mitu(K.oskPunkte, 'point', 'points') : U.mitu(K.oskPunkte, 'skill point', 'skill points')));
      if (!valik0 || !R.oskused[valik0] || R.oskused[valik0].haru !== haru0) valik0 = Object.keys(R.oskused).find(i => R.oskused[i].haru === haru0 && (K.oskPunkte > 0 ? tee(i).saab : m.K.osk[i])) || Object.keys(R.oskused).find(i => R.oskused[i].haru === haru0);
      const s = getComputedStyle(F.sisu), w = W - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), hh = H - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      if (L.lai) {
        const kitsas = w < 940, lehelai = Math.round(piira(w * .32, 288, 372)), vahe = kitsas ? 14 : 24, kol = Math.floor((w - lehelai - vahe - 2 * vahe - (kitsas ? 6 : 24)) / 3), pais = kitsas ? 40 : 80, alla = hh < 480 ? 54 : 68, uh = hh - pais - alla, moot = Math.round(piira(Math.min(uh * .148, kol * .36), 44, 78));
        F.sisu.append(h('div.tr-oskused', { style: 'grid-template-columns:minmax(0,1fr) ' + lehelai + 'px;column-gap:' + (kitsas ? 20 : 48) + 'px' }, h('div.puud', h('div.harud', { style: 'column-gap:' + vahe + 'px' }, harud.map(x => h('div.haru', { style: 'width:' + kol + 'px' }, h('h3', R.harud[x].n), kitsas ? null : h('p.tr-vaike', R.harud[x].kirjeldus), puu(x, kol, uh, moot, null, vali, valik0, haara)))), h('div.all', { style: 'height:' + alla + 'px' }, kitsas && !L.puude ? null : unusta(), L.puude ? null : selgitus, L.puude ? null : rida.el)), leht));
      } else {
        const vahed = h('div.tr-harud', harud.map(x => h('button', { role: 'tab', 'aria-selected': String(x === haru0), onclick: L.klops(() => { if (haru0 === x) return; haru0 = x; valik0 = null; L.heli('klops'); O.uuenda(); }) }, R.harud[x].n)));
        /* külili telefon: ikoonid nii suured, et sakid (56), puu koos nimedega ja kuus nuppu (48) mahuvad ära; kui kitsas on, jääb kiri nuppude kohalt (27) ära */
        if (L.madal) { const pw = Math.floor(piira(w * .54, 264, 440)), ruum = hh - 56 - mootmed(harud, pw, 0).h - 50, silt = ruum - 27 >= 80, mo = Math.floor(piira((silt ? ruum - 27 : ruum) / 2, 30, 58)); F.sisu.append(h('div.tr-oskused.madal', { klass: [silt ? '' : 'sildita', pw < 288 ? 'kitsalt' : ''].join(' '), style: 'grid-template-columns:' + pw + 'px minmax(0,1fr)' }, h('div.puud', vahed, puu(haru0, pw, 0, mo, mootmed(harud, pw, mo), vali, valik0, haara), h('div.tr-nupukoht')), leht)); }
        else { const pw = Math.min(w, 460), mo = L.H < 600 ? 40 : napp ? 52 : 62; F.sisu.append(h('div.tr-oskused.pysti', { klass: (napp ? 'napp ' : '') + (L.H < 600 ? 'pisi' : '') }, vahed, puu(haru0, pw, 0, mo, mootmed(harud, pw, mo), vali, valik0, haara), leht)); }
      }
      margid(); naita();
    };
    O.klahv = e => { if (kaart) { if (e.key !== 'Escape') return false; tagasi(); return true; } const i = '123456'.indexOf(e.key); if (i < 0 || e.key.length !== 1) return false; if (L.oskNupule(i, valik0)) { margid(); naita(); } return true; };
    O.algus = tagasi; O.tyhista.push(L.oskKatki);
    O.uuenda = uuenda; O.valmis = () => { uuenda(); if (!L.lai && U.fondid) U.fondid.then(on => { if (on && L.paneel() === O) uuenda(); }); }; const mj = () => { if (L.paneel() === O) uuenda(); }; L.mootjad.push(mj); O.tyhista.push(() => L.mootjad.splice(L.mootjad.indexOf(mj), 1)); return F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
