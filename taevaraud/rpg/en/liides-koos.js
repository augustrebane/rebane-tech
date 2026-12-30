/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-koos.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: koos mängimine, kuni neli mängijat. Aken „Mängi koos“ (kutse, mängijate loend, liitumine, lõpetamine), sõprade märgid mänguvaates, teated ja nupp surmaekraanil.
   Ühendust ja otsuseid hoiab juhtkood (koos-mang.js); siin on ainult see, mida mängija näeb. Sõprade nimed tulevad teistest seadmetest: ainult tekstina.

   L.sobrad()         mida sõpradest praegu näidata: [{ id (täht), nimi, klass, tase, valimus, varv, elu (0–1), seis, o (kangelane maailmas või null) }]
                      seis: '' | 'laeb' | 'eemal' (tal on mäng peidus) | 'katkes' (ühendust ei ole) | 'langes'
   L.sobraVarv(täht)  sõbra värv: sama märgil, nime juures maailmas, kaardil ja aknas; püsib, kuni ta on koos
   L.sobraRiba        märgid mänguvaates: nägu tema enda riietega, elurõngas tema värvi, nool ja kaugus, kui teda ekraanil näha ei ole
   L.sobraKoht(q)     märkide koht (kutsub liides-hud.js, kui ekraani mõõt muutub). Märgid ei nihuta midagi muud: jälgijal, staatustel ja vastase ribal on alati sama koht.
                      Arvutis loend vasakul ülal staatuste all; püstises telefonis tulp kangi poolel servas (paremakäelisel jälgija all, vasakukäelisel nuppude all); rõhtsas telefonis rida nuppude all. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
/* Sõprade värvid: ükski ei ole kaardi teiste märkide värv (kuldne ja sinine ülesanne, roheline küla rahvas, punane vastane) ja need erinevad ka siis, kui punast ja rohelist ei erista */
const VARVID = U.SOBRAVARVID = ['#8fdcff', '#ff9ec4', '#d3f07a'], KLASSIK = { sulane: 'koot', kytt: 'amb', noid: 'sau' };
/* Miks koos mängimine ei alanud või lõppes */
const MIKS = {
  pole: ['Could not connect to play together.', 'Sign in. If you already are, ask the page owner for permission to take part.'],
  karm: ['A one-life hero cannot play together.', 'The connection can stutter, and that must not cost them their life. Choose another hero.'],
  eiLeia: ['No game was found with this code.', 'Check the code and make sure your friend has the game open on screen.'],
  tais: ['This game already has four players.', 'One game has no room for more.'],
  sama: ['This hero is already playing on another device.', 'Choose another hero, or their progress would split in two.'],
  aken: ['Both windows are in the same browser.', 'They would overwrite each other’s saves. Open the second player on another device or in another browser.'],
  versioon: ['You have different versions of the game.', 'Reload the page on every device and try again.'],
  luba: ['You can see this page, but you cannot join in.', 'The owner of the page has to give you permission to take part.'],
  demo: ['Your friend is on Päevasaar.', 'The DEMO has only the first island. You can play together when your friend is back on Loojasaar.'],
  viga: ['The connection was lost.', 'Try again.'], kadus: ['The connection to your friend was lost.', 'Everything your hero found is still there.'], lahkus: ['Playing together has ended.', 'Everything your hero found is still there.']
};
/* Leht, millel on oma kontod (window.Konto): seal ei ole Claude'i jagamisõigusi ja koos mängida saab igaüks, kes on sisse logitud */
const MIKS_OMA = { pole: ['Could not connect to play together.', 'Check your internet connection and try again.'], luba: ['The connection for playing together was closed.', 'Sign in again and then retry.'] };
const kontota = () => { const q = G.Konto; return !!(q && q.sees && q.valmis && !q.kasutaja); }, miksi = m => (G.Konto && MIKS_OMA[m]) || MIKS[m];
/* seisu sõna märgil ja pikemalt aknas */
const SEISUD = { laeb: ['arriving', 'arriving'], eemal: ['away', 'game is hidden'], katkes: ['offline', 'no connection'], langes: ['fallen', 'has fallen'], mujal: ['mujal', 'on another map'] };
/* Märgi raudrõngas: serv, raud, tume soon elurõnga jaoks. Joonistatakse üks kord ja antakse stiilile pildina (neljakordne tihedus). */
const RONGAS = () => { const q = document.createElement('canvas'), c = q.getContext('2d'); q.width = q.height = 192; c.scale(4, 4); c.translate(24, 24); const ring = (r, v, w) => { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.strokeStyle = v; c.lineWidth = w; c.stroke(); }, g = c.createLinearGradient(0, -22, 0, 22); ['#a4aab3', '#5b5f67', '#2a2c31', '#646871'].forEach((v, i) => g.addColorStop(i / 3, v)); ring(19.4, '#0a0706', 5.6); ring(22.6, '#070504', 2.4); ring(22.3, g, 1.9); ring(16.7, 'rgba(0,0,0,.75)', 1); return 'url("' + q.toDataURL() + '")'; };
const ELU = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19.4" pathLength="100"/></svg>', NOOL = '<svg viewBox="-32 -32 64 64" aria-hidden="true"><path d="M31.500 0L22.500-7.200V7.200z"/></svg>';

