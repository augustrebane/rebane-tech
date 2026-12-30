/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-ese.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: ese. Esemekaart, võrdlus, tegevused, vihik hiire juures, äratundmise hetk ja mälestuse ärkamine. Eset tõlgendab ainult R.loot. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, piira = (v, a, b) => (v < a ? a : v > b ? b : v), num = v => (typeof v === 'number' && isFinite(v) ? v : 0);

/* Eseme aste: viiest rombist on täidetud nii mitu, kui hea ese on (harilikul ei ühtegi) */
U.aste = n => U.h('span.tr-aste', { role: 'img', 'aria-label': 'Rank ' + n + ' of five', style: '--c:' + R.HARULDUS[n].varv }, [1, 2, 3, 4, 5].map(i => U.h('i', { klass: i <= n ? 'on' : '' })));
/* Kirivöö eseme kaardi ülaservas: 13 lõnga lai, muster kordub iga 26 lõnga järel. Mida haruldasem ese, seda tihedam kiri. Linane põhi, villane kiri; kaheksakand ja rombid nagu vanadel vöödel. */
const VOOD = [                                                            // põhi, kiri, serv ja teine kiri, kui tihe (0 = kirjata, 1 = rombid, 2 = kaheksakannad rombide vahel)
  ['#3a2f24', '#51422f', '#51422f', 0], ['#cbbd9c', '#2f4672', '#7a231c', 1], ['#cbbd9c', '#5b3a78', '#7a231c', 2], ['#c4ba98', '#2c6145', '#8a5a1f', 2], ['#c9a23e', '#6e1d18', '#23365c', 2], ['#1c1614', '#c8452a', '#7e6a55', 2]], voopilt = [];
U.kirivoo = h => {
  if (voopilt[h]) return voopilt[h]; const s = 4, c = U.pildid.louend(26 * s, 13 * s), x = c.getContext('2d'), [al, m1, m2, t] = VOOD[h] || VOOD[0];
  for (let i = 0; i < 26; i++) for (let j = 0; j < 13; j++) {
    const a = Math.abs(i - 13), b = Math.abs(j - 6); let q = al; if (b === 6) q = m2;
    else if (t === 2) { if ((a >= 1 && a <= 3 && b > a && b <= a + 2) || (b >= 1 && b <= 3 && a > b && a <= b + 2)) q = m1; else if (Math.abs(13 - a + b - 4) < 1 || (a === 13 && b === 0)) q = m2; }
    else if (t === 1) { if (Math.abs(((i + 6) % 13) - 6) + b === 5 || (Math.abs(((i + 6) % 13) - 6) + b === 1)) q = m1; } else if ((i + j) % 4 === 0 && b < 5) q = m1;
    x.fillStyle = q; x.fillRect(i * s, j * s, s, s); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(i * s, j * s + s - 1, s, 1); x.fillStyle = 'rgba(255,240,210,.10)'; x.fillRect(i * s, j * s, s - 1, 1);
  }
  return (voopilt[h] = 'url(' + c.toDataURL() + ')');
};
U.esenimi = e => (e && R.loot && R.loot.nimi ? R.loot.nimi(e) : (e && e.nimi) || '');
const PESANIMI = { sorm1: 'left ring', sorm2: 'right ring' };
/* otsuse märgid: parem, halvem, sama hea */
const MARGID = { kolm_yles: 'M12 5.500l8.500 13h-17z', kolm_alla: 'M12 18.500l-8.500-13h17z', kolm_sama: 'M4 7.500h16v3H4zM4 13.500h16v3H4z' };

