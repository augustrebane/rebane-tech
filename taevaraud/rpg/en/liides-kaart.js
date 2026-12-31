/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-kaart.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: nurgakaart, ruudukaart (avastatud osa M.nahtud järgi värvilaikudest: nurgakaardile seni, kuni paiga maal valmis ei ole) ja kaardipaneel. Selle paiga kaart on failis liides-paik.js, saare kaart failis liides-saar.js.
   L.kaardiMargid(mini) → [{ x, y, t, silt, … }] kõik, mida kaardil näha on · L.kaardiMark(c, märk, x, y, k, t) joonistab märgi · L.kaardiMina(c, S, x, y, k) kangelase noole. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, piira = (v, a, b) => (v < a ? a : v > b ? b : v), H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0);

/* ---------- Ruudustiku pilt: iga avastatud ruut värvitakse üks kord ---------- */
const PV = { meri: [38, 58, 74], rabavesi: [46, 52, 50], tee: [150, 124, 88], munakivi: [140, 130, 112], laudtee: [158, 124, 78], liiv: [150, 134, 98], muru: [84, 90, 58], kulu: [122, 112, 70], mets: [66, 72, 46], sammal: [72, 86, 52], turvas: [66, 56, 44], muda: [92, 76, 56], pold: [112, 90, 60], lehed: [128, 100, 52], muld: [98, 76, 56], vaip: [120, 46, 40], taevapind: [90, 44, 36], klaas: [92, 98, 104], hall: [120, 128, 124], jaa: [84, 120, 148] }, LUMINE = [178, 190, 210], TALVEL = {}, talvel = p => { if (p === 'jaa') return PV.jaa; let v = TALVEL[p]; if (!v) { const s = PV[p] || [92, 92, 70]; v = TALVEL[p] = s.map((q, i) => q * .42 + LUMINE[i] * .58); } return v; };
/* Pehme värvitempel: naaberruutude värvid sulavad kokku ja kandilisi ruute ei paista */
const SS = 8, templid = new Map(), tempel = (r, g, b) => { const k = (r >> 2) + ',' + (g >> 2) + ',' + (b >> 2); let t = templid.get(k); if (!t) { t = U.pildid.louend(24, 24); const c = t.getContext('2d'), q = c.createRadialGradient(12, 12, 3, 12, 12, 12), v = r + ',' + g + ',' + b; q.addColorStop(0, 'rgba(' + v + ',1)'); q.addColorStop(.5, 'rgba(' + v + ',.92)'); q.addColorStop(1, 'rgba(' + v + ',0)'); c.fillStyle = q; c.fillRect(0, 0, 24, 24); templid.set(k, t); } return t; };
U.Ruudukaart = function () {
  let ala = null, nah = null, cv = null, c = null, suur = null, pc = null, n = 0, teada = null; const S = 3;
  const t = {
    get pilt() { return cv; }, get suur() { return suur; }, S, SS,
    uuenda(a, nahtud) {
      if (!a || !a.w) return false; if (a !== ala || nahtud !== nah) { ala = a; nah = nahtud; cv = U.pildid.louend(a.w * S, a.h * S); c = cv.getContext('2d'); suur = U.pildid.louend(a.w * SS, a.h * SS); pc = suur.getContext('2d'); teada = new Uint8Array(a.w * a.h); n = 0; }
      if (!nah) return false; const w = ala.w, N = w * ala.h; let uusi = 0; for (let i = 0; i < N; i++) if (nah[i] && !teada[i]) { teada[i] = 1; uusi++; ruut(i % w, Math.floor(i / w), i); } n += uusi; return uusi > 0;
    }
  };
  const sein = (x, y) => x >= 0 && y >= 0 && x < ala.w && y < ala.h && (ala.tokk[y * ala.w + x] === 1);
  function ruut(x, y, i) {
    const k = ala.tokk ? ala.tokk[i] : 0, p = ala.pinnad ? ala.pinnad[ala.pind[i]] : null, v = ala.ilm && ala.ilm.talv && !ala.sees ? talvel(p) : PV[p] || (ala.sees ? [104, 96, 86] : [92, 92, 70]), se = ala.sein && ala.sein[i], hj = ((Math.imul(x * 374761 + y * 668265, 1274126177) >>> 8) & 255) / 255; let f = null; if (k === 4) return; const pane = (a, m) => { const q = m * (1.10 + hj * .14), t = tempel(Math.min(255, a[0] * q) | 0, Math.min(255, a[1] * q) | 0, Math.min(255, a[2] * q) | 0), z = SS * 2.3; pc.drawImage(t, (x + .5) * SS - z / 2, (y + .5) * SS - z / 2, z, z); }, ring = (a, b, r, varv) => { pc.fillStyle = varv; pc.beginPath(); pc.arc((x + a) * SS, (y + b) * SS, r * SS, 0, TAU); pc.fill(); };
    if (k === 3) { f = [34, 56, 72]; pane([34, 62, 80], 1); } else if (k === 1) { if (se || ala.sees) { let serv = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!sein(x + a, y + b)) serv = true; if (!serv) return; f = [206, 186, 148]; pc.fillStyle = '#17110c'; pc.fillRect(x * SS - .5, y * SS - .5, SS + 1, SS + 1); pc.fillStyle = '#cdb98f'; if (!sein(x + 1, y)) pc.fillRect((x + 1) * SS - 1.6, y * SS - .5, 1.6, SS + 1); if (!sein(x - 1, y)) pc.fillRect(x * SS, y * SS - .5, 1.6, SS + 1); if (!sein(x, y + 1)) pc.fillRect(x * SS - .5, (y + 1) * SS - 1.6, SS + 1, 1.6); if (!sein(x, y - 1)) pc.fillRect(x * SS - .5, y * SS, SS + 1, 1.6); } else { f = [44, 50, 34]; pane(v, .62); ring(.5 + (hj - .5) * .3, .5 + ((hj * 7) % 1 - .5) * .3, .62, 'rgba(12,16,10,.55)'); ring(.42 + (hj - .5) * .3, .58 + ((hj * 7) % 1 - .5) * .3, .50, hj > .7 ? '#6b5a26' : hj > .35 ? '#3c4a26' : '#2f3f27'); ring(.32 + (hj - .5) * .3, .68 + ((hj * 7) % 1 - .5) * .3, .22, hj > .7 ? '#8d7634' : '#566636'); } } else if (k === 2) { f = v.map(q => q * .72); pane(v, .9); ring(.5, .5, .26, 'rgba(20,16,12,.42)'); } else { f = v; pane(v, 1); }
    c.fillStyle = 'rgb(' + f.map(q => Math.round(q * (se && k === 1 ? 1 : .86))).join() + ')'; c.fillRect(x * S, y * S, S, S);
  }
  return t;
};

