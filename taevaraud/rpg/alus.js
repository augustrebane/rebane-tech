'use strict';
/* Taevaraud: ühine alus. Töötab lehel (window.RPG) ja Node'is (globalThis.RPG).
   Siin on ainult see, milles kõik moodulid peavad kokku leppima. Leping: rpg/LEPING.md */
(function (G) {
const R = G.RPG = G.RPG || {};
R.TAU = Math.PI * 2;
R.piira = (v, a, b) => (v < a ? a : v > b ? b : v);
R.sega = (a, b, t) => a + (b - a) * t;
R.kaugus = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
R.koopia = o => JSON.parse(JSON.stringify(o));
/* arv vahemikus, muidu vaikeväärtus (salvestuse kontroll) */
R.arv = (v, a, b, d) => (typeof v === 'number' && isFinite(v) ? R.piira(v, a, b) : (d === undefined ? a : d));

/* ---------- Keel. Ingliskeelsed failid (demo/rpg/en/) teeb rpg/inglise/tolge.js; seal on siin 'en'. Abilised on kohtade jaoks, kus inglise keeles on teine sõnajärg. ---------- */
R.keel = 'et';
R.jrk = (nr, s) => (R.keel === 'en' ? s + ' ' + nr : nr + '. ' + s);                                       // 7. korrus · floor 7
R.artikkel = s => (R.keel !== 'en' || !s ? s : (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s);                  // kodukäija · a revenant
R.palju = (s, n) => s.replace(/\{([^|{}]*)\|([^{}]*)\}/g, (_, y, m) => (Math.abs(n) === 1 ? y : m));        // {enemy|enemies}; eesti tekstides selliseid ei ole

/* „1 sekundiga" ja „5 sekundiga" on eesti keeles sama sõna, inglise keeles mitte: 1 seconds → 1 second. Kutsutakse valmis lausele. */
const MITMUS = /(^|[^\d.,–−-])1 (seconds|enemies|thalers|times|arrows|items|bosses|traps|marks|metres|blows|kills|bolts|elites|hits|draughts|chests|steps|levels|places|pieces|balls|beams|hounds|souls|dodges|candles|dogs|skills|shots)\b/gi;
R.yksus = s => (R.keel !== 'en' || typeof s !== 'string' ? s : s.replace(MITMUS, (_, a, n) => a + '1 ' + (/ies$/.test(n) ? n.slice(0, -3) + 'y' : /sses$/.test(n) ? n.slice(0, -2) : n.slice(0, -1))));

/* ---------- Juhuslikkus: sama seeme annab sama tulemuse ---------- */
R.rasi = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
R.juhus = seeme => {
  let a = (typeof seeme === 'number' ? seeme : R.rasi(seeme)) >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.v = (x, y) => x + (y - x) * f();                                   // murdarv vahemikus
  f.t = (x, y) => Math.floor(x + (y - x + 1) * f());                   // täisarv, otsad kaasa arvatud
  f.jah = p => f() < p;
  f.vali = m => m[Math.floor(f() * m.length)];
  f.kaal = m => { let s = 0; for (const q of m) s += q[0]; let k = f() * s; for (const q of m) { k -= q[0]; if (k < 0) return q[1]; } return m[m.length - 1][1]; }; // [[kaal, väärtus], …]
  f.sega = m => { for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)), t = m[i]; m[i] = m[j]; m[j] = t; } return m; };
  f.seis = () => a;
  return f;
};

/* ---------- Ruum. Maailm on meetrites: x ja y maapinnal, z üles; paremakäeline nagu Blenderis.
   Ekraanil läheb +x paremale alla ja +y paremale üles. 1 m maapinda = romb 64 × 32 CSS-pikslit (suum 1). ---------- */
R.geo = {
  PX: 32, PY: 16, PZ: 39.1918,
  ekraanil: (x, y, z) => [(x + y) * 32, (x - y) * 16 - (z || 0) * 39.1918],
  maailma: (sx, sy) => [sx / 64 + sy / 32, sx / 64 - sy / 32],          // maapinnal (z = 0)
  sygavus: (x, y) => x - y,                                            // suurem = vaatajale lähemal, joonistatakse hiljem
  suund8: a => ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8,          // 0 = +x (paremale alla), 1 paremale, 2 paremale üles, 3 üles, 4, 5 vasakule, 6, 7 alla
  /* Pakis, kus d = 5, on renderdatud suunad 7, 0, 1, 2, 3; ülejäänud on peegelpildid (6 = 0, 5 = 1, 4 = 2). */
  suund5: k => (k === 7 ? [0, 0] : k <= 3 ? [k + 1, 0] : k === 6 ? [1, 1] : k === 5 ? [2, 1] : [3, 1]),   // [rida, peegelda]
  nurgavahe: (a, b) => { let d = (b - a) % R.TAU; if (d > Math.PI) d -= R.TAU; if (d < -Math.PI) d += R.TAU; return d; }
};

