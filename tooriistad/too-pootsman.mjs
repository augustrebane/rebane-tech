/* Teeb parooliga lehe /pootsman/ :  POOTSMAN_PAROOL='…' node tooriistad/too-pootsman.mjs /tee/kaust-kus-on-index.html
   Repo on avalik, seepärast läheb siia ainult krüptitud pakk (pootsman/leht.bin): leht ja pildid koos, AES-256-GCM, võti paroolist (PBKDF2-SHA-256).
   Sool jääb samaks, siis jääb sama parooliga ka võti samaks ja Google'iga antud load töötavad edasi. Parooli vahetades (UUS_SOOL=1) tuleb leht töölaual uuesti ühendada.
   Parooli ega lahtist lehte ära siia kunagi pane. Pakk: sool 16 B, iv 12 B, krüptitud [päise pikkus 4 B][päis JSON][index.html][pildid]. */
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const KORDI = 1000000, kust = process.argv[2], parool = (process.env.POOTSMAN_PAROOL || '').trim().toLowerCase().replace(/[\s-]+/g, '-');
if (!kust || parool.length < 16) { console.error('Vaja on lehe kausta ja muutujat POOTSMAN_PAROOL (vähemalt 16 märki, sest krüptitud fail on avalik)'); process.exit(1); }
let html = readFileSync(kust + '/index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n?/g, '');
if (!/<meta name="robots" content="noindex">/.test(html)) html = html.replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
const enne = html.split("t.src='14/'+t.f").length - 1; if (enne !== 1) throw new Error('Piltide laadimise koht lehel on muutunud: ' + enne);
html = html.replace("t.src='14/'+t.f", 't.src=window.PILDID[t.f]').replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
const pildid = readdirSync(kust + '/14').filter(f => html.includes(f)), failid = pildid.map(f => readFileSync(`${kust}/14/${f}`));
const puudu = [...html.matchAll(/["'/]([\w.-]+\.webp)/g)].map(m => m[1]).filter(f => !pildid.includes(f)); if (puudu.length) throw new Error('Puudub pilt: ' + puudu);
const h = Buffer.from(html), pais = Buffer.from(JSON.stringify({ html: h.length, pildid: pildid.map((f, i) => [f, failid[i].length]) })), n = Buffer.alloc(4); n.writeUInt32LE(pais.length);
const siht = fileURLToPath(new URL('../pootsman/leht.bin', import.meta.url)), sool = existsSync(siht) && !process.env.UUS_SOOL ? readFileSync(siht).subarray(0, 16) : crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), alus = await crypto.subtle.importKey('raw', Buffer.from(parool), 'PBKDF2', false, ['deriveKey']);
const voti = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sool, iterations: KORDI }, alus, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const kinni = Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, voti, Buffer.concat([n, pais, h, ...failid])));
writeFileSync(siht, Buffer.concat([sool, iv, kinni])); console.log(`pootsman/leht.bin: ${Math.round((kinni.length + 28) / 1024)} KB, ${pildid.length} pilti`);