/* Lukus toad: võti on ühel tugeval vastasel (maailm-sees.js, votmed). U.votmega(o) → kas tema käes on võti; U.votmed(S, on) → { kandjad, uksed }, mis kaardil näha on:
   kandja sellest hetkest, kui temaga on kohtutud või lukku proovitud (o.votiM), uks siis, kui seda on nähtud või võti on käes (q.voti) */
U.votmega = o => !!o && o.kes === 'kuri' && !o.surnud && /^voti_/.test(o.annab || '');
U.votmed = (S, K, on) => { const lipud = (K && K.edu && K.edu.lipud) || {}, kandjad = [], uksed = []; for (const o of S.olendid) { if (!U.votmega(o)) continue; if (o.arkvel) o.votiM = 1; if (o.votiM && !o.peidus) kandjad.push(o); } for (const q of S.obj || []) { if (!q.lukk || q.teade || q.peidus || q.olek !== 'kinni') continue; const voti = !!lipud['voti_' + q.lukk]; if (voti || on(q.x, q.y)) uksed.push({ q, voti }); } return { kandjad, uksed }; };
U.lukuKandja = (S, q) => (q && q.lukk && S.olendid.find(o => U.votmega(o) && o.annab === 'voti_' + q.lukk)) || null;
/* väike võti lõuendil: võru vasakul, keel ja kaks hammast */
U.votike = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; for (const [v, w] of [['#1a0f07', 4.4], ['#ffd76a', 1.9]]) { c.strokeStyle = v; c.lineWidth = w; c.beginPath(); c.arc(-4, 0, 3, 0, TAU); c.moveTo(-1, 0); c.lineTo(7, 0); c.moveTo(4, 0); c.lineTo(4, 3); c.moveTo(7, 0); c.lineTo(7, 3.4); c.stroke(); } c.restore(); };

