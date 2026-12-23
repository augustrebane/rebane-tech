'use strict';
/* VI Taevaraud: 2,5D rüüstamis-RPG. See fail ainult registreerib mängu ja laeb ülejäänu alles siis, kui mäng käivitatakse.
   Mäng ise on kaustas demo/rpg/, lepingud ja lugu kaustas rpg/. */
{
const FAILID = ['alus', 'versioon', 'asjad', 'reeglid', 'oskused', 'koletised', 'koletised-bossid', 'sim-ruum', 'sim-lahing', 'sim-meel', 'sim', 'loot-andmed', 'loot-nimega', 'loot', 'loot-eri', 'loot-sepp', 'valimus', 'kunst/valimus',
  'lugu', 'lugu-dialoogid', 'lugu-koodeks', 'lugu-esemed', 'maailm', 'maailm-ehitaja', 'maailm-asustus', 'maailm-seaded', 'maailm-valjas', 'maailm-sees', 'maailm-kyla', 'yl', 'kaev', 'koju', 'konto',
  'mootor-sheiderid', 'mootor-tekstuurid', 'mootor-fx', 'mootor', 'heli', 'liides.css', 'liides-pildid', 'liides-ikoonid', 'liides', 'liides-hud', 'liides-sildid', 'liides-sisend', 'liides-ese', 'liides-kott', 'liides-kangelane', 'liides-saar', 'liides-kaart', 'liides-raamat', 'liides-kyla', 'liides-sepp', 'liides-konto', 'liides-ekraanid', 'mang'];

const laadija = {};
const lae = f => laadija[f] || (laadija[f] = new Promise((ok, ei) => { const s = document.createElement('script'); s.src = 'rpg/' + f + '.js'; s.async = false; s.onload = ok; s.onerror = () => { delete laadija[f]; ei(new Error('fail jäi laadimata: ' + f)); }; document.head.appendChild(s); }));

Arcade.add({
  id: 'taevaraud', no: 'VI', big: true, lai: true, name: 'Taevaraud', group: 'Täismängud', failid: FAILID, esile: 1, kaas: window.RPG_KAAS,
  idea: 'Vanakooli 2,5D RPG: rüüsta, kuula esemete lugusid ja leia üles nimed, mille keegi ära viis.',
  how: 'rüüstamis-RPG',
  intro: 'Sügis 1711, aasta pärast katku. Loojasaarel ei tõuse enam päike ja surnud ei leia koju, sest keegi ei mäleta nende nimesid. Vali kangelane, võitle, kogu esemeid ja loe nende lugusid: raud mäletab, mille inimene unustab. Mängitav nii telefonis kui ka arvutis.',
  unit: v => 'Tase ' + v,
  icon: '<path d="M24 3 l5 12 l-3 21 h-4 l-3 -21 z"/><path d="M14 36 h20 M24 36 v8 M20 45 h8"/><path d="M24 14 l-2 6 l4 4 l-3 7"/>',
  make(env) {
    const g = { over: false, won: false, score: 0, hud: '', result: '', again: 'Jätka mängu', omaKlahvid: true };
    let kast = null, mang = null, viga = null, elus = true;
    const naita = t => { if (kast && !mang) kast.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#d9cdb4;font:500 17px/1.5 Georgia,serif;white-space:pre-line">' + t + '</div>'; };
    function kaivita() {
      kast = document.createElement('div'); kast.id = 'rpg'; kast.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#07090a;touch-action:none;-webkit-user-select:none;user-select:none';
      document.getElementById('stage').insertBefore(kast, document.getElementById('ov')); naita('Taevaraud');
      const eiAvane = e => { viga = e; naita('Mängu ei saanud avada.\n' + e.message + '\n\nLae leht uuesti.'); if (window.console) console.error(e); };
      const alusta = () => { if (!elus) return; kast.textContent = ''; try { mang = RPG.mang.loo(kast, env, { lahku: () => g.leave(), uuesti: () => { const m = mang; mang = null; if (m) m.havita(); alusta(); } }); } catch (e) { eiAvane(e); } };      // uuesti: nupp abiekraanil, kui graafika kadus
      Promise.all(FAILID.map(lae)).then(alusta, eiAvane);
    }
    g.update = dt => { if (!kast) kaivita(); if (mang) mang.samm(dt); };
    g.draw = c => { c.fillStyle = '#07090a'; c.fillRect(0, 0, env.W, env.H); };
    g.onEsc = () => !!mang && mang.olek !== 'toetuseta';      // Esc on mängu enda menüü (abiekraanil viib tagasi menüüsse)
    g.bye = () => { if (mang) mang.lahkumas(); };    // leht peidetakse või menüüsse: salvesta
    g.leave = () => {
      if (g.over) return; const p = mang && mang.profiil, k = p ? p.kangelased : []; if (mang) mang.lahkumas(); const kontole = mang && mang.konto && mang.konto.olek === 'korras';
      g.score = k.reduce((m, q) => Math.max(m, q.tase || 0), 0); g.won = k.some(q => q.edu && q.edu.lipud && q.edu.lipud.lopp);
      g.result = k.length ? 'Kangelased ootavad: ' + k.slice(0, 3).map(q => (q.nimi || '———') + ' (tase ' + q.tase + ')').join(', ') + (kontole ? '. Kõik on salvestatud sellesse seadmesse ja läheb ka sinu Claude’i kontole.' : '. Kõik on salvestatud sellesse seadmesse.') : 'Kangelast sul veel ei ole.';
      g.over = true; g.havita();
    };
    g.havita = () => { elus = false; if (mang) { const m = mang; mang = null; m.havita(); } if (kast) { kast.remove(); kast = null; } g.update = () => {}; };
    g.peek = () => ({ ui: { hits: [] }, scene: viga ? 'viga' : mang ? mang.olek : 'laeb', mang });
    return g;
  }
});
}
