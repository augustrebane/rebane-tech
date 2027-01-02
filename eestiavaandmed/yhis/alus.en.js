// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ühised abid kõigile avaandmete lehtedele
// Pärast avaldamist võib brauseril olla osa faile vanad: siis on mõni nimi puudu või topelt. Laeme lehe ühe korra uuesti, enne kui külastaja jõuab midagi teha
{ const sega = t => { if (!/is not defined|can't find variable|already been declared|duplicate variable|redeclaration of|is not a function/i.test(t) || window.laebUuesti || performance.now() > 2e4 || navigator.onLine === false) return; try { const enne = +sessionStorage.getItem('sega') || 0; if (Date.now() - enne < 6e5) return; sessionStorage.setItem('sega', Date.now()); } catch { return; } window.laebUuesti = true; location.reload(); };
  addEventListener('error', e => { if (e.message && e.filename?.startsWith(location.origin)) sega(e.message); }); addEventListener('unhandledrejection', e => { if (String(e.reason?.stack).includes(location.origin)) sega(String(e.reason.message)); }); }
// Vanem brauser (näiteks iPhone, mille Safari on 15) ei tunne neid käske
{ const lisa = (o, k, value) => o && !(k in o) && Object.defineProperty(o, k, { value, writable: true, configurable: true }), at = function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }, viimane = (L, f, s) => { for (let i = L.length - 1; i >= 0; i--) if (f.call(s, L[i], i, L)) return i; return -1; };
  for (const T of [Array, String, Object.getPrototypeOf(Uint8Array)]) lisa(T.prototype, 'at', at);
  lisa(Array.prototype, 'findLastIndex', function (f, s) { return viimane(this, f, s); }); lisa(Array.prototype, 'findLast', function (f, s) { return this[viimane(this, f, s)]; });
  lisa(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k)); lisa(Object, 'groupBy', (L, f) => { const r = Object.create(null); let i = 0; for (const x of L) (r[f(x, i++)] ??= []).push(x); return r; });
  // Ümarate nurkadega kast: nurgad arv või [vasak üla, parem üla, parem ala, vasak ala] nagu CSS-is; liiga suured nurgad vähenevad ühepalju
  const kast = function (x, y, w, h, r = 0) {
    if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } const n = [r].flat().map(v => Math.max(0, +(v?.x ?? v)) || 0), [a, b = a, c = a, d = b] = n.length ? n : [0], s = Math.min(1, w / (a + b || 1), w / (d + c || 1), h / (a + d || 1), h / (b + c || 1));
    this.moveTo(x + a * s, y); this.arcTo(x + w, y, x + w, y + h, b * s); this.arcTo(x + w, y + h, x, y + h, c * s); this.arcTo(x, y + h, x, y, d * s); this.arcTo(x, y, x + w, y, a * s); this.closePath(); this.moveTo(x, y);
  };
  for (const T of ['CanvasRenderingContext2D', 'OffscreenCanvasRenderingContext2D', 'Path2D']) lisa(window[T]?.prototype, 'roundRect', kast); }
AbortSignal.timeout ??= ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
URL.canParse ??= u => { try { return !!new URL(u); } catch { return false; } };
AbortSignal.any ??= L => { const c = new AbortController(), katki = () => c.abort(); for (const s of L) if (s.aborted) katki(); else s.addEventListener('abort', katki, { once: true }); return c.signal; };
// Poolik link (jagamisel lõigati lõpp ära) ei tohi lehte peatada
try { decodeURIComponent(location.hash); } catch { let h = location.hash.replace(/(%[0-9a-f]{0,2})+$/i, ''); try { decodeURIComponent(h); } catch { h = ''; } history.replaceState(null, '', location.pathname + location.search + h); }
const $ = i => document.getElementById(i);
// Lehe esimene avanemine: kuni andmed on teel, on joonis ja paneeli tekst peidus; kui sisu on käes, ilmub kõik korraga pehmelt (stiil.css, html.sisuga)
{ const I = $('info'), D = document.documentElement.classList, valmis = () => { D.add('sisuga', 'ilmumas'); setTimeout(() => D.remove('ilmumas'), 700); }; if (!I) valmis(); else { const M = new MutationObserver(() => { if (!I.childElementCount || I.querySelector(':scope > .ootab')) return; M.disconnect(); valmis(); }); M.observe(I, { childList: true }); } }
/* Viipega tagasi liikumine on igal lehel ühesugune: viibe teeb sama, mis nähtav tagasinupp. Avatud koht läheb kinni, seejärel tuleb teema ja siis esileht. Noolega suletud leht enam viipega tagasi ei tule.
 * Selleks peab teadma, mis lehed on ajaloos selle lehe taga. Uuem brauser ütleb selle ise; vanemas peame arvet siin: iga samm saab numbri (`history.state.nr`) ja aadress läheb selle vahekaardi mällu. */
const TAGATEE = (() => {
  const loe = () => { try { return JSON.parse(sessionStorage.getItem('sammud')) || { L: {} }; } catch { return { L: {} }; } }, tee = u => u.split('#')[0]; let R = loe(), nr = history.state?.nr;
  const kirja = (muu = {}) => { for (const k in R.L) if (k > nr + 40 || k < nr - 40) delete R.L[k]; R = { n: nr, L: { ...R.L, [nr]: location.href }, ...muu }; try { sessionStorage.setItem('sammud', JSON.stringify(R)); } catch { /* salvestus keelatud */ } };
  const edasi = () => { for (const k in R.L) if (k > nr) delete R.L[k]; }, enne = {};
  for (const k of ['pushState', 'replaceState']) { enne[k] = history[k]; history[k] = function (seis, ...a) { if (k === 'pushState') { nr++; edasi(); } enne[k].call(this, { ...seis, nr }, ...a); kirja(); }; }
  const uus = () => { if (!R.v && R.n !== undefined && tee(document.referrer) !== tee(R.L[R.n] || '')) R.L = {}; /* vahepeal oldi lehel, mille üle siin arvet ei peeta */ nr = (R.n ?? -1) + (R.v ? 0 : 1); edasi(); enne.replaceState.call(history, { ...history.state, nr }, ''); };
  if (nr === undefined) uus(); kirja(); addEventListener('pageshow', e => { if (e.persisted) { R = loe(); kirja(); } });
  for (const k of ['popstate', 'hashchange']) addEventListener(k, () => { const n = history.state?.nr; if (n === undefined) { nr++; edasi(); enne.replaceState.call(history, { ...history.state, nr }, ''); } else nr = n; kirja(); });
  /** Aadressid selle sammu taga, viimane on lähim. */
  const taga = () => window.navigation?.currentEntry /* iPhone'i Safaris on see vahel tühi, siis kehtib meie enda arve */ ? navigation.entries().slice(0, navigation.currentEntry.index).map(e => e.url) : Array.from({ length: nr }, (_, i) => R.L[i] || '');
  const asenda = href => { kirja({ v: 1 }); location.replace(href); };
  return { taga, asenda, /** Sulgeb lehe: läheb ajaloos tagasi sinna, kuhu nool näitab, või paneb selle siinse lehe asemele. */ sulge(href) { const T = taga(), n = T.length - T.lastIndexOf(href); if (n > T.length || n >= history.length) return asenda(href); history.go(-n); } };
})();
const tavavajutus = e => !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
addEventListener('click', e => { const a = e.target.closest?.('a.teemale, a[data-keel]'); if (!a || !tavavajutus(e)) return; e.preventDefault(); try { if (a.matches('.teemale')) TAGATEE.sulge(a.href); else TAGATEE.asenda(a.href); } catch { location.href = a.href; } /* nool peab alati kuhugi viima */ });
// Viipega või brauseri nupuga liikudes näitab ülemineku brauser ise: meie pehme vahetus tema järel paistaks nagu leht vahetuks kaks korda
{ let vajutus = -1e4; addEventListener('click', () => { vajutus = performance.now(); }, true); addEventListener('keydown', () => { vajutus = performance.now(); }, true); addEventListener('pageswap', e => { if (e.viewTransition && performance.now() - vajutus > 1500) e.viewTransition.skipTransition(); });
  // Kui ekraani suurus lehe vahetumise ajal muutub (telefon pöördub, aadressiriba kaob), jätab brauser ülemineku vahele. See ei ole viga
  for (const n of ['pageswap', 'pagereveal']) addEventListener(n, e => { for (const p of [e.viewTransition?.ready, e.viewTransition?.finished]) p?.catch(() => {}); }); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => Number(n).toLocaleString('en-GB', { maximumFractionDigits: d });
const pct = x => Math.round(x * 100) + '%';
const kp = d => { const [y, m, k] = d.split('-'); const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]; return k ? `${+k} ${M} ${y}` : `${M} ${y}`; };
const vm = d => d < 1000 ? Math.round(d / 10) * 10 + '\u00a0m' : nf(d / 1000, d < 1e5 ? 1 : 0) + '\u00a0km';
/** Täpitähtedeta kuju: „Kasmu" leiab ka Käsmu. */
const lame = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const norm = s => s.toLocaleLowerCase('et').replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();