U.osad.ese = L => {
  const h = U.h, m = L.m; Object.assign(U.IK, MARGID);
  L.liiginimi = e => { const q = R.loot && R.loot.kirjeldus ? R.loot.kirjeldus(e, m.K).find(z => z.s === 'liik') : null; return q ? q.t : (R.HARULDUS[e.h] || {}).n || ''; };
  L.pesad = e => (R.loot && R.loot.pesad ? R.loot.pesad(e) : []);
  L.saabSelga = e => { if (!R.loot || !R.loot.sobib || !L.pesad(e).length) return false; return !!R.loot.sobib(m.K, e, L.parimPesa(e)).ok; };
  L.parimPesa = e => (R.loot && R.loot.parimPesa ? R.loot.parimPesa(m.K, e) : L.pesad(e).find(p => !m.K.varustus[p]) || L.pesad(e)[0]);
  /* võrdlus seljas olevaga: { read: [{ n, tekst, hea }], pea, hin (hinnangu muutus), parem, vastu } */
  L.vordlus = (e, pesa) => {
    const K = m.K; if (!R.loot || !R.loot.vordle || !K || !L.pesad(e).length) return null; pesa = pesa || L.parimPesa(e); let v = []; try { v = R.loot.vordle(K, e, pesa) || []; } catch (er) { U.viga(er); }
    const read = v.filter(q => q.protsent || q.tekst).map(q => ({ n: q.n, voti: q.voti, v: q.protsent, hea: q.protsent > 0, arv: q.protsent ? (q.protsent > 0 ? '+' : '−') + U.arv(Math.abs(q.protsent), Math.abs(q.protsent) < 10 ? 1 : 0) + '%' : '', tekst: q.tekst }));
    let hin = 0; try { hin = R.loot.hinnang(K, e, pesa); } catch (er) { U.viga(er); } const suund = Math.abs(hin) > .005 && L.saabSelga(e) ? Math.sign(hin) : 0, pea = read.filter(q => q.v * suund > 0).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0]; if (pea) pea.tekst = pea.n + ' ' + pea.arv; return { read, pea: pea || null, hin, parem: hin > .005 && L.saabSelga(e), vastu: K.varustus[pesa] || null, pesa, seljas: K.varustus[pesa] === e };
  };
  const heliks = e => { const l = U.liik(e); return ['sormus', 'solg'].includes(l) ? 'ehe' : ['ryy', 'pea', 'kindad', 'voo', 'saapad', 'raamat', 'long'].includes(l) && e.h !== 5 ? 'riie' : 'raud'; }; L.eseheli = e => L.heli(heliks(e));

  /* ---------- Tegevused. Kõik kontrollivad, et ese on veel seal: topeltkoputus ei tee midagi teist korda. ---------- */
  L.kotis = e => !!(m.K && m.K.kott.some(q => q.e === e));
  L.selga = (e, pesa) => { const K = m.K; if (!L.kotis(e) && !Object.values(K.varustus).includes(e)) return false; const r = R.loot.varusta(K, e, pesa); if (!r || !r.ok) { L.heli('ei'); L.teade((r && r.miks) || 'You cannot wear this.', { liik: 'ei' }); return false; } L.uued.delete(e.id); L.eseheli(e); L.muutus(); L.uuendaKott && L.uuendaKott(); return true; };
  L.maha = pesa => { const r = R.loot.votaMaha(m.K, pesa); if (!r || !r.ok) { L.heli('ei'); L.teade((r && r.miks) || 'Not possible.', { liik: 'ei' }); return false; } L.eseheli(r.ese); L.muutus(); L.uuendaKott && L.uuendaKott(); return true; };
  L.viska = e => { const K = m.K; if (!L.kotis(e)) return false; if (e.lukus) { L.heli('ei'); L.teade('This item is locked.', { liik: 'ei' }); return false; } const q = R.loot.viska ? R.loot.viska(K, e) : (K.kott.splice(K.kott.findIndex(z => z.e === e), 1), e); if (!q) return false; L.uued.delete(e.id); const S = m.S; if (S && S.viska) S.viska(q); L.heli('riie'); L.salvesta(); L.uuendaKott && L.uuendaKott(); return true; };

  /* ---------- Kaart ---------- */
  L.tykk = (e, o) => {                                                    // → element. o: { vordlus: 0|1, pesa, silt }
    o = o || {}; const K = m.K, v = U.varv(e), read = R.loot && R.loot.kirjeldus ? R.loot.kirjeldus(e, K) : [{ t: e.nimi, s: 'nimi' }], sees = h('div.tr-kaardisisu', h('div.poolA'), h('div.poolB')), kaart = h('div.tr-kaart.h' + (e.h || 0), { style: '--c:' + v }, h('div.tr-kirivoo', { 'aria-hidden': 'true', style: 'background-image:' + U.kirivoo(e.tundmatu ? 0 : e.h || 0) }), sees); let sisu = sees.firstChild; if (o.silt) kaart.append(h('div.tr-silt2', o.silt));
    const nimi = read.find(q => q.s === 'nimi'), liik = read.find(q => q.s === 'liik'), kuld = read.find(q => q.s === 'kuld'); sisu.append(h('div.tr-kaardipea', h('div.tr-nisk', U.eseEl(e)), h('div', h('h3', nimi ? nimi.t : U.esenimi(e)), liik ? h('p', liik.t) : null, U.aste(e.h))));
    if (kuld) sisu.append(h('div.r.kuld', { style: 'color:' + kuld.c }, h('i', { 'aria-hidden': 'true', style: 'display:inline-block;width:.5em;height:.5em;margin-right:.45em;border:2px solid;border-radius:50%' }), kuld.t));      // väike ring on kullatud eseme märk; haruldusvärv jääb samaks
    /* üks suur arv (relval kahju sekundis, rüül kaitse) ja kohe selle kõrval otsus: parem või halvem kui see, mis on seljas */
    const suur = h('div.tr-pearida'), muud = [], tapsem = []; const lisa = (n, t) => suur.append(h('div.tr-suurarv', h('b', n), h('span', t)));
    const unik = e.u && !e.tundmatu && !e.kuld && R.loot ? (R.loot.nimega && R.loot.nimega[e.u]) || (R.loot.seitse && R.loot.seitse[e.u]) : null, lood = unik && R.lugu && R.lugu.esemed ? R.lugu.esemed[e.u] : null, maluL = [];
    for (const q of read) {
      if (q === nimi || q === liik || q === kuld || (o.hinnata && q.s === 'hind')) continue; if (unik && (q.s === 'malu' || (q.s === 'lugu' && (q.t === unik.omanik || (lood && lood.includes(q.t)))))) { if (q.s === 'malu') maluL.push(q.t); continue; }
      let k; if (q.s === 'arv' && (k = /^Damage (.+?) · (.+)$/.exec(q.t))) { if (e.d) { const l = R.loot.LIIGID && R.loot.LIIGID[U.liik(e)], ki = (l && l.ki) || 1, d = R.loot.relv && K && K.varustus.relv === e ? (R.loot.relv(K) || e).d : e.d; lisa(U.arv((d[0] + d[1]) / 2 * ki, 1), 'damage per second'); } tapsem.push(q.t); continue; }
      if (q.s === 'arv' && (k = /^Armour (\d+)$/.exec(q.t))) { lisa(k[1], 'armour'); continue; } if (q.s === 'arv' && (k = /^Block (\d+)%$/.exec(q.t))) { lisa(k[1] + '%', 'block'); continue; } muud.push([q.s, q.t, q.c]);
    }
    const w0 = o.vordlus ? L.vordlus(e, o.pesa) : null, w = w0 && e.tundmatu && !w0.parem ? null : w0; if (w && !w.seljas && L.saabSelga(e)) { const [ik, sona, kl] = w.hin > .005 ? ['kolm_yles', 'better', 'tr-hea'] : w.hin < -.005 ? ['kolm_alla', 'worse', 'tr-halb'] : ['kolm_sama', 'equal', '']; suur.append(h('div.tr-otsus', { klass: kl }, U.ik(ik), h('span', sona))); }
    if (suur.childElementCount) sisu.append(suur); for (const t of tapsem) sisu.append(h('div.r.tapsem', t)); if (w) { const q = L.vordlusEl(e, o.pesa); if (q) sisu.append(q); }
    sisu = sees.lastChild; let margid = null, eel = ''; for (const [s, t, c] of muud) {
      if (s === 'mark') { if (!margid) { margid = h('div.tr-pesad'); (e.pesad || []).forEach(id => margid.append(h('span', { klass: id ? 'on' : '', html: id ? U.pildid.mark(id) : '' }))); const ty = (e.pesad || []).filter(z => !z).length; if (ty) margid.append(h('small', ty === 1 ? 'empty socket' : U.arv(ty) + ' empty sockets')); sisu.append(margid); } if (t !== 'Empty socket') sisu.append(h('div.r', { style: 'color:' + (c || '#8fe0ae') }, t)); eel = s; continue; }
      if ((s === 'lugu' && eel !== 'lugu') || (s === 'komplekt' && eel !== 'komplekt')) sisu.append(h('div.tr-vooriba')); sisu.append(h('div.r.' + s, { style: c && s !== 'lugu' && s !== 'kiri' ? 'color:' + c : c && s === 'kiri' ? 'color:' + c : null }, s === 'hind' ? [h('span', { style: 'display:inline-flex;vertical-align:-3px;margin-right:5px;color:#e2b44c', html: U.svg('taaler') }), t] : t)); eel = s;
    }
    if (unik) { const kast = h('div.tr-malu'), o2 = piira(num(e.malu && e.malu.o) || 1, 1, 3); for (let i = 0; i < 3; i++) { if (i < o2) kast.append(h('div.osa.lahti', h('q', (lood && lood[i]) || (i === 0 ? unik.omanik : 'A memory has woken.')))); else if (i === o2) { const g = unik.teod && unik.teod[i - 1], n = g ? Math.min(g.n || 1, Math.floor(num(e.malu && e.malu.n))) : 0, N = g ? g.n || 1 : 1, siis = maluL.find(t => /^Then: /.test(t)); kast.append(h('div.osa.kinni', h('small', (g && R.loot.teguTekst ? R.loot.teguTekst(g) : 'This memory is still asleep') + (N > 1 ? ': ' + U.arv(n) + '\u00a0/\u00a0' + U.arv(N) : '') + '.'), N > 1 ? h('div.tr-kude', { style: 'margin:4px 0 3px' }, h('i', { style: 'width:' + (n / N * 100).toFixed(1) + '%' })) : null, siis ? h('small', { style: 'opacity:.85' }, siis) : null)); } else kast.append(h('div.osa.kinni', h('small', i === 2 ? 'The third memory comes after the second.' : 'Comes later.'))); } const hind = [...sisu.querySelectorAll('.r.hind')].pop(), p = h('div.tr-vooriba', { style: '--b:var(--p-voo-huum)' }); if (hind) { sisu.insertBefore(p, hind); sisu.insertBefore(kast, hind); } else sisu.append(p, kast); }
    return kaart;
  };
  /* mis muutub, kui see selga panna: nool, nimi ja vahe protsentides */
  L.vordlusEl = (e, pesa) => {
    const v = L.vordlus(e, pesa); if (!v || v.seljas) return null; if (!v.read.length) return v.vastu ? h('div.tr-vordlus', h('h4', 'As strong as ' + U.esenimi(v.vastu))) : null;
    return h('div.tr-vordlus', h('h4', v.vastu ? 'Compared with: ' + U.esenimi(v.vastu) + (PESANIMI[v.pesa] ? ' (' + PESANIMI[v.pesa] + ')' : '') : 'This slot is empty'), h('div.read', v.read.filter(q => q.v).map(q => h('div', { klass: q.hea ? 'tr-hea' : 'tr-halb' }, U.ik(q.hea ? 'kolm_yles' : 'kolm_alla'), h('span', q.voti === 'kahju' ? 'Damage/s' : q.n), h('b', q.arv)))), v.read.filter(q => !q.v && q.tekst).map(q => h('h4', q.tekst)));
  };
  /* kaart üle ekraani koos nuppudega (telefon ja klõps arvutis). nupud: [element]: klassiga „vaikne“ nupud lähevad ühte ritta, peamine tegu on nende all kogu laiuses; seljas: võrdle seljas olevaga */
  L.naitaEset = (e, nupud, o) => {
    /* Pikk ese täidab telefonis terve ekraani ja kõrvale puudutada ei ole kuhugi: rist ja vaba riba kaardi kohal on sellepärast alati olemas */
    o = o || {}; let kinni = null; const riba = h('div.tr-leherist', L.nupp('', () => kinni(), { ikoon: 'rist', ruut: 1, silt: 'Close' })), V = (nupud || []).filter(Boolean), vaiksed = V.filter(b => b.classList.contains('vaikne')), leht = h('div.tr-leht2', { style: '--c:' + U.varv(e) }, riba, L.tykk(e, { vordlus: o.vordlus !== 0, pesa: o.pesa, hinnata: o.hinnata }), h('div.tr-nupud', o.selgitus ? h('p.tr-teoselgitus', o.selgitus) : null, vaiksed.length ? h('div.tr-teod', vaiksed) : null, V.filter(b => !vaiksed.includes(b)))); riba.addEventListener('click', L.klops(q => { if (q.target === riba) kinni(); }));
    kinni = L.kaardile(leht, { sulgus: o.sulgus }); const si = leht.querySelector('.tr-kaardisisu'), pikk = () => si.classList.toggle('pikk', si.scrollHeight - si.scrollTop - si.clientHeight > 6); if ((L.lai || (!L.madal && L.W >= 640)) && si.scrollHeight - si.clientHeight > 6) leht.classList.add('kaheks'); si.addEventListener('scroll', pikk, { passive: true }); pikk(); return { kinni, leht };
  };

  /* ---------- Vihik hiire juures (arvuti): ese ja selle kõrval seljas olev ---------- */
  let vihik = null, vihik2 = null, vihikE = null;
  L.vihikKinni = () => { if (vihik) vihik.remove(); if (vihik2) vihik2.remove(); vihik = vihik2 = vihikE = null; };
  /* esemekaart hiire all (o.serv: element, mille kõrvale kaart tuleb, et see element jääks näha): põhikaart on eseme kõrval vabal poolel, seljas oleva eseme kaart tema kõrval või, kui sinna ei mahu, eseme teisel poolel */
  L.vihik = (e, r, o) => {
    if (L.puude || vihikE === e) return; L.vihikKinni(); if (e === L.valitud && L.avatud === 'sepp') return; vihikE = e; o = o || {}; const K = m.K, p = L.pesad(e), seljas = Object.values(K.varustus).includes(e), vs = !seljas && o.vordlus !== 0 ? K.varustus[L.parimPesa(e)] : null;
    r = L.rk(r); if (o.serv) { const g = L.rk(o.serv); r = { left: g.left, right: g.right, top: r.top }; } const vasak = r.left - 16, parem = L.W - r.right - 16, lai = Math.max(vasak, parem), korge = L.H - 12, yks = L.tykk(e, { vordlus: p.length && !seljas, hinnata: o.hinnata }); vihik = h('div.tr-vihik', yks); L.kiht.kaardid.append(vihik); const laiemaks = q => { if (q.offsetHeight > korge) q.classList.add('lyhi'); if (q.offsetHeight > korge && lai >= vihik.offsetWidth + 104) q.classList.add('lai'); }; laiemaks(yks);
    if (vs) { const q = L.tykk(vs, { silt: 'Worn' }); if (lai >= vihik.offsetWidth + 384) { vihik.append(q); laiemaks(q); } else if (Math.min(vasak, parem) >= 384) L.kiht.kaardid.append(vihik2 = h('div.tr-vihik', q)); }
    const kk = piira(korge / vihik.offsetHeight, .7, 1), w = vihik.offsetWidth * kk, hh = vihik.offsetHeight * kk, vasakul = vasak >= w || vasak >= parem; if (vasakul) vihik.style.flexDirection = 'row-reverse'; if (kk < 1) { vihik.style.transformOrigin = '0 0'; vihik.style.transform = 'scale(' + kk + ')'; }
    vihik.style.left = piira(vasakul ? r.left - w - 10 : r.right + 10, 6, Math.max(6, L.W - w - 6)) + 'px'; vihik.style.top = piira(r.top - 30, 6, Math.max(6, L.H - hh - 6)) + 'px';
    if (vihik2) { if (vihik2.offsetHeight > korge) vihik2.firstChild.classList.add('lyhi'); const k2 = piira(korge / vihik2.offsetHeight, .7, 1), w2 = vihik2.offsetWidth * k2; if (k2 < 1) { vihik2.style.transformOrigin = '0 0'; vihik2.style.transform = 'scale(' + k2 + ')'; } vihik2.style.left = (vasakul ? r.right + 10 : r.left - w2 - 10) + 'px'; vihik2.style.top = piira(r.top - 30, 6, Math.max(6, L.H - vihik2.offsetHeight * k2 - 6)) + 'px'; }
  };

  /* ---------- Sädemed ---------- */
  const sademed = (kiht, varv, n, x, y, o) => {
    o = o || {}; const cv = h('canvas.sademed'), d = U.dpr(); cv.width = L.W * d; cv.height = L.H * d; kiht.insertBefore(cv, kiht.firstChild); const c = cv.getContext('2d'), P = [], V = U.rgb(varv); c.scale(d, d);
    const lisa = k => { for (let i = 0; i < k; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 260; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, T: .7 + Math.random() * 1.2, r: .8 + Math.random() * 2.2 }); } }; lisa(n); let e0 = performance.now(), elus = true;
    const samm = t => { if (!elus || !cv.isConnected) return; requestAnimationFrame(samm); const dt = Math.min(.05, (t - e0) / 1000); e0 = t; c.clearRect(0, 0, L.W, L.H); c.globalCompositeOperation = 'lighter'; if (o.sutt && P.length < 90 && Math.random() < dt * 26) P.push({ x: x + (Math.random() - .5) * 260, y: y + 130 + Math.random() * 60, vx: (Math.random() - .5) * 20, vy: -40 - Math.random() * 60, t: 0, T: 1.5 + Math.random() * 1.6, r: .8 + Math.random() * 1.6, sutt: 1 }); for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t > p.T) { P.splice(i, 1); continue; } if (!p.sutt) { p.vx *= Math.exp(-dt * 2.2); p.vy = p.vy * Math.exp(-dt * 2.2) + 90 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.T; c.fillStyle = 'rgba(' + V.join() + ',' + k.toFixed(3) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r * (.4 + .6 * k), 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,220,' + (k * .7).toFixed(3) + ')'; c.fillRect(p.x - .5, p.y - .5, 1, 1); } };
    requestAnimationFrame(samm); return { lisa, stopp() { elus = false; cv.remove(); } };
  };
  /* kootav vöökiri: rida kasvab, kui kiri ilmub */
  const VV = h0 => (h0 >= 5 ? 'huum' : h0 >= 4 ? 'kuld' : h0 === 3 ? 'tume' : h0 === 2 ? 'kuld' : h0 === 1 ? 'sinine' : 'must');
  const kudum = (h0, w) => { const V = U.pildid.voo.taht, s = 3, cols = Math.ceil(w / s), cv = h('canvas', { width: cols * s, height: V.h * s, style: 'width:' + cols * s / 2 + 'px;height:' + V.h * s / 2 + 'px' }), c = cv.getContext('2d'), v = U.pildid.VARVID[VV(h0)], mm = (V.h - 1) / 2, el = h('div.tr-kudum', { style: 'height:' + V.h * s / 2 + 'px;width:' + cols * s / 2 + 'px' }, cv); let on = 0; return { el, sea(k) { const n = Math.floor(piira(k, 0, 1) * cols / 2 + .5), kk = Math.floor(cols / 2); for (; on < n; on++) for (const x of [kk + on, kk - 1 - on]) if (x >= 0 && x < cols) for (let y = 0; y < V.h; y++) U.pildid.silmus(c, x * s, y * s, s, v[V.f(x - kk, y - mm)]); } }; };

  /* ---------- Äratundmise hetk: valgus libiseb üle eseme, kiri ilmub rida-realt. valmis(e) kutsutakse siis, kui mängija läheb edasi. ---------- */
  L.aratund = (e, valmis, o) => {
    o = o || {}; const K = m.K, h0 = e.h || 0, v = U.varv(e), vanaN = U.esenimi(e); if (e.tundmatu && R.loot.tunne) R.loot.tunne(e, K); L.salvesta(); L.hetk = 'aratund'; L.lukusta(260); L.vihikKinni(); if (!o.vaikne) L.heli('aratund');                      // vaikne: karastamisel kõlab juba tulemuse enda heli
    const kuma = h('div.tr-kuma'), pilt = h('canvas'), nimi = h('h3', vanaN), read = h('div.tr-read'), nupud = h('div.tr-nupud', { style: 'visibility:hidden;width:min(100%,360px)' }), ko = kudum(h0, 280), laud = h('div.tr-laud', kuma, h('div.tr-suurpilt', pilt), nimi, ko.el, read), kiht = h('div.tr-kiht.tr-aratund', { style: '--c:' + v + ';pointer-events:auto' }, laud, nupud); nimi.style.cssText = 'color:#8d8574;text-shadow:none;position:relative'; L.kiht.kaardid.append(kiht);
    const kirj = R.loot.kirjeldus(e, K).filter(q => !['nimi', 'hind', 'malu'].includes(q.s)), V = L.madal ? 5 : L.H < 560 ? 7 : 12, valik = []; for (const q of kirj) { if (q.s === 'liik' || q.s === 'kuld' || q.s === 'kiri' || q.s === 'erivagi' || q.s === 'needus' || (q.s === 'arv' && valik.length < 3 && !/^Only|^Level/.test(q.t)) || (q.s === 'side')) valik.push(q); } const lugu = kirj.find(q => q.s === 'lugu'); if (lugu && (e.u || h0 >= 3)) valik.push(lugu); if (valik.length > V) valik.splice(V - 1, valik.length - V);
    const ridu = valik.map(q => { const r = h('div.r.ootel.' + q.s, { style: q.s === 'kuld' ? 'color:' + q.c : null }, q.t); read.append(r); return r; }), A = U.eseAlus(e); let t0 = performance.now(), olek = 0, jr = 0, jt = 0, sad = null, elus = true, viim = t0;
    if (L.madal) { laud.style.cssText = 'width:min(100%,620px);display:grid;grid-template-columns:150px 1fr;column-gap:16px;align-items:center;justify-items:center;text-align:center'; laud.children[1].style.gridRow = '1 / span 3'; kuma.style.cssText = 'left:75px'; }
    const kesk = () => { const b = L.rk(pilt); return [b.left + b.width / 2, b.top + b.height / 2]; };
    const avane = () => { olek = 1; jt = .35; nimi.textContent = ''; nimi.style.cssText = 'position:relative'; const n = U.esenimi(e); if (h0 >= 4) [...n].forEach((q, i) => nimi.append(h('span', { style: 'display:inline-block;white-space:pre;animation:tr-ilmub .5s both ' + i * 45 + 'ms' }, q))); else nimi.append(h('span.tr-ilmub', { style: 'animation-duration:.6s;display:inline-block' }, n)); const [x, y] = kesk(); sad = sademed(kiht, v, [8, 18, 34, 46, 80, 130][h0], x, y, { sutt: h0 >= 4 }); if (!o.vaikne) L.heli('leid' + Math.max(1, h0));
      if (kuma.animate) { kuma.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: .3 }, { opacity: .3 + h0 * .11, transform: 'scale(1)' }], { duration: 1100, fill: 'forwards', easing: 'ease-out' }); if (h0 >= 4 && L.seade('varin')) laud.animate([{ transform: 'none' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(5px,-2px)' }, { transform: 'translate(-3px,-2px)' }, { transform: 'none' }], { duration: 260 }); } else kuma.style.opacity = .6; };
    const lopeta = () => { if (olek === 2) return; if (olek === 0) avane(); olek = 2; ridu.forEach(r => r.classList.remove('ootel')); ko.sea(1); nupud.style.visibility = ''; if (nupud.animate) nupud.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 250 }); L.lukusta(200); };
    const kinni = () => { elus = false; if (sad) sad.stopp(); kiht.remove(); L.hetk = L.hetkeKlahv = null; L.lukusta(200); if (valmis) valmis(e); L.uuenda(); }; L.hetkeKlahv = () => { if (L.lukus()) return; if (olek < 2) lopeta(); else kinni(); };      // Esc: kõigepealt kiri lõpuni, siis kinni
    const saab = L.kotis(e) && L.saabSelga(e), vv = saab ? L.vordlus(e) : null; if (saab) nupud.append(L.nupp(L.paneSona(e), () => { kinni(); L.selga(e); }, { pea: vv && vv.parem ? 1 : 0, lisa: vv && vv.pea && vv.pea.v ? vv.pea.tekst : '', heli: null, kindel: 1 })); nupud.append(L.nupp(o.edasi || 'Continue', kinni, { pea: !(vv && vv.parem), kindel: 1 }));
    kiht.addEventListener('click', ev => { if (ev.target.closest('.tr-nupp') || L.lukus()) return; lopeta(); });
    const samm = t => { if (!elus) return; requestAnimationFrame(samm); const dt = Math.min(.05, (t - viim) / 1000); viim = t; const T = (t - t0) / 1000; let l, amb, dif, aar = .5; if (olek === 0) { const k = piira((T - .25) / 1.15, 0, 1); l = [-2.4 + 4.8 * k, .5, .55]; amb = .04 + .05 * k; dif = 1.15 * Math.sin(piira(k, .02, .98) * Math.PI); aar = .15; if (k >= 1) avane(); } else { const q = T * .9; l = [-.55 + Math.sin(q) * .45, .62 + Math.cos(q * .7) * .2, .62]; amb = .52; dif = 1.05; aar = .75; } U.valgustaEse(A, pilt, { l, amb, dif, aar, varv: v, kuma: h0 === 5 && olek ? .55 + .35 * Math.sin(T * 3) : 0, kumaPakist: olek ? 1 : 0 });
      if (olek === 1) { jt -= dt; ko.sea((jr + piira(1 - jt / .4, 0, 1)) / (ridu.length || 1)); if (jt <= 0) { if (jr < ridu.length) { ridu[jr].classList.remove('ootel'); const s = valik[jr].s; jr++; jt = s === 'lugu' ? .9 : s === 'erivagi' ? .75 : s === 'liik' ? .3 : .34; L.heli('riie'); } else lopeta(); } } };
    requestAnimationFrame(samm); return { lopeta, kinni };
  };

  /* ---------- Mälestus ärkab: raud mäletab ---------- */
  L.malestus = (e, osa, valmis) => {
    const K = m.K, v = U.varv(e), u = R.loot.nimega && R.loot.nimega[e.u] || R.loot.seitse && R.loot.seitse[e.u] || {}, lood = R.lugu && R.lugu.esemed && R.lugu.esemed[e.u], tekst = (lood && lood[osa - 1]) || u.omanik || ''; L.hetk = 'malestus'; L.lukusta(500);
    const pilt = h('canvas'), sonad = tekst.split(/\s+/).filter(Boolean).map((q, i) => h('span', { style: 'display:inline-block;margin-right:.26em;animation:tr-ilmub .7s both ' + (500 + i * 85) + 'ms' }, q)), anded = osa > 1 && R.loot.osaTekstid ? R.loot.osaTekstid(e, K, osa) : [], ri = R.loot.erivagi ? R.loot.erivagi(e, K) : [];
    const kiht = h('div.tr-kiht.tr-aratund', { style: '--c:' + v + ';pointer-events:auto' }, h('div.tr-laud', h('div.tr-kuma', { style: 'opacity:.7;transform:none' }), h('div.tr-suurpilt', pilt), h('h3.tr-ilmub', { style: 'position:relative' }, U.esenimi(e) + (R.loot.mitmus && R.loot.mitmus(e) ? ' remember' : ' remembers')), h('div.tr-kudum', { style: 'height:20px;width:150px;background:var(--p-voo-huum) 50% 50%/auto 9px repeat-x' }), h('div.tr-read', h('div.r.lugu', { style: 'font-size:20px;max-width:24em;margin:0 auto' }, sonad), anded.length ? h('div.r.kiri.tr-ilmub', { style: 'animation-delay:' + (900 + sonad.length * 85) + 'ms' }, 'New power: ' + anded.join('; ')) : null, ri.length ? h('div.r.erivagi.tr-ilmub', { style: 'animation-delay:' + (1200 + sonad.length * 85) + 'ms' }, ri[0]) : null)), h('div.tr-nupud', { style: 'width:min(100%,300px)' }, L.nupp('Continue', () => kinni(), { pea: 1, kindel: 1 }))); L.kiht.kaardid.append(kiht);
    if (L.madal) { const q = kiht.firstChild; q.style.cssText = 'width:min(100%,680px);display:grid;grid-template-columns:150px 1fr;column-gap:16px;align-items:center;justify-items:center;text-align:center'; q.children[1].style.gridRow = '1 / span 3'; q.children[0].style.left = '75px'; }
    let elus = true, sad = null; const A = U.eseAlus(e), kinni = () => { elus = false; if (sad) sad.stopp(); kiht.remove(); L.hetk = L.hetkeKlahv = null; L.lukusta(200); if (valmis) valmis(); L.uuenda(); }; L.hetkeKlahv = () => { if (!L.lukus()) kinni(); }; setTimeout(() => { if (!elus) return; const b = L.rk(pilt); sad = sademed(kiht, '#ff8a4a', 46, b.left + b.width / 2, b.top + b.height / 2, { sutt: 1 }); }, 60); L.heli('leid' + (osa >= 3 ? 5 : 4));
    const samm = t => { if (!elus) return; requestAnimationFrame(samm); const T = t / 1000; U.valgustaEse(A, pilt, { l: [Math.sin(T * .8) * .7, .55, .6], amb: .4, dif: 1.1, aar: 1, varv: '#ff8a4a', kuma: .35 + .25 * Math.sin(T * 2.4) }); }; requestAnimationFrame(samm);
  };
  const ootel = []; L.on('malestus', e => { if (!e.ese) return; if (e.tuntud || !(e.osa > 1)) { L.leiuKaart(e.ese); L.loosung(U.esenimi(e.ese), 'Now you know what it is.', { lyhike: 1 }); return; } L.uued.add(e.ese.id); ootel.push(e); L.loosung(U.esenimi(e.ese), 'Iron remembers.', { huum: 1, lyhike: 1 }); L.heli('leid4'); });
  let rahu = 0; L.igal(dt => { if (!ootel.length) return; rahu = L.ohtLahedal || L.avatud ? 0 : rahu + dt; if (rahu > 2.2 && m.S && m.S.me && !m.S.me.surnud) { rahu = 0; const e = ootel.shift(); L.vabasta(); L.malestus(e.ese, e.osa); } });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