/* mis selles paigas kaardil näha on: [{ x, y, t, silt }] */
const margid = (L, mini) => {
  const m = L.m, S = m.S, v = [], nah = m.M && m.M.nahtud, a = m.ala; if (!S || !a) return v; const on = (x, y) => { if (!nah) return true; const i = Math.floor(y) * a.w + Math.floor(x); return !!nah[i]; };
  for (const q of S.valjad || a.valjad || []) if (on(q.x, q.y)) v.push({ x: q.x, y: q.y, t: 'uks', silt: q.silt || (R.maailm && R.maailm.alad && R.maailm.alad[q.ala] || {}).nimi });
  for (const q of S.obj || []) { if (q.peidus || !on(q.x, q.y)) continue; const p = String(q.p || ''); if (p === 'teekivi') v.push({ x: q.x, y: q.y, t: 'teekivi', on: q.olek === 'sees', silt: 'Waystone' }); else if (/^kirst/.test(p) && q.olek === 'kinni') v.push({ x: q.x, y: q.y, t: 'kirst' }); else if (/^trepp|^luugike/.test(p) && q.tegu) v.push({ x: q.x, y: q.y, t: 'uks', silt: q.silt }); }
  for (const o of S.olendid) { if (o === S.me || o.surnud || o.peidus) continue; if (o.kes === 'npc') v.push({ x: o.x, y: o.y, t: 'npc', silt: o.nimi, hv: L.huvi ? L.huvi(o) : 0 }); else if (o.kes === 'kaaslane') v.push({ x: o.x, y: o.y, t: 'kaaslane' }); else if (o.kes === 'sober') v.push({ x: o.x, y: o.y, t: 'sober', silt: o.nimi || 'Friend', c: L.sobraVarv ? L.sobraVarv(o.pid) : '#8fdcff' }); else if (o.kes === 'kuri' && (o.arkvel || (S.P && S.P.jaljekytt && (o.eliit || o.boss))) && (mini || on(o.x, o.y))) v.push({ x: o.x, y: o.y, t: o.boss ? 'boss' : o.eliit ? 'eliit' : 'kuri' }); }
  for (const q of S.maas) if (q.h >= 3) v.push({ x: q.x, y: q.y, t: 'leid', c: U.varv(q.ese || q) });
  { const V = U.votmed(S, m.K, on); for (const { q, voti } of V.uksed) v.push({ x: q.x, y: q.y, t: 'lukk', on: voti, serv: voti }); for (const o of V.kandjad) v.push({ x: o.x, y: o.y, t: 'voti', serv: 1 }); }
  /* ülesannete sihid: jälgitav on suurem ja peal; mitu ülesannet samas kohas on üks leek */
  const jq = L.juht && L.juht.q, koos = new Map(); for (const y of L.ylesanded()) { const j = !!jq && jq.id === y.id, ot = j && L.otse ? L.otse() : null, p = ot && ot.viis === 'kivi' ? ot : R.yl.sihikoht(m.K, S, a, y); if (!p) continue; const k = Math.round(p.x) + '|' + Math.round(p.y), e = koos.get(k); if (!e || j || (y.pea && !e.jalgi)) koos.set(k, { x: p.x, y: p.y, t: 'siht', pea: y.pea, jalgi: j }); } v.push(...[...koos.values()].sort((p, q) => p.jalgi - q.jalgi));
  return v;
};
const joonistaMark = (c, q, x, y, k, t) => {
  const romb = (r, f, s) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1.3 * k; c.stroke(); } }, ring = (r, f, s) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1.3 * k; c.stroke(); } };
  switch (q.t) {
    case 'uks': c.fillStyle = '#f4ead2'; c.strokeStyle = '#1c120a'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(x - 4 * k, y + 5 * k); c.lineTo(x - 4 * k, y - 2 * k); c.arc(x, y - 2 * k, 4 * k, Math.PI, 0); c.lineTo(x + 4 * k, y + 5 * k); c.closePath(); c.fill(); c.stroke(); break;
    case 'teekivi': romb(5.5 * k, q.on ? '#ffc56b' : '#8c8a86', '#1c120a'); break; case 'kirst': c.fillStyle = '#e2b44c'; c.strokeStyle = '#1c120a'; c.lineWidth = 1.2 * k; c.fillRect(x - 4 * k, y - 3 * k, 8 * k, 6 * k); c.strokeRect(x - 4 * k, y - 3 * k, 8 * k, 6 * k); break;
    case 'npc': ring((q.hv ? 4.4 : 3.6) * k, q.hv > 1 ? '#ffc63d' : q.hv ? '#f4ead2' : '#9fd58a', '#16240f'); break; case 'kaaslane': ring(2.6 * k, '#7fb8d8', '#0f1c24'); break; case 'sober': ring(4.8 * k, q.c, '#140b06'); ring(1.8 * k, '#fffaf0', null); break; case 'kuri': ring(2.4 * k, '#e04a34', null); break; case 'eliit': ring(3.4 * k, '#ff7a4a', '#2a0a04'); break; case 'boss': romb(6.5 * k, '#ff3d22', '#2a0a04'); break; case 'leid': romb((3.4 + Math.sin(t * 5)) * k, q.c, '#1c120a'); break;
    case 'voti': ring(8 * k, 'rgba(20,11,6,.9)', '#ffd76a'); U.votike(c, x - .8 * k, y - .8 * k, k * .72); break;
    case 'lukk': { const w = 4.6 * k; c.lineWidth = 1.9 * k; c.strokeStyle = '#1c120a'; c.fillStyle = q.on ? '#ffd76a' : '#a9a49a'; c.beginPath(); c.arc(x, y - 1.6 * k, 2.9 * k, Math.PI, 0); c.lineWidth = 3.6 * k; c.stroke(); c.lineWidth = 1.6 * k; c.strokeStyle = c.fillStyle; c.stroke(); c.lineWidth = 1.2 * k; c.strokeStyle = '#1c120a'; c.fillRect(x - w, y - 1.6 * k, w * 2, 7 * k); c.strokeRect(x - w, y - 1.6 * k, w * 2, 7 * k); break; }
    case 'siht': U.leek(c, x, y - 3 * k, (q.jalgi ? .92 + .07 * Math.sin(t * 4) : .66) * k, q.pea, 1); break;
  }
};
const joonistaMina = (c, S, x, y, k) => { const a = S.me.suund || 0, d = R.geo.ekraanil(Math.cos(a), Math.sin(a), 0), n = Math.atan2(d[1], d[0]); c.save(); c.translate(x, y); c.rotate(n); c.fillStyle = '#fff'; c.strokeStyle = '#1c0d06'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(7 * k, 0); c.lineTo(-5 * k, -4.8 * k); c.lineTo(-2.5 * k, 0); c.lineTo(-5 * k, 4.8 * k); c.closePath(); c.fill(); c.stroke(); c.restore(); };

