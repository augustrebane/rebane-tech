/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-lava.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kangelase lava koti vaates (L.kujulava) ja suur kangelane avalehe pildil (L.suurkuju). Suur pöördkuju (pakid S_…, 36 suunda, vt rpg/kunst/tegelased_suur.py) seisab pöörataval alusel.
   Pööratakse lohistades (hiir või sõrm; lahti lastes keerleb veidi edasi) või nooleklahvidega, topeltklõps pöörab näoga ette. Klass hiirega: lohistades ei ole jalgade all fookuse ringi, klahviga on. Klõps ei pööra. Kuni suured pildid on teel, on laval mängukuju. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v);

U.osad.lava = L => {
  const h = U.h, m = L.m, ETTE = -30, KRAADI = .62, KORDI = 3; let suund = ETTE, pakid = [], jarg = 0, pooratud = false;      // KORDI: mitu korda vihjet näidatakse, kui kangelast ei ole veel pööratud
  const riided = K => R.reeglid.kunst(K), vaja = K => (m.M && m.M.suured && K ? m.M.suured(riided(K)) : []);
  /* Failid ette: mang.js kutsub seda mängu ajal, et kott avaneks kohe terava pildiga */
  L.lavaEtte = () => Promise.all(vaja(m.K).map(id => L.pakk(id)));
  /* Praeguse varustuse suured pildid videomällu; eelmise varustuse omad vabastame alles siis, kui uued on kohal */
  const lae = async K => { const ids = vaja(K), k = ++jarg; if (!ids.length) return; await m.M.lae(ids); if (k !== jarg || !m.M) return; const vanad = pakid.filter(p => !ids.includes(p)); pakid = ids; if (vanad.length) m.M.vabasta(vanad); };

  /* mote(laius, kõrgus) CSS-pikslites; joonistab ise, kuni paneel on lahti. kes: () => kangelane, keda näidata (vaikimisi see, kellega mängitakse) */
  L.kujulava = (O, kes) => {
    const c = document.createElement('canvas'), ketas = h('i'), vihje = h('span.tr-lavavihje', U.ik ? U.ik('poora') : null, 'Drag to turn'), el = h('div.tr-lava', { tabindex: '0', role: 'slider', 'aria-label': 'Your hero in this gear. Drag or use the arrow keys to turn.', 'aria-valuemin': '0', 'aria-valuemax': '359', 'aria-valuenow': '0' }, h('div.tr-lavaketas', ketas), c, vihje);
    let w = 0, hh = 0, kw = 0, ule = 0, t = 0, viga = 0, id = null, x0 = 0, tm = 0, kiirus = 0, siht = null, raf = 0, eel = 0, tunnus = '', nahtud = '', ette = ETTE, klass = '';
    const kordi = kes ? KORDI : L.markeeri('poora') || 0; let loetud = pooratud || kordi >= KORDI; vihje.hidden = !!loetud;      // vihje on ainult kotis ja ainult esimestel kordadel (avaleht, kus on kes, ei loe ega märgi midagi)
    const pane = () => {
      const M = m.M, K = kes ? kes() : m.K; if (!w || !M || !M.kuju || !K || !el.isConnected || viga) return; if (kes && K.klass !== klass) { klass = K.klass; suund = ette = klass === 'kytt' ? 30 : ETTE; }      // avalehel ja kangelast valides: kütt seisab nii, et vibu on keha kõrval näha
      const q = riided(K), tu = q.kunst + '|' + q.kihid; if (tu !== tunnus) { tunnus = tu; lae(K).then(pane).catch(U.viga); }
      const d = Math.min(U.dpr(1.5), 1300 / (hh + ule)), W = Math.round(kw * d), H = Math.round((hh + ule) * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      try { const r = M.kuju(q, c, hh * (kes ? .84 : .8) / 80 * d, suund, t), s = r === 2 ? 'suur' : r ? 'vaike' : 'tyhi'; if (s !== nahtud) { nahtud = s; el.dataset.kuju = s; } } catch (e) { viga = 1; U.viga(e); }
      ketas.style.transform = 'rotateX(80.5deg) rotateZ(' + (-suund).toFixed(1) + 'deg)'; el.setAttribute('aria-valuenow', String(((Math.round(suund - ette) % 360) + 360) % 360));
    };
    /* kaadritsükkel käib ainult pööramise ajal; paigal hingab kuju harvemini */
    const kaader = nyyd => {
      raf = 0; if (!el.isConnected || (!kes && L.paneel() !== O)) return; const dt = Math.min(50, eel ? nyyd - eel : 16); eel = nyyd; t += dt / 1000;
      if (id === null) { if (siht !== null) { const v = siht - suund; if (Math.abs(v) < .4) { suund = siht; siht = null; } else suund += v * Math.min(1, dt * .012); } else { suund += kiirus * dt; kiirus *= Math.exp(-dt / 320); if (Math.abs(kiirus) < .006) kiirus = 0; } }
      pane(); if (id !== null || siht !== null || kiirus) raf = requestAnimationFrame(kaader); else { eel = 0; suund = ((suund % 360) + 360) % 360; }
    }, kaima = () => { if (!raf) raf = requestAnimationFrame(kaader); };
    const onPooratud = () => { if (!pooratud) { pooratud = true; vihje.classList.add('kaob'); L.markeeri('poora', KORDI); L.salvesta(); } };
    el.addEventListener('pointerdown', e => { if (e.button || id !== null) return; e.preventDefault(); el.classList.add('hiirega'); if (e.pointerType !== 'mouse') L.tyyp(true); id = e.pointerId; x0 = L.px(e)[0]; tm = e.timeStamp; kiirus = 0; siht = null; try { el.setPointerCapture(id); el.focus({ preventScroll: true }); } catch (er) { /* ei sega */ } el.classList.add('haaratud'); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const x = L.px(e)[0], dx = x - x0, dt = Math.max(1, e.timeStamp - tm); if (!dx) return; x0 = x; tm = e.timeStamp; const v = dx * KRAADI; suund += v; kiirus = kiirus * .6 + piira(v / dt, -1.2, 1.2) * .4; onPooratud(); kaima(); });
    const lahti = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('haaratud'); if (e.type === 'pointercancel' || e.timeStamp - tm > 90) kiirus = 0; if (kiirus) kaima(); };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, lahti);
    const poora = v => { siht = v; kiirus = 0; onPooratud(); kaima(); }, lahim = v => suund + ((((v - suund) % 360) + 540) % 360) - 180;
    el.addEventListener('dblclick', () => poora(lahim(ette)));
    el.addEventListener('keydown', e => { el.classList.remove('hiirega'); const k = { ArrowLeft: -30, ArrowRight: 30 }[e.key]; if (k) poora((siht === null ? suund : siht) + k); else if (e.key === 'Home') poora(lahim(ette)); else return; e.preventDefault(); e.stopPropagation(); });
    const kell = setInterval(() => { if (document.hidden || raf) return; t += .1; pane(); }, 100); O.tyhista.push(() => { clearInterval(kell); if (raf) cancelAnimationFrame(raf); });
    /* ule: pilt ulatub lavast veidi kõrgemale, et vikati tera ei jääks serva taha (jalad on 93,5% kõrgusel) */
    return { el, pane, get suund() { return suund; }, mote(a, b) { if (!loetud && a && vihje.isConnected) { loetud = true; L.markeeri('poora', kordi + 1); L.salvesta(); } w = Math.round(a); hh = Math.round(b); kw = Math.min(w, Math.round(hh * .92)); el.hidden = hh < 110; if (el.hidden) w = 0; el.style.setProperty('--lk', hh + 'px'); ule = Math.round(hh * .08); c.style.width = kw + 'px'; c.style.height = hh + ule + 'px'; c.style.top = -.935 * ule + 'px'; pane(); } };
  };

  /* Suur kangelane täisekraanil (avaleht ja uus kangelane): seisab pildi ees tumedal rohusel künkal. kes = () => kangelane.
     Mootoriga on see seesama pöördkuju mis kotis; mootorita (liidese test) sama kangelane mängupildist. mote(laius, kõrgus); uuenda() pärast teise kangelase valimist */
  const kyngas = (w, hh) => {
    const d = U.dpr(1.5), c = U.pildid.louend(Math.round(w * d), Math.round(hh * d)), x = c.getContext('2d'), r = U.pildid.juhus(41), y0 = z => hh * (.36 + .5 * Math.pow(Math.abs(z / w * 2 - 1), 1.7) + .03 * Math.sin(z * .021 + 1) + .018 * Math.sin(z * .067)); x.scale(d, d);
    let g = x.createLinearGradient(0, hh * .3, 0, hh); g.addColorStop(0, '#17110d'); g.addColorStop(.5, '#0c0908'); g.addColorStop(1, '#060505'); x.fillStyle = g; x.beginPath(); x.moveTo(0, hh + 2); for (let z = 0; z <= w; z += 4) x.lineTo(z, y0(z)); x.lineTo(w, hh + 2); x.fill();
    /* rohi: tume, vasakust servast kumab kraatri valgus läbi */
    x.lineCap = 'round'; for (let i = 0, n = Math.round(w * 1.5); i < n; i++) { const z = r() * w, t = r(), y = y0(z) + t * t * hh * .34, p = (5 + r() * 13) * (1 - t * .5), k = (r() - .42) * p * .8, e = t < .18 && r() < .34; x.strokeStyle = e ? 'rgba(' + (150 + r() * 70 | 0) + ',' + (66 + r() * 34 | 0) + ',38,' + (.22 + r() * .3).toFixed(2) + ')' : 'rgba(' + [26 + r() * 16, 19 + r() * 11, 13 + r() * 8].map(q => q | 0).join() + ',.95)'; x.lineWidth = .8 + r() * .9; x.beginPath(); x.moveTo(z, y + 2); x.quadraticCurveTo(z + k * .2, y - p * .6, z + k, y - p); x.stroke(); }
    g = x.createRadialGradient(w / 2, hh * .5, 0, w / 2, hh * .5, w * .22); g.addColorStop(0, 'rgba(255,176,104,.17)'); g.addColorStop(1, 'rgba(255,176,104,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, hh); return c;
  };
  /* lahi: kangelane on lähedal, alumine osa jääb ekraanilt välja (avaleht): küngast ei ole */
  L.suurkuju = (O, kes, lahi) => {
    const alus = h('div.alus'), el = h('div.tr-suurkuju', { klass: lahi ? 'lahi' : '' }, alus), mootoriga = !!(m.M && m.M.kuju), lava = mootoriga ? L.kujulava(O, kes) : null; let maa = null, w = 0, hh = 0, jrk = 0, tunnus = ''; if (lava) { alus.append(lava.el); lava.el.querySelector('.tr-lavavihje').remove(); }
    /* mootorita: mängupilt, vana kaob alles siis, kui uus on valmis */
    const pilt = () => {
      const K = kes(); if (!K || !w) { alus.replaceChildren(); tunnus = ''; return; } const q = riided(K), tu = [q.kunst, q.kihid, w, hh].join('|'); if (tu === tunnus) return; tunnus = tu; const k = ++jrk, fh = Math.round(hh * .84), c = U.olendiPilt(L, q.kunst, fh, { ku: [Math.min(w, Math.round(fh * .9)), fh], kihid: q.kihid, suund: 0, valgus: { l: [-.75, .3, .5], amb: .42, dif: 1, aar: .7, varv: '#ff6a2a', toon: '#ffd2b0' } });
      c.className = 'pilt'; c.valmis.then(on => { if (k !== jrk || !on) return; const vanad = [...alus.children]; alus.append(c); void c.offsetWidth; c.classList.add('naha'); for (const v of vanad) { v.classList.remove('naha'); setTimeout(() => v.remove(), 240); } });
    };
    const uuenda = () => { el.classList.toggle('tyhi', !kes()); if (lava) lava.pane(); else pilt(); };
    return { el, uuenda, mote(a, b) { if (a === w && b === hh) return uuenda(); w = Math.round(a); hh = Math.round(b); alus.style.width = Math.min(w, Math.round(hh * .92)) + 'px'; alus.style.height = hh + 'px'; el.style.setProperty('--lk', hh + 'px'); if (maa) maa.remove(); if (!lahi) { const kw = Math.round(Math.min(w * 1.3, hh * 1.9)); maa = kyngas(kw, Math.round(hh * .21)); maa.className = 'kyngas'; maa.style.cssText = 'width:' + kw + 'px;height:' + Math.round(hh * .21) + 'px'; el.prepend(maa); } if (lava) lava.mote(Math.min(w, Math.round(hh * .92)), hh); uuenda(); } };
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