/** Tulpdiagramm näpu või hiire all: `vali(g)` saab tulba, mille kohal ollakse, `vali()` siis, kui valik kaob. Püsti libistades keritakse lehte, nooleklahvid viivad kõrvaltulbale. */
function libista(svg, vali) {
  const G = [...svg.querySelectorAll('g[tabindex]')]; let all = false, viimane;
  const liigu = e => { const x = e.clientX; let m = null, d = Infinity; for (const g of G) { const r = g.querySelector('.pind').getBoundingClientRect(), k = Math.abs(x - r.left - r.width / 2); if (k < d) { d = k; m = g; } } if (m && m !== viimane) vali(viimane = m); };
  svg.addEventListener('pointerdown', e => { if (!e.isPrimary) return; all = true; viimane = null; liigu(e); }); svg.addEventListener('pointermove', e => { if (e.isPrimary && (all || e.pointerType === 'mouse')) liigu(e); });
  svg.addEventListener('pointerup', () => { all = false; }); svg.addEventListener('pointercancel', () => { all = false; vali(viimane = null); }); svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { all = false; vali(viimane = null); } });
  svg.addEventListener('focusin', e => { const g = e.target.closest('g[tabindex]'); if (g) vali(viimane = g); }); svg.addEventListener('focusout', () => vali(viimane = null));
  svg.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key], g = n && G[G.indexOf(e.target) + n]; if (g) { e.preventDefault(); g.focus(); } });
}

// Andmed uuenevad harul „avaandmed"; kui sealt ei saa, siis lehe enda koopia
const VARSKE = 'https://raw.githubusercontent.com/augustrebane/rebane-tech/avaandmed/', malu = {};
/** Oma andmefailides on ainult tavaline tekst: kui allikast tuleks kaasa lehe kood, siis see ei käivitu. */
const TAG = /(?:<|\\u003c)(?=[a-z\/!?])/gi;
/** `ms` on aeg vastuse alguseni: kui andmed juba tulevad, siis aeglast võrku ei katkestata. */
const hangi = async (url, ms) => { const c = new AbortController(), t = ms && setTimeout(() => c.abort(), ms); let r; try { r = await fetch(url, { signal: c.signal }); } finally { clearTimeout(t); } if (!r.ok) throw Error(url); const s = await r.text(); return JSON.parse(s, s.search(TAG) >= 0 && !/^https:/.test(url.replace(VARSKE, '')) ? (k, v) => typeof v === 'string' ? v.replace(TAG, '‹') : v : undefined); };
const andmed = n => malu[n] ??= (location.hostname === 'rebane.tech' ? hangi(`${VARSKE}${n}.json`, 5000) : Promise.reject()).catch(() => hangi(`../andmed/${n}.json`, 2e4)).catch(e => { delete malu[n]; throw e; });

// Aadressid: Maa- ja Ruumiameti In-ADS
const IN = 'https://inaadress.maaamet.ee/inaadress/gazetteer?';
const inads = async q => { const r = await fetch(IN + new URLSearchParams({ results: 8, ...q }), { signal: AbortSignal.timeout(8000) }), d = await r.json(); if (!r.ok && d.error !== 'EIEESTI') throw Error(d.error); return d.addresses || []; }; // EIEESTI: koht on väljaspool Eestit
const koht = a => ({ t: (a.aadresstekst || a.ipikkaadress.split(', ')[0]) + (a.aadresstekst ? ', ' + (a.omavalitsus === 'Tallinn' ? a.omavalitsus : a.asustusyksus || a.omavalitsus) : ''), pikk: a.ipikkaadress.split(', ').filter((q, i, L) => q !== L[i - 1]).join(', '), x: +a.viitepunkt_x, y: +a.viitepunkt_y, lon: +a.viitepunkt_l, lat: +a.viitepunkt_b, asula: a.asustusyksus, kov: a.omavalitsus, mk: a.maakond, maja: !!a.aadresstekst && a.liikVal !== 'TANAV', ehr: a.liikVal === 'EHITISHOONE' ? a.tunnus : '' });
// In-ADSi kasutustingimused (p 2.4): ise tohib otsida alates neljandast tähest ja poole sekundi pikkuse pausi järel; „Otsi“ klaviatuuril otsib kohe
let liigaVara = false;
const aadressid = async q => liigaVara ? [] : (await inads({ address: q })).map(koht).filter(k => k.x).sort((a, b) => /maa/i.test(q) ? 0 : !a.kov - !b.kov); // „Tartu“ on enne linn ja alles siis maakond

/** Koht, mida praegu vaadatakse, käib sama vahekaardi piires ühelt kaardilt teisele kaasa. Oma aadress jääb brauserisse ka järgmiseks korraks: see on avaandmete lehel valitud koht või esimene otsitud aadress. */
/** Koha nimi koos liigiga (jõgi, rahvuspark, matkarada): inglise lehel saab liik inglise vaste. */
const LIIGID_EN = { jõgi: 'River', oja: 'stream', peakraav: 'ditch', kraav: 'ditch', kanal: 'canal', rahvuspark: 'National Park', looduskaitseala: 'Nature Reserve', maastikukaitseala: 'Landscape Reserve', loodusreservaat: 'strict nature reserve', hoiuala: 'conservation area', supluskoht: 'swimming spot', rand: 'beach', matkarajad: 'hiking trails', matkarada: 'hiking trail', õpperada: 'study trail', loodusrada: 'nature trail', terviserada: 'health trail', matkatee: 'hiking route' };
const liiginimi = s => s === 'Peipsi järv' ? 'Lake Peipus' : s.replace(/ ([a-zõäöü]+)$/, (k, l) => LIIGID_EN[l] ? ` ${LIIGID_EN[l]}` : k);
const loeKoht = s => { try { const k = JSON.parse(window[s].getItem('koht')); return k && k.t && +k.x && +k.y ? k : null; } catch { return null; } };
const omaKoht = () => loeKoht('localStorage'), valitudKoht = () => loeKoht('sessionStorage') || omaKoht(), loendil = document.body.classList.contains('ava');
const jataKoht = (k, oma) => { for (const s of oma ? ['sessionStorage', 'localStorage'] : ['sessionStorage']) try { k ? window[s].setItem('koht', JSON.stringify(k)) : window[s].removeItem('koht'); } catch { /* salvestus keelatud */ } };