/* ---------- Ühised loendid ---------- */
R.KAHJU = {
  raud:  { n: 'Raud',  om: 'raudkahju',  varv: '#d9dde6' },
  tuli:  { n: 'Tuli',  om: 'leegikahju',  varv: '#ff8b3d' },
  kylm:  { n: 'Külm',  om: 'külmakahju', varv: '#8fd2ff' },
  pikne: { n: 'Pikne', om: 'piksekahju', varv: '#ffe66e' },
  myrk:  { n: 'Mürk',  om: 'mürgikahju', varv: '#a5d95c' },
  hing:  { n: 'Hing',  om: 'hingekahju', varv: '#caa4ff' }
};
/* Järjekord on kehvemast paremaks: hall, sinine, lilla, roheline, kuldne, hõõguvpunane. Sama järjekorda näitavad astmemärgid (sildil ja kaardil h rombi), seega ei pea seda ainult värvist aru saama. */
R.HARULDUS = [
  { n: 'Harilik',   varv: '#cfc9bb' },
  { n: 'Kirjatud',  varv: '#79aefc' },
  { n: 'Vägev',     varv: '#c79cf7' },
  { n: 'Pärand',    varv: '#66d58f' },
  { n: 'Nimega',    varv: '#eda544' },
  { n: 'Taevaraud', varv: '#ff7354' }
];
R.PESAD = { pea: 'Pea', keha: 'Rüü', kasi: 'Kindad', jalg: 'Saapad', voo: 'Vöö', solg: 'Sõlg', sorm1: 'Sõrmus', sorm2: 'Sõrmus', relv: 'Relv', vasak: 'Teine käsi' };
R.KLASSID = { sulane: 'Sulane', kytt: 'Kütt', noid: 'Nõid' };
R.LIIGID = { koolnu: 'koolnud', loom: 'loomad', olend: 'olendid', raud: 'raudsed', nimetu: 'nimetud' };
R.STAATUSED = { uim: 'uimane', aegl: 'aeglane', jaat: 'jäätunud', polet: 'põleb', veri: 'veritseb', myrk: 'mürgitatud', hirm: 'hirmul', nork: 'nõrgestatud', kinni: 'kinni' };

/* Omadused (mod), millest räägivad esemed, oskused, puhvrid ja reeglid. Kuju: [id, väärtus] või [id, vähim, suurim] või [id, väärtus, 'lisa'].
   # = väärtus, $ = teine väärtus, @ = lisa nimi. Uue omaduse lisamine: ütle peavestlusele. */
