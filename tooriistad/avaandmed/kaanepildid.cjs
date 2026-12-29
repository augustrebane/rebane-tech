// Avaandmete kaardiplaadi pilt (pilt.webp 1000 × 545) ja jagamispilt (jagamine.jpg 1200 × 630).
// Kasutus: node tooriistad/avaandmed/kaanepildid.cjs [leht …]   (vajab playwrighti ja kohalikku serverit pordil 8099; pildi teeb veebivormingusse python3 + Pillow)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '../../'), A = R + 'eestiavaandmed/', css = fs.readFileSync(A + 'yhis/stiil.css', 'utf8');
const D = f => `data:${f.endsWith('svg') ? 'image/svg+xml' : 'font/woff2'};base64,` + fs.readFileSync(f).toString('base64');
// leht: [pealkiri, alapealkiri, kaardi keskpunkt, suum] või [pealkiri, alapealkiri, joonistus(laius, kõrgus)]
const linn = (v, uus) => `<g fill="${v}"><path d="M0 300V214h40v-22h26v22h34v-52l22-46 22 46v52h36v-30h48v30h22V96l8-16V20l4-20 4 20v60l8 16v118h40v-34l30-26 30 26v34h30v-70h16v-14l14-34 14 34v14h16v70h46v-24h40v24h50v86z"/>${uus ? '<path d="M430 300V70h52v230zM494 300V104h44v196zM16 300V150h34v150z" opacity=".75"/>' : ''}</g>`;
const vana = (w, h) => `<svg viewBox="0 0 1000 545" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="1000" height="545" fill="#7a5238"/>
<g transform="translate(330 92) rotate(5 300 180)"><rect x="-14" y="-14" width="608" height="378" rx="10" fill="#fff"/><svg width="580" height="350" viewBox="0 0 600 362" preserveAspectRatio="xMidYMax slice"><rect width="600" height="362" fill="#8fd0f4"/><circle cx="500" cy="60" r="34" fill="#ffd65c"/><g transform="translate(0 62)">${linn('#2f6d8c', 1)}</g><rect y="330" width="600" height="40" fill="#3f8f5a"/></svg></g>
<g transform="translate(110 70) rotate(-7 240 170)"><rect x="-16" y="-16" width="492" height="372" rx="6" fill="#f6ead2"/><svg width="460" height="330" viewBox="60 0 480 344" preserveAspectRatio="xMidYMax slice"><rect width="600" height="344" fill="#dcc096"/><g transform="translate(0 44)">${linn('#6b4a2c')}</g><rect y="312" width="600" height="40" fill="#4d331d"/></svg></g></svg>`;
const leht = (x, y, r, nimi, aasta) => `<g transform="translate(${x} ${y}) rotate(${r} 170 230)"><rect width="340" height="470" rx="4" fill="#f4ecd8"/><text x="170" y="62" text-anchor="middle" font-size="44" font-weight="800" fill="#2a2724" letter-spacing="-1">${nimi}</text><path d="M20 82h300M20 108h300" stroke="#2a2724" stroke-width="3"/><text x="170" y="102" text-anchor="middle" font-size="15" fill="#2a2724">${aasta}</text><rect x="20" y="126" width="190" height="120" fill="#b5a88c"/><path d="M20 246l60-60 44 40 34-26 52 46z" fill="#7d715a"/><g fill="#8b8069">${Array.from({ length: 24 }, (_, i) => i < 9 ? `<rect x="224" y="${126 + i * 14}" width="${i === 8 ? 56 : 96}" height="6"/>` : `<rect x="${20 + (i % 3) * 102}" y="${266 + Math.floor((i - 9) / 3) * 16}" width="96" height="6"/>`).join('')}</g><g fill="#8b8069">${Array.from({ length: 18 }, (_, i) => `<rect x="${20 + (i % 3) * 102}" y="${352 + Math.floor(i / 3) * 16}" width="96" height="6"/>`).join('')}</g></g>`;
const lehed = (w, h) => `<svg viewBox="0 0 1000 545" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="1000" height="545" fill="#45465a"/>${leht(120, 60, -9, 'Sakala', '1905')}${leht(620, 70, 8, 'Olewik', '1893')}${leht(370, 34, -1, 'Postimees', '1926')}</svg>`;
const N = [['Tamm', 730, 170, 120], ['Rebane', 300, 330, 84], ['Mari', 800, 300, 90], ['Saar', 130, 215, 70], ['Aleksander', 420, 440, 66], ['Sepp', 420, 210, 66], ['Kask', 130, 450, 60], ['Maria', 560, 320, 60], ['Mägi', 910, 66, 50], ['Kukk', 880, 450, 52], ['Jaan', 330, 90, 58], ['Anna', 110, 105, 50], ['Ilves', 620, 60, 42]];
const nimed = (w, h) => `<svg viewBox="0 0 1000 545" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect width="1000" height="545" fill="#1d6f6a"/>${N.map(([n, x, y, s], i) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" letter-spacing="-2" fill="${n === 'Rebane' ? '#ff9a5c' : i % 3 ? '#9fe0d9' : '#fff'}">${n}</text>`).join('')}</svg>`;
// Omavalitsuste kaart: kõrghariduse osakaal, sama värv mis lehel
const rahvastik = (w, h) => {
  const J = f => JSON.parse(fs.readFileSync(A + f, 'utf8')), d = J('andmed/rahvastik.json'), p = J('rahvastik/piirid.json'), V = d.t.haridus.v, R = [...V].sort((a, b) => a - b), C = [[36, 48, 108], [56, 82, 156], [88, 124, 200], [136, 170, 228], [190, 212, 244], [240, 246, 255]];
  const varv = v => { const u = Math.min(.9999, R.indexOf(v) / (R.length - 1)) * 5, i = Math.floor(u); return `rgb(${C[i].map((a, k) => Math.round(a + (C[i + 1][k] - a) * (u - i)))})`; }, joon = q => q.map(r => { let x = 0, y = 0, s = ''; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; s += (i ? 'L' : 'M') + x + ' ' + (2700 - y); } return s + 'z'; }).join('');
  const [vx, vy, vw, vh] = w > 1000 ? [-2480, -725, 8234, 4323] : [-513, 90, 4936, 2690];
  return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><rect x="-2000" y="-2000" width="9000" height="9000" fill="#232356"/><g transform="translate(0 34)" fill="#10143a">${d.ov.map(n => `<path d="${joon(p.k[n])}"/>`).join('')}</g><g stroke="#1b2256" stroke-width="7">${d.ov.map((n, i) => `<path d="${joon(p.k[n])}" fill="${varv(V[i])}"/>`).join('')}</g><path d="${joon(p.harju)}" fill="none" stroke="#ff9a5c" stroke-width="26" stroke-linejoin="round"/></svg>`;
};
// Elektri hinna päev: kogu kõver on pildi ülemises pooles, sest alumise katab plaadi tekst. Odavad tunnid on rohelised.
const elekter = (w, h) => {
  const P = [.3, .2, .14, .1, .12, .24, .46, .74, .93, .86, .66, .44, .2, .05, .02, .07, .26, .56, .84, 1, .92, .74, .55, .4], y = p => 222 - p * 178, odav = p => p < .1;
  return `<svg viewBox="0 0 1000 545" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a41b4"/><stop offset="1" stop-color="#332d86"/></linearGradient></defs><rect width="1000" height="545" fill="url(#t)"/>
<path d="M0 44h1000M0 133h1000M0 222h1000" stroke="#fff" stroke-opacity=".13" stroke-width="2"/>${P.map((p, i) => `<rect x="${5 + i * 41.5}" y="${y(p)}" width="29" height="600" rx="9" fill="${odav(p) ? '#7df0c3' : '#a9a2ff'}"/>`).join('')}
<g transform="translate(600.5 104)"><path d="M0 74 17 50a50 50 0 1 0-34 0z" fill="#7df0c3"/><path transform="translate(-30 -31) scale(2.5)" d="M13.5 2 4 13.8h6.200L9 22l10-12.3h-6.7z" fill="#1b1a52"/></g></svg>`;
};
const L = {
  elekter: [, , elekter], // jagamispilt on eraldi tehtud
  rahvastik: ['Mis käib käsikäes?', 'Palk, töötus, haridus ja korteri hind Eesti valdades', rahvastik],
  muistne: ['Kes elas siin enne meid?', 'Linnused, kivikalmed ja kiviaja külad', [25.2, 58.75], 6.9], moisad: ['Milline mõis siin oli?', 'Mõisad ja nende saksakeelsed nimed', [25.2, 58.75], 6.9],
  vrakid: ['Mis laevad on merepõhjas?', 'Allveelaevad, sõjalaevad ja purjekad', [23.7, 59.15], 7.1], vabadussoda: ['Kus siin peeti lahinguid?', 'Vabadussõja paigad 1918–1920', [25.2, 58.75], 6.9],
  tuletornid: ['Milline tuletorn on sulle lähim?', 'Kui vana ja kui kõrge see on', [23.6, 58.8], 7], varinad: ['Millal Eesti värises?', 'Maavärinad ja meteoriidikraatrid', [24.4, 58.8], 6.7],
  raudteed: ['Kus kord rong sõitis?', 'Kadunud liinid, jaamad ja sillad', [25, 58.75], 7], vanapilt: ['Milline oli see koht vanasti?', 'Vana foto ja sama koht nüüd', vana],
  nimed: ['Mitu nimekaimu sul on?', 'Kus nad elavad ja kui vanad nad on', nimed], ajaleht: ['Mis seisis selle päeva ajalehes?', 'Vali päev ja ava tolle aja leht', lehed],
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), font = D(R + 'font/bricolage.woff2'), rebane = D(R + 'favicon.svg'), valik = process.argv.slice(2);
  const stiil = `<meta charset="utf-8"><style>@font-face{font-family:B;src:url(${font});font-weight:200 800}*{margin:0;box-sizing:border-box}body{font-family:B;overflow:hidden;position:relative}svg text{font-family:B}</style>`;
  const pilt = async (k, w, h) => {
    const [, , c, z] = L[k], p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: 'light' });
    if (typeof c === 'function') { await p.setContent(stiil + c(w, h)); await p.evaluate(() => document.fonts.ready); } else {
      await p.addInitScript(() => { localStorage.setItem('kaart-tuttav', '1'); localStorage.setItem('moot', '0'); });
      await p.route('**/yhis/kaart.js*', async r => { const v = await r.fetch(); r.fulfill({ response: v, body: (await v.text()).replace('m = new maplibregl.Map(', 'm = window.KK = new maplibregl.Map(') }); });
      await p.goto(`http://localhost:8099/eestiavaandmed/${k}/`); await p.waitForFunction(() => window.KK?.loaded(), null, { timeout: 40000 }); await p.waitForTimeout(1500);
      await p.addStyleTag({ content: 'body > :not(#kaart), .maplibregl-control-container { display: none !important } #kaart { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important }' });
      await p.evaluate(([c, z]) => { KK.setPadding({ top: 0, left: 0, right: 0, bottom: 0 }); KK.resize(); KK.jumpTo({ center: c, zoom: z }); }, [w > 1000 ? [c[0] - 1.15, c[1]] : c, z]); await p.waitForTimeout(500); await p.waitForFunction(() => KK.loaded(), null, { timeout: 40000 }); await p.waitForTimeout(1500);
    }
    const s = await p.screenshot(); await p.close(); return s;
  };
  await Promise.all(Object.entries(L).filter(([k]) => !valik.length || valik.includes(k)).map(async ([k, [h1, t, c]]) => {
    const v = css.match(new RegExp(`\\.${k} \\{ --v: (#\\w+)`))[1], [a, j] = await Promise.all([pilt(k, 1000, 545), h1 && pilt(k, 1200, 630)]);
    execFileSync('python3', ['-c', 'import sys,io;from PIL import Image;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").save(sys.argv[1],quality=78,method=6)', `${A}${k}/pilt.webp`], { input: a }); if (!h1) return console.log(k, 'ainult plaat');
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } }), joonis = typeof c === 'function';
    await p.setContent(`${stiil}<style>body{width:1200px;height:630px;color:#fff;background:${v}}.i{position:absolute;inset:0;width:1200px;height:630px}.m{position:absolute;left:64px;top:54px;display:flex;align-items:center;gap:18px;font-size:36px;letter-spacing:-.035em;font-weight:800}.m i{font-style:normal;color:#ffd9bd}.m img{width:52px}.t{position:absolute;left:64px;top:232px;width:530px}h1{font-size:${h1.length > 27 ? 72 : 82}px;line-height:1;letter-spacing:-.04em;font-weight:800;text-wrap:balance}.t p{margin-top:26px;font-size:32px;line-height:1.25;width:440px;text-wrap:balance}.o{position:absolute;right:22px;bottom:16px;font-size:16px;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.8);color:#17181a}</style>
<img class="i" ${joonis ? 'style="left:260px"' : ''} src="data:image/png;base64,${j.toString('base64')}"><div class="i" style="background:linear-gradient(90deg,${v} ${joonis ? '46%' : '40%'},transparent ${joonis ? '60%' : '68%'})"></div><div class="m"><img src="${rebane}"><span>rebane<i>.tech</i></span></div><div class="t"><h1>${h1}</h1><p>${t}</p></div>${joonis ? '' : '<div class="o">© OpenStreetMap</div>'}`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${A}${k}/jagamine.jpg`, type: 'jpeg', quality: 86 }); await p.close(); console.log(k);
  }));
  await b.close();
})();