/* Koht aadressiribal. Lehe algusest avatud koht on ajaloos üks samm: viibe või telefoni tagasinupp paneb selle kinni, järgmine viib lehelt ära. Ühelt kohalt teisele minek ja koha muu seis (aeg, kiht) ainult asendavad aadressi. Kui leht ei oska algusesse tagasi minna, siis eraldi sammu ei ole. */
const kohaTunnus = h => { let s = h.replace(/^[^#]*#?/, ''); try { s = decodeURIComponent(s); } catch { /* vigane link */ } return s.split('|').filter(x => !x.startsWith('v=')).slice(0, ajalugu.osi).join('|').replace(/^\|+$/, ''); };
/** `osi`: mitu osa aadressist teeb koha; `taasta(k)`: lehe enda tagasitee, kui aadressis ei ole punkti `#nimi|x|y`; `algus()`: lehe algvaade. */
const ajalugu = { osi: 3, on: false, koht: '', kohad: new Map(), taasta: null, algus: null, vali: null, v: '', lisa: {}, kirja() {}, varsti() {} };
/** Kas koht on valitud: siis ei ole nuppu „Näita minu ümbrust" enam vaja. */
const onKoht = k => { document.body.classList.toggle('kohaga', !!k); if (k?.x) ajalugu.kohad.set(kohaTunnus(kohaAadress(k)), k); }, kohaAadress = k => '#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'));
ajalugu.koht = kohaTunnus(location.hash);
const valikuga = a => ajalugu.v ? `${a}${a.includes('#') ? '%7C' : '#'}v=${ajalugu.v}` : a;
let sulgub9 = 0; const ajalukku = aadress => {
  const uus = kohaTunnus(aadress), enne = ajalugu.koht, eel = TAGATEE.taga().at(-1), algusTaga = !!eel && eel.split('#')[0] === location.href.split('#')[0] && !kohaTunnus(eel.slice(eel.split('#')[0].length)); clearTimeout(sulgub9);
  history[uus && !enne && !algusTaga && (ajalugu.algus || ajalugu.taasta) && navigator.userActivation?.hasBeenActive !== false ? 'pushState' : 'replaceState'](null, '', valikuga(aadress)); ajalugu.on = true; ajalugu.koht = uus; onKoht(!!uus); ajalugu.varsti();
  if (!uus && enne && algusTaga) sulgub9 = setTimeout(() => history.back(), 60); // algus on ajaloos juba olemas: läheme sinna tagasi, mitte ei tee teist
};
addEventListener('popstate', () => {
  const uus = kohaTunnus(location.hash); if (uus === ajalugu.koht || !ajalugu.on && !(ajalugu.vali && lingiKoht())) return; ajalugu.on = true; ajalugu.koht = uus; onKoht(!!uus); if (ajalugu.taasta?.(uus)) return; const k = uus && (ajalugu.kohad.get(uus) || lingiKoht());
  if (k && ajalugu.vali) ajalugu.vali(k); else if (!uus && ajalugu.algus) ajalugu.algus(); else { if (!uus) try { sessionStorage.setItem('algusesse', '1'); } catch { /* salvestus keelatud */ } location.reload(); }
});
/** Koht lingist `#nimi|x|y`: Eestis olev punkt, millel on nimi. */
const lingiKoht = () => { let h; try { h = decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return null; } const t = (h[0] || '').trim(), x = +h[1], y = +h[2]; return t && t.length < 120 && h[3] !== 'kaev' && x > 36e4 && x < 75e4 && y > 637e4 && y < 664e4 ? { t, x, y } : null; };
/** Jagatud lingi koht jääb meelde ainult selles vahekaardis, inimese enda aadressi see ei muuda. */
const votaLingist = () => { const k = lingiKoht(), o = omaKoht(); if (k) jataKoht(o?.t === k.t ? o : k); return k; };
/** Kas inimene tuli kaardile jagatud lingiga (mitte meie enda lehelt)? */
const jagatud = !loendil && !document.referrer.startsWith(location.origin + '/') && !!lingiKoht();
if (jagatud && performance.getEntriesByType('navigation')[0]?.type === 'navigate') votaLingist();

/* Lehe valik (aasta, rühm, riik …) aadressiribal: `#v=võti~väärtus~tunnus~…`. Jagatud link, uuesti laadimine ja teine keel avavad siis sama vaate. Kirja läheb ainult see, mida inimene siin ise valis; aadressi ega ise pakutud koduvalda seal ei ole.
 * Valik loetakse lehelt: ajariba, rippmenüüd ja nupud, millel on `aria-pressed`. Kui valik on näha ainult joonisel, annab leht selle ise: `ajalugu.lisa.nimi = [() => väärtus, väärtus => pane]`; `pane` annab `false`, kui leht ei ole veel valmis.
 * `tunnus` on lühike räsi valiku nimest: kui andmeid tuleb juurde ja järjekord muutub, leiame sama aasta või riigi ikka üles. Lehed, mis hoiavad aadressiribal oma asju ise, on siit väljas. */
if (!/\/eestiavaandmed\/(?:(?:aike|ajaleht|fraktsioonid|kodu|kohanimed|koned|kosmos|linnud|palgakodu|pikkmatk|riigikogu|saadik|synnipaev|vaade|valimisekraan|vordle)\/|[^/]*$)/.test(location.pathname)) {
  const VALIK = /(?:^#|\||%7C)v(?:=|%3D)(.*)$/i, lingil = location.hash.match(VALIK), MUU = '.ajad, .otsi, dialog, .jalus, .teised, .erakonnataht, .minunupp', puutus = new Map(); let algus, enne, taastab = false, aeg = 0;
  const tunnus = (s, koik) => { let h = 7; for (const x of koik ? s : s.replace(/[^\p{L}]/gu, '') || s) h = (h * 31 + x.codePointAt()) % 46656; return h.toString(36); }, arv = e => e.labels?.[0]?.textContent || '';
  /** Lehe seis: võti → { l: liik, on: [[väärtus, tunnus]], e: elemendid }. */
  const loe = () => {
    const S = new Map(), r = document.querySelector('#ajad input[type=range]'); if (r) { const v = r.aste?.() ?? +r.value; /* libisemise ajal on nupp kahe astme vahel */ S.set('ajad', { l: 'riba', on: [[`${v}`, tunnus(r.tekst?.(v) ?? '', 1)]], e: [r] }); }
    for (const e of document.querySelectorAll('.sisu button[aria-pressed], .sisu select[id], .sisu input[id]')) {
      if (e.closest(MUU) || e.closest('[hidden]')) continue; if (e.localName === 'select') { const o = e.selectedOptions[0]; S.set(e.id, { l: 'menyy', on: [[e.value, tunnus(o?.textContent ?? '')]], e: [e] }); continue; }
      if (e.localName === 'input') { if (/^(checkbox|range|number)$/.test(e.type)) S.set(e.id, { l: e.type === 'checkbox' ? 'linnuke' : 'vali', on: [[e.type === 'checkbox' ? String(+e.checked) : e.value, tunnus(arv(e))]], e: [e] }); continue; }
      const k = Object.keys(e.dataset)[0]; if (!k) continue; if (!S.has(k)) S.set(k, { l: 'nupp', on: [], e: [] }); const g = S.get(k); g.e.push(e); if (e.getAttribute('aria-pressed') === 'true' && !g.on.some(x => x[0] === e.dataset[k])) g.on.push([e.dataset[k], tunnus(e.textContent)]);
    }
    for (const [k, [anna]] of Object.entries(ajalugu.lisa)) { const v = anna(); S.set(k, { l: 'lisa', on: [[v === null || v === undefined ? '' : String(v), '']], e: [] }); } return S;
  };
  const alusta = () => { if (algus) return; algus = loe(); const r = algus.get('ajad'); if (r) r.on[0][0] = r.e[0].defaultValue; };
  const vaartus = g => g ? g.on.map(x => x[0]).join('~') : null, kelle = e => { const b = e.closest?.('button, select, input, label'); if (!b) return ''; if (b.closest('#ajad')) return 'ajad'; if (!b.closest('.sisu') || b.closest(MUU)) return null; return b.localName === 'button' ? Object.keys(b.dataset)[0] || null : (b.control || b).id || null; };
  /** Kirjutab valiku aadressiribale. Kui väärtus muutus ise (näiteks otsing pakkus koduvalla), siis see ei ole enam inimese valik. */
  ajalugu.kirja = () => {
    clearTimeout(aeg); aeg = 0; if (taastab) return; const S = loe(), L = []; let uus = false;
    if (enne && enne.koht === ajalugu.koht) for (const [k, g] of S) if ((k === 'ajad' || g.l === 'lisa' || enne.koik && !$('otsi')) && enne.has(k) && vaartus(enne.get(k)) !== vaartus(g)) puutus.set(k, null);
    if (enne && enne.koht !== ajalugu.koht) puutus.delete(enne.k); /* valla rida pani koha aadressiribale: seda jagab inimene linnukesega */ enne = null;
    for (const k of [...puutus.keys()]) { const g = S.get(k); if (!g) continue; const v = vaartus(g); if (k !== 'ajad' && puutus.get(k) !== null && puutus.get(k) !== v) { puutus.delete(k); continue; } puutus.set(k, v); if (!algus || v !== vaartus(algus.get(k))) uus = true; for (const [a, b] of g.on.length ? g.on : [['', '']]) L.push(k, a, b); }
    const v = uus ? L.map(encodeURIComponent).join('~') : ''; if (v === ajalugu.v && VALIK.test(location.hash) === !!v) return; ajalugu.v = v;
    try { history.replaceState(history.state, '', location.pathname + location.search + valikuga(location.hash.replace(VALIK, ''))); } catch { /* brauser lubab aadressi muuta ainult mõne korra järjest */ }
  };
  ajalugu.varsti = () => { if (!puutus.size && !enne) return; clearTimeout(aeg); aeg = setTimeout(ajalugu.kirja, 350); };
  for (const n of ['pointerdown', 'keydown', 'focusin']) document.addEventListener(n, e => { if (!e.isTrusted) return; if (n !== 'focusin') taastab = false; alusta(); }, true);
  for (const n of ['click', 'input', 'change']) document.addEventListener(n, e => {
    if (taastab || !e.target.closest) return; alusta(); const k = kelle(e.target), pilt = e.target.closest('#lava, #kaart');
    // Vajutus joonisel või loendi real, mis ise vajutatuks ei jää: inimese valik on kõik, mis sellest muutus
    if (n === 'click' && (k || pilt) || n === 'change' && k && k !== 'ajad') { if (enne && n === 'click') ajalugu.kirja(); enne = loe(); enne.koik = n === 'click' && (pilt || !enne.has(k)); enne.koht = ajalugu.koht; enne.k = k; } if (k) puutus.set(k, null); ajalugu.varsti();
  }, true);
  addEventListener('popstate', () => ajalugu.varsti());
  document.addEventListener('click', e => { if (aeg && e.target.closest?.('[data-keel]')) ajalugu.kirja(); }, true); addEventListener('pagehide', () => { if (aeg) ajalugu.kirja(); });
  /** Paneb lingi valiku peale samade nuppudega, mida vajutaks inimene: üks samm korraga, kuni kõik klapib. Mida lehel enam ei ole, jääb vahele. */
  const taasta = async () => {
    let T; try { T = decodeURIComponent(lingil[1]).split('~'); } catch { return; } const SOOV = new Map(); for (let i = 0; i + 2 < T.length && i < 60; i += 3) { const [k, v, t] = T.slice(i, i + 3); if (!SOOV.has(k)) SOOV.set(k, []); if (v || t) SOOV.get(k).push([v, t]); }
    if (!SOOV.size) return; taastab = true; const kordi = new Map(), sisse = (e, n) => e.dispatchEvent(new Event(n, { bubbles: true })), vajuta = b => b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    /** Teeb võtme `k` jaoks ühe sammu; `false`, kui midagi teha ei ole. */
    const samm = (k, soov, g) => {
      const e = g.e[0], [v, t] = soov[0] || ['', '']; if (g.l === 'lisa') { if (g.on[0][0] === v) return false; return ajalugu.lisa[k][1](v) === false ? 'oota' : true; }
      if (g.l === 'riba') { let x = +v; if (!isFinite(x)) return false; const a = +e.min, b = +e.max, s = +e.step || 1, klapib = y => tunnus(e.tekst(y), 1) === t; if (e.tekst && !(x >= a && x <= b && klapib(x)) && (b - a) / s < 3000) for (let y = b; y >= a; y = +(y - s).toFixed(6)) if (klapib(y)) { x = y; break; } x = Math.min(b, Math.max(a, x)); if (+e.value === x) return false; e.value = x; sisse(e, 'input'); return true; }
      if (g.l === 'menyy') { const O = [...e.options], o = O.find(o => o.value === v && tunnus(o.textContent) === t) || O.find(o => tunnus(o.textContent) === t) || O.find(o => o.value === v); if (!o || e.value === o.value) return false; e.value = o.value; sisse(e, 'change'); return true; }
      if (g.l === 'linnuke') { if (String(+e.checked) === v) return false; vajuta(e); return true; } if (g.l === 'vali') { if (e.value === v) return false; const oli = e.value; e.value = v; if (e.value === oli) return false; sisse(e, 'input'); sisse(e, 'change'); return true; }
      const on = b => b.getAttribute('aria-pressed') === 'true', B = soov.map(([v, t]) => g.e.find(b => b.dataset[k] === v && tunnus(b.textContent) === t) || g.e.find(b => tunnus(b.textContent) === t) || g.e.find(b => b.dataset[k] === v)).filter(Boolean); if (soov.length && !B.length) return false;
      const b = B.find(b => !on(b)) || g.e.find(b => on(b) && !B.includes(b)); if (!b) return false; vajuta(b); return true;
    };
    const lopp = performance.now() + 2e4, koht0 = location.hash; let vaikne = 0;
    while (taastab && vaikne < 8 && performance.now() < lopp) {
      await new Promise(r => setTimeout(r, 40)); if (!taastab) break; const S = loe(); if (![...SOOV.keys()].some(k => S.has(k))) continue; if (!algus) { alusta(); if (lingiKoht()) await new Promise(r => setTimeout(r, 700)); continue; } let tegi = false; /* koht läheb paika enne */
      for (const [k, soov] of SOOV) { const g = S.get(k), n = kordi.get(k) || 0; const t = g && n < 5 && samm(k, soov, g); if (t) { if (t !== 'oota') kordi.set(k, n + 1); tegi = true; break; } } vaikne = tegi ? 0 : vaikne + 1;
    }
    if (taastab && koht0 && ajalugu.kohale && kordi.size) { history.replaceState(history.state, '', location.pathname + location.search + koht0); ajalugu.kohale(); await new Promise(r => setTimeout(r, 60)); } /* rühma valik pani lingi koha kinni */
    if (taastab) document.activeElement?.closest?.('.sisu')?.contains(document.activeElement) && document.activeElement.blur(); taastab = false; for (const k of SOOV.keys()) puutus.set(k, null); ajalugu.kirja();
  };
  if (lingil) { history.replaceState(history.state, '', location.pathname + location.search + location.hash.replace(VALIK, '')); ajalugu.koht = kohaTunnus(location.hash); ajalugu.v = lingil[1].replace(/%7E/gi, '~'); setTimeout(taasta); }
}

/** Kui pealkirjas on juba vastus, siis on selle kohal väike rida lehe küsimusega: nii on kohe selge, millele leht vastab. */
{ const h = $('pealkiri'), k = h?.textContent.trim(); if (k && h.parentElement.id === 'lehepea' && !document.body.classList.contains('ava')) {
  const e = document.createElement('p'), sea = () => { e.hidden = h.textContent.trim() === k; }; e.id = 'kysimus'; e.textContent = k; e.hidden = true; h.before(e); new MutationObserver(sea).observe(h, { childList: true, characterData: true, subtree: true });
} }
/** Pärast valikut läheb fookus uuele pealkirjale: klaviatuuriga ja ekraanilugejaga on siis teada, et sisu vahetus. */
const fookusesse = () => { const e = $('pealkiri'); if (e && !document.querySelector('dialog[open]')) { e.tabIndex = -1; e.focus({ preventScroll: true }); } };
document.addEventListener('click', e => { if (e.detail === 0 && e.target.closest?.('.sisu button')) setTimeout(() => { if (document.activeElement === document.body) fookusesse(); }, 60); });
/** Otsinguväli: `otsi(q)` annab loendi [{t, pikk}], valik läheb funktsiooni `vali`. */
function otsing(inp, ul, otsi, vali, algus) {
  // Täidetud otsingu lõpus on ainult tühjendamise nupp; tagasi viib nupp riba alguses
  inp.insertAdjacentHTML('afterend', '<button type="button" class="tyhjaks" aria-label="Clear search" title="Clear search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
  const kuulda = document.createElement('p'); kuulda.className = 'peidus'; kuulda.setAttribute('role', 'status'); inp.parentNode.after(kuulda);
  let L = [], k = 0, viimane = inp.value, jrk = 0, aeg, leitud = '', kohe = false;
  const kast = inp.parentNode, lahti = () => !ul.hidden, kinni = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const joonista = teade => {
    ul.innerHTML = L.map((x, i) => `<li role="option" id="${ul.id}-${i}" aria-selected="${i === k}" data-i="${i}">${esc(x.t)}<small>${esc(x.pikk && x.pikk !== x.t ? x.pikk : '')}</small></li>`).join('') || `<li class="tyhi">${teade || 'Nothing found. Check the spelling.'}</li>`;
    kuulda.textContent = L.length ? `${L.length} ${L.length === 1 ? 'match' : 'matches'}` : teade || 'Nothing found. Check the spelling.';
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (L.length) inp.setAttribute('aria-activedescendant', `${ul.id}-${k}`);
  };
  const katki = () => { clearTimeout(aeg); ++jrk; kohe = false; };
  const vota = i => { if (!L[i]) return; katki(); viimane = inp.value = L[i].t; kinni(); inp.blur(); if (L[i].kov && L[i].x) jataKoht(L[i], loendil || !omaKoht()); if (L[i].x) onKoht(L[i]); const v = L[i]; kuulda.textContent = v.t; vali(v); if (document.activeElement === document.body) fookusesse(); };
  /** Otsib väljal oleva teksti järgi. Vasted jäävad lahti ka siis, kui telefon klaviatuuri sulgeb ja väli fookuse kaotab. */
  const kysi = async () => {
    clearTimeout(aeg); const q = inp.value.trim(), nr = ++jrk; if (q.length < 2) return kinni();
    const ootab = setTimeout(() => { if (nr === jrk) { L = []; joonista('Searching …'); } }, kohe ? 0 : 500);
    let R = [], teade; const vara = !kohe && q.length < 4; try { liigaVara = vara; const lubadus = otsi(q); liigaVara = false; R = await lubadus; teade = R.teade; } catch { teade = 'Search is not responding. Please try again soon.'; } clearTimeout(ootab);
    if (nr !== jrk) return; if (vara && !R.length) return kinni(); L = R; k = 0; leitud = q; if (kohe && L.length && (inp.dataset.koht === 'ei' || /\d/.test(q) || !L[0].kov || lame(L[0].t).startsWith(lame(q)))) return vota(0); /* „Otsi“ ei vali ise aadressi, mis ainult natuke sarnaneb */ kohe = false; joonista(teade);
  };
  inp.addEventListener('input', () => { katki(); const n = inp.value.trim().length; if (n < 2) return kinni(); aeg = setTimeout(kysi, n < 4 ? 220 : 500); });
  inp.addEventListener('focus', () => { inp.select(); if (inp.value !== viimane && !lahti()) kysi(); });
  inp.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && lahti() && L.length) { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; joonista(); }
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (inp.value === viimane && !lahti()) { katki(); return inp.blur(); } if (lahti() && L.length && leitud === inp.value.trim()) vota(k); else { kohe = true; kysi(); } }
    else if (e.key === 'Escape') { katki(); kinni(); }
  });
  ul.addEventListener('mousedown', e => e.preventDefault());
  ul.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) vota(+l.dataset.i); });
  kast.querySelector('.tyhjaks').addEventListener('click', () => { const pooleli = loendil && inp.value !== viimane; katki(); viimane = inp.value = ''; kinni(); /* esilehel kustutab rist ka meelde jäetud koha, aga mitte siis, kui väljal oli alles pooleli tekst */ if (inp.dataset.koht !== 'ei' && !pooleli) jataKoht(null, loendil); if (algus) { onKoht(); if (location.hash) ajalukku(location.pathname); algus(); } inp.focus(); });
  // Loend läheb kinni, kui vajutatakse mujale või liigutakse klaviatuuriga edasi
  document.addEventListener('pointerdown', e => { if (!kast.contains(e.target)) { katki(); kinni(); } });
  kast.addEventListener('focusout', e => { if (e.relatedTarget && !kast.contains(e.relatedTarget)) { katki(); kinni(); } });
  // Keegi jõudis kirjutada enne, kui andmed kohal olid: otsime selle kohe üles ega kirjuta meelde jäetud kohaga üle
  inp.kiire = document.activeElement === inp && inp.value.trim().length > 1; if (inp.kiire) { viimane = ''; aeg = setTimeout(kysi, 0); }
  const kirjuta = t => { katki(); viimane = inp.value = t; kinni(); }; ajalugu.vali = k => { kirjuta(k.t); vali(k); }; if (algus) ajalugu.algus = () => { kirjuta(''); algus(); };
  return kirjuta;
}
/** Avaandmete lehed märksõnade järgi, enim sobivad ja lehe nimega kattuvad ees. Küsimuses ei loe täitesõnad; numbri või komaga otsing on aadress. */
const TAITED = new Set('kus kas kes kui mis mida miks millal milline kuidas kust on ja või minu mina mulle mul meie sinu siin seal see selle oma koht lähim lähima lähedal palju mitu saab juures juurde the what where when how is my in of and near nearest'.split(' ').map(lame));
const leheloend = juur => [...juur.querySelectorAll('.plaadid a')].map(a => ({ t: a.querySelector('h3').textContent, pikk: 'Page: ' + a.querySelector('small').textContent, href: a.getAttribute('href'), n: lame(a.querySelector('small').textContent).split(' ').length, s: lame(a.querySelector('small').textContent + ' ' + a.querySelector('h3').textContent.replace('?', '') + ' ' + (a.dataset.otsi || '')).split(' ') }));
const leiaLehed = (q, L) => {
  const S = lame(q).split(' ').filter(w => w.length > 2 && !TAITED.has(w)); if (/,/.test(q) || S.some(w => /\d/.test(w) && !/^(1[2-9]|20)\d\d$/.test(w))) return []; // majanumbriga otsing on aadress, aastaarv võib olla leht
  const kaal = s => w => Math.max(0, ...s.map(s => s === w ? 3 : s.startsWith(w) ? 2 : s.length > 4 && w.startsWith(s) ? s.length > w.length * .6 ? 1 : .5 : 0)), kokku = s => S.map(kaal(s)).reduce((a, b) => a + b, 0);
  const V = L.map(l => [l, kokku(l.s), kokku(l.s.slice(0, l.n))]).filter(l => l[1]).sort((a, b) => b[1] - a[1] || b[2] - a[2]); return V.filter(l => l[1] >= 1 || V[0][1] < 1).map(l => l[0]);
};
/** Leht ilma oma otsinguta: riba otsib teisi avaandmete lehti. Loend tuleb koondlehelt siis, kui otsima hakatakse. */
if ($('leheotsi')) {
  const inp = $('leheotsi'), kodu = inp.parentNode.querySelector('a').href; let L; const lehed = () => L ??= fetch(kodu).then(r => { if (!r.ok) throw Error(kodu); return r.text(); }).then(t => leheloend(new DOMParser().parseFromString(t, 'text/html'))).catch(e => { L = null; throw e; });
  inp.addEventListener('focus', () => lehed().catch(() => {}), { once: true });
  otsing(inp, $('vasted'), async q => { const R = leiaLehed(q, await lehed()).slice(0, 7); if (!R.length) R.teade = 'There is no such page. Try another word.'; return R; }, x => { location.href = new URL(x.href, kodu).href; });
}
const viga = (el, e) => { console.error(e); document.body.classList.add('katki'); el.innerHTML = '<p>The data could not be loaded. Check your connection.</p><button type="button" class="nupp">Try again</button>'; el.querySelector('button').onclick = e => { e.stopPropagation(); location.reload(); }; };
/** Ütleb ekraanilugejale, mis lehel muutus, kui fookus jääb vajutatud nupule. */
let loeEtteKast; const loeEtte = s => { if (!loeEtteKast) { loeEtteKast = Object.assign(document.createElement('p'), { className: 'peidus' }); loeEtteKast.setAttribute('role', 'status'); document.body.append(loeEtteKast); } setTimeout(() => { loeEtteKast.textContent = s; }, 60); };
/** Fail on käes, aga teise kujuga, kui leht ootab: ka siis ütleme, et andmeid ei saanud, mitte ei jää igavesti laadima. Võrgu ja kaardi vead siia ei kuulu. */
{
  const vale = (e, kus) => { if (!/\/eestiavaandmed\//.test(kus) || /maplibre/.test(kus) || /fetch|load failed|network|abort/i.test(e?.message)) return; setTimeout(() => { const i = $('info'); if (i && (i.querySelector(':scope > .ootab') || !i.textContent.trim()) && !document.body.classList.contains('katki')) viga($('info'), e); }, 1500); };
  addEventListener('unhandledrejection', e => vale(e.reason, String(e.reason?.stack))); addEventListener('error', e => vale(e.error, String(e.filename)));
}
// Teine keel avaneb sama koha juures
document.addEventListener('click', e => { const a = e.target.closest?.('[data-keel]'); if (a) a.hash = location.hash; });
/* Alla tõmmates värskendamine puuteekraanil, sama keerdus rebasesaba mis avalehel. Kaardil algab tõmme otsinguribalt või lehe sisust, kui see on üleval; kaarti ennast saab ikka lohistada. */
{
  const LAVI = 120, kaardil = () => !!$('kaart'); let V, algus = null, tomme = 0, toob = false, aeg;
  const kera = () => { if (V) return; V = document.createElement('div'); V.className = 'varske'; V.setAttribute('aria-hidden', 'true'); V.innerHTML = '<svg viewBox="0 0 48 48"><defs><linearGradient id="tombatuled" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a2e"/><stop offset=".4" stop-color="#7df0c3"/><stop offset="1" stop-color="#35e6a0"/></linearGradient></defs><circle class="ring" cx="24" cy="24" r="22" pathLength="1" stroke="url(#tombatuled)"/><g class="kera"><path fill="#c94f12" d="M27.2 11.9L29.3 12.6L31.4 13.5L33.3 14.7L35.1 16.2L36.8 18.1L38.1 20.2L39.0 22.7L39.5 25.4L39.5 28.1L38.9 30.9L37.7 33.6L36.0 36.0L33.9 38.1L31.3 39.7L28.5 40.7L25.5 41.0L22.5 40.7L19.7 40.0L17.1 38.8L14.8 37.1L12.9 35.1L11.4 32.8L10.4 30.3L9.9 27.8L9.9 27.8L12.2 29.5L14.6 30.6L16.8 31.2L18.9 31.3L20.7 31.2L22.2 30.8L23.5 30.3L24.5 29.8L25.4 29.4L26.3 29.0L27.2 28.6L28.1 28.1L28.9 27.5L29.8 26.7L30.6 25.8L31.2 24.6L31.7 23.3L32.0 21.9L31.9 20.3L31.5 18.7L30.8 17.2L29.7 15.9L28.3 14.8L26.7 14.1z"/><path fill="#e8732a" d="M27.2 11.9L29.3 12.6L31.4 13.5L33.3 14.7L35.1 16.2L36.8 18.1L38.1 20.2L39.0 22.7L39.5 25.4L39.5 28.1L38.9 30.9L37.7 33.6L36.0 36.0L33.9 38.1L31.3 39.7L28.5 40.7L25.5 41.0L22.5 40.7L19.7 40.0L17.1 38.8L14.8 37.1L12.9 35.1L11.4 32.8L10.4 30.3L9.9 27.8L9.9 27.8L11.3 29.9L13.0 31.7L14.9 33.1L16.8 34.2L18.9 35.0L21.0 35.4L23.0 35.5L25.0 35.4L27.0 35.0L28.8 34.3L30.5 33.3L32.1 32.1L33.3 30.5L34.3 28.8L35.0 27.0L35.4 25.0L35.4 23.0L35.0 21.0L34.3 19.2L33.3 17.5L32.1 15.9L30.5 14.7L28.8 13.7L27.0 13.0z"/><path fill="#fff3e2" d="M26.0 41.0L23.5 40.9L21.2 40.5L18.9 39.7L16.9 38.6L15.0 37.3L13.4 35.7L12.0 33.9L11.0 31.9L10.3 29.9L9.9 27.8L9.9 27.8L11.8 29.2L13.7 30.3L15.6 30.9L17.4 31.3L19.0 31.3L20.5 31.2L21.8 30.9L22.9 30.5L23.8 30.1L24.7 29.7L21.3 32.6L26.0 33.8L19.8 35.6L26.8 37.7L20.0 38.8z"/></g></svg>'; document.body.append(V); V.getBoundingClientRect(); };
  const sea = (p, alla) => { V.style.setProperty('--tomme', p); V.style.setProperty('--alla', alla); };
  const lase = () => { if (!V) return; clearTimeout(aeg); V.classList.remove('tombab', 'toob', 'valmis'); V.classList.add('lahkub'); sea(0, 0); tomme = 0; toob = false; };
  /** Kas siit võib tõmme alata: miski ei ole lahti ega alla keritud. */
  const sobib = t => {
    if (document.querySelector('dialog[open]') || t.closest('input[type=range], .sambad, .vasted, #kaart') || visualViewport?.scale > 1.01) return false;
    if (kaardil() ? !t.closest('.sisu, .otsi') : scrollY > 0) return false;
    for (let e = t; e && e !== document.body; e = e.parentElement) if (e.scrollTop > 0) return false; return true;
  };
  addEventListener('touchstart', e => { algus = !toob && e.touches.length === 1 && e.target.closest && sobib(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false } : null; if (!algus && tomme && !toob) lase(); }, { passive: true });
  addEventListener('touchmove', e => {
    if (toob) { if (e.cancelable) e.preventDefault(); return; } if (!algus) return;
    const dx = e.touches[0].clientX - algus.x, dy = e.touches[0].clientY - algus.y;
    if (!algus.on) { if (Math.hypot(dx, dy) < 7) { if (dy > Math.abs(dx) && e.cancelable) e.preventDefault(); return; } if (dy < Math.abs(dx) * 1.2 || !e.cancelable) { algus = null; return; } algus.on = true; kera(); V.classList.remove('lahkub'); V.classList.add('tombab'); }
    if (e.cancelable) e.preventDefault(); const d = Math.max(0, dy); tomme = Math.min(1, d / LAVI); sea(tomme, 175 * (1 - Math.exp(-d / 150))); V.classList.toggle('valmis', tomme === 1);
  }, { passive: false });
  addEventListener('touchcancel', () => { if (algus?.on) lase(); algus = null; });
  addEventListener('touchend', async () => {
    if (!algus?.on || toob) { algus = null; return; } algus = null; if (tomme < 1) return lase();
    toob = true; V.classList.replace('tombab', 'toob'); sea(1, kaardil() ? 156 : 100); const oota = ms => new Promise(r => setTimeout(r, ms));
    // Enne laadimist kontrollime, et võrk on olemas: muidu jääks lehe asemele brauseri vealeht
    const [ok] = await Promise.all([Promise.race([fetch(location.href, { cache: 'reload' }).then(r => r.ok, () => false), oota(9000).then(() => false)]), oota(600)]);
    if (ok) { aeg = setTimeout(lase, 12000); location.reload(); } else { lase(); if (typeof teade === 'function') teade('Could not refresh. Check your connection.'); }
  });
  addEventListener('pageshow', e => { if (e.persisted) lase(); });
}

// L-EST97 <-> WGS84 (Lamberti kooniline projektsioon, GRS80)
globalThis.LEST = (() => {
  const a = 6378137, f = 1 / 298.257222101, e = Math.sqrt(2 * f - f * f), R = Math.PI / 180, m = p => Math.cos(p) / Math.sqrt(1 - (e * Math.sin(p)) ** 2), t = p => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2);
  const p1 = 58 * R, p2 = (59 + 1 / 3) * R, p0 = 57.51755393055556 * R, n = Math.log(m(p1) / m(p2)) / Math.log(t(p1) / t(p2)), F = m(p1) / (n * t(p1) ** n), r0 = a * F * t(p0) ** n;
  return {
    ll(x, y) { const dx = x - 500000, dy = r0 - (y - 6375000), T = (Math.hypot(dx, dy) / (a * F)) ** (1 / n), o = Math.atan2(dx, dy); let p = Math.PI / 2 - 2 * Math.atan(T); for (let i = 0; i < 6; i++) p = Math.PI / 2 - 2 * Math.atan(T * ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)); return [o / n / R + 24, p / R]; },
    xy(lon, lat) { const r = a * F * t(lat * R) ** n, o = n * (lon - 24) * R; return [500000 + r * Math.sin(o), 6375000 + r0 - r * Math.cos(o)]; },
  };
})();

