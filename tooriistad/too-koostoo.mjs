/* Teeb Google'iga avatava lehe /koostoo/ :  VOTME_FAIL=/privaatne/voti.txt node tooriistad/too-koostoo.mjs <allikakaust> <leht.bin>
   Repo on avalik, seepärast läheb siia ainult krüptitud pakk: leht (stiilid ja koodid sees) ja andmefailid koos, AES-256-GCM. Iga kord tehakse uus juhuslik võti ja omaniku link, mis kirjutatakse faili VOTME_FAIL väljaspool repot.
   Omanik avab lingi töölaual üks kord, siis läheb võti tema andmebaasi. Võtit, linki ega lahtist lehte ära siia kunagi pane. Pakk: 16 B vaba, iv 12 B, krüptitud [päise pikkus 4 B][päis JSON][index.html][andmefailid]. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const [kust, kuhu] = process.argv.slice(2), votmeFail = process.env.VOTME_FAIL, juur = fileURLToPath(new URL('..', import.meta.url));
if (!kuhu || !votmeFail || resolve(votmeFail).startsWith(resolve(juur))) { console.error('Vaja on allikakausta, väljundfaili ja muutujat VOTME_FAIL (fail väljaspool seda repot)'); process.exit(1); }
const loe = f => readFileSync(`${kust}/${f}`, 'utf8'); let html = loe('index.html');
html = html.replace(/<link rel="stylesheet" href="(\w[\w/-]*\.css)">/g, (_, f) => `<style>\n${loe(f)}</style>`).replace(/<script src="(\w[\w/-]*\.js)"><\/script>/g, (_, f) => `<script>\n${loe(f).replace(/<\/script/gi, '<\\/script')}\n</script>`);
const jaanud = html.replace(/<(script|style)>[\s\S]*?<\/\1>/g, '').match(/(?:src|href)="(?!\/|https:|#|data:)[^"]*"/g); if (jaanud) throw new Error('Fail jäi lehe sisse panemata: ' + jaanud);
const nimed = readdirSync(kust + '/andmed'), failid = nimed.map(f => readFileSync(`${kust}/andmed/${f}`)), h = Buffer.from(html), pais = Buffer.from(JSON.stringify({ html: h.length, failid: nimed.map((f, i) => [f, failid[i].length]) })), n = Buffer.alloc(4); n.writeUInt32LE(pais.length);
const raw = crypto.getRandomValues(new Uint8Array(32)), vaba = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const kinni = Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), Buffer.concat([n, pais, h, ...failid])));
writeFileSync(kuhu, Buffer.concat([vaba, iv, kinni])); writeFileSync(votmeFail, `https://rebane.tech/projektid/#yhenda=koostoo.${Buffer.from(raw).toString('base64url')}\n`, { mode: 0o600 });
console.log(`${kuhu}: ${Math.round((kinni.length + 28) / 1024)} KB, ${nimed.length} andmefaili; omaniku link on failis ${votmeFail}`);
