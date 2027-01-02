/** Kas Google saab lehe pealkirja tervenisti näidata, kas pealkiri ja kirjeldus on igal lehel omad ja kas leht on kaardifailis. Samad piirid on halduse lehel „SEO“ (haldus/seo.js). */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const JUUR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), AVA = path.join(JUUR, 'eestiavaandmed'), kaart = fs.readFileSync(path.join(JUUR, 'sitemap.xml'), 'utf8'), lihtne = t => t.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim(), P = [], OLEMAS = new Map();
for (const k of ['', 'eestiavaandmed/', ...fs.readdirSync(AVA).filter(d => fs.existsSync(path.join(AVA, d, 'en.html'))).map(d => `eestiavaandmed/${d}/`)]) for (const f of ['index.html', 'en.html']) {
  const t = fs.readFileSync(path.join(JUUR, k, f), 'utf8'); if (/name="robots" content="[^"]*noindex/.test(t)) continue;
  const nimi = lihtne(t.match(/<title>([\s\S]*?)<\/title>/)?.[1] || ''), kir = lihtne(t.match(/name="description" content="([^"]*)"/)?.[1] || ''), tee = k + (f === 'en.html' ? f : '');
  if (nimi.length < 20 || nimi.length > 65) P.push(`/${tee}: pealkirjas on ${nimi.length} märki`); if (kir.length < 60 || kir.length > 165) P.push(`/${tee}: kirjelduses on ${kir.length} märki`);
  for (const [mis, t] of [['pealkiri', nimi], ['kirjeldus', kir]]) { const v = mis + t; if (OLEMAS.has(v)) P.push(`/${tee}: sama ${mis} on ka lehel /${OLEMAS.get(v)}`); else OLEMAS.set(v, tee); }
  if (!kaart.includes(`<loc>https://rebane.tech/${tee}</loc>`)) P.push(`/${tee}: puudub failist sitemap.xml, käivita menyy.py`);
}
console.log(P.length ? 'LEITAVUS:\n' + P.join('\n') : 'Leitavus: pealkirjad, kirjeldused ja kaardifail on korras.');
