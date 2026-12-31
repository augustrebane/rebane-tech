// Avaandmete esilehe plaadi „Kõik lehed" pilt: iga teema lehed väikeste kaldus kaartidena teema enda värvis. Käivita: node tooriistad/avaandmed/koikpilt.cjs
// Teeb faili eestiavaandmed/yhis/koik.webp lehtede enda piltidest (pilt.webp või pilt.svg), nii et uued pildid tulevad järgmisel käivitamisel kaasa
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AVA = path.join(__dirname, '../../eestiavaandmed');
const V = { kodu: '#c8452f', tervis: '#b3223c', ajalugu: '#9a6a1c', taevas: '#1c7a5a', loodus: '#2468b8', toit: '#66761a', kultuur: '#9c2f82', inimesed: '#b04a72', abi: '#a67300', riik: '#3b628f', toompea: '#6a55a8', energia: '#3d8428', maailm: '#0f7d8f', liikumine: '#b85a12', raha: '#5b4bc4' };
// Read ülalt alla [leht, teema]: iga kaart on oma teema värvi nagu plaadid selle kõrval, ühesugused värvid ei ole kõrvuti
const READ = [[['meri', 'loodus'], ['oopaev', 'liikumine'], ['virmalised', 'taevas'], ['eluiga', 'tervis'], ['rahvastik', 'raha']], [['moisad', 'ajalugu'], ['palgakodu', 'raha'], ['veri', 'tervis'], ['laevad', 'loodus'], ['bussiga', 'liikumine']], [['kosmos', 'taevas'], ['kodu', 'kodu'], ['seened', 'toit'], ['laulupeod', 'kultuur'], ['majad', 'kodu']], [['emo', 'tervis'], ['kino', 'kultuur'], ['talud', 'toit'], ['oopaev', 'liikumine'], ['nimed', 'ajalugu']]];
(async () => {
  const pilt = k => { const t = ['webp', 'svg'].find(x => fs.existsSync(path.join(AVA, k, 'pilt.' + x))); return `data:image/${t === 'svg' ? 'svg+xml' : t};base64,${fs.readFileSync(path.join(AVA, k, 'pilt.' + t)).toString('base64')}`; };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1 });
  await p.setContent(`<style>body{margin:0;width:640px;height:640px;overflow:hidden;background:#1c2350}div{position:absolute;left:-190px;top:-96px;display:grid;gap:20px;rotate:-10deg;transform-origin:50% 30%}p{display:flex;gap:20px;margin:0}p:nth-child(even){translate:-104px 0}span{display:block;width:196px;height:172px;overflow:hidden;border-radius:30px;box-shadow:0 10px 20px rgba(4,6,30,.45),inset 0 0 0 2px rgba(255,255,255,.2)}img{width:100%;height:100%;object-fit:cover;object-position:50% 35%;opacity:.42}</style><div>${READ.map(r => `<p>${r.map(([k, t]) => `<span style="background:${V[t]}"><img src="${pilt(k)}"></span>`).join('')}</p>`).join('')}</div>`);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  const url = await p.evaluate(async png => { const i = new Image(); i.src = png; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(i, 0, 0, 480, 480); return c.toDataURL('image/webp', .8); }, `data:image/png;base64,${(await p.screenshot()).toString('base64')}`);
  const f = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(AVA, 'yhis/koik.webp'), f); console.log('koik.webp', f.length); await b.close();
})();
