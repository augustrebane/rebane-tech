// Teeb eestikeelsetest lehtedest ingliskeelsed: <leht>/en.html ja <leht>/leht.en.js. Neid faile käsitsi ei muudeta.
// Kasutus: node tooriistad/inglise/tee.mjs   (acorn on vajalik: npm-i globaalne pakett või ACORN=tee/kaustani)
// sonastik.txt: lõigud, mis kehtivad igal pool. erandid.mjs: ühe faili asendused, kus inglise sõnajärg on teine.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { ERANDID } from './erandid.mjs';
const siin = path.dirname(fileURLToPath(import.meta.url)), juur = path.join(siin, '../..'), nouda = createRequire(import.meta.url);
const acorn = nouda(process.env.ACORN || '/opt/node-tools/node_modules/acorn');
const SONAD = new Map(), kasutatud = new Set(), puudu = [];
for (const r of fs.readFileSync(path.join(siin, 'sonastik.txt'), 'utf8').split('\n')) { if (!r || r.startsWith('# ')) continue; const i = r.indexOf(' => '); if (i < 0) throw Error('Vigane rida: ' + r); const a = r.slice(0, i), b = r.slice(i + 4); if (SONAD.has(a) && SONAD.get(a) !== b) throw Error('Kaks tõlget: ' + a); SONAD.set(a, b); }
const AVA = path.join(juur, 'eestiavaandmed'), LEHED = fs.readdirSync(AVA).filter(d => fs.existsSync(path.join(AVA, d, 'index.html')));
/** Sõnad, mis on koodis ka nimed (kihid, failid): neid tõlgime ainult valiku „? :" sees. */
const KOODISONA = new Set(['ruut', 'vargus', 'liik', 'kool', 'kodu', 'saar', 'udu', 'lumes']), VALIK = { type: 'Valik' };
/** Eesti keele moodi lõik, mida sõnastikus ei ole. Ühesõnalised väiketähelised lõigud on enamasti koodinimed. */
const SAMA = new RegExp('^(In English|' + fs.readFileSync(path.join(siin, 'samad.txt'), 'utf8').trim().split('\n').join('|') + ')$');
const kahtlane = t => !SAMA.test(t) && !/^(highway|precision|matrix)|gl_FragColor|^\\.02\)/.test(t) && ( /[õäöüÕÄÖÜ]/.test(t) || /[a-z]{2,} [a-z]{2,}/.test(t) && !/[=(){};]|^[MmLl][\d.]/.test(t) || /^[A-Z][a-z]{2,}/.test(t));

