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

  /* ---------- Leht ---------- */
  L.paneelid.leht = { nimi: 'Hero', lyhi: 'Hero', ikoon: 'leht', klahv: 'C', vaht: 1, tee(O) {
    const F = L.raam(O, { style: '--pw:940px;--ph:680px' }), vas = h('div'), par = h('div.tr-ryhmad'), keha = h('div'); let avatud = null; F.sisu.append(keha); keha.append(vas, par);
    const uuenda = () => {
      const K = m.K, A = L.A(), sc = F.sisu.scrollTop; keha.style.cssText = L.lai ? 'display:grid;grid-template-columns:330px minmax(0,1fr);gap:22px;align-items:start' : L.madal ? 'display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px;align-items:start' : 'display:flex;flex-direction:column;gap:14px'; par.style.gridTemplateColumns = L.lai && L.W < 900 ? 'minmax(0,1fr)' : '';
      U.tyhjenda(vas); vas.style.cssText = 'display:flex;flex-direction:column;gap:10px'; const p = Q().xpPiir ? Q().xpPiir(K.tase) : 100, C = Q().KLASS && Q().KLASS[K.klass];
      vas.append(h('div.tr-leht-pea', U.minuPortree(L, K, L.madal ? 92 : L.W < 360 ? 104 : 128), h('div', { style: 'flex:1;min-width:0' }, h('h3', K.nimi), h('p', (C ? C.n : R.KLASSID[K.klass]) + ', level ' + K.tase + (K.karm ? ', one life' : '')), h('div.tr-kude.kuld', { title: 'Experience' }, h('i', { style: 'width:' + (isFinite(p) ? piira(K.xp / p, 0, 1) * 100 : 100).toFixed(1) + '%' })), h('p.tr-vaike.tr-num', { style: 'margin:4px 0 0' }, isFinite(p) ? U.arv(K.xp) + '\u00a0/\u00a0' + U.arv(p) + ' experience' : 'Highest level'))));
      if (K.omPunkte > 0) vas.append(h('div', h('span.tr-punkte', U.mitu(K.omPunkte, 'attribute point', 'attribute points') + ' to spend')));
      const om = h('div.tr-lohk'); const leht = Q().leht ? Q().leht(K, A) : [], pohi = leht[0] && leht[0].read[0] && leht[0].read[0].om ? leht[0] : null;
      for (const id of ['joud', 'osav', 'tark', 'visa']) { const r = pohi && pohi.read.find(z => z.om === id), oma = C && C.pohi === id; om.append(h('div.tr-om', { style: oma ? 'background:rgba(226,180,76,.09)' : null }, h('span', (Q().OMADUSED || {})[id] || id, h('small', r ? r.selgitus : '')), h('b.tr-num', U.arv(A ? A[id] : K.om[id])), K.omPunkte > 0 ? L.nupp('', e => { const q = Q().panePunkt(K, id, 1); if (q.ok) { L.heli('klops'); L.muutus(); L.tapiAeg = 0; O.uuenda(); } }, { ikoon: 'pluss', ruut: 1, pea: oma ? 1 : 0, silt: 'Add: ' + ((Q().OMADUSED || {})[id] || id), heli: null }) : h('span'))); }
      vas.append(om); U.tyhjenda(par); leht.forEach((g, gi) => { if (g === pohi) return; const kast = h('div.tr-lohk'); g.read.forEach((r, i) => { const v = gi + '.' + i, b = h('button.tr-naitaja', { 'aria-expanded': String(avatud === v), onclick: L.klops(() => { avatud = avatud === v ? null : v; L.heli('klops'); O.uuenda(); }) }, h('span', r.n), h('b', String(r.v)), avatud === v && r.selgitus ? h('small', r.selgitus) : null); kast.append(b); }); par.append(h('div.tr-ryhm', h('h4.tr-pealk', g.ryhm), kast)); });
      F.sisu.scrollTop = sc;
    };
    O.uuenda = uuenda; uuenda(); return F.el; } };

  /* ---------- Oskused ---------- */
  let haru0 = null, valik0 = null;
  const tee = id => { const o = R.oskused[id], K = m.K, a = K.osk[id] || 0, s = Q().saabOppida ? Q().saabOppida(K, id) : { ok: false }, A = L.A(), e = A && A.osk ? A.osk[id] || a : a; return { o, a, e, saab: s.ok, miks: s.miks, punkt: s.punkt }; };
  /* üks haru: viis astet vasakult paremale, ülal tegusad, all passiivsed oskused */
  const puu = (hid, laius, moot, vali, valitud) => {
    const ids = Object.keys(R.oskused).filter(i => R.oskused[i].haru === hid), kol = laius / 5, rh = moot + (L.lai ? 29 : moot > 54 ? 40 : 34), el = h('div', { style: 'position:relative;width:' + laius + 'px;height:' + (rh * 2 + 2) + 'px;flex:none' }), koht = id => { const o = R.oskused[id]; return [(piira(o.rida, 1, 5) - .5) * kol, (o.passiivne ? rh : 0) + moot / 2 + 2]; };
    let j = ''; for (const id of ids) { const o = R.oskused[id]; if (!o.eeldus || !R.oskused[o.eeldus]) continue; const [x1, y1] = koht(o.eeldus), [x2, y2] = koht(id), on = (m.K.osk[o.eeldus] || 0) > 0; j += '<path d="M' + x1 + ' ' + y1 + (y1 === y2 ? 'H' + x2 : 'C' + (x1 + kol * .4) + ' ' + (y1 + rh * .3) + ' ' + (x2 - kol * .6) + ' ' + y2 + ' ' + x2 + ' ' + y2) + '" fill="none" stroke="#0a0705" stroke-width="8"/><path d="M' + x1 + ' ' + y1 + (y1 === y2 ? 'H' + x2 : 'C' + (x1 + kol * .4) + ' ' + (y1 + rh * .3) + ' ' + (x2 - kol * .6) + ' ' + y2 + ' ' + x2 + ' ' + y2) + '" fill="none" stroke="' + (on ? '#d9a94a' : '#4f4638') + '" stroke-width="4"' + (on ? '' : ' stroke-dasharray="3 7"') + ' stroke-linecap="round"/>'; }
    el.innerHTML = '<svg style="position:absolute;inset:0" width="' + laius + '" height="' + rh * 2 + '" aria-hidden="true">' + j + '</svg>';
    /* mitmesõnaline nimi, mis läheks kõrvalveeru nimega kokku, murtakse oma veeru laiuseks */
    const lai = o => o.n.length * 7, kitsas = o => / /.test(o.n) && ids.some(i => { const p = R.oskused[i]; return p !== o && !!p.passiivne === !!o.passiivne && Math.abs(p.rida - o.rida) === 1 && (lai(p) + lai(o)) / 2 > kol - 4; });
    for (const id of ids) { const q = tee(id), [x, y] = koht(id), w = Math.min(Math.max(kol + 16, 88), 2 * Math.min(x, laius - x) + 10), b = h('button.tr-oskus', { klass: (q.o.passiivne ? 'passiivne ' : '') + (!q.a && !q.saab ? 'lukus ' : '') + (q.saab ? 'saab' : ''), 'aria-pressed': String(valitud === id), 'aria-label': q.o.n + ', rank ' + q.a, style: 'position:absolute;left:' + (x - w / 2) + 'px;top:' + (y - moot / 2) + 'px;width:' + w + 'px;max-width:none;min-height:' + (moot + 16) + 'px', onclick: L.klops(() => vali(id)) }, h('div.pilt', { style: 'width:' + moot + 'px;height:' + moot + 'px' }, h('div.in', U.oskusEl(id)), q.a ? h('b.aste.tr-num', { style: q.e > q.a ? 'color:#a9c9ff' : null }, q.e) : null), h('span', { style: kitsas(q.o) ? 'max-width:' + Math.floor(kol - 2) + 'px' : kol < 62 && !q.o.passiivne && q.o.rida % 2 === 0 ? 'margin-top:15px' : null }, q.o.n)); el.append(b); }
    /* varufont võib olla laiem ja pikk sõna ei murdu: äärmise veeru nimi, mis jääks raami taha, nihkub sissepoole, ja mis pärast seda ikka kattub, nihkub rea võrra alla */
    requestAnimationFrame(() => {
      const read = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; }; let kast = el.parentElement; while (kast && getComputedStyle(kast).overflowX === 'visible') kast = kast.parentElement; const k = kast && kast.getBoundingClientRect(), z = el.getBoundingClientRect().width / laius || 1;
      if (k) for (const e of el.querySelectorAll('.tr-oskus>span')) { const r = read(e); if (!r.length) continue; const v = k.left + 2 - Math.min(...r.map(q => q.left)), p = Math.max(...r.map(q => q.right)) - k.right + 2, d = v > 0 ? v : p > 0 ? -p : 0; if (d) e.style.transform = 'translateX(' + (d / z).toFixed(1) + 'px)'; }
      const S = [...el.querySelectorAll('.tr-oskus:not(.passiivne)>span')].map(e => ({ e, r: read(e) })).filter(q => q.r.length).sort((a, b) => a.r[0].left - b.r[0].left);
      for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; if (a.r.some(p => b.r.some(q => p.right - q.left > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1))) { const k = a.r.length < b.r.length ? a : b; k.e.style.marginTop = '15px'; k.r = read(k.e); } }
    });
    return el;
  };
  L.paneelid.oskused = { nimi: 'Skills', ikoon: 'oskused', klahv: 'K', vaht: 1, tee(O) {
    const punktid = h('span.tr-raha'), F = L.raam(O, { pais: punktid, kinni: 1, style: '--pw:1000px;--ph:740px' }), K = m.K, harud = R.harud ? Object.keys(R.harud).filter(q => R.harud[q].klass === K.klass) : []; if (!harud.includes(haru0)) { haru0 = harud[0]; valik0 = null; } let nuppu = -1;
    const vali = id => { valik0 = id; haru0 = R.oskused[id].haru; L.heli('klops'); O.uuenda(); };
    const info = id => {
      const el = h('div.tr-oskuseinfo'), q = tee(id), read = Q().oskuseTekst ? Q().oskuseTekst(K, id, L.A()) : [q.o.n]; el.append(h('div', { style: 'display:flex;gap:10px;align-items:baseline;justify-content:space-between' }, h('h3', q.o.n), h('b.tr-num', { style: 'white-space:nowrap;color:var(--kask);font-size:17px' }, q.a ? q.a + '\u00a0/\u00a0' + q.o.max : 'not learned'))); let i = 0;
      for (const r of read) { i++; if (!r || /^Rank \d+ \/ \d+\.$|^Not learned\.$/.test(r)) continue; if (/^Next rank: /.test(r)) el.append(h('p.jargmine', r)); else if (i === 1) el.append(h('p.tr-tekst', { style: 'font-style:italic;color:#e9d8b4' }, r)); else if (r === q.miks) el.append(h('p.tr-halb', r)); else el.append(h('p', { style: /^Cost|^Always|^Rank/.test(r) ? 'color:var(--linane2)' : null }, r)); } return el; };
    const pesad6 = id => { const el = h('div.tr-pesad6'); for (let i = 0; i < 6; i++) { const oid = K.nupud[i]; el.append(h('button', { klass: oid === id ? 'on' : '', 'aria-label': 'Button ' + (i + 1) + (oid ? ': ' + R.oskused[oid].n : ': empty'), title: oid ? R.oskused[oid].n : 'Empty button', onclick: L.klops(() => { const j = K.nupud.indexOf(id); if (oid === id) K.nupud[i] = null; else { if (j >= 0) K.nupud[j] = oid || null; K.nupud[i] = id; } L.heli('klops'); L.muutus(); L.salvesta(); O.uuenda(); }) }, h('div.in', oid ? U.oskusEl(oid) : null), h('i', i + 1))); } return el; };
    const opi = id => { const r = Q().opi(K, id); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.heli('leid1'); L.muutus(); O.uuenda(); const b = F.el.querySelector('.tr-oskus[aria-pressed=true] .pilt'); if (b && b.animate) b.animate([{ filter: 'brightness(3) drop-shadow(0 0 20px #ffcf7d)' }, { filter: 'none' }], { duration: 600 }); };
    let ks = 0; const uuenda = () => {
      const vana = F.sisu.querySelector('.tr-kerib'); if (vana) ks = vana.scrollTop; U.tyhjenda(F.sisu); U.tyhjenda(punktid); punktid.append(h('span', { klass: K.oskPunkte > 0 ? 'tr-punkte' : '' }, L.W < 350 ? U.mitu(K.oskPunkte, 'point', 'points') : U.mitu(K.oskPunkte, 'skill point', 'skill points')));
      if (!valik0 || !R.oskused[valik0] || R.oskused[valik0].haru !== haru0) valik0 = Object.keys(R.oskused).find(i => R.oskused[i].haru === haru0 && (K.oskPunkte > 0 ? tee(i).saab : m.K.osk[i])) || Object.keys(R.oskused).find(i => R.oskused[i].haru === haru0);
      const q = tee(valik0), unusta = Q().nulli && Object.keys(K.osk).length ? L.nupp('Forget', () => { const hd = Q().nulliHind ? Q().nulliHind(K) : 0; L.kysi('Forget all skills?', 'All skill points come back and you can spend them again. ' + (hd ? 'This costs ' + U.taalrit(hd) + '.' : 'Right now it is free.'), hd ? 'Forget (' + U.arv(hd) + ')' : 'Forget', () => { const r = Q().nulli(K, 'osk'); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.heli('riie'); L.muutus(); O.uuenda(); }); }, { silt: 'Forget all skills and spend the points again' }) : null;
      const opiN = L.nupp(q.a ? 'Raise rank' : 'Learn', () => opi(valik0), { pea: q.saab ? 1 : 0, keelatud: q.saab ? null : q.miks || 'Not right now.', heli: null }), kask = h('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, opiN, unusta); opiN.style.flex = '1 1 150px';
      const nupule = q.a && !q.o.passiivne ? h('div', { style: 'display:flex;flex-direction:column;gap:5px' }, L.pysti && L.H < 640 ? null : h('span.tr-vaike', 'Choose a button for it:'), pesad6(valik0)) : null;
      if (L.lai) { const v = h('div.tr-kerib', { style: 'display:flex;flex-direction:column;gap:6px;padding-right:4px' }), w = Math.min(560, F.sisu.clientWidth - 24 - 340), vh = (F.sisu.clientHeight - 24 - 12) / 3, mo = Math.round(piira((vh - 42) / 2 - 29, 38, 58)); for (const x of harud) v.append(h('div.tr-lohk', { style: 'padding:8px 10px 4px' }, h('div', { style: 'display:flex;gap:12px;align-items:baseline;margin-bottom:5px' }, h('h4.tr-pealk', R.harud[x].n), h('span.tr-vaike', R.harud[x].kirjeldus)), puu(x, w - 20, mo, vali, valik0))); const p = h('div', { style: 'display:flex;flex-direction:column;gap:10px;min-height:0;flex:1' }, h('div.tr-lohk.tr-kerib', { style: 'flex:0 1 auto;min-height:120px' }, info(valik0)), nupule, kask); F.sisu.append(h('div', { style: 'display:flex;gap:16px;height:100%' }, v, p)); }
      else {
        const vahed = h('div.tr-harud', harud.map(x => h('button', { role: 'tab', 'aria-selected': String(x === haru0), onclick: L.klops(() => { haru0 = x; valik0 = null; ks = 0; L.heli('klops'); O.uuenda(); }) }, R.harud[x].n)));
        if (L.madal) { const w = Math.min(420, F.sisu.clientWidth * .52); F.sisu.append(h('div', { style: 'display:flex;gap:14px;height:100%' }, h('div.tr-kerib', { style: 'width:' + w + 'px;flex:none;padding:0 6px' }, vahed, puu(haru0, w - 16, 54, vali, valik0)), h('div', { style: 'flex:1;min-width:0;display:flex;flex-direction:column;gap:8px' }, h('div.tr-lohk.tr-kerib', { style: 'flex:1;min-height:0' }, info(valik0)), nupule, kask))); }
        else { const w = Math.min(520, F.sisu.clientWidth - 12); F.sisu.style.padding = '9px 6px 6px'; F.sisu.append(h('div', { style: 'display:flex;flex-direction:column;gap:8px;height:100%;align-items:center' }, h('div', { style: 'width:100%' }, vahed), puu(haru0, w, L.H < 640 ? 46 : 60, vali, valik0), h('div.tr-lohk.tr-kerib', { style: 'flex:1 1 0;min-height:0;width:100%' }, info(valik0)), nupule ? h('div', { style: 'width:100%' }, nupule) : null, h('div', { style: 'width:100%' }, kask))); }
      }
      const n = F.sisu.querySelector('.tr-kerib'); if (n && !L.lai) n.scrollTop = 0; else if (n) n.scrollTop = ks;
    };
    O.uuenda = uuenda; O.valmis = uuenda; const mj = () => { if (L.paneel() === O) uuenda(); }; L.mootjad.push(mj); O.tyhista.push(() => L.mootjad.splice(L.mootjad.indexOf(mj), 1)); return F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
