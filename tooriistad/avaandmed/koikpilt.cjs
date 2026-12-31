// Avaandmete esilehe plaadi „Kõik lehed" pilt: iga teema lehed väikeste kaldus kaartidena teema enda värvis. Käivita: node tooriistad/avaandmed/koikpilt.cjs
// Teeb failid eestiavaandmed/yhis/koik.webp (telefon) ja koik-lai.webp (arvuti) lehtede enda piltidest (pilt.webp või pilt.svg), nii et uued pildid tulevad järgmisel käivitamisel kaasa
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AVA = path.join(__dirname, '../../eestiavaandmed');
const V = { kodu: '#c8452f', tervis: '#b3223c', ajalugu: '#9a6a1c', taevas: '#1c7a5a', loodus: '#2468b8', toit: '#66761a', kultuur: '#9c2f82', inimesed: '#b04a72', abi: '#a67300', riik: '#3b628f', toompea: '#6a55a8', valimine: '#7d43ad', energia: '#3d8428', maailm: '#0f7d8f', liikumine: '#b85a12', raha: '#5b4bc4' };
// Read ülalt alla [leht, teema]: iga kaart on oma teema värvi nagu plaadid selle kõrval, ühesugused värvid ei ole kõrvuti
const READ = [[['meri', 'loodus'], ['oopaev', 'liikumine'], ['virmalised', 'taevas'], ['eluiga', 'tervis'], ['rahvastik', 'raha']], [['moisad', 'ajalugu'], ['palgakodu', 'raha'], ['veri', 'tervis'], ['laevad', 'loodus'], ['bussiga', 'liikumine']], [['kosmos', 'taevas'], ['kodu', 'kodu'], ['seened', 'toit'], ['laulupeod', 'kultuur'], ['majad', 'kodu']], [['valimisosalus', 'valimine'], ['kino', 'kultuur'], ['talud', 'toit'], ['oopaev', 'liikumine'], ['nimed', 'ajalugu']]];
// Lai pilt arvutile, kus plaat on terve rea laiune: iga teema korra ülemises ja korra alumises reas
const LAI = [['meri', 'loodus'], ['oopaev', 'liikumine'], ['valimisosalus', 'valimine'], ['seened', 'toit'], ['eluiga', 'tervis'], ['xtee', 'riik'], ['laulupeod', 'kultuur'], ['virmalised', 'taevas'], ['synnikuu', 'inimesed'], ['palgakodu', 'raha'], ['tuulikud', 'energia'], ['kodu', 'kodu'], ['moisad', 'ajalugu'], ['riigikogu', 'toompea'], ['emo', 'abi'], ['turistid', 'maailm']];
const KAART = 'display:block;flex:none;overflow:hidden;box-shadow:0 10px 20px rgba(4,6,30,.45),inset 0 0 0 2px rgba(255,255,255,.2)', VARV = 'width:100%;height:100%;object-fit:cover;object-position:50% 35%;opacity:.42';
(async () => {
  const pilt = k => { const t = ['webp', 'svg'].find(x => fs.existsSync(path.join(AVA, k, 'pilt.' + x))); return `data:image/${t === 'svg' ? 'svg+xml' : t};base64,${fs.readFileSync(path.join(AVA, k, 'pilt.' + t)).toString('base64')}`; };
  const rida = r => `<p>${r.map(([k, t]) => `<span style="background:${V[t]}"><img src="${pilt(k)}"></span>`).join('')}</p>`, b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 1 });
  const tee = async (nimi, w, h, vw, stiil, read) => {
    await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:#1c2350}p{display:flex;margin:0}span{${KAART}}img{${VARV}}${stiil}</style><div>${read.map(rida).join('')}</div>`);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    const url = await p.evaluate(async ([png, w, h]) => { const i = new Image(); i.src = png; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); return c.toDataURL('image/webp', .8); }, [`data:image/png;base64,${(await p.screenshot()).toString('base64')}`, vw, Math.round(h * vw / w)]);
    const f = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(AVA, 'yhis', nimi), f); console.log(nimi, f.length);
  };
  await tee('koik.webp', 640, 640, 480, 'div{position:absolute;left:-190px;top:-96px;display:grid;gap:20px;rotate:-10deg;transform-origin:50% 30%}p{gap:20px}p:nth-child(even){translate:-104px 0}span{width:196px;height:172px;border-radius:30px}', READ);
  await tee('koik-lai.webp', 1800, 216, 1800, 'div{position:absolute;left:-130px;top:-92px;display:grid;gap:14px}p{gap:14px}p:nth-child(even){translate:-92px 0}span{width:170px;height:122px;border-radius:24px;rotate:-10deg}', [LAI.slice(0, 12), LAI.slice(5).concat(LAI.slice(0, 2)), LAI.slice(10).concat(LAI.slice(0, 7))]);
  await b.close();
})();
