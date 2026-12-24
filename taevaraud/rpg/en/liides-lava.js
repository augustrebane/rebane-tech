/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-lava.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kangelase lava koti vaates. Suur pöördkuju (pakid S_…, 36 suunda, vt rpg/kunst/tegelased_suur.py) seisab pöörataval alusel.
   Pööratakse lohistades (hiir või sõrm; lahti lastes keerleb veidi edasi) või nooleklahvidega, topeltklõps pöörab näoga ette. Klõps ei pööra. Kuni suured pildid on teel, on laval mängukuju. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v);

U.osad.lava = L => {
  const h = U.h, m = L.m, ETTE = -30, KRAADI = .62; let suund = ETTE, pakid = [], jarg = 0, pooratud = false;
  const riided = () => R.reeglid.kunst(m.K), vaja = () => (m.M && m.M.suured && m.K ? m.M.suured(riided()) : []);
  /* Failid ette: mang.js kutsub seda mängu ajal, et kott avaneks kohe terava pildiga */
  L.lavaEtte = () => Promise.all(vaja().map(id => L.pakk(id)));
  /* Praeguse varustuse suured pildid videomällu; eelmise varustuse omad vabastame alles siis, kui uued on kohal */
  const lae = async () => { const ids = vaja(), k = ++jarg; if (!ids.length) return; await m.M.lae(ids); if (k !== jarg || !m.M) return; const vanad = pakid.filter(p => !ids.includes(p)); pakid = ids; if (vanad.length) m.M.vabasta(vanad); };

  /* mote(laius, kõrgus) CSS-pikslites; joonistab ise, kuni paneel on lahti */
  L.kujulava = O => {
    const c = document.createElement('canvas'), ketas = h('i'), vihje = h('span.tr-lavavihje', U.ik ? U.ik('poora') : null, 'Drag to turn'), el = h('div.tr-lava', { tabindex: '0', role: 'slider', 'aria-label': 'Your hero in this gear. Drag or use the arrow keys to turn.', 'aria-valuemin': '0', 'aria-valuemax': '359', 'aria-valuenow': '0' }, h('div.tr-lavaketas', ketas), c, vihje);
    let w = 0, hh = 0, kw = 0, t = 0, viga = 0, id = null, x0 = 0, tm = 0, kiirus = 0, siht = null, raf = 0, eel = 0, tunnus = '', nahtud = '';
    vihje.hidden = pooratud;
    const pane = () => {
      const M = m.M; if (!w || !M || !M.kuju || !el.isConnected || viga) return; const q = riided(), tu = q.kunst + '|' + q.kihid; if (tu !== tunnus) { tunnus = tu; lae().then(pane).catch(U.viga); }
      const d = U.dpr(1.5), W = Math.round(kw * d), H = Math.round(hh * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      try { const r = M.kuju(q, c, hh * .84 / 80 * d, suund, t), s = r === 2 ? 'suur' : r ? 'vaike' : 'tyhi'; if (s !== nahtud) { nahtud = s; el.dataset.kuju = s; } } catch (e) { viga = 1; U.viga(e); }
      ketas.style.transform = 'rotateX(80.5deg) rotateZ(' + (-suund).toFixed(1) + 'deg)'; el.setAttribute('aria-valuenow', String(((Math.round(suund - ETTE) % 360) + 360) % 360));
    };
    /* kaadritsükkel käib ainult pööramise ajal; paigal hingab kuju harvemini */
    const kaader = nyyd => {
      raf = 0; if (!el.isConnected || L.paneel() !== O) return; const dt = Math.min(50, eel ? nyyd - eel : 16); eel = nyyd; t += dt / 1000;
      if (id === null) { if (siht !== null) { const v = siht - suund; if (Math.abs(v) < .4) { suund = siht; siht = null; } else suund += v * Math.min(1, dt * .012); } else { suund += kiirus * dt; kiirus *= Math.exp(-dt / 320); if (Math.abs(kiirus) < .006) kiirus = 0; } }
      pane(); if (id !== null || siht !== null || kiirus) raf = requestAnimationFrame(kaader); else { eel = 0; suund = ((suund % 360) + 360) % 360; }
    }, kaima = () => { if (!raf) raf = requestAnimationFrame(kaader); };
    const onPooratud = () => { if (!pooratud) { pooratud = true; vihje.classList.add('kaob'); } };
    el.addEventListener('pointerdown', e => { if (e.button || id !== null) return; e.preventDefault(); if (e.pointerType !== 'mouse') L.tyyp(true); id = e.pointerId; x0 = L.px(e)[0]; tm = e.timeStamp; kiirus = 0; siht = null; try { el.setPointerCapture(id); el.focus({ preventScroll: true }); } catch (er) { /* ei sega */ } el.classList.add('haaratud'); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const x = L.px(e)[0], dx = x - x0, dt = Math.max(1, e.timeStamp - tm); if (!dx) return; x0 = x; tm = e.timeStamp; const v = dx * KRAADI; suund += v; kiirus = kiirus * .6 + piira(v / dt, -1.2, 1.2) * .4; onPooratud(); kaima(); });
    const lahti = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('haaratud'); if (e.type === 'pointercancel' || e.timeStamp - tm > 90) kiirus = 0; if (kiirus) kaima(); };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, lahti);
    const poora = v => { siht = v; kiirus = 0; onPooratud(); kaima(); }, lahim = v => suund + ((((v - suund) % 360) + 540) % 360) - 180;
    el.addEventListener('dblclick', () => poora(lahim(ETTE)));
    el.addEventListener('keydown', e => { const k = { ArrowLeft: -30, ArrowRight: 30 }[e.key]; if (k) poora((siht === null ? suund : siht) + k); else if (e.key === 'Home') poora(lahim(ETTE)); else return; e.preventDefault(); e.stopPropagation(); });
    const kell = setInterval(() => { if (document.hidden || raf) return; t += .1; pane(); }, 100); O.tyhista.push(() => { clearInterval(kell); if (raf) cancelAnimationFrame(raf); });
    return { el, pane, get suund() { return suund; }, mote(a, b) { w = Math.round(a); hh = Math.round(b); kw = Math.min(w, Math.round(hh * .92)); el.hidden = hh < 110; if (el.hidden) w = 0; el.style.setProperty('--lk', hh + 'px'); c.style.width = kw + 'px'; c.style.height = hh + 'px'; pane(); } };
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
