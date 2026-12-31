'use strict';
/* VI Taevaraud: 2,5D rüüstamis-RPG. See fail ainult registreerib mängu ja laeb ülejäänu alles siis, kui mäng käivitatakse.
   Mäng ise on kaustas demo/rpg/, lepingud ja lugu kaustas rpg/.
   Keeled: eestikeelne kood on allikas; kaustas demo/rpg/en/ on samad failid inglise tekstidega (teeb rpg/inglise/tolge.js). Keelt vahetades laetakse moodulid uuesti ja mäng algab avalehelt. */
{
const FAILID = ['alus', 'versioon', 'asjad', 'reeglid', 'oskused', 'koletised', 'koletised-bossid', 'koletised2', 'koletised2-bossid', 'koletised2-kandja', 'koletised2-koit', 'koletised3', 'koletised4', 'koletised5', 'koletised6', 'koletised7', 'sim-ruum', 'sim-lahing', 'sim-meel', 'sim-vari', 'sim-jalg', 'sim-piir', 'sim-kell', 'sim-kask', 'sim-tuul', 'sim', 'loot-andmed', 'loot-nimega', 'loot2', 'loot3', 'loot4', 'loot5', 'loot6', 'loot7', 'loot', 'loot-eri', 'loot2-eri', 'loot3-eri', 'loot4-eri', 'loot5-eri', 'loot6-eri', 'loot7-eri', 'loot-sepp', 'valimus', 'kunst/valimus',
  'lugu', 'lugu-dialoogid', 'lugu-koodeks', 'lugu-esemed', 'lugu2', 'lugu2-dialoogid', 'lugu2-tuhk', 'lugu2-koodeks', 'lugu2-esemed', 'lugu3', 'lugu4', 'lugu5', 'lugu6', 'lugu7', 'maailm', 'maailm-ehitaja', 'maailm-asustus', 'maailm-seaded', 'maailm-valjas', 'maailm-sees', 'maailm-kyla', 'maailm2', 'maailm2-sadam', 'maailm2-valjas', 'maailm2-pank', 'maailm2-tuhk', 'maailm2-sees', 'maailm3', 'maailm4', 'maailm5', 'maailm6', 'maailm7', 'yl', 'kaev', 'proov', 'koju', 'konto', 'koos', 'koos-lugu', 'koos-mang',
  'mootor-sheiderid', 'mootor-tekstuurid', 'mootor-fx', 'mootor', 'heli', 'liides.css', 'liides-pildid', 'liides-avaelu', 'liides-ikoonid', 'liides', 'liides-hud', 'liides-ylesanded', 'liides-sildid', 'liides-sisend', 'liides-nupud', 'liides-ese', 'liides-lava', 'liides-kott', 'liides-kangelane', 'liides-kohamargid', 'liides-kohamargid2', 'liides-saar', 'liides-avakaart', 'liides-kaart', 'liides-paik', 'liides-raamat', 'liides-kyla', 'liides-sepp', 'liides-konto', 'liides-koos', 'liides-ekraanid', 'mang'];
/* DEMO: veebis (demoleht, rebane.tech) saab mängida ainult esimest saart, peatükid 1–5. Hilisemate peatükkide lugu ja paigad jäävad laadimata; kangelase salvestuses ei muutu midagi, esemed ja vastased laetakse kõik, et varem kogutu alles jääks.
   Täisversioon: leht avatakse failist (testid, tulevane Steami rakendus) või window.RPG_DEMO = 0 enne seda skripti; window.RPG_DEMO = 1 lülitab demo sisse ka failist avades (test f6-demo.js). */
const DEMO = window.RPG_DEMO = window.RPG_DEMO === undefined ? (location.protocol === 'file:' ? 0 : 1) : +!!window.RPG_DEMO;
/* Leht võib loendisse (failid) oma faile lisada, näiteks rebane.tech kontode kaardid: valik tehakse alles laadides, et lisatud fail tuleks nii DEMO-s kui ka täisversioonis */
const laetavad = demo => FAILID.filter(f => !demo || !/^(lugu|maailm)[2-9]/.test(f));
/* Vanad mängijad: leht, kus enne DEMO-t oli täisversioon, annab enne seda skripti DEMO alguse aja window.RPG_VANAD = Date.UTC(…). Kellel on enne seda mängitud kangelane (selles brauseris või kontol), see saab täisversiooni edasi.
   Märk jääb seisu: K.edu.vana käib kangelasega kontole kaasa, seaded.vana jääb seadmesse, kui kangelane kustutatakse (rpg/mang.js, loeProfiil). Selline leht vajab ka teise saare faile. */
const VANAD = DEMO ? +window.RPG_VANAD || 0 : 0; if (!VANAD) window.RPG_VANAD = 0;
const vanaK = window.RPG_VANAK = K => !!VANAD && !!K && (!!(K.edu && K.edu.vana) || !(K.viimati >= VANAD) || (/^k[0-9a-z]{9,}$/.test(K.id) && parseInt(K.id.slice(1, 9), 36) < VANAD));      // tunnuse alguses on loomise aeg (reeglid.js, uusKangelane)
/* Testija link (#testija-KOOD, töötab ainult lehel, kus on RPG_VANAD): avab sama täisversiooni mis vanal mängijal, ka hiljem lisatud peatükid. Koodi ennast repos ei ole, siin on ainult selle räsi; uue koodi korral vana link enam kedagi juurde ei lase, aga kes on juba sees, jääb sisse.
   Märk jääb seisu samamoodi: seaded.vana ja K.edu.vana (käib kontole kaasa), lisaks seaded.testija (avalehe tekst). */
const TESTIJA = '1h21ln91pkr', testiRasi = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const q = s.charCodeAt(i); a = Math.imul(a ^ q, 2654435761); b = Math.imul(b ^ q, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
window.RPG_TESTIJA = 0; try { const m = /^#(taevaraud-)?testija-([a-z0-9]{6,20})$/i.exec(location.hash); if (m) { if (VANAD && testiRasi('taevaraud-testija:' + m[2].toLowerCase()) === (window.RPG_TESTIRASI || TESTIJA)) window.RPG_TESTIJA = 1; history.replaceState(null, '', location.pathname + location.search + (m[1] ? '#taevaraud' : '')); } } catch (e) { /* aadressi ei saa lugeda */ }
const onVana = s => !!window.RPG_TESTIJA || !!VANAD && !!s && typeof s === 'object' && (!!(s.seaded && s.seaded.vana) || (Array.isArray(s.kangelased) && s.kangelased.some(vanaK)));
/* failid, millel on kaustas rpg/en/ ingliskeelne paar (test f6-inglise.js kontrollib, et nimekiri on täpne) */
const EN = new Set(['alus', 'versioon', 'reeglid', 'oskused', 'koletised', 'koletised-bossid', 'koletised2', 'koletised2-bossid', 'koletised2-kandja', 'koletised2-koit', 'koletised3', 'koletised4', 'koletised5', 'koletised6', 'koletised7', 'sim-lahing', 'sim-vari', 'sim', 'loot-andmed', 'loot-nimega', 'loot2', 'loot3', 'loot4', 'loot5', 'loot6', 'loot7', 'loot', 'loot-eri', 'loot2-eri', 'loot3-eri', 'loot4-eri', 'loot5-eri', 'loot6-eri', 'loot7-eri', 'loot-sepp',
  'lugu', 'lugu-dialoogid', 'lugu-koodeks', 'lugu-esemed', 'lugu2', 'lugu2-dialoogid', 'lugu2-tuhk', 'lugu2-koodeks', 'lugu2-esemed', 'lugu3', 'lugu4', 'lugu5', 'lugu6', 'lugu7', 'maailm', 'maailm-ehitaja', 'maailm-asustus', 'maailm-seaded', 'maailm-valjas', 'maailm-sees', 'maailm-kyla', 'maailm2', 'maailm2-sadam', 'maailm2-valjas', 'maailm2-sees', 'maailm2-pank', 'maailm2-tuhk', 'maailm3', 'maailm4', 'maailm5', 'maailm6', 'maailm7', 'yl', 'kaev', 'koju', 'konto', 'koos-lugu',
  'liides', 'liides-hud', 'liides-ylesanded', 'liides-sildid', 'liides-sisend', 'liides-nupud', 'liides-ese', 'liides-lava', 'liides-kott', 'liides-kangelane', 'liides-saar', 'liides-kaart', 'liides-paik', 'liides-raamat', 'liides-kyla', 'liides-sepp', 'liides-konto', 'liides-koos', 'liides-ekraanid', 'mang']);

/* Kutse link (#koos-KOOD). Lehe kest võib aadressi lõpu enne mängu laadimist ära võtta, sellepärast jääb kood kohe meelde; kustub siis, kui sellega on kokku saadud. */
try { const m = /^#koos-([a-z0-9-]{8,9})$/i.exec(location.hash); if (m) window.RPG_KUTSE = m[1]; } catch (e) { /* aadressi ei saa lugeda */ }
/* Proovilink (#paevasaar, demolehel #taevaraud-paevasaar; lõpuga 7 või 8 algab 7. või 8. peatükist): avaleht pakub valmis kangelast, kellega saab teist saart kohe proovida (rpg/proov.js). Aadressi lõpp vahetub mängu omaks, et lehe uuesti laadimine seda enam ei pakuks. */
try { const m = /^#(taevaraud-)?paevasaar([78]?)$/i.exec(location.hash); if (m) { if (!DEMO) window.RPG_PROOV = +m[2] || 1; history.replaceState(null, '', location.pathname + location.search + (m[1] ? '#taevaraud' : '')); } } catch (e) { /* aadressi ei saa lugeda */ }

let laadija = {}, laetud = null, laetudDemo = null, jarg = Promise.resolve();
const lae = f => laadija[f] || (laadija[f] = new Promise((ok, ei) => { const L = laadija, s = document.createElement('script'); s.src = 'rpg/' + (laetud === 'en' && EN.has(f) ? 'en/' : '') + f + '.js'; s.async = false; s.onload = ok; s.onerror = () => { delete L[f]; ei(new Error((laetud === 'en' ? 'a file did not load: ' : 'fail jäi laadimata: ') + f)); }; document.head.appendChild(s); }));
/* Pildipakk, mille laadimine jäi eelmisel mängul pooleli, registreerib end veel temale (enne.pakk); uus mäng küsib oma pakid ise. */
/* Kõik moodulid ühes keeles. Enne uue keele laadimist oodatakse poolelioleva laadimise lõppu, muidu läheksid keeled segi. */
const laeKeel = (keel, demo) => { const t = jarg.then(() => { window.RPG_DEMO = demo; if (laetud !== keel || laetudDemo !== demo) { laetud = keel; laetudDemo = demo; laadija = {}; const enne = window.RPG; window.RPG = enne && enne.pakk ? { pakk: enne.pakk } : undefined; } return Promise.allSettled(laetavad(demo).map(lae)); }); jarg = t; return t.then(v => { const m = v.find(q => q.status === 'rejected'); if (m) throw m.reason; }); };
const INGLISE = {
  idea: 'An old-school 2.5D RPG: loot, listen to the stories of things, and find the names that someone took away.',
  how: DEMO ? 'DEMO · action loot RPG' : 'action loot RPG',
  intro: 'Autumn 1711, a year after the plague. On the island of Loojasaar the sun no longer rises and the dead cannot find their way home, because no one remembers their names. Choose a hero, fight, collect items and read their stories: iron remembers what people forget. Plays on phone and computer.' + (DEMO ? ' The DEMO has the whole first island, chapters 1–5.' : ''),
  unit: v => 'Level ' + v
};

Arcade.add({
  id: 'taevaraud', no: 'VI', versioon: ((window.RPG || {}).versioon || {}).nr, big: true, lai: true, name: 'Taevaraud', group: 'Täismängud', failid: FAILID, esile: 1, kaas: window.RPG_KAAS,
  idea: 'Vanakooli RPG 2,5D-vaates: rüüsta, kuula esemete lugusid ja leia üles nimed, mille keegi ära viis.',
  how: DEMO ? 'DEMO · rüüstamis-RPG' : 'rüüstamis-RPG',
  intro: 'Sügis 1711, aasta pärast katku. Loojasaarel ei tõuse enam päike ja surnud ei leia koju, sest keegi ei mäleta nende nimesid. Vali kangelane, võitle, kogu esemeid ja loe nende lugusid: raud mäletab, mille inimene unustab. Mängitav nii telefonis kui ka arvutis.' + (DEMO ? ' DEMO-s on terve esimene saar, peatükid 1–5.' : ''),
  unit: v => 'Tase ' + v,
  en: INGLISE, keel: disk => { const s = disk.load(); return s && s.seaded && s.seaded.keel === 'en' ? 'en' : 'et'; },
  icon: '<path d="M24 3 l5 12 l-3 21 h-4 l-3 -21 z"/><path d="M14 36 h20 M24 36 v8 M20 45 h8"/><path d="M24 14 l-2 6 l4 4 l-3 7"/>',
  make(env) {
    const T = (et, en) => (env.keel === 'en' ? en : et);
    const g = { over: false, won: false, score: 0, hud: '', result: '', again: T('Jätka mängu', 'Continue playing'), omaKlahvid: true };
    let kast = null, mang = null, viga = null, elus = true;
    const naita = t => { if (kast && !mang) kast.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#d9cdb4;font:500 17px/1.5 Georgia,serif;white-space:pre-line">' + t + '</div>'; };
    function kaivita() {
      kast = document.createElement('div'); kast.id = 'rpg'; kast.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#07090a;touch-action:none;-webkit-user-select:none;user-select:none';
      document.getElementById('stage').insertBefore(kast, document.getElementById('ov')); naita('Taevaraud');
      const eiAvane = e => { viga = e; naita(T('Mängu ei saanud avada.\n', 'The game could not be opened.\n') + e.message + T('\n\nLaadi leht uuesti.', '\n\nReload the page.')); if (window.console) console.error(e); };
      const kinni = () => { const m = mang; mang = null; if (m) m.havita(); };
      const alusta = () => { if (!elus) return; kast.textContent = ''; try { mang = RPG.mang.loo(kast, env, { lahku: () => g.leave(), uuesti: () => { kinni(); alusta(); }, tais: () => { kinni(); naita('Taevaraud'); ava(); }, keelde: k => { kinni(); env.keelde(k); g.again = T('Jätka mängu', 'Continue playing'); naita('Taevaraud'); ava(); } }); } catch (e) { eiAvane(e); } };      // uuesti: nupp abiekraanil, kui graafika kadus
      const ava = () => laeKeel(env.keel, DEMO && !onVana(env.disk && env.disk.load()) ? 1 : 0).then(alusta, eiAvane);
      ava();
    }
    g.update = dt => { if (!kast) kaivita(); if (mang) mang.samm(dt); };
    g.draw = c => { c.fillStyle = '#07090a'; c.fillRect(0, 0, env.W, env.H); };
    g.onEsc = () => !!mang && mang.olek !== 'toetuseta';      // Esc on mängu enda menüü (abiekraanil viib tagasi menüüsse)
    g.bye = () => { if (mang) mang.lahkumas(); };    // leht peidetakse või menüüsse: salvesta
    g.leave = () => {
      if (g.over) return; const p = mang && mang.profiil, k = p ? p.kangelased : []; if (mang) mang.lahkumas(); const kontole = mang && mang.konto && mang.konto.olek === 'korras';
      g.score = k.reduce((m, q) => Math.max(m, q.tase || 0), 0); g.won = k.some(q => q.edu && q.edu.lipud && q.edu.lipud.lopp);
      g.result = k.length ? T('Kangelased ootavad: ', 'Your heroes are waiting: ') + k.slice(0, 3).map(q => (q.nimi || '———') + T(' (tase ', ' (level ') + q.tase + ')').join(', ') + (kontole ? T('. Kõik on salvestatud sellesse seadmesse ja läheb ka sinu Claude’i kontole.', '. Everything is saved on this device and also goes to your Claude account.') : T('. Kõik on salvestatud sellesse seadmesse.', '. Everything is saved on this device.')) : T('Kangelast sul veel ei ole.', 'You do not have a hero yet.');
      g.over = true; g.havita();
    };
    g.havita = () => { elus = false; if (mang) { const m = mang; mang = null; m.havita(); } if (kast) { kast.remove(); kast = null; } g.update = () => {}; };
    g.peek = () => ({ ui: { hits: [] }, scene: viga ? 'viga' : mang ? mang.olek : 'laeb', mang });
    return g;
  }
});
}
