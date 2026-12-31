// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ringivaade üle kogu ekraani: pilt pöördub koos telefoniga, ilma andurita saab pilti lohistada. Kasutavad „Tähistaevas“ (tahed) ja „Vaade“ (vaade). Vajab faile alus.js ja kaart.js
// Leht joonistab ise: Ringi.kaamera() annab kolm ühikvektorit (ida, põhi, üles): R paremale, U üles, F vaatesuund. Ringi.moot on joonise mõõt, punkte ühe radiaani kohta.
const Ringi = (() => {
  const RA = Math.PI / 180, mod = (a, b) => (a % b + b) % b, sn = a => Math.sin(a * RA), cs = a => Math.cos(a * RA), piir = (a, b, x) => Math.min(b, Math.max(a, x)), PUUDE = matchMedia('(pointer: coarse)').matches, EN = document.documentElement.lang === 'en';
  const LAIENDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9V3.5H9M15 3.5h5.5V9M20.5 15v5.5H15M9 20.5H3.5V15"/></svg>', ILMAD = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
  let o = null, K = null, siire = null, kompass = false, kasi = false, kast, silt, juhis, kaob, valve, tapp = null, eelmine = null, tee = 0;   // siire: mitu kraadi telefoni enda suunda pöörata, et see oleks päris põhja järgi
  const S = {
    lahti: false, kaib: false, az: 0, tous: 0, moot: 500, LAIENDA,   // kaib: pilt liigub telefoni järgi; az ja tous: vaate suund ja kõrgus kraadides
    vaade: (a, e) => ({ R: [cs(a), -sn(a), 0], U: [-sn(e) * sn(a), -sn(e) * cs(a), cs(e)], F: [cs(e) * sn(a), cs(e) * cs(a), sn(e)] }),
    kaamera: () => S.kaib && K || S.vaade(S.az, S.tous), ilm: a => ILMAD[Math.round(mod(a, 360) / 45) % 8],
    /** Taevapunkt (suund ja kõrgus kraadides) ekraanile; `cx`, `cy` on pildi keskpaik. Tühi, kui punkt on selja taga. */
    pildile: (B, a, k, cx, cy, s) => { const v = [cs(k) * sn(a), cs(k) * cs(a), sn(k)], q = p => v[0] * p[0] + v[1] * p[1] + v[2] * p[2], z = q(B.F), f = 2 / (1 + z); return z < -.35 ? null : [cx + f * q(B.R) * s, cy - f * q(B.U) * s]; },
    /** `v`: az ja tous (alguse suund), koht [pikkus, laius], C (lõuend, mida lohistatakse), mark (joonis juhise telefonil), uuesti() joonistab, silt() annab teksti alla, algus(liigub) ja sulgus() lehe enda asjad. */
    async ava(v) {
      if (S.lahti) return; o = v; S.az = v.az; S.tous = v.tous ?? 0; K = siire = null; kompass = kasi = S.kaib = false; let luba = true;
      const ANDUR = PUUDE && 'DeviceOrientationEvent' in window, kysib = ANDUR && DeviceOrientationEvent.requestPermission?.().then(r => r === 'granted', () => false); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});   // mõlemat tohib küsida ainult kohe pärast vajutust
      if (!kast) { kast = document.createElement('div'); kast.id = 'ringi'; kast.innerHTML = '<div class="juhis" hidden></div><p aria-hidden="true"></p><button type="button" aria-label="Close full screen"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'; document.body.append(kast); silt = kast.querySelector('p'); juhis = kast.querySelector('.juhis'); kast.querySelector('button').onclick = S.sulge; }
      S.lahti = true; kast.hidden = false; document.body.classList.add('ringis'); kast.querySelector('button').focus({ preventScroll: true }); addEventListener('keydown', klahv, true); document.addEventListener('fullscreenchange', taisekraan); for (const [n, f] of LOHISTUS) o.C.addEventListener(n, f); valvel(); o.algus?.(ANDUR); S.uuenda();
      if (kysib) luba = await kysib; if (!S.lahti) return; if (ANDUR && luba) for (const n of ANDURID) addEventListener(n, telefonist);
      setTimeout(() => {
        if (!S.lahti) return; const tuttav = tean(S.kaib ? 'liigub' : 'lohistab'); eelmine = null; tee = 0; if (tuttav && (S.kaib ? kompass : luba)) return;
        juhis.className = S.kaib ? 'juhis liigub' : 'juhis lohistab'; juhis.innerHTML = `<div>${S.kaib ? telefon() : KASI}</div><b>${S.kaib ? 'Move your phone and look around' : 'Drag the picture and look around'}</b>${S.kaib ? `<small>${kompass ? 'If the direction is off, drag the picture.' : 'There is no compass, so drag the picture to the right direction.'}</small>` : luba ? '' : '<small>Your phone did not allow motion to be used.</small>'}`; juhis.hidden = false; kaob = setTimeout(() => koju(false), 9000);
      }, 700);
    },
    sulge() {
      if (!S.lahti) return; S.lahti = false; if (S.kaib) { S.az = mod(S.az, 360); } S.kaib = false; K = null; for (const n of ANDURID) removeEventListener(n, telefonist); for (const [n, f] of LOHISTUS) o.C.removeEventListener(n, f); removeEventListener('keydown', klahv, true); document.removeEventListener('fullscreenchange', taisekraan);
      kast.hidden = true; juhis.hidden = true; clearTimeout(kaob); document.body.classList.remove('ringis'); valve?.then(w => w?.release()).catch(() => {}); valve = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); o.sulgus?.(); o.uuesti();
    },
    uuenda() { if (!juhis.hidden && !juhis.classList.contains('kaob')) { const F = S.kaamera().F; if (eelmine) tee += Math.acos(piir(-1, 1, F[0] * eelmine[0] + F[1] * eelmine[1] + F[2] * eelmine[2])) / RA; eelmine = [...F]; if (tee > 45) koju(true); } const t = o.silt(); if (silt.textContent !== t) silt.textContent = t; o.uuesti(); }
  };
  const VOTI = 'ringi-tuttav', tean = m => { try { return (localStorage.getItem(VOTI) || '').includes(m); } catch { return false; } };
  /** Juhis kaob sujuvalt. `oskab`: külastaja juba vaatas ringi, siis järgmisel korral juhist enam ei näita. */
  const koju = oskab => { clearTimeout(kaob); if (juhis.hidden || juhis.classList.contains('kaob')) return; const m = juhis.classList.contains('liigub') ? 'liigub' : 'lohistab'; if (oskab && !tean(m)) try { localStorage.setItem(VOTI, `${localStorage.getItem(VOTI) || ''} ${m}`.trim()); } catch { /* salvestus keelatud */ } juhis.classList.add('kaob'); setTimeout(() => { juhis.hidden = true; }, 450); };
  const MARK = 'M60 40l3.6 8.4 9 .8-6.9 6 2.1 8.9-7.8-4.7-7.8 4.7 2.1-8.9-6.9-6 9-.8z', NOOLED = '<path class="nool" d="M22 44c-9 5-14 11-14 18 0 6 4 11 10 15M8 76l10 2 2-10"/><path class="nool" d="M98 44c9 5 14 11 14 18 0 6-4 11-10 15M112 76l-10 2-2-10"/>', telefon = () => `<svg viewBox="0 0 120 120" aria-hidden="true">${NOOLED}<g class="ese"><rect x="38" y="20" width="44" height="80" rx="9"/><path class="taht" d="${o.mark || MARK}"/><path d="M54 90h12"/></g></svg>`;
  const KASI = '<svg viewBox="0 0 120 120" aria-hidden="true"><path class="nool" d="M30 34H8M16 25l-9 9 9 9M90 34h22M104 25l9 9-9 9"/><g class="ese"><path d="M52 66V34a7 7 0 0 1 14 0v24M66 58v-5a6.5 6.5 0 0 1 13 0v8M79 60a6.5 6.5 0 0 1 13 0v18c0 15-10 26-25 26-10 0-16-4-21-12L34 74c-4-7 4-13 10-7l8 8"/></g></svg>';
  const ANDURID = ['deviceorientationabsolute', 'deviceorientation'], valvel = () => { valve = navigator.wakeLock?.request('screen').catch(() => null); };   // ekraan ei lähe vaatamise ajal kustu
  document.addEventListener('visibilitychange', () => { if (S.lahti && !document.hidden) valvel(); });
  const klahv = e => { const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); S.sulge(); } else if (d && !S.kaib) { e.preventDefault(); e.stopPropagation(); nihuta(...d); } }, taisekraan = () => { if (!document.fullscreenElement) S.sulge(); };
  /** Kompass näitab magnetilist põhja. Eestis on see päris põhjast umbes 10 kraadi ida pool (maailma magnetmudel WMM2025, sirge valem Eesti kohta, viga kuni 0,1 kraadi). */
  const kaldenurk = () => 9.954 + .323 * (o.koht[0] - 25) + .355 * (o.koht[1] - 58.6) + .146 * (Date.now() / 31557.6e6 + 1970 - 2027), nihuta = (a, e) => { S.az = mod(S.az + a, 360); S.tous = piir(-25, 88, S.tous + e); S.uuenda(); };
  function telefonist(e) {
    if (!S.lahti || e.alpha === null || e.beta === null || e.alpha === undefined) return; const abs = e.type === 'deviceorientationabsolute' || e.absolute === true, ios = typeof e.webkitCompassHeading === 'number' && e.webkitCompassAccuracy >= 0; if (kompass && !abs && !ios) return; if ((abs || ios) && !kompass) { kompass = true; if (!kasi) siire = null; }
    if (abs) siire ??= kaldenurk(); else if (ios) { const uus = mod(e.webkitCompassHeading + kaldenurk() - (360 - e.alpha), 360), kindel = Math.max(0, cs(e.beta)); if (siire === null) siire = uus; else if (kindel > .35 && !kasi) siire = mod(siire + (mod(uus - siire + 180, 360) - 180) * .03 * kindel, 360); }
    if (siire === null) { const a = e.alpha, b = e.beta, g = e.gamma; siire = mod(S.az - Math.atan2(-(cs(a) * sn(g) + sn(a) * sn(b) * cs(g)), -(sn(a) * sn(g) - cs(a) * sn(b) * cs(g))) / RA, 360); }   // kompassi ei ole: alustame sealt, kuhu pilt praegu vaatab
    const a = e.alpha - siire, b = e.beta, g = e.gamma, x = [cs(a) * cs(g) - sn(a) * sn(b) * sn(g), sn(a) * cs(g) + cs(a) * sn(b) * sn(g), -cs(b) * sn(g)], y = [-sn(a) * cs(b), cs(a) * cs(b), sn(b)], z = [cs(a) * sn(g) + sn(a) * sn(b) * cs(g), sn(a) * sn(g) - cs(a) * sn(b) * cs(g), cs(b) * cs(g)];
    const n = screen.orientation?.angle ?? window.orientation ?? 0, U = { R: x.map((v, i) => v * cs(n) - y[i] * sn(n)), U: y.map((v, i) => v * cs(n) + x[i] * sn(n)), F: z.map(v => -v) }; K ??= S.vaade(S.az, S.tous); S.kaib = true;
    for (const q of ['R', 'U', 'F']) { const v = K[q].map((w, i) => w + (U[q][i] - w) * .25), l = Math.hypot(...v) || 1; K[q] = v.map(w => w / l); } S.az = mod(Math.atan2(K.F[0], K.F[1]) / RA, 360); S.tous = Math.asin(piir(-1, 1, K.F[2])) / RA; S.uuenda();
  }
  const LOHISTUS = [['pointerdown', e => { if (!e.button) { tapp = [e.clientX, e.clientY]; o.C.setPointerCapture(e.pointerId); } }], ['pointermove', e => { if (!tapp) return; const k = 1 / S.moot / RA, dx = (e.clientX - tapp[0]) * k, dy = (e.clientY - tapp[1]) * k; tapp = [e.clientX, e.clientY]; if (!S.kaib) return nihuta(-dx, dy); siire = mod((siire ?? 0) - dx, 360); kasi = true; }], ['pointerup', () => { tapp = null; }], ['pointercancel', () => { tapp = null; }]];
  return S;
})();