R.MOD = {
  joud: '+# jõudu', osav: '+# osavust', tark: '+# tarkust', visa: '+# visadust', omad: '+# kõigile põhiomadustele',
  elu: '+# elu', elup: '+#% elu', vagi: '+# väge', vagip: '+#% väge', eluT: 'taastab # elu sekundis', vagiT: 'taastab # väge sekundis',
  raudK: 'lisab #–$ raudkahju', tuliK: 'lisab #–$ leegikahju', kylmK: 'lisab #–$ külmakahju', pikneK: 'lisab #–$ piksekahju', myrkK: 'lisab #–$ mürgikahju', hingK: 'lisab #–$ hingekahju',
  kahjup: '+#% kahju', raudp: '+#% raudkahju', tulip: '+#% leegikahju', kylmp: '+#% külmakahju', piknep: '+#% piksekahju', myrkp: '+#% mürgikahju', hingp: '+#% hingekahju',
  kiirus: '+#% löögikiirust', loitsuk: '+#% loitsimiskiirust', liik: '+#% liikumiskiirust', taast: 'oskused taastuvad #% kiiremini',
  krit: '+#% täppislöögi võimalust', kritk: '+#% täppislöögi kahju',
  kaitse: '+# kaitset', kaitsep: '+#% kaitset', blokk: '+#% tõrje võimalust', vaist: '+#% põiklemise võimalust',
  vtuli: '+#% kaitset tule eest', vkylm: '+#% kaitset külma eest', vpikne: '+#% kaitset pikse eest', vmyrk: '+#% kaitset mürgi eest', vhing: '+#% kaitset hingekahju eest', vkoik: '+#% kaitset kõige eest peale raua',
  eluL: '+# elu iga tabamusega', eluI: '#% kahjust tuleb eluna tagasi', eluTap: '+# elu iga tapetu eest', vagiL: '+# väge iga tabamusega', vagiTap: '+# väge iga tapetu eest',
  okas: 'lööja saab # raudkahju', vahem: 'saad #% vähem kahju',
  leid: '+#% võimalust leida haruldasi esemeid', raha: '+#% taalreid', xp: '+#% kogemust', valgus: '+# m valgust', korje: '+# m korjeulatust', jook: 'joogid mõjuvad #% tugevamini',
  ala: '+#% mõjuala', lask: '+# {lisalask|lisalasku}', labi: 'lask läbistab veel # vastast', kestus: 'mõjud kestavad #% kauem', kaaslK: 'kaaslased teevad #% rohkem kahju', kaaslE: 'kaaslastel on #% rohkem elu',
  vsKoolnu: '+#% kahju koolnute vastu', vsLoom: '+#% kahju loomade vastu', vsOlend: '+#% kahju olendite vastu', vsRaud: '+#% kahju raudsete vastu', vsNimetu: '+#% kahju nimetute vastu', vsUnetu: '+#% kahju unetute vastu', vsBoss: '+#% kahju bosside vastu', vsEliit: '+#% kahju pealike vastu',
  uim: '#% võimalus uimastada', aegl: '#% võimalus aeglustada', jaat: '#% võimalus jäätada', polet: '#% võimalus süüdata', veri: '#% võimalus panna veritsema', myrgi: '#% võimalus mürgitada',
  osk: '+# oskusele „@“', haru: '+# haru „@“ oskustele', oskK: '+# kõigile oskustele',
  vesi: 'käid üle vee',
  oskm: '@',                                                           // ['oskm', oskus, 'kahju'|'ala'|'lask'|'korda'|'hind'|'taast'|'kestus'|'liik', väärtus]: muudab üht oskust
  eri: '@'                                                             // eriväe kirjelduse annab R.eri[id].kirjeldus(p)
};
R.modTekst = m => {
  const [id, a, b] = m, t = R.MOD[id]; if (!t) return id + ' ' + a;
  if (id === 'eri') { const e = R.eri && R.eri[a]; return e ? e.kirjeldus(m.slice(2)) : 'erivägi ' + a; }
  if (id === 'oskm') {
    const q = R.oskused && R.oskused[a], n = '„' + (q ? q.n : a) + '“', v = m[3], p = (v < 0 ? '−' : '+') + Math.abs(v);
    return n + ': ' + ({ kahju: p + '% kahju', ala: p + '% mõjuala', lask: R.palju(p + ' ' + ((q && q.lasunimi) || '{lask|lasku}'), v), korda: 'kordub veel ' + v + (v === 1 ? ' korra' : ' korda'), hind: p + '% väekulu', taast: 'taastub ' + v + '% kiiremini', kestus: p + '% kestust', liik: 'kahju on ' + ((R.KAHJU[v] || {}).om || v) }[b] || b + ' ' + v);
  }
  const arv = v => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', '−');
  let s = t; if (typeof a === 'number' && a < 0) s = s.replace('+#', '#');
  const nimi = id === 'osk' ? ((R.oskused && R.oskused[b] && R.oskused[b].n) || b) : id === 'haru' ? ((R.harud && R.harud[b] && R.harud[b].n) || b) : b;
  return R.palju(s, typeof a === 'number' ? a : 2).replace('#', arv(a)).replace('$', typeof b === 'number' ? arv(b) : '').replace('@', nimi == null ? '' : nimi);
};
R.eri = R.eri || {};                                                   // eriväed: täidavad loot ja reeglid

/* ---------- Kunstipakid (vorming: LEPING.md, jaotis „Kunstipakid") ---------- */
R.pakid = R.pakid || {};
R.pakk = p => { R.pakid[p.id] = p; return p; };
/* Kaader animatsioonist: tagastab { k: kaadri number pakis, peegel: 0|1 } */
R.kaader = (p, anim, suund8, i) => {
  const a = p.anim[anim] || p.anim.seis || Object.values(p.anim)[0], n = a.n; i = a.silmus === 0 ? R.piira(i, 0, n - 1) : ((i % n) + n) % n;
  if (a.d === 1) return { k: a.i + i, peegel: 0 };
  if (a.d === 5) { const [r, m] = R.geo.suund5(suund8); return { k: a.i + r * n + i, peegel: m }; }
  return { k: a.i + suund8 * n + i, peegel: 0 };
};

/* ---------- Failide laadimine lehel: RPG.lae(['rpg/alus.js', …]). Iga fail laetakse üks kord. ---------- */
const laetud = {};
R.lae = failid => failid.reduce((p, f) => p.then(() => laetud[f] || (laetud[f] = new Promise((ok, ei) => {
  const s = document.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => { delete laetud[f]; ei(new Error('ei laadinud: ' + f)); }; document.head.appendChild(s);
}))), Promise.resolve());
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