function loigud(src, f) {
  const L = [], osa = (p, t) => { const l = t.match(/^\s*/)[0].length, s = t.trim(); if (s && /[a-zõäöü]{2}/i.test(s)) L.push([p + l, s]); };
  const js = (kood, off) => {
    const lisa = (a, b) => { const t = kood.slice(a, b); let i = 0; for (const m of [...t.matchAll(/<[^>]*(>|$)/g), { index: t.length, 0: '' }]) { if (m.index > i) osa(off + a + i, t.slice(i, m.index)); for (const x of (m[0] || '').matchAll(/(title|aria-label|placeholder|alt)="([^"]*)/g)) osa(off + a + m.index + x.index + x[1].length + 2, x[2]); i = m.index + m[0].length; } };
    const KOOD = /^(\$|getElementById|querySelector|querySelectorAll|getItem|setItem|removeItem|matches|closest|setAttribute|getAttribute|addEventListener|createElement|andmed|toggle|add|remove|contains|setFilter|getSource|getLayer|setPaintProperty|setLayoutProperty|getEntriesByType|RegExp|kerima)$/, olek = n => n.type === 'AssignmentExpression' && n.left.object?.property?.name === 'dataset'; // kood, mitte tekst
    const k = (n, v) => {
      if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => k(x, v)); if (olek(n)) return;
      if (n.type === 'Literal' && typeof n.value === 'string') { const kutse = v?.type === 'CallExpression' && v.callee !== n && (v.callee.name || v.callee.property?.name); if (n.value !== 'border-box' && !(kutse && KOOD.test(kutse) && !(kutse === 'setAttribute' && v.arguments[1] === n && v.arguments[0].value === 'aria-label')) && !(v?.type === 'Property' && v.key === n) && !(v?.type === 'BinaryExpression' && /^([!=]=|in$)/.test(v.operator)) && v?.type !== 'MemberExpression' && !(v?.type === 'AssignmentExpression' && v.left.property?.name === 'className') && !(/^[a-z]+$/.test(n.value) && KOODISONA.has(n.value) && v !== VALIK)) lisa(n.start + 1, n.end - 1); }
      else if (n.type === 'TemplateLiteral') n.quasis.forEach(q => lisa(q.start, q.end));
      for (const x in n) if (x !== 'type') k(n[x], n.type === 'ConditionalExpression' || n.type === 'LogicalExpression' ? VALIK : n);
    };
    k(acorn.parse(kood, { ecmaVersion: 'latest', allowAwaitOutsideFunction: true }));
  };
  if (f.endsWith('.js')) js(src, 0);
  else {
    let i = 0, m; const re = /<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>|<[^>]+>/g;
    while ((m = re.exec(src))) {
      if (m.index > i) osa(i, src.slice(i, m.index));
      if (m[2]?.trim()) { if (!/ld\+json/.test(m[1])) js(m[2], m.index + m[0].indexOf('>') + 1); }
      else for (const x of m[0].match(/^<svg/) ? [...m[0].slice(0, m[0].indexOf('>')).matchAll(/ (aria-label)="([^"]*)/g)] : /^<(style|script|!)/.test(m[0]) ? [] : m[0].matchAll(/ (title|aria-label|placeholder|alt|content|label|data-mang)="([^"]*)/g)) if (x[1] !== 'content' || /(description|title|image:alt)"/.test(m[0])) osa(m.index + x.index + x[1].length + 3, x[2]);
      i = m.index + m[0].length;
    }
  }
  return L.sort((a, b) => a[0] - b[0]);
}
/** Pikk lõik, mille laused on sõnastikus eraldi (privaatsuse tekstid). */
function laused(t) {
  const O = []; while (t) { let k = t.length; for (;;) { const a = t.slice(0, k); if (SONAD.has(a)) { O.push(SONAD.get(a)); kasutatud.add(a); t = t.slice(k).trimStart(); break; } k = k < 3 ? -1 : t.lastIndexOf('. ', k - 2); if (k < 1) return; k++; } }
  return O.join(' ');
}
function tolgi(fail) {
  const nimi = path.relative(juur, fail); let src = fs.readFileSync(fail, 'utf8'); const KAITSE = [], KOOD = new Set((ERANDID[nimi] || []).filter(q => q[0] === q[1]).map(q => q[1])); // sama mõlemal pool: kood, mida ei tõlgita
  for (const [a, b] of ERANDID[nimi] || []) { const n = src.split(a).length - 1; if (n !== 1) throw Error(`${nimi}: erand sobib ${n} korda: ${a}`); src = src.replace(a, () => b); KAITSE.push(b); }
  const kaitstud = KAITSE.map(b => { const i = src.indexOf(b); return [i, i + b.length, KOOD.has(b)]; }).filter(q => q[0] >= 0 && q[1] > q[0]);
  let uus = '', i = 0; const varjundus = nimi.endsWith('.js');
  for (const [p, t] of loigud(src, fail)) {
    if (p < i || kaitstud.some(([a, b, kood]) => kood && p >= a && p < b)) continue; let e = SONAD.get(t) ?? laused(t); if (e === undefined) { if ((kahtlane(t) || /^eestiavaandmed.*\.html$/.test(nimi) && /[a-zõäöü]{3}/.test(t) && !SAMA.test(t)) && !kaitstud.some(([a, b]) => p >= a && p < b)) puudu.push(nimi + ': ' + t); continue; }
    SONAD.has(t) && kasutatud.add(t); const j = src[p - 1], sulg = src[p + t.length]; if (j === "'" && sulg === "'" || varjundus && e.includes("'") && uuringSulg(src, p) === "'") e = e.replace(/'/g, "\\'"); uus += src.slice(i, p) + e; i = p + t.length;
  }
  uus += src.slice(i);
  return lingid(uus, nimi);
}
/** Mis jutumärgi sees see koht on: kaitseb inglise ülakoma eest. */
const uuringSulg = (s, p) => { for (let i = p - 1; i >= 0 && s[i] !== '\n'; i--) if ("'`\"".includes(s[i]) && s[i - 1] !== '\\') return s[i]; return ''; };
function lingid(s, nimi) {
  const S = LEHED.join('|'); s = s.replaceAll("'et-EE'", "'en-GB'").replaceAll('"et-EE"', '"en-GB"');
  if (nimi === 'index.html') s = s.replace(/href="eestiavaandmed\/(kodu\/)?"/g, 'href="eestiavaandmed/$1en.html"');
  else s = s.replace(new RegExp(`(["'\`])((?:\\.\\./)?(?:${S})/)(?=["'\`#])`, 'g'), '$1$2en.html').replace(/href="\.\.\/(#\w+)?"/g, 'href="../en.html$1"').replace(/href="\/"/g, 'href="/en.html"').replace(/href="\/eestiavaandmed\/"/g, 'href="/eestiavaandmed/en.html"');
  s = s.replaceAll('../${s}/#', '../${s}/en.html#').replaceAll('data-keel href="en.html" hreflang="en" lang="en" title="In English">EN<', 'data-keel href="./" hreflang="et" lang="et" title="Eesti keeles">ET<');
  return s.replace(/(src="(?:\.\.\/)?(?:(?:yhis|oo)\/)?)(alus|kaart|jaga|ehitus|kohad|vaataja|viki|inimesed|vallad|soiduplaan|tervis|jarjesta|leht|kihid|taevas|tuled|aastad|hind|tana|otsing|latid|riigid|valimine|rmk|rada|teed|selgus|ringi|mang|tabel|mets|pilt|uueneb|otse|otsekast|kumb|lemmikerakond|minu|lemmik|sojad|sojakohad|ajalava)\.js/g, '$1$2.en.js');
}
const LINK = /(<link rel="alternate" hreflang="[^>]*>)+\n?/g;
/** Otsimootorile: mis leht see on ja mille all ta on. Võtab kõik lehe enda pealkirjast ja kirjeldusest. */
const LD = /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@graph"[\s\S]*?<\/script>\n?/;
function ld(s, en) {
  const v = re => (s.match(re)?.[1] || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), url = v(/<link rel="canonical" href="([^"]*)"/), kodu = 'https://rebane.tech/', l = en ? 'en.html' : '', nimi = v(/property="og:title" content="([^"]*)"/), loend = url === kodu + 'eestiavaandmed/' + l;
  const puru = [['rebane.tech', kodu + l], [en ? 'Estonian open data' : 'Eesti avaandmed', kodu + 'eestiavaandmed/' + l], ...(loend ? [] : [[nimi, url]])];
  const lk = { '@type': loend ? 'CollectionPage' : 'WebPage', '@id': url, url, name: nimi, description: v(/name="description" content="([^"]*)"/), inLanguage: en ? 'en' : 'et', isPartOf: { '@type': 'WebSite', name: 'rebane.tech', url: kodu + l }, image: v(/property="og:image" content="([^"]*)"/), copyrightHolder: { '@type': 'Person', name: 'August Rebane' } };
  if (loend) lk.mainEntity = { '@type': 'ItemList', itemListElement: [...s.matchAll(/<a href="(\w+)\/" class="[^>]*>[\s\S]*?<h3>(.*?)<\/h3>/g)].map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m[2].replace(/<[^>]*>|&shy;/g, '').replace(/&nbsp;/g, ' '), url: `${kodu}eestiavaandmed/${m[1]}/${l}` })) };
  const g = { '@context': 'https://schema.org', '@graph': [lk, { '@type': 'BreadcrumbList', itemListElement: puru.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] };
  return s.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(g).replace(/</g, '\\u003c')}</script>\n</head>`);
}
/** Mõlemas keeles kirjas, et sama leht on ka teises keeles; keele nupp viib sama koha juurde. */
function leht(fail) {
  const kaust = path.dirname(fail), tee = path.relative(juur, kaust).replace(/\\/g, '/'), url = 'https://rebane.tech/' + (tee ? tee + '/' : '');
  const alt = `<link rel="alternate" hreflang="et" href="${url}"><link rel="alternate" hreflang="en" href="${url}en.html"><link rel="alternate" hreflang="x-default" href="${url}">\n`;
  let et = fs.readFileSync(fail, 'utf8').replace(LINK, ''); if (!et.includes('data-keel')) console.warn('Keele nuppu ei ole: ' + tee);
  et = et.replace(LD, ''); et = et.replace(/(<link rel="canonical"[^>]*>\n?)/, (x) => x.trimEnd() + '\n' + alt); fs.writeFileSync(fail, et); // struktuurandmed lisame lõpus, et neid ei tõlgitaks
  let en = tolgi(fail).replace('<html lang="et"', '<html lang="en"').replace('content="et_EE"', 'content="en_GB"').replace(`<link rel="canonical" href="${url}">`, `<link rel="canonical" href="${url}en.html">`).replace(`property="og:url" content="${url}"`, `property="og:url" content="${url}en.html"`);
  if (tee) en = en.replace(/\/jagamine\.jpg(\?v=\d+)?"/g, '/jagamine.en.jpg$1"');
  if (tee) { fs.writeFileSync(fail, ld(et)); en = ld(en, true); }
  fs.writeFileSync(path.join(kaust, 'en.html'), en.replace('<!doctype html>', '<!doctype html>\n<!-- Selle faili teeb tooriistad/inglise/tee.mjs; muuda faili index.html ja sõnastikku. -->'));
}
const js = f => fs.writeFileSync(f.replace(/\.js$/, '.en.js'), '// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.\n' + tolgi(f));
leht(path.join(juur, 'index.html')); leht(path.join(AVA, 'index.html')); js(path.join(AVA, 'tana.js')); js(path.join(AVA, 'otsekast.js')); js(path.join(AVA, 'jarjesta.js')); js(path.join(AVA, 'kumb.js'));
for (const f of ['alus', 'kaart', 'jaga', 'ehitus', 'kohad', 'vaataja', 'viki', 'inimesed', 'vallad', 'soiduplaan', 'tervis', 'riigid', 'valimine', 'otse', 'lemmik', 'lemmikerakond', 'minu', 'uueneb', 'rmk', 'rada', 'teed', 'selgus', 'ringi', 'mang', 'tabel', 'mets', 'sojad', 'sojakohad', 'ajalava']) if (fs.existsSync(path.join(AVA, 'yhis', f + '.js'))) js(path.join(AVA, 'yhis', f + '.js'));
for (const d of LEHED) { leht(path.join(AVA, d, 'index.html')); for (const f of ['leht', 'kihid', 'taevas', 'tuled', 'aastad', 'hind', 'otsing', 'latid', 'pilt']) if (fs.existsSync(path.join(AVA, d, f + '.js'))) js(path.join(AVA, d, f + '.js')); }
if (process.env.PUUDU) fs.writeFileSync(process.env.PUUDU, JSON.stringify([...new Set(puudu)]));
const vaba = [...SONAD.keys()].filter(k => !kasutatud.has(k)); if (process.argv.includes('-v')) console.log('KASUTAMATA\n' + vaba.join('\n'));
console.log(`Tõlgitud ${LEHED.length + 2} lehte, ${kasutatud.size} lõiku, kasutamata ${vaba.length}.` + (puudu.length ? `\nTÕLKETA ${puudu.length}:\n` + [...new Set(puudu)].map(t => t.slice(0, 200)).join('\n') : '')); if (puudu.length) process.exitCode = 1;
if (!puudu.length) await import('../versioonid.mjs'); // failide tunnused kõige lõpus, kui kõik failid on valmis
if (!puudu.length) await import('../avaandmed/leitavus.mjs'); // hoiatab, kui Google'i jaoks on midagi puudu
