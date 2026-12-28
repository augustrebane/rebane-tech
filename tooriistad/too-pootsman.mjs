/* Teeb Google'iga avatava lehe /pootsman/ :  VOTME_FAIL=/privaatne/voti.txt node tooriistad/too-pootsman.mjs /tee/kaust-kus-on-index.html
   Repo on avalik, seepärast läheb siia ainult krüptitud pakk (pootsman/leht.bin): leht ja pildid koos, AES-256-GCM. Iga kord tehakse uus juhuslik võti ja omaniku link, mis kirjutatakse faili VOTME_FAIL väljaspool repot.
   Omanik avab lingi töölaual üks kord, siis läheb võti tema andmebaasi. Võtit, linki ega lahtist lehte ära siia kunagi pane. Pakk: 16 B vaba, iv 12 B, krüptitud [päise pikkus 4 B][päis JSON][index.html][pildid]. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const kust = process.argv[2], votmeFail = process.env.VOTME_FAIL, juur = fileURLToPath(new URL('..', import.meta.url));
if (!kust || !votmeFail || resolve(votmeFail).startsWith(resolve(juur))) { console.error('Vaja on lehe kausta ja muutujat VOTME_FAIL (fail väljaspool seda repot)'); process.exit(1); }
let html = readFileSync(kust + '/index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n?/g, '');
if (!/<meta name="robots" content="noindex">/.test(html)) html = html.replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
const enne = html.split("t.src='14/'+t.f").length - 1; if (enne !== 1) throw new Error('Piltide laadimise koht lehel on muutunud: ' + enne);
html = html.replace("t.src='14/'+t.f", 't.src=window.PILDID[t.f]').replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
const pildid = readdirSync(kust + '/14').filter(f => html.includes(f)), failid = pildid.map(f => readFileSync(`${kust}/14/${f}`));
const puudu = [...html.matchAll(/["'/]([\w.-]+\.webp)/g)].map(m => m[1]).filter(f => !pildid.includes(f)); if (puudu.length) throw new Error('Puudub pilt: ' + puudu);
const h = Buffer.from(html), pais = Buffer.from(JSON.stringify({ html: h.length, pildid: pildid.map((f, i) => [f, failid[i].length]) })), n = Buffer.alloc(4); n.writeUInt32LE(pais.length);
const raw = crypto.getRandomValues(new Uint8Array(32)), vaba = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const kinni = Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), Buffer.concat([n, pais, h, ...failid])));
writeFileSync(juur + 'pootsman/leht.bin', Buffer.concat([vaba, iv, kinni])); writeFileSync(votmeFail, `https://rebane.tech/projektid/#yhenda=pootsman.${Buffer.from(raw).toString('base64url')}\n`, { mode: 0o600 });
console.log(`pootsman/leht.bin: ${Math.round((kinni.length + 28) / 1024)} KB, ${pildid.length} pilti; omaniku link on failis ${votmeFail}`);
