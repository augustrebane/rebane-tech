// Avaandmete lehtede jagamispildid (1200 × 630): eesti jagamine.jpg ja inglise jagamine.en.jpg.
// Joonis on lehe pilt.svg (kaaned.py), pealkiri tuleb avaandmete loendi plaadilt, alapealkiri on siin.
// Kasutus: node tooriistad/avaandmed/jagamispildid.cjs [leht …]   (vajab playwrighti)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../'), A = R + 'eestiavaandmed/', loe = f => fs.readFileSync(f, 'utf8'), css = loe(A + 'yhis/stiil.css');
const D = f => `data:${f.endsWith('svg') ? 'image/svg+xml' : 'font/woff2'};base64,` + fs.readFileSync(f).toString('base64');
// Alapealkirjades ei ole arve, mis iga päev muutuvad: pilt jääb vanaks
const L = {
  kodu: ['Hinnad, transport, poed ja turvalisus', 'Prices, transport, shops and safety'],
  vanad: ['Vanad kaardid aastast 1900 tänaseni', 'Maps from 1900 to today'],
  tulevik: ['Uued majad, planeeringud ja suured ehitused', 'New houses, plans and big projects'],
  majad: ['Vaata, kuidas su kant maja maja haaval kasvas', 'See how your area grew house by house'],
  paike: ['Majade varjud igal päeval ja kellaajal', 'Shadows of buildings on any day, at any time'],
  fotod: ['Aerofotod aastast 1939 tänaseni', 'Aerial photos from 1939 to today'],
  maasees: ['Kaeva läbi miljonite aastate vanuste kihtide', 'Dig through layers millions of years old'],
  maapind: ['Kraatrid, linnused ja kaevikud ilma metsata', 'Craters, hillforts and trenches without the forest'],
  vaade: ['Vaade torni otsast, mäelt või oma katuselt', 'The view from a tower, a hill or your own roof'],
  koolitee: ['Lühim tee ja tee, kus on vähem õnnetusi', 'The shortest way and a way with fewer accidents'],
  loomad: ['Loomad ja linnud sinu kodu lähedal', 'Animals and birds near your home'],
  vesi: ['Eesti veevärkide proovid lihtsas keeles', 'Tap water tests in plain language'],
  kula: ['Iga küla, aleviku ja linna lugu', 'Names, songs and sacred places'],
  vanapilt: ['Vana foto ja sama koht nüüd', 'An old photo and the same place now'],
  muistne: ['Linnused, kivikalmed ja kiviaja külad', 'Hillforts, stone graves and Stone Age villages'],
  moisad: ['Mõisad ja nende saksakeelsed nimed', 'Manors and their old German names'],
  ajaleht: ['Vali päev ja ava tolle aja leht', 'Pick a day and open an old newspaper'],
  nimed: ['Kus nad elavad ja kui vanad nad on', 'Where they live and how old they are'],
  raudteed: ['Kadunud liinid, jaamad ja sillad', 'Lost lines, stations and bridges'],
  vabadussoda: ['Vabadussõja paigad 1918–1920', 'War of Independence sites 1918–1920'],
  vrakid: ['Allveelaevad, sõjalaevad ja purjekad', 'Submarines, warships and sailing ships'],
  tuletornid: ['Millal see valmis ja kui kõrge see on', 'When it was built and how tall it is'],
  varinad: ['Maavärinad ja meteoriidikraatrid', 'Earthquakes and meteorite craters'],
  virmalised: ['Vastus sinu kodukoha kohta', 'The answer for your own place'],
  kosmos: ['Satelliidipilt igast päevast alates aastast 2000', 'A satellite picture of every day since 2000'],
  oo: ['Leia lähim koht, kus näeb Linnuteed', 'Find the nearest place to see the Milky Way'],
  aike: ['Vaata, kuidas äike üle Eesti liikus', 'See how a storm moved across Estonia'],
  synnipaev: ['Sama kuupäev igal aastal alates 1991', 'The same day, every year since 1991'],
  meri: ['Tõsta merd ja vaata, millal jõuab vesi koduni', 'See when the water reaches your home'],
  matk: ['Matkarajad, laudteed, onnid ja lõkkekohad', 'Trails, boardwalks, cabins and campfire sites'],
  laevad: ['Laevad Eesti ümber praegu', 'Ships around Estonia right now'],
  linnud: ['Kaart näitab, millal kes Eestisse jõuab', 'The map shows when each bird reaches Estonia'],
  suplus: ['Supluskohad ja viimased veeproovid', 'Swimming spots and the latest water tests'],
  saared: ['Suured, nimetud ja kadunud saared', 'Large, unnamed and lost islands'],
  parand: ['Vanad talud, ohvrikivid ja metsavendade punkrid', 'Farms, sacred stones and bunkers'],
  rahvastik: ['Palk, töötus, haridus ja korteri hind Eesti valdades', 'Pay, unemployment, education and flat prices'],
  elekter: ['Elektri börsihind täna ja homme', 'The market price today and tomorrow'],
  laadimine: ['Elektriauto laadijad ja hinnad kogu Eestis', 'Chargers and prices across Estonia'],
  eksam: ['Sõidueksamid büroode ja autokoolide kaupa', 'Driving tests by office and school'],
  hanked: ['Avatud riigihanked väikeettevõttele', 'Open public tenders in Estonia'],
};
// Nende joonis täidab juba terve pildi või on servani mõõdus, seda ei suurenda
const TAIS = ['ajaleht', 'hanked', 'vanad', 'vanapilt', 'fotod', 'nimed', 'elekter', 'kosmos'];
const pealkirjad = f => Object.fromEntries([...loe(f).matchAll(/<a href="(\w+)\/(?:en\.html)?"(?:(?!<\/a>)[\s\S])*?<h3>(.*?)<\/h3>/g)].map(m => [m[1], m[2]]));
const KEELED = [['jagamine.jpg', pealkirjad(A + 'index.html')], ['jagamine.en.jpg', pealkirjad(A + 'en.html')]];
(async () => {
  const b = await chromium.launch(), font = D(R + 'font/bricolage.woff2'), rebane = D(R + 'favicon.svg'), valik = process.argv.slice(2), T = Object.keys(L).filter(k => !valik.length || valik.includes(k));
  const yks = async () => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    for (let k; (k = T.shift());) for (const [n, [fail, P]] of KEELED.entries()) {
      const v = css.match(new RegExp(`\\.${k} \\{ --v: (#\\w+)`))[1]; if (!P[k]) throw Error(`Pealkirja ei ole: ${k} ${fail}`);
      await p.setContent(`<meta charset="utf-8"><style>@font-face{font-family:B;src:url(${font});font-weight:200 800}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:B;color:#f6f7ff;background:${v};--p:${k === 'koolitee' ? '#7a4d00' : v}}.i{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;object-position:50% 0;transform-origin:50% 0}.h{background:linear-gradient(transparent var(--a,44%),color-mix(in srgb,var(--p) 78%,#0b0f2d) var(--l,78%))}.t{position:absolute;left:60px;right:60px;bottom:44px;display:grid;grid-template-columns:1fr auto;gap:14px 40px;align-items:end}h1{grid-column:1/3;font-size:88px;line-height:.98;letter-spacing:-.045em;font-weight:800;text-wrap:balance}p{font-size:33px;line-height:1.2;letter-spacing:-.01em;color:#e9ecfb}.m{display:flex;align-items:center;gap:12px;font-size:34px;line-height:1.2;font-weight:800;letter-spacing:-.035em}.m i{font-style:normal;color:#ffb888}.m img{width:46px;height:46px;margin:-3px 0}</style>
<img class="i" id="joonis" src="${D(A + k + '/pilt.svg')}"><div class="i h"></div><div class="t"><h1>${P[k]}</h1><p>${L[k][n]}</p><div class="m"><img src="${rebane}"><span>rebane<i>.tech</i></span></div></div>`);
      await p.evaluate(async tais => {
        await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
        // Pealkiri mahub ühele reale kirjaga 88–74 px, muidu kahele reale; siis algab tume osa kõrgemalt
        const h = document.querySelector('h1'); let px = 88; const yks = () => h.offsetHeight < px * 1.5; h.style.fontSize = px + 'px'; while (!yks() && px > 74) h.style.fontSize = (px -= 2) + 'px';
        if (!yks()) { h.style.fontSize = '80px'; document.body.style.setProperty('--a', '34%'); document.body.style.setProperty('--l', '66%'); } else if (!tais) document.getElementById('joonis').style.scale = 1.14; // ühe rea kohal on ruumi, joonis võib olla suurem
        const s = document.querySelector('p'); if (s.offsetHeight > 50) throw Error('Alapealkiri on liiga pikk: ' + s.textContent);
      }, TAIS.includes(k));
      await p.screenshot({ path: `${A}${k}/${fail}`, type: 'jpeg', quality: 88 });
    }
    await p.close();
  };
  await Promise.all([yks(), yks(), yks()]); await b.close(); console.log('Valmis', valik.length || Object.keys(L).length);
})();
