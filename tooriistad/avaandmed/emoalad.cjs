#!/usr/bin/env node
// EMO lehe alad: millisesse EMO-sse jõuab igast Eesti kohast autoga kõige kiiremini. Kirjutab eestiavaandmed/emo/alad.json. Käivita pärast teed.py-d ja siis, kui EMO-de nimekiri muutub:
//   node tooriistad/avaandmed/emoalad.cjs > ruudud.json && python3 -B tooriistad/avaandmed/emoalad.py ruudud.json
const fs = require('fs'), path = require('path'), AVA = path.join(__dirname, '../../eestiavaandmed'), loe = f => fs.readFileSync(path.join(AVA, f));
global.document = { currentScript: { src: 'https://naide/yhis/teed.js' } }; global.fetch = async () => ({ ok: true, arrayBuffer: async () => { const b = loe('yhis/teed.bin'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
const Teed = new Function(loe('yhis/teed.js') + ';return Teed')();
(async () => {
  await Teed.lae(); const H = JSON.parse(loe('andmed/emo.json')).read.filter(h => h[3]), S = H.map(h => Teed.siit({ x: h[1], y: h[2] })), SAMM = 1500, X0 = 366500, Y0 = 6377500, W = 251, K = 166, V = S.map(() => []);
  for (let j = 0; j < K; j++) for (let i = 0; i < W; i++) { const p = { x: X0 + i * SAMM, y: Y0 + j * SAMM }; S.forEach((s, h) => { const r = s.kuhu(p); V[h].push(r ? Math.round(r.min * 10) / 10 : null); }); }
  console.log(JSON.stringify({ x: X0, y: Y0, samm: SAMM, w: W, k: K, nimed: H.map(h => h[0]), v: V }));
})();