U.osad.kaart = L => {
  const h = U.h, m = L.m, RK = L.ruudukaart = new U.Ruudukaart(); L.kaardiMargid = mini => margid(L, mini); L.kaardiMark = joonistaMark; L.kaardiMina = joonistaMina;
  /* esimene samm teel alast a alasse b (laiuti otsing naabrite kaudu) */
  L.teele = (a, b) => { const A = R.maailm && R.maailm.alad; if (!A || !A[a] || a === b) return null; const eel = { [a]: null }, jrk = [a]; while (jrk.length) { const x = jrk.shift(); if (x === b) { let y = b; while (eel[y] !== a && eel[y] != null) y = eel[y]; return y; } for (const n of (A[x] && A[x].naabrid) || []) if (!(n in eel)) { eel[n] = x; jrk.push(n); } } return null; };

  /* ---------- Minikaart ---------- */
  const cv = L.miniCv, c = cv.getContext('2d'); let kt = 0, ut = 0; L.igal(dt => {
    const S = m.S, M = m.M; if (!S || !m.K || L.ekraaniNimi || !m.ala || L.avatud) return; const PP = L.paigapilt; ut -= dt; if (ut <= 0) { ut = .35; if (PP) { PP.alusta(m.ala); PP.avasta(); } if (!PP || !PP.valmis) RK.uuenda(m.ala, (M && M.nahtud) || null); } kt -= dt; if (kt > 0) return; kt = .085;
    const px = parseFloat(getComputedStyle(L.miniEl).width) * .9 || 80, d = U.dpr(), n = Math.round(px * d); if (cv.width !== n) cv.width = cv.height = n; const k = d * (px > 110 ? 2.5 : 1.95), me = S.me, C = n / 2, s = RK.S; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c0a08'; c.fillRect(0, 0, n, n); const maal = !!PP && PP.mini(c, n, k, me); if (!maal && !RK.pilt) return; const X = (x, y) => [C + ((x - me.x) + (y - me.y)) * k, C + ((x - me.x) - (y - me.y)) * k / 2];
    if (!maal) { const o = X(0, 0); c.setTransform(k / s, k / 2 / s, k / s, -k / 2 / s, o[0], o[1]); c.imageSmoothingEnabled = true; c.drawImage(RK.pilt, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); } if (L.seade('teejuht')) U.teeKaardile(c, L.juht, X, d);
    for (const q of margid(L, true)) { let [x, y] = X(q.x, q.y); const dd = H(x - C, y - C), r = C - 7 * d; if (dd > r) { if (q.t !== 'siht' && q.t !== 'boss' && q.t !== 'sober' && !q.serv) continue; x = C + (x - C) / dd * r; y = C + (y - C) / dd * r; } joonistaMark(c, q, x, y, d * .95, L.t); } joonistaMina(c, S, C, C, d);
    const g = c.createRadialGradient(C, C, C * .72, C, C, C); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, n, n);
  });

  const leiaAla = s => { if (!s) return null; if (s.k === 'raagi') { const t = R.lugu && R.lugu.tegelased && R.lugu.tegelased[s.npc]; return t && t.ala; } if (s.k === 'loe' || s.k === 'kasuta' || s.k === 'leia') { const p = R.lugu && R.lugu.paigutus && R.lugu.paigutus.find(q => (s.kiri && q.kiri === s.kiri) || (s.obj && (q.id === s.obj)) || (s.asi && q.asi === s.asi)); return p && p.ala; } if (s.k === 'tapa') { const A = (R.maailm && R.maailm.alad) || {}; return Object.keys(A).find(i => A[i].boss === s.t) || ((R.lugu && R.lugu.nimegaKoletised && R.lugu.nimegaKoletised[s.t]) || {}).ala; } return null; }; L.leiaAla = leiaAla;

  L.paneelid.kaart = { nimi: 'Map', ikoon: 'kaart', klahv: 'M', vaht: 1, tee(O) {
    /* kaart täidab kogu paneeli; loend, arvud (O.arvud) ja koha kaart (O.rida) hõljuvad selle peal */
    const F = L.raam(O, { kinni: 1, klass: 'kaardipaneel' }), kast = h('div.tr-kaardid'), vahed = h('div.tr-harud.paises', { style: 'margin:0' }), pysti = !L.lai && !L.madal; O.pais = F.pais; O.arvud = h('div.tr-kaardiarvud'); O.rida = h('div.tr-koharida'); const MA = R.maailm, K = m.K, kus = MA.leht(m.ala ? m.ala.id : K.edu.ala), leht = n => (n > 1 ? 'saar' + n : n ? 'saar' : 'meri'), nrs = v => (v === 'meri' || v === 'siin' ? 0 : +v.slice(4) || 1), kolm = !!MA.SAARED[3] && !!MA.alad.jaatee && MA.nahtav(K, 'jaatee'), kaks = !!MA.alad[MA.SAARED[2].kodu] && MA.nahtav(K, MA.SAARED[2].kodu);
    /* Kaart on üks (liides-saar.js): sakid Meri, Loojasaar ja Päevasaar liigutavad ainult vaadet. Avaneb saar, kus kangelane on; kui küsitakse kindlat paika või soovitatakse põlevat teekivi teisel saarel, siis see */
    const soov = O.andmed.koht || (O.andmed.teekivi && L.otse && L.otse() && L.otse().viis === 'kivi' ? L.otse().kuhu : null), algus = kaks ? (soov && MA.alad[soov] ? MA.leht(soov) : kus) : 1;
    let osa = O.andmed.teekivi || O.andmed.saar || !m.ala || !(m.M && m.M.nahtud) ? leht(algus) : 'siin', nyyd = null;
    F.sisu.append(kast); F.pais.insertBefore(vahed, F.pais.lastChild); if (pysti && L.W < 360) { F.pais.classList.add('kitsas'); vahed.style.marginRight = 'auto'; }
    /* teise saare leht tuleb pärast esimese saare lugu; kui seal ootab ülesanne, põleb leek saki küljes */
    const vaheta = v => { if (osa === v) return; const sama = osa !== 'siin' && v !== 'siin' && nyyd && nyyd.saarele; osa = v; if (sama) { marksakk(); nyyd.saarele(nrs(v)); } else ava(); }, ootab = n => { const q = kaks && n !== kus ? L.ylesanded().filter(q => { const a = q.siht && (q.siht.ala || L.leiaAla(q.siht)); return a && MA.alad[a] && MA.leht(a) === n; }) : []; return q.length ? (q.some(z => z.pea) ? 'pea' : 'korval') : ''; };
    O.saarele = nr => vaheta(leht(nr)); O.saarel = nr => { osa = leht(nr); marksakk(); }; for (const [v, t, nr] of [['siin', 'Here', 0]].concat(kaks && (!pysti || (L.W >= 380 && !kolm)) ? [['meri', 'Sea', 0]] : [], [['saar', MA.SAARED[1].nimi, 1]]).concat(kaks ? [['saar2', MA.SAARED[2].nimi, 2]] : [], kolm ? [['saar3', MA.SAARED[3].nimi, 3]] : [])) { const o = nr ? ootab(nr) : ''; vahed.append(h('button', { 'data-v': v, role: 'tab', klass: o ? 'ootab' : '', onclick: L.klops(() => { if (osa !== v) L.heli('klops'); vaheta(v); }) }, t, o ? h('span.sakileek', { 'aria-hidden': 'true', html: U.kohamargid.leek(o) }) : null)); }
    const marksakk = () => { for (const b of vahed.children) b.setAttribute('aria-selected', String(b.dataset.v === osa)); if (!pysti) { F.h2.textContent = osa === 'meri' ? 'Sea' : osa !== 'siin' ? MA.SAARED[nrs(osa)].nimi : (m.ala && m.ala.nimi) || 'Map'; L.mahuta(F.h2); } }, ava = () => { if (nyyd && nyyd.lopp) nyyd.lopp(); U.tyhjenda(kast); U.tyhjenda(O.arvud); marksakk(); nyyd = O.kaart = osa !== 'siin' ? L.saar(O, kast, nrs(osa)) : L.paik(O, kast); };
    O.valmis = ava; O.algus = () => { if (nyyd && nyyd.kodu) nyyd.kodu(); }; const mj = () => { if (L.paneel() === O && nyyd) nyyd.mote(); }; L.mootjad.push(mj); O.tyhista.push(() => L.mootjad.splice(L.mootjad.indexOf(mj), 1)); return F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