U.IK.hoiatus = 'M12 2.800L22.800 21.500H1.200zM11 9.500l.35 6h1.300l.35-6zM12 17a1.200 1.200 0 1 0 .01 0z';
U.osad.koos = L => {
  const h = U.h, m = L.m, K0 = () => m.koos || null, nimi = s => (s && s.nimi) || 'Friend', klass = s => (s ? '' + (R.KLASSID[s.klass] || '') + ', level ' + s.tase : ''); L.juur.style.setProperty('--jr-sobrarong', RONGAS());
  const klassid = (...v) => v.filter(Boolean).join(' ');
  /* 'Berta', 'Berta ja Cille', 'Berta, Cille ja Dora' */
  const loetle = v => (v.length < 2 ? v.join('') : '' + v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1]);

  /* ---------- Sõbrad: värv, seis ja nägu ---------- */
  const kohad = new Map(); L.sobraVarv = id => VARVID[kohad.get(id) || 0];
  L.sobrad = () => {
    const k = K0(), T = (m.S && m.S.teised) || [], V = (k && k.sobrad) || []; for (const id of [...kohad.keys()]) if (!V.some(z => z.id === id)) kohad.delete(id); for (const z of V) if (!kohad.has(z.id)) { const on = [...kohad.values()]; let i = 0; while (on.includes(i) && i < VARVID.length - 1) i++; kohad.set(z.id, i); }
    return V.map(z => { const o = T.find(q => q.pid === z.id) || null; return { id: z.id, s: z.s, nimi: nimi(z), klass: z.klass, tase: num(z.tase), valimus: o || z.valimus || null, varv: L.sobraVarv(z.id), o, elu: o ? piira(o.elu / (o.eluMax || 1), 0, 1) : 1, seis: !o || z.olek === 'laeb' ? 'laeb' : z.vait ? 'katkes' : o.eemal ? 'eemal' : o.surnud ? 'langes' : '' }; });
  };
  /* Seltskond teistel kaartidel: nimi, tase ja paik (k.selts), kuju ega elu neist ei tea */
  const paigaNimi = id => ((R.maailm && R.maailm.alad && R.maailm.alad[id]) || {}).nimi || '';
  L.sobradMujal = () => { const k = K0(), V = (k && k.selts) || [], S = (k && k.sobrad) || []; return V.filter(z => !z.siin && !S.some(q => q.nimi === z.nimi && q.klass === z.klass)).map(z => ({ id: 's' + z.o, o1: z.o, nimi: nimi(z), klass: z.klass, tase: num(z.tase), valimus: null, varv: '#c9b486', o: null, elu: 1, seis: 'mujal', paik: paigaNimi(z.ala), kylas: z.kylas === 'sina' ? '' : z.kylas })); };
  /* Nägu on mängukuju pea ja õlad. Pildid laeb mäng siis, kui sõber on maailmas; kuni neid ei ole, näitab märk klassi relva. */
  const naod = new Map(), koopia = c => { const q = U.pildid.louend(c.width, c.height); q.getContext('2d').drawImage(c, 0, 0); q.style.width = q.style.height = '100%'; return q; };      // valmis näod: sama sõber on nii märgil kui ka aknas
  const naguks = (el, q, px, ise) => {
    const v = q.valimus, id = v && v.kunst, kh = (v && v.kihid) || [], ryy = (v && v.ryy) || null, s = id ? id + '|' + kh.join() + '|' + (ryy ? ryy.v : '') + '|' + px : ''; if (el._s === s && (el._on || !(q.o || ise))) return; if (naod.has(s)) { el._s = s; el._on = 1; el.replaceChildren(koopia(naod.get(s))); return; } if (el._s !== s || !el.firstChild) { el._s = s; el._on = 0; el._ootab = 0; if (!el.querySelector('canvas')) el.replaceChildren(U.ik(KLASSIK[q.klass] || 'koos')); }
    if (!id || !(q.o || ise) || el._ootab || !m.M || !m.M.portree) return; el._ootab = 1; Promise.resolve(m.M.lae ? m.M.lae([id].concat(kh)) : 0).then(() => { el._ootab = 0; if (el._s !== s || !L.elus) return; const c = pea(id, kh, ryy, px); el._on = 1; if (!c) return; if (naod.size > 11) naod.delete(naod.keys().next().value); naod.set(s, c); el.replaceChildren(koopia(c)); }, () => { el._ootab = 0; });
  };
  const pea = (id, kh, ryy, px) => { try { const n = Math.round(px * U.dpr()), c = U.pildid.louend(n, n), s = Math.round(n * 3), p = m.M.portree(id, s, kh, ryy); c.getContext('2d').drawImage(p, p.width / 2 - n * .5, p.height * .03, n, n, 0, 0, n, n); return c; } catch (e) { U.viga(e); return null; } };

  /* ---------- Aken ----------
     Kaks paigutust. „pooled": kaks valikut kõrvuti, kutsu ja liitu (mäng käib) või kangelane ja kood (avaleht); samas paigutuses on ka ühenduse loomine, otsimine, viga ja sisselogimise palve.
     „kohad": neli kohta reas (kutse on lahti, koos, ühendus katkes). Sõnum on alati samas kohas (.tr-koosteateala) ja selle ruum on ette varutud.
     Aken ehitatakse ümber ainult siis, kui paigutus vahetub; kõik muu muutub kohapeal: miski ei hüppa ega vilgu ning pooleli kood ja fookus jäävad alles. */
  /* Akna sõnumid: [laad, pealkiri, selgitus]. ootab = ring keerleb, koos = kes teed juhatab, palve = logi sisse, viga.
     Ühine lugu: samm läheb edasi ka selle külalise enda loos, kellel on sama samm pooleli (koos-lugu.js). */
  const SONUM = {
    avab: ['ootab', 'Connecting', 'This can take a few seconds.'], otsib: kood => ['ootab', 'Looking for game ' + kood, 'Your friend’s invite has to be open.'], vigane: ['viga', 'The code has 8 letters and digits.', 'Check the code and try again.'],
    ootab: ['ootab', 'Waiting for your friends', 'You can keep playing meanwhile, but keep the game open on screen. They will appear beside you.'], kadus: ['viga', MIKS.kadus[0], 'The invite is still open, and the same code brings them back.'], katkes: ['viga', MIKS.viga[0], 'Waiting for it to come back.'],
    juhin: ['koos', 'You are in your own world', 'Here you travel and do quests on your own terms. When you move on, each friend chooses whether to come along.'], juhib: n => ['koos', 'You are visiting. ' + n + ' leads the way here', 'Experience, items and money are yours to keep. Your own quests wait in your own world, and you can go back at any time.'],
    valik: (n, paik) => ['koos', '' + n + ' moved on' + (paik ? ': ' + paik : ''), 'Follow, or go to your own world. Until then you are alone here.'], eraldi: ['koos', 'You are in your own world', 'Your friends are on other maps. Join them or keep playing on your own.'],
    logi: ['palve', 'Sign in first to play together.', 'You can do that on the title screen. Your heroes come along to the account.'], logiSiin: ['palve', 'Sign in first to play together.', 'Your heroes come along to the account.'], logiKood: ['palve', 'Sign in first to play together.', 'Your heroes come along to the account, and your friend’s code is remembered.']
  };
  /* Sõnumi ruum on ette varutud: selle paigutuse kõik sõnumid on samas ruudus nähtamatult (tekst tuleb stiilist). Nii on ruum alati pikima sõnumi järgi, ükskõik mis keeles ja kui suure kirjaga. */
  const varu = V => V.map(t => h('div.tr-koosvaru', { 'aria-hidden': 'true' }, h('i'), h('div', h('b', { 'data-t': t[1] }), h('span', { 'data-t': t[2] || '' }), t[0] === 'palve' ? h('em') : null)));
  let valitud = '', sisestus = ''; const mitmes = () => m.profiil.kangelased.findIndex(q => q.id === valitud);      // kangelase id: konto võib loendi järjekorda avatud akna ajal muuta
  const kopeeri = (tekst, nupp) => { const s = nupp.querySelector('span'), vana = s._vana || (s._vana = s.textContent), ok = t => { s.textContent = t; L.heli('klops'); clearTimeout(s._t); s._t = setTimeout(() => { s.textContent = vana; }, 3200); }; try { navigator.clipboard.writeText(tekst).then(() => ok('Copied'), () => ok('Copy it by hand')); } catch (e) { ok('Copy it by hand'); } };
  const jagab = () => { try { return !!navigator.share && G.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };      // telefonis avaneb telefoni enda jagamise aken
  const koodirida = kood => h('p.tr-kood', { 'aria-label': 'Invite code' }, [...R.koos.koodina(kood)].map(c => (c === '-' ? h('i', '·') : h('b', c))));
  const koodinupud = (kood, link, pea) => h('div.tr-nupud', !link ? null : jagab() ? L.nupp('Share link', () => { navigator.share({ title: 'Taevaraud', url: link }).catch(() => {}); }, { pea }) : L.nupp('Copy link', e => kopeeri(link, e.currentTarget), { pea }), L.nupp('Copy code', e => kopeeri(R.koos.koodina(kood), e.currentTarget), { pea: pea && !link }));
  /* sisu vahetub ainult siis, kui selle võti muutus */
  const sea = (el, voti, fn) => { if (el._voti === voti) return; el._voti = voti; el.replaceChildren(...[].concat(fn() || []).filter(Boolean)); };
  /* Neli kohta: võõrustaja ees, siis teised tuleku järjekorras, mina omal kohal; vaba koht on null */
  const mangijad = k => {
    const K = m.K || (k.roll === 'k' && m.profiil.kangelased[mitmes()]) || null, me = m.S && m.S.me, V = L.sobrad().map(q => Object.assign(q, { voor: k.roll === 'k' && q.id === 'v', laks: k.valik ? 1 : 0 }));
    V.splice(k.roll === 'v' ? 0 : 1, 0, { id: 'mina', mina: 1, voor: k.roll === 'v', nimi: K ? K.nimi || '———' : '', klass: K && K.klass, tase: K ? K.tase : 0, valimus: R.reeglid && R.reeglid.kunst && K ? R.reeglid.kunst(K) : null, varv: '#f3dfb4', elu: me ? piira(me.elu / (me.eluMax || 1), 0, 1) : 1, seis: me && me.surnud ? 'langes' : '' });
    V.push(...L.sobradMujal()); while (V.length < R.koos.MAX) V.push(null); return V.slice(0, R.koos.MAX);
  };
  const kohaks = () => { const r = { nagu: h('span.nagu'), elu: h('span.elu', { html: ELU }), mis: h('span.mis'), kes: h('div'), v: null, e: -1 }; r.el = h('li', h('span.tr-sobramark', r.nagu, r.elu, r.mis, h('i.voor', { 'aria-hidden': 'true' }, U.ik('lipp'))), r.kes, r.mine = h('span.mine')); r.ring = r.elu.querySelector('circle'); return r; };
  const taidaKoht = (r, q) => {
    const voti = q ? [q.id, q.nimi, q.klass, q.tase, q.seis, q.voor, q.varv, q.paik, q.kylas, q.laks].join('|') : 'vaba';
    if (r.v !== voti) {
      r.mine.replaceChildren(...(q && q.o1 ? [L.nupp('Join', () => juurde(q), { kindel: 1, klass: 'vaike' })] : []));
      r.v = voti; r.el.className = q ? klassid(q.seis, q.mina && 'mina', q.voor && 'voor') : 'vaba'; r.el.style.setProperty('--c', q ? q.varv : '#9b8d72'); const ik = q && { langes: 'kolju', eemal: 'eemal', katkes: 'katkes', mujal: 'uks' }[q.seis]; r.mis.replaceChildren(ik ? U.ik(ik) : '');
      if (!q) { r.nagu._s = null; r.nagu.replaceChildren(U.ik('pluss')); r.kes.replaceChildren(h('span', 'open slot')); r.e = -1; return; }
      const silt = q.o1 ? (q.kylas ? 'visiting ' + q.kylas : q.paik || 'on another map') : q.laks ? 'moved on' : q.mina && q.voor ? 'your world' : q.seis ? SEISUD[q.seis][1] : q.voor ? 'their world' : q.mina ? 'you' : ''; r.kes.replaceChildren(h('b', q.nimi), h('span', klass(q).replace(/ (?=\d+$)/, '\u00a0')), h('small', silt || '\u00a0'));
    }
    if (!q) return; naguks(r.nagu, q, 54, q.mina); const e = q.seis === 'langes' ? 0 : Math.round(q.elu * 100); if (r.e !== e) { r.e = e; r.ring.style.strokeDashoffset = 100 - e; }
  };
  /* Sõbra juurde: mitte keset võitlust. Minu külalised jäävad siis oma maailma, seda küsime enne. */
  const juurde = q => {
    const k = K0(), mine = () => { if (k.juurde(q.o1)) { L.heli('klops'); if (aknas()) L.sulge(); teata('On your way: ' + q.nimi + '.', { kestus: 2600 }); } else { L.heli('ei'); teata('' + q.nimi + ' can\'t be reached right now. Try again in a moment.', { liik: 'ei' }); } }; if (!k || !k.juurde) return;
    if (L.ohtLahedal || (m.S && m.S.boss && !m.S.boss.surnud)) { L.heli('ei'); teata('You can\'t leave during a fight.', { liik: 'ei' }); return; } if (k.roll === 'v' && k.sobrad.length) L.kysi('Join your friend?', 'Your guests will then go to their own worlds. The party stays together.', 'Go', mine); else mine();
  };
  L.paneelid.koos = { nimi: 'Play together', ikoon: 'koos', ekraanil: 1, tee(O) {
    const F = L.raam(O, {}), k = K0(), mangus = !!m.K && !L.ekraaniNimi; F.sisu.classList.add('tr-koossisu'); let laad = '', hoiatus = false, osad = {};
    const teade = h('div.tr-koosteateala'), leht = h('div.tr-koosleht'); F.sisu.append(leht);
    /* koodi väli on kogu akna aja sama element */
    const sis = h('input.tr-sisend', { id: 'tr-kood', maxlength: 12, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Friend’s code', placeholder: 'Friend’s code' }); sis.addEventListener('input', () => { sisestus = sis.value; if (hoiatus) { hoiatus = false; uuenda(); } }); sis.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); liituma(); } if (e.key === 'Escape') L.sulge(); });
    const kangelasi = () => m.profiil.kangelased.filter(q => !q.karm), kutsub = () => !!k && k.olek === 'avab' && k.roll === 'v', liitub = () => !!k && (k.olek === 'otsib' || (k.olek === 'avab' && k.roll === 'k'));
    /* miks nuppe vajutada ei saa: ühendust ei ole, sisse logimata, ühe eluga kangelane, kangelast ei ole */
    const kinni = () => (!k ? 'pole' : kontota() ? 'kontota' : mangus ? (m.K.karm ? 'karm' : '') : kangelasi().length ? '' : 'tyhi');
    const liituma = () => { if (!k || k.olek !== 'ei' || kinni()) { L.heli('ei'); return; } const kood = R.koos.koodiks(sis.value); if (!kood) { L.heli('ei'); hoiatus = true; uuenda(); sis.focus(); return; } if (!m.K && mitmes() < 0) { uuenda(); return; } hoiatus = false; sisestus = ''; k.liitu(kood, Math.max(0, mitmes())); };
    const kutsuma = () => { hoiatus = false; k.kutsu(); };
    /* mida praegu öelda: [laad, pealkiri, selgitus, märk]; null = teadet ei ole */
    const sonum = () => {
      const p = kinni(), o = k ? k.olek : 'ei', side = t => ['viga', ...t.slice(-2), 'katkes']; if (p === 'pole') return side(miksi('pole'));
      if (o === 'avab') return SONUM.avab; if (o === 'otsib') return SONUM.otsib(R.koos.koodina(k.kood)); if (o === 'ootab') return L.sobradMujal().length ? (['demo', 'tais', 'eiLeia', 'kadus'].includes(k.miks) ? ['viga', ...miksi(k.miks)] : SONUM.eraldi) : k.miks === 'kadus' ? side(SONUM.kadus) : SONUM.ootab; if (o === 'katkes') return side(SONUM.katkes);
      if (k && k.valik) return SONUM.valik(nimi(k.valik.kes), paigaNimi(k.valik.ala)); if (o !== 'ei') return k.roll === 'v' ? SONUM.juhin : SONUM.juhib(nimi(k.voorustaja || k.sober)); if (p === 'kontota') return mangus ? SONUM.logi : sisestus ? SONUM.logiKood : SONUM.logiSiin; if (hoiatus) return SONUM.vigane;
      const t = miksi(k.miks); if (t) return ['pole', 'viga', 'kadus', 'lahkus'].includes(k.miks) ? side(t) : ['viga', t[0], t[1]]; return p === 'karm' || (p === 'tyhi' && m.profiil.kangelased.length) ? ['viga', MIKS.karm[0], mangus ? MIKS.karm[1] : ''] : null;
    };
    const voimalikud = () => (laad === 'kohad' ? (k.roll === 'v' ? [SONUM.ootab, SONUM.kadus, SONUM.juhin, SONUM.eraldi] : [SONUM.juhib(''), SONUM.valik('', '')]).concat([SONUM.katkes]) : [SONUM.avab, SONUM.otsib(''), SONUM.vigane].concat(Object.keys(MIKS).map(q => ['viga', ...miksi(q)]), !G.Konto ? [] : mangus ? [SONUM.logi] : [SONUM.logiSiin, SONUM.logiKood]));
    const faktid = () => h('ul.tr-koosfaktid', [['koos', 'Up to four players', 'everyone can be on their own map and join a friend whenever they like'], ['kolju', 'You share the enemies', 'the more of you, the stronger they are'], ['kott', 'Everyone gets their own loot', 'whoever falls rises beside a friend']].map(([ik, a, b]) => h('li', U.ik(ik), h('div', h('b', a), h('span', b)))));
    const pool = (ik, nimi, tekst, ...teod) => h('section.tr-koospool', ik ? h('span.mark', { 'aria-hidden': 'true' }, U.ik(ik)) : null, h('h3', nimi), tekst ? h('p', tekst) : null, ...teod);
    const ehita = () => {
      const fookus = document.activeElement === sis ? [sis.selectionStart, sis.selectionEnd] : null; osad = { sonum: h('div') }; teade.replaceChildren(osad.sonum, ...varu(voimalikud())); leht.className = klassid('tr-koosleht', laad, laad === 'pooled' ? mangus ? 'mangus' : 'avalehel' : '');
      if (laad === 'kohad') { osad.kohad = Array.from({ length: R.koos.MAX }, kohaks); osad.kutse = h('div.tr-kooskutse'); osad.jalg = h('div.tr-koosjalg'); leht.replaceChildren(h('ul.tr-koosloend', osad.kohad.map(r => r.el)), teade, osad.kutse, osad.jalg); }
      else {
        osad.liitu = h('div.teod'); osad.kood = h('div.vali'); const liitu = pool(mangus ? 'uks' : '', 'Join a friend', 'You go to your friend’s world, and your own will wait.', h('div.tr-kooskood', osad.kood, osad.liitu));
        if (mangus) { osad.kutsu = h('div.teod'); leht.replaceChildren(h('div.tr-koospooled', pool('koos', 'Invite friends', 'You get a code that brings friends to your world.', osad.kutsu), h('div.tr-koosvoi', h('span', 'or')), liitu), teade, faktid(), h('p.tr-koosmarkus', 'This is still a trial. Your friends see your hero’s name, level and gear.')); }
        else { osad.valik = h('div'); leht.replaceChildren(h('div.tr-koospooled', pool('', 'Choose a hero', '', osad.valik), h('div.tr-koosvoi'), liitu), teade, faktid(), h('p.tr-koosmarkus', 'To invite friends, open your hero first, then choose “Play together” from the menu.', h('br'), 'This is still a trial. Your friends see your hero’s name, level and gear.')); }
      } if (fookus) { sis.focus({ preventScroll: true }); try { sis.setSelectionRange(fookus[0], fookus[1]); } catch (e) { /* ei sega */ } }
    };
    const taida = () => {
      const q = sonum(), p = kinni(), o = k ? k.olek : 'ei', link = k && k.kood ? R.koos.link(k.kood) : ''; sea(osad.sonum, q ? q.join('|') : '', () => q && h('div.tr-koosteade', { klass: q[0], role: 'status' }, q[0] === 'ootab' ? h('i.ring', { 'aria-hidden': 'true' }) : U.ik(q[3] || { viga: 'hoiatus', palve: 'lukk', koos: 'lipp' }[q[0]]), h('div', h('b', q[1]), q[2] ? h('span', q[2]) : null, q[0] === 'palve' && !mangus && L.kontorida ? L.kontorida() : null)));
      if (laad === 'kohad') {
        const V = mangijad(k), vabu = V.filter(z => !z).length, ootab = o === 'ootab' && vabu === R.koos.MAX - 1; V.forEach((z, i) => taidaKoht(osad.kohad[i], z));
        leht.classList.toggle('ootab', ootab); osad.kutse.classList.toggle('suur', ootab); sea(osad.kutse, [ootab, vabu, k.kood, link].join('|'), () => (ootab ? [h('p', link ? 'Send the link to your friends. They sign in, choose a hero and press “Join”. The code can also be typed in.' : 'Send this code to your friends. They open Taevaraud, choose “Play together” and enter the code.'), koodirida(k.kood), koodinupud(k.kood, link, 1)] : !vabu ? null : [h('p', h('b', 'Open slots: ' + vabu), h('span', link ? 'The same link or code lets more friends in.' : 'The same code lets more friends in.')), koodirida(k.kood), koodinupud(k.kood, link, 0)]));
        /* lõpetamine on alati esimene ja samas kohas; külas on kõrval tee oma maailma ja, kui võõrustaja läks edasi, tema järel */
        sea(osad.jalg, [ootab, !!k.kylas, !!k.valik, !!k.kaasas].join(), () => [L.nupp(ootab ? 'Cancel invite' : 'Stop playing together', () => k.lopeta(), { kindel: 1, klass: 'vaikne' }), k.omasse && k.kylas ? h('button.tr-koosalati', { role: 'switch', 'aria-checked': String(!!k.kaasas), onclick: L.klops(() => { L.heli('klops'); k.kaasas = !k.kaasas; uuenda(); }) }, h('i', { 'aria-hidden': 'true' }), 'Always follow') : null, k.omasse && k.kylas ? L.nupp('My own world', () => { k.omasse(); L.sulge(); }, { kindel: 1 }) : null, k.valik ? L.nupp('Follow', () => { k.kaasa(); L.sulge(); }, { pea: 1, kindel: 1 }) : null]); return;
      }
      /* pooled: ootamise ajal on nupu asemel samas kohas ja sama suur „Katkesta" */
      const katkesta = () => L.nupp('Cancel', () => k.lopeta(), { kindel: 1 }), l = liitub(), v = kutsub(), tekst = l ? R.koos.koodina(k.kood) : sisestus;
      if (osad.kutsu) sea(osad.kutsu, [v, l, p].join('|'), () => (v ? katkesta() : L.nupp('Invite friends', kutsuma, { pea: !p && !l, kindel: 1, ikoon: 'koos', keelatud: !!p || l }))); sea(osad.liitu, [v, l, p].join('|'), () => (l ? katkesta() : L.nupp('Join', liituma, { pea: !mangus && !p, kindel: 1, keelatud: !!p || v })));
      /* sisse logimata välja ei ole, ainult kood, mis jääb meelde */
      sea(osad.kood, String(p === 'kontota' || p === 'pole'), () => (p === 'kontota' || p === 'pole' ? h('div.tr-sisend.tuhm', { klass: sisestus ? 'koodiga' : '' }, sisestus || 'Friend’s code') : sis)); if (sis.value !== tekst) sis.value = tekst; sis.disabled = l || v || p === 'karm';
      if (osad.valik) {
        const P = m.profiil.kangelased, V = kangelasi(); if (!V.some(z => z.id === valitud)) { let t = -1; valitud = ''; for (const z of V) if (num(z.viimati) > t) { t = num(z.viimati); valitud = z.id; } }      // vaikimisi see, kellega viimati mängiti
        sea(osad.valik, [l, valitud].concat(P.map(z => [z.id, z.nimi, z.klass, z.tase, z.karm])).join('|'), () => (!V.length ? [h('p', 'Create a hero first, then you can play together.'), P.length < 6 ? L.nupp('New hero', () => { L.sulge(); L.uusKangelane(); }, { pea: 1, ikoon: 'pluss', klass: 'tr-koosuus' }) : null] : [h('div.tr-koosvalik', { role: 'radiogroup', 'aria-label': 'Choose a hero' }, V.map(z => h('button', { role: 'radio', 'aria-checked': String(z.id === valitud), 'data-id': z.id, disabled: l, onclick: L.klops(() => { if (valitud === z.id) return; valitud = z.id; L.heli('klops'); uuenda(); const e = osad.valik.querySelector('[aria-checked=true]'); if (e) e.focus({ preventScroll: true }); }) }, h('span.tr-kirik', U.pildid.nimePilt(z.nimi || '', 4, z.nimi ? null : { v: 'must' })), h('span', h('b', z.nimi || '———'), h('span', klass(z)))))), V.length < P.length ? h('p.ei', MIKS.karm[0]) : null]));
      }
    };
    const uuenda = () => { const l = k && !['ei', 'avab', 'otsib'].includes(k.olek) ? 'kohad' : 'pooled', y = F.sisu.scrollTop; if (l !== laad) { laad = l; ehita(); } leht.classList.toggle('tihe', L.lai && L.H < 700); taida(); if (F.sisu.scrollTop !== y) F.sisu.scrollTop = y; };
    /* aken käib ise kaasa: elu, tase, lahkumine, ühendus, sisselogimine */
    const kell = setInterval(() => { if (L.elus && F.el.isConnected) uuenda(); }, 500); O.tyhista.push(() => clearInterval(kell));
    /* konto tõi uue seisu (liides-konto.js): kangelaste loend võis muutuda */
    L.koosUuesti = () => { if (F.el.isConnected) uuenda(); }; O.tyhista.push(() => { L.koosUuesti = null; });
    O.uuenda = uuenda; uuenda(); return F.el; } };

  /* ---------- Sõprade märgid mänguvaates ----------
     Märk liigub ainult siis, kui keegi enne teda lahkus, ja siis sujuvalt. Tekst ja nool muutuvad kohapeal. */
  const riba = L.sobraRiba = h('div.tr-sobrad', { hidden: true, role: 'group', 'aria-label': 'Playing together' }), read = new Map(); let t0 = 0, laad = '', samm = 50, laiusN = 60;
  /* kedagi veel ei ole: üks märk ütleb, mida oodatakse (telefonis lühidalt) */
  const OOTAN = { ootab: ['waiting', 'Waiting for your friends'], otsib: ['searching', 'Looking for the game'], avab: ['opening', 'Connecting'], laeb: ['arriving', 'Arriving'] };
  const uusRida = q => { const r = { nagu: h('span.nagu'), elu: h('span.elu', { html: ELU }), nool: h('i.nool', { html: NOOL }), mis: h('span.mis'), nimi: h('b'), seis: h('small.tr-num'), a: null, valjas: false, kaug: 0 }; r.mark = h('span.tr-sobramark', { 'aria-hidden': 'true' }, r.nagu, r.elu, r.nool, r.mis); r.el = h('button.tr-sober', { onclick: L.klops(() => L.ava('koos')) }, r.mark, r.nimi, r.seis); r.ring = r.elu.querySelector('circle'); r.uus = 1; read.set(q.id, r); riba.append(r.el); return r; };
  const tekstiks = (e, t, s) => { if (e._t === t && e._s === s) return; e._t = t; e._s = s; e.textContent = t; if (e.clientWidth) for (let n = t.length - 1; n > 2 && e.scrollWidth > e.clientWidth + 1; n--) e.textContent = t.slice(0, n).trim() + '…'; };      // pikk nimi lüheneb nii palju, et mahub
  const paika = (r, i) => { const x = laad === 'rida' ? -i * samm : 0, y = laad === 'rida' ? 0 : i * samm, t = 'translate(' + x + 'px,' + y + 'px)'; if (r.koht === t) return; r.koht = t; if (r.uus) { r.el.style.transition = 'none'; r.el.style.transform = t; void r.el.offsetWidth; r.el.style.transition = ''; r.uus = 0; } else r.el.style.transform = t; };
  /* sõber on väljas, kui teda ekraanil näha ei ole; varu hoiab märki servas vilkumast */
  const eemalOn = (r, o) => { const p = L.ekr(o.x, o.y, .9), v = r.valjas ? 26 : -8, all = L.puude ? 0 : 96; return p[0] < v || p[0] > L.W - v || p[1] < v || p[1] > L.H - v - all; };
  const uuendaRida = (r, q, i) => {
    const S = m.S, o = q.o, elus = !!o && !q.seis; r.el.style.setProperty('--c', q.varv); r.valjas = elus ? eemalOn(r, o) : false; const d = o ? R.kaugus(o.x, o.y, S.me.x, S.me.y) : 0; if (r.valjas && Math.abs(d - r.kaug) > 3.4) r.kaug = Math.max(5, Math.round(d / 5) * 5);
    const seis = q.ootab ? '' : q.seis === 'mujal' ? q.paik || SEISUD.mujal[0] : q.seis ? SEISUD[q.seis][0] : r.valjas ? r.kaug + '\u00a0m' : 'level ' + q.tase, k = klassid('tr-sober', q.seis, r.valjas && 'kaugel', elus && q.elu < .3 && 'hada', q.ootab && 'ootab'); if (r.k !== k) { r.k = k; r.el.className = k; const ik = { langes: 'kolju', eemal: 'eemal', katkes: 'katkes', mujal: 'uks' }[q.seis]; r.mis.replaceChildren(ik ? U.ik(ik) : ''); }
    naguks(r.nagu, q, 34); if (r.s !== seis) { r.s = seis; r.seis.textContent = seis; } tekstiks(r.nimi, q.nimi, laad === 'loend' ? q.seis + laad : laad); const silt = q.pikk || q.nimi + ', ' + (q.seis ? SEISUD[q.seis][1] : seis); if (r.silt !== silt) { r.silt = silt; r.el.setAttribute('aria-label', silt); }
    const e = q.seis === 'langes' || q.ootab ? 0 : Math.round(q.elu * 100); if (r.e !== e) { r.e = e; r.ring.style.strokeDashoffset = 100 - e; }
    if (r.valjas) { const p = R.geo.ekraanil(o.x - S.me.x, o.y - S.me.y, 0), n = Math.atan2(p[1], p[0]) * 180 / Math.PI; r.a = r.a === null ? n : r.a + ((n - r.a) % 360 + 540) % 360 - 180; r.nool.style.transform = 'rotate(' + r.a.toFixed(0) + 'deg)'; } else r.a = null; paika(r, i);
  };
  L.igal(dt => {
    t0 -= dt; if (t0 > 0) return; t0 = .1; const k = K0(), naita = !!k && !!m.K && !!m.S && !L.ekraaniNimi && k.olek !== 'ei'; if (riba.hidden === naita) { riba.hidden = !naita; L.juur.classList.toggle('koosriba', naita); } if (!naita) { if (read.size) { for (const r of read.values()) r.el.remove(); read.clear(); } if (k && k.olek === 'ei') kohad.clear(); return; }
    const V = L.sobrad().concat(L.sobradMujal()).slice(0, R.koos.MAX - 1); if (!V.length) { const t = OOTAN[k.olek] || OOTAN.laeb; V.push({ id: '?', nimi: t[laad === 'loend' ? 1 : 0], pikk: t[1], klass: '', varv: '#a9d3e6', ootab: 1, elu: 0, seis: '', o: null }); }
    for (const [id, r] of read) if (!V.some(q => q.id === id)) { read.delete(id); r.el.classList.add('laheb'); r.el.tabIndex = -1; setTimeout(() => r.el.remove(), 320); } V.forEach((q, i) => uuendaRida(read.get(q.id) || uusRida(q), q, i));
    const n = V.length * samm; if (laiusN !== n) { laiusN = n; if (laad === 'rida') { riba.style.width = n + 'px'; } else riba.style.height = n + 'px'; }
  });
  L.sobraKoht = q => {
    const vas = !!L.seade('vasakukaeline'), vana = laad, st = { left: '', right: '', top: '', width: '', height: '' }; let ms = 44, nimed = true; laad = !L.puude ? 'loend' : L.madal ? 'rida' : 'tulp';
    if (laad === 'loend') { ms = 48; samm = 54; Object.assign(st, { left: '12px', top: '84px', width: '222px' }); }
    else if (laad === 'rida') { samm = 54; Object.assign(st, { right: q.md + 14 + 'px', top: '78px', height: ms + 16 + 'px' }); }
    else { const yla = vas ? q.md + 12 + q.nuppe * 54 : q.yla + Math.round((L.W < 350 ? 160 : 142) * (L.juur.classList.contains('suur') ? 1.12 : 1)), ruumi = L.H - 168 - yla; nimed = ruumi >= 184; samm = nimed ? Math.min(ms + 22, Math.floor(ruumi / 3)) : piira(Math.floor((ruumi + 4) / 3), 40, 50); if (!nimed) ms = samm - 4; Object.assign(st, { top: yla + 'px', width: '52px' }); if (vas) st.right = '4px'; else st.left = '4px'; }
    Object.assign(riba.style, st); laiusN = 0; riba.style.setProperty('--ms', ms + 'px'); riba.className = klassid('tr-sobrad', laad, !nimed && 'nimeta'); L.juur.classList.toggle('koosvasak', laad === 'tulp' && !vas); L.juur.classList.toggle('koosparem', laad === 'tulp' && vas); if (vana !== laad) for (const r of read.values()) { r.koht = null; r.uus = 1; r.nimi._t = null; } t0 = 0;
  };

  /* ---------- Teated ---------- */
  const olnud = new Set(), HELE = '#8fdcff'; let omad = [], tiitel = 0, eseT = -9999;
  /* sõpradest kuni kaks teadet korraga: uuem lükkab vanema ära */
  const teata = (tekst, o) => { omad = omad.filter(e => e.isConnected && !e.classList.contains('lahkub')); while (omad.length > 1) omad.shift().remove(); const e = L.teade(tekst, Object.assign({ ikoon: 'koos', varv: HELE, kestus: 3000 }, o)); omad.push(e); return e; };
  const naeb = () => L.elus && m.K && !L.ekraaniNimi, aknas = () => !!(L.paneel() && L.paneel().nimi === 'koos');
  /* Võõrustaja läks edasi: küsime ühe korra ja mitte keset võitlust. Kes vastab „Jään siia“, leiab mõlemad teed aknast „Mängi koos“. */
  let valikuks = '', valikKinni = null; const valikuLopp = () => { if (valikKinni) { const f = valikKinni; valikKinni = null; f(); } };
  L.igal(() => {
    const k = K0(), v = k && k.valik, voti = v ? (v.kes && v.kes.s) + '|' + v.ala : ''; if (voti !== valikuks) { valikuLopp(); if (!voti) { valikuks = ''; return; } } if (!voti || voti === valikuks || !naeb() || L.avatud || L.kaardid.length || m.olek !== 'mang' || L.ohtLahedal || L.lukus()) return; valikuks = voti; const p = paigaNimi(v.ala);
    valikKinni = L.kysi('' + nimi(v.kes) + ' moved on', '' + (p ? 'The new place is ' + p + '. ' : '') + 'If you stay, you can follow later or go to your own world: press your friend\'s badge.', 'Follow', () => { valikKinni = null; k.kaasa(); }, { ei: 'Stay here' });
  });
  let valjubT = -9999; const valjub = ala => { const k = K0(), t = performance.now(); if (!k || !k.omasse || t - valjubT < 2500 || L.kaardid.length || L.avatud) return; valjubT = t; const n = nimi(k.voorustaja || k.sober); if (L.ohtLahedal) { teata('You can\'t leave during a fight.', { liik: 'ei' }); return; } L.kysi('Go to your own world?', '' + n + ' leads the way here. In your own world you travel and do quests yourself. You can come back to your friend at any time.', 'My own world', () => { valjubT = performance.now(); k.omasse(ala); }, { ei: 'Stay here' }); };
  L.koosMuutus = (olek, vana) => { if (olek === 'ei') olnud.clear(); if (aknas()) L.uuenda(); t0 = 0; if (olek !== 'koos' || vana === 'koos' || vana === 'katkes') return; if (!olnud.size && K0().roll === 'k') L.heli('leid2'); if (aknas() && !olnud.size) L.sulge(); };
  /* Esimest korda kohal: tiitel üle ekraani. Kui mitu sõpra tuleb korraga või on võitlus, piisab teatest. Paika vahetades tulevad nad vaikselt järele. */
  const kohale = z => { const v = z.id + '|' + z.s; if (olnud.has(v)) return; olnud.add(v); setTimeout(() => { if (!naeb()) return; const k = K0(), n = nimi(z), t = performance.now(); L.heli('leid2'); if (k && k.roll === 'v' && t - tiitel > 4000 && !L.ohtLahedal) { tiitel = t; L.loosung(n, 'Came to your world. ' + klass(z) + '.', { lyhike: 1 }); } else teata('' + n + ' is here.', { varv: L.sobraVarv(z.id) }); }, 200); };
  let abiOeldud = 0; L.koosTeade = (mis, q) => {
    /* külalise enda lugu läks kaasa (koos-lugu.js): ülesande, mitte sõbra uudis */
    if (mis === 'omalugu') { if (q && q.tekst) { L.heli(q.liik === 'valmis' ? 'leid3' : q.liik === 'uus' ? 'leid2' : 'leid1'); L.teade(q.tekst, { pilt: L.leegiEl ? L.leegiEl(q.pea) : null, varv: q.pea ? '#ffd98c' : '#a9cdf8', kestus: 6200 }); } return; }
    if (mis === 'ese') { const t = performance.now(); if (t - eseT < 900) return; eseT = t; L.heli('riie'); teata('' + nimi(q.sober) + ' dropped: ' + U.esenimi(q.ese) + '.', { varv: U.varv(q.ese), kestus: 3600 }); return; }
    if (mis === 'valik') { L.heli('leid1'); return; } if (mis === 'valjub') { valjub(q && q.ala); return; } if (mis === 'laksoma') { teata('' + nimi(q) + ' went to their own world.', { kestus: 3200 }); return; }
    if (mis === 'versioon') { teata('Someone tried to join, but they have a different version of the game. You should both reload the page.', { liik: 'ei', kestus: 5200 }); return; }
    const k = K0(), voor = (k && k.voorustaja) || (k && k.sober), s = q && q.nimi !== undefined ? q : (q && q.sober) || voor, n = nimi(s), varv = s && s.id ? L.sobraVarv(s.id) : HELE;
    if (mis === 'lopp') {
      const t = miksi(q.miks); if (q.kood && ['eiLeia', 'kadus', 'viga', 'tais', 'demo'].includes(q.miks)) { sisestus = R.koos.koodina(q.kood); if (aknas()) L.uuenda(); }      // sama kood on tagasi tulles juba ees
      if (q.ootab) { if (!aknas()) teata('The connection to your friend was lost. The same code brings them back.', { liik: 'ei', kestus: 5000 }); return; }
      if (q.miks === 'ise') { if (q.kylas) teata('You are back in your own world.', { kestus: 3200 }); } else if (t && m.K && !aknas()) teata(q.miks === 'lahkus' ? '' + n + ' stopped playing together.' : t[0], { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 }); return; }
    if (mis === 'omasse') { const t = miksi(q.miks), e = ['demo', 'tais', 'eiLeia', 'sama', 'aken'].includes(q.miks); if (!aknas() || q.miks !== 'ise') teata(e && t ? t[0] : '' + (q.miks === 'laks' ? '' + n + ' went to another world. ' : q.miks === 'lahkus' ? '' + n + ' stopped playing together. ' : q.miks === 'kadus' ? 'Connection lost: ' + n + '. ' : '') + 'You are in your own world; the party is still together.', { liik: e || q.miks === 'kadus' ? 'ei' : '', kestus: 4200 }); return; }
    if (mis === 'demo1') { teata('' + n + ' cannot come along to the second island: they have the DEMO. On Loojasaar they can rejoin with the same code.', { liik: 'ei', kestus: 6000 }); return; }
    if (mis === 'lahkus1') teata(q.miks === 'lahkus' ? '' + n + ' stopped playing together.' : 'Connection lost: ' + n + '. The same code brings them back.', { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 });
    else if (mis === 'saabus') kohale(q); else if (mis === 'leitud') { if (k && k.roll === 'v') teata('' + n + ' is on the way to your world.', { kestus: 3600 }); else if (q && q.id !== 'v') teata('' + n + ' is on the way here.', { kestus: 3600 }); }
    else if (mis === 'vahetub') { if (m.olek !== 'lopp') teata('' + nimi(voor) + ' is moving on. You go along.', { kestus: 2600 }); } else if (mis === 'lugu') teata('This is part of the host’s story. ' + nimi(voor) + ' has to do it.', { kestus: 3200 });
    else if (mis === 'langes') { teata(abiOeldud++ < 2 ? '' + n + ' has fallen. Go to them and they will get up faster.' : '' + n + ' has fallen.', { liik: 'ei' }); L.heli('ei'); } else if (mis === 'tousis') teata('' + n + ' has risen.', { varv, kestus: 2200 }); else if (mis === 'tase') teata('' + n + ' reached level ' + num(s && s.tase) + '.', { varv: '#e2b44c', kestus: 3200 });
  };
  /* Külalisele ei ütle juhtkood eraldi, et ka teine külaline jõudis kohale: vaatame loendist. Need, kes olid enne mind, uudist ei tee. */
  let vt = 0, tuttavad = false; L.igal(dt => { vt -= dt; if (vt > 0) return; vt = .5; const k = K0(); if (!k || k.roll !== 'k' || k.olek !== 'koos') { if (!k || k.olek === 'ei') tuttavad = false; return; } for (const z of k.sobrad) { if (z.olek !== 'koos') continue; if (!tuttavad) olnud.add(z.id + '|' + z.s); else kohale(z); } tuttavad = true; });

  /* ---------- Surmaekraani nupp ----------
     Koos mängides tõuseb langenu lähima sõbra kõrval. Kui kõik langesid, viib võõrustaja kõik külla. Nupp ei tohi kunagi lukku jääda: kui koos mängimine lõpeb, ärkab võõrustaja külas nagu ikka,
     ja külaline, keda teised aidata ei saa (side on maas või kõik langesid), saab mõne sekundi pärast minna tagasi oma maailma. */
  L.koosSurm = () => {
    const k = K0(), seob = () => !!k && (k.kaib || (k.kylas && k.olek !== 'ei')); if (!seob()) return null;
    const t = h('p.tr-surmkoos'), nupp = L.nupp('Rise beside your friend', () => { const q = k.saabTousta(); if (!seob() || (q.molemad && k.roll === 'v')) { if (m.elusta) m.elusta(); } else if (q.saab) k.touse(); }, { pea: 1, kindel: 1 }), silt = nupp.querySelector('span'), koju = L.nupp('Back to my own world', () => { if (!(k.omasse && k.omasse())) k.lopeta(); }, { kindel: 1 }), el = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, nupp, t, koju); koju.style.visibility = 'hidden'; let vana = '', oli = 0, ootab = 0, kordi = 0;
    const samm1 = () => {
      if (el.isConnected) oli = 1; else if (oli || kordi++ > 4) return; setTimeout(samm1, 200); const q = k.saabTousta(), kaib = seob(), o = Math.ceil(q.oota), juht = !kaib || k.roll === 'v', V = L.sobrad(), elus = V.filter(z => z.o && !z.seis).map(z => z.nimi), kinni = kaib && !juht && q.molemad; ootab = kinni ? ootab + 1 : 0; koju.style.visibility = ootab > (k.olek === 'laeb' && koju.style.visibility ? 50 : 25) ? '' : 'hidden'; koju.style.display = juht ? 'none' : '';      // võõrustaja laeb uut paika: ootame kauem, aga välja pääseb ka siis
      const v = [kaib, q.saab, o, q.molemad, q.eemal, k.olek, elus.join(), q.kelle && q.kelle.id, q.abi].join('|'); if (v === vana) return; vana = v; const lukus = kaib && (q.molemad ? !juht : !q.saab);
      silt.textContent = !kaib || (q.molemad && juht) ? 'Wake ' + L.kodu().kohas : o > 0 && !q.molemad ? 'Rise beside your friend (' + o + ')' : 'Rise beside your friend'; nupp.classList.toggle('lukus', lukus); nupp.setAttribute('aria-disabled', String(lukus));
      t.textContent = !kaib ? '' : q.eemal || (!q.molemad && !elus.length) ? '' + nimi(q.kelle) + ' is away right now. You will rise where they last stood.' : k.olek === 'katkes' ? 'No connection.' + (juht ? '' : ' Waiting for it to come back.') : k.olek === 'laeb' ? (juht ? (V.length > 1 ? 'Your friends will come with you.' : 'Your friend will come with you.') : '' + nimi(k.voorustaja || k.sober) + ' is moving on. You will rise with them in the new place.') : q.molemad ? 'You all fell. ' + (juht ? V.length > 1 ? 'Your friends will come with you.' : 'Your friend will come with you.' : 'Waiting for ' + nimi(k.voorustaja || k.sober) + ' to wake.') : q.abi && o > 0 ? 'A friend is helping you up.' : o > 5 ? 'If a friend comes to you, you get up faster.' : loetle(elus) + (elus.length > 1 ? ' fight on. The nearest is ' + nimi(q.kelle) + '.' : ' fights on.');
    }; samm1(); return { el, nupp, klahv: () => (koju.style.visibility ? nupp : koju).click() };
  };

  /* Üksi mängides peatab iga aken aja. Koos mängides ei saa seda teha: ütleme selle esimese akna juures ära. */
  let oeldud = 0; L.igal(() => { const k = K0(); if (!k || !k.kaib) { if (k && k.olek === 'ei') oeldud = 0; return; } if (!oeldud && L.paneel() && L.paneel().nimi !== 'koos' && m.olek === 'mang') { oeldud = 1; teata('When you play together, time does not stop even while a window is open.', { kestus: 4200 }); } });

  /* ---------- Link sõbralt: avalehel läheb aken ise lahti ja kood on ees ---------- */
  let link = R.koos && R.koos.lingist ? R.koos.lingist() : null; L.igal(() => { if (link && L.ekraaniNimi === 'avaleht' && !L.paneel() && !L.lukus() && K0()) { sisestus = R.koos.koodina(link.kood); link = null; L.ava('koos'); } });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
