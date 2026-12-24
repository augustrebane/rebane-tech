'use strict';
/* Taevaraua eraldi leht: väike kest mängukavandite demo mootori (core.js) asemel.
   Mängu failid (js/f6-taevaraud.js ja rpg/) on muutmata koopia repost Gaming; siin on ainult see, mida need lehelt ootavad:
   Arcade.add(def), env.disk (seis selles seadmes), env.sfx (heli lüliti), env.keel ja env.keelde (eesti või inglise keel), kaadritsükkel ja lahkumine avalehele.
   Keel on see, milles viimati mängiti; aadress /taevaraud/#en avab mängu kohe inglise keeles. Kutse linki /taevaraud/#koos-KOOD loeb mäng ise. */
const Arcade = (() => {
  const VOTI = 'taevaraud-v1', AVALEHT = '../';
  const seis = { idle: {}, sound: true };
  try {
    const s = JSON.parse(localStorage.getItem(VOTI) || '{}');
    if (s && s.idle && typeof s.idle === 'object') seis.idle = s.idle;
    if (s && typeof s.sound === 'boolean') seis.sound = s.sound;
  } catch (e) { /* vigane või puuduv salvestus: alustame puhtalt */ }
  const salvesta = () => { try { localStorage.setItem(VOTI, JSON.stringify(seis)); } catch (e) { /* salvestus võib olla keelatud */ } };

  let def = null, inst = null, viimane = 0, kaib = false;
  const env = { W: 0, H: 0, mem: {}, sfx: { get: () => seis.sound, set(v) { seis.sound = !!v; salvesta(); }, tap() {} }, disk: null, keel: 'et', keelde: null };
  /* Mäng kutsub seda keelenupust: selleks ajaks on ta oma seisu salvestanud ja laeb ise teise keele failid */
  env.keelde = k => { env.keel = k === 'en' ? 'en' : 'et'; document.documentElement.lang = env.keel; if (window.Konto && Konto.keel) Konto.keel(env.keel); if (/^#(en|et)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); };
  const lahkumas = () => { try { if (inst && inst.bye) inst.bye(); } catch (e) { /* ei sega */ } };

  function kaader(t) {
    if (!inst) { kaib = false; return; }
    const dt = viimane ? Math.min(0.034, Math.max(0, (t - viimane) / 1000)) : 0.016;
    viimane = t;
    inst.update(dt);
    if (inst.over) { inst = null; location.href = AVALEHT; return; }      // nupp „Lahku": mäng on oma seisu juba salvestanud
    requestAnimationFrame(kaader);
  }
  function alusta() {
    const id = s => (s ? def.id + '@' + s : def.id);
    env.W = innerWidth; env.H = innerHeight;
    env.disk = { load: s => seis.idle[id(s)] || null, save(v, s) { seis.idle[id(s)] = v; salvesta(); } };
    if (!kaib && !viimane) env.keelde(location.hash === '#en' ? 'en' : location.hash === '#et' ? 'et' : def.keel ? def.keel(env.disk) : 'et');      // ainult lehe avamisel; hiljem vahetab keelt mängija
    inst = def.make(env, null); viimane = 0; if (!kaib) { kaib = true; requestAnimationFrame(kaader); }
  }
  /* Mäng algab avalehelt uuesti (sisse- ja väljalogimine). vahel(disk) saab seadmes olevat seisu muuta siis, kui vana mäng on oma töö lõpetanud. */
  function uuesti(vahel) { if (inst) { lahkumas(); inst.havita(); inst = null; } if (vahel) vahel(env.disk); alusta(); }

  addEventListener('keydown', e => { if (e.key === 'Escape' && inst && inst.onEsc && inst.onEsc()) e.preventDefault(); });
  addEventListener('pagehide', lahkumas);
  document.addEventListener('visibilitychange', () => { if (document.hidden) lahkumas(); });
  addEventListener('pageshow', e => { if (e.persisted && !inst) location.reload(); });      // brauseri „Tagasi" pärast lahkumist

  return {
    add(d) { def = d; if (window.Konto && Konto.sees) d.failid.splice(d.failid.indexOf('liides-konto') + 1, 0, '../konto/liides'); },      // kontode kaardid mängu liidesesse
    alusta, uuesti, _dbg: () => ({ state: 'play', inst, def, env })
  };
})();