/** Laadija võimsus kilovattides. Pistik ilma võimsuseta: tavaline Type 2 annab kuni 22 kW, teiste kohta ei tea. */
const kwOn = r => r.kw || (r.p.length && r.p.every(p => p[0] === 'Type 2') ? 22 : 0);
/** Hind selles laadijas: { a: odavaim, b: kalleim, k: registreerimata kasutajale } eurot kWh kohta. Kui võimsust ei tea, siis kogu hinnakirja vahemik. */
function laadijaHind(hinnad, r, kw = kwOn(r)) {
  if (r.h && (r.v === 'Tesla' || !kw || kw > 50)) return { a: r.h[0], b: r.h[1] };
  const H = hinnad[r.v]; if (!H) return null; const R = kw ? [H.r.find(x => kw <= x[0])] : H.r;
  return { a: Math.min(...R.map(x => x[1])), b: Math.max(...R.map(x => x[2])), k: Math.max(...R.map(x => x[3])) };
}
// Telefoni Chrome'i jagamisnupp saadab lehe põhiaadressi, mitte aadressiriba: paneme avatud teema, koha või aasta ka sinna. Ilma külastaja vajutuseta jääb põhiaadress puhtaks (otsingumootorid)
{ const pohi = document.querySelector('link[rel=canonical]'), lingilt = !!location.hash; if (pohi) {
  pohi.dataset.leht = pohi.href; const sea = () => { const uus = pohi.dataset.leht + (lingilt || navigator.userActivation?.hasBeenActive !== false ? location.hash : ''); if (pohi.href !== uus) pohi.href = uus; };
  for (const k of ['pushState', 'replaceState']) { const enne = history[k]; history[k] = function (...a) { enne.apply(this, a); sea(); }; }
  for (const k of ['hashchange', 'popstate', 'click']) addEventListener(k, sea); sea();
} }
// Jagamise nupp ja pilt (yhis/jaga.js), laadib pärast lehe enda koodi
{ const s = document.currentScript?.src; if (s) addEventListener('load', () => document.head.append(Object.assign(document.createElement('script'), { src: s.replace(/alus(?=(\.en)?\.js)/, 'jaga') }))); }
/** Kas vajutati akna taha (mitte akna enda servale)? */
const aknaTaga = (d, e) => { const r = d.getBoundingClientRect(); return e.target === d && e.detail > 0 && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
/* „Hea teada“ lehe lõpus: iga küsimus on omaette rida, vajutus avab vastuse, esimene on kohe lahti. Allikad on viimane rida. Ilma skriptita on kõik vastused näha. */
const HEAIKOON = { arv: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/>', aeg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', allikas: '<ellipse cx="12" cy="6" rx="7.500" ry="3"/><path d="M4.500 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>', pilt: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', telefon: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>', tapne: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4"/>', kes: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.7-4 3.700-6 7.500-6s6.800 2 7.500 6"/>', miks: '<path d="M8.500 9a3.500 3.500 0 1 1 5.300 3c-1.200.7-1.800 1.400-1.800 2.800M12 18.800h.01"/>', info: '<path d="M12 10.800v7M12 6.300h.01" stroke-width="2.700"/>' };
const HEALIIK = [['kes', /^(Kes|Keda|Kelle|Kellel|Who|Whose)\b/i], ['telefon', /telefon|phone/i], ['tapne', /täpne|täpsed|täpselt|accurate|exact|precise/i], ['arv', /arvuta|arvesta|arvesse|loeme|loeti|lugesime|hindasime|mõõda|calculat|work(ed)? .*out|(did|do|does) (we|the \w+) (count|measure|include|estimate)|estimate|take .*into account|based on/i], ['aeg', /värske|^Millal|aasta|ajast|\baja\b|ajal\b|sageli|up to date|fresh|recent|how old|^When|\byears?\b|\b[12]\d{3}\b|period|how often/i], ['allikas', /^Kust|allika|^Where (do|does|is|are|did)|source|come from|how do we know/i], ['pilt', /pil[td]|kaar[td]|täpi|täpp|näitavad|näitab|picture|map\b|\bdots?\b|\bshows?\b|drawing/i], ['miks', /^(Miks|Aga|Kas|Why|But|And|Is|Are|Can|Do|Does|Did|Has|Have|Will|Was|Were|What about)\b/i]];
const heaIkoon = l => `<i aria-hidden="true"><svg viewBox="0 0 24 24">${HEAIKOON[l]}</svg></i>`;
const seaSelgitused = dl => { [...dl.children].forEach((r, n) => { const [dt, dd] = r.children, t = dt.textContent, on = !n, b = document.createElement('button'), s = document.createElement('div'); if (!dd || dt.querySelector('button')) return;
  dd.id ||= `${dl.id || 'hea'}-${n}`; b.type = 'button'; b.setAttribute('aria-expanded', on); b.setAttribute('aria-controls', dd.id); b.innerHTML = `${heaIkoon(HEALIIK.find(q => q[1].test(t))?.[0] || 'info')}<span>${dt.innerHTML}</span>`; dt.replaceChildren(b); s.append(...dd.childNodes); dd.append(s); r.classList.toggle('lahti', on); b.onclick = () => b.setAttribute('aria-expanded', r.classList.toggle('lahti')); }); };
for (const a of document.querySelectorAll('.fakt.mut > .allikad')) { const k = a.parentElement, h = document.createElement('h2'), P = [...k.children].filter(e => e.tagName === 'P'); k.classList.add('hea'); h.textContent = 'Good to know'; k.prepend(h); a.firstElementChild.innerHTML = `${heaIkoon('allikas')}<span>${a.firstElementChild.innerHTML}</span>`;
  if (P.length) { const d = document.createElement('div'); d.className = 'heajutt'; P[0].before(d); d.innerHTML = heaIkoon('info'); const s = document.createElement('div'); s.append(...P); d.append(s); } for (const dl of k.querySelectorAll('.selgitus')) seaSelgitused(dl); }
// Uuenemise märgi ajad (yhis/uueneb.js), kui lehel on nupp #uueneb
{ const s = document.currentScript?.src; if (s && $('uueneb')) addEventListener('load', () => document.head.append(Object.assign(document.createElement('script'), { src: s.replace(/alus(?=(\.en)?\.js)/, 'uueneb') }))); }
// Lemmiku täht lehe päises (yhis/lemmik.js). Avaandmete esilehel on see eraldi skript
{ const s = document.currentScript?.src; if (s && !document.body.classList.contains('ava')) document.head.append(Object.assign(document.createElement('script'), { src: s.replace(/alus(?=(\.en)?\.js)/, 'lemmik') })); }

/* Kaks kuni viis valikunuppu ei jäta viimast nuppu üksi teise ritta: kui nupud ei mahu ritta ka kitsamalt, siis on need kahes veerus (paaritu arvu korral on esimene kogu laiuses). */
{ const NUPUREAD = '.kiibid:not(.tihe, .read, .asjad)', laiused = new WeakMap(); let kaadris = false;
  const read = g => new Set([...g.children].map(e => e.offsetTop)).size;
  const sea = g => { const B = [...g.children]; g.classList.remove('kitsad', 'veerus'); if (B.length < 2 || B.length > 5 || !g.offsetWidth || B.some(e => !e.offsetWidth) || getComputedStyle(g).flexWrap !== 'wrap') return;
    if (read(g) < 2 || B.at(-1).offsetTop === B.at(-2).offsetTop) return; g.classList.add('kitsad'); if (read(g) < 2) return; g.classList.remove('kitsad'); if ('read' in g.dataset || B.every(e => e.hasAttribute('aria-pressed'))) g.classList.add('veerus'); }; // näidiskohtade nupud jäävad muidu nii, nagu on
  const jalgi = new ResizeObserver(L => { for (const { target: g } of L) if (laiused.get(g) !== g.offsetWidth) { laiused.set(g, g.offsetWidth); sea(g); } });
  const otsi = () => { kaadris = false; for (const g of document.querySelectorAll(NUPUREAD)) if (laiused.has(g)) { if (g._nuppe !== g.textContent) { g._nuppe = g.textContent; sea(g); } } else { g._nuppe = g.textContent; laiused.set(g, g.offsetWidth); sea(g); jalgi.observe(g); } };
  new MutationObserver(() => { if (!kaadris) { kaadris = true; queueMicrotask(otsi); } }).observe(document.body, { childList: true, subtree: true }); otsi(); document.fonts?.ready.then(() => { for (const g of document.querySelectorAll(NUPUREAD)) sea(g); });
}
/** Nupp võrdluse lehele: `mis` on lingi osa, näiteks „vald=Rae vald“. Kui teist ei ole antud, siis avaneb seal kohe valik. */
const vordleNupp = (mis, tekst) => `<a class="nupp vaikne vordlenupp" href="../vordle/${document.documentElement.lang === 'en' ? 'en.html' : ''}#${mis.split(/([=,])/).map(t => /^[=,]$/.test(t) ? t : encodeURIComponent(t)).join('')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="16" rx="1.5"/><rect x="14" y="10" width="6" height="10" rx="1.5"/></svg>${tekst}</a>`;
