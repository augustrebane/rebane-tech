// Ingliskeelsed jagamispildid: eestikeelse pildi vasak pool kaetakse lehe värviga ja peale tuleb ingliskeelne tekst.
// Kasutus: node tooriistad/inglise/pildid.cjs [leht]   (vajab playwrighti)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../'), A = R + 'eestiavaandmed/', css = fs.readFileSync(A + 'yhis/stiil.css', 'utf8'), D = f => 'data:' + (f.endsWith('svg') ? 'image/svg+xml' : f.endsWith('jpg') ? 'image/jpeg' : f.endsWith('webp') ? 'image/webp' : 'font/woff2') + ';base64,' + fs.readFileSync(f).toString('base64');
const L = {
  yhis: ['Estonian open data', 'What is around your home and what was there before'],
  kodu: ['What is around your home?', 'Prices, transport, shops and safety'], vanad: ['What was here before?', 'Maps from 1900 to today'], fotod: ['Your home from above', 'Aerial photos from 1939 to today'],
  maapind: ['What hides under the trees?', 'Craters, hillforts and trenches without the forest'],
  meri: ['Turn the tide', 'What goes under water, and when does it reach your home?'],
  loomad: ['Who lives here?', 'Animals and birds near your home'], laadimine: ['Where to charge your car?', 'Chargers and prices across Estonia'], koolitee: ['Which way to school is calmer?', 'The shortest way and a calmer one'], vesi: ['What comes out of my tap?', 'Tap water tests in plain language'],
  suplus: ['Where is the water clean?', 'Swimming spots and water tests'], saared: ['How many islands does Estonia have?', 'Large, unnamed and lost islands'], parand: ['What story is hidden here?', 'Farms, sacred stones and bunkers'],
  kula: ['Where does the village name come from?', 'Names, songs and sacred places'], synnipaev: ['What was the weather on your birthday?', 'The same day, every year since 1991'], elekter: ['When is electricity cheap?', 'Prices today and tomorrow'],
  tulevik: ['What will the future bring?', 'What is being built and planned around your home'], majad: ['How old is your area?', 'Watch it grow house by house'], paike: ['When does the sun reach your garden?', 'Shadows of buildings on any day and hour'],
  vaade: ['How far can you see?', 'The view from a tower, a hill or your roof'], maasees: ['What is under your home?', 'Dig through layers millions of years old'], matk: ['Where can you walk with dry feet?', 'Trails, boardwalks, cabins and campfire sites'],
  laevad: ['What ship is that?', 'Ships around Estonia right now'], virmalised: ['Northern lights tonight?', 'The answer for your own place'], oo: ['How dark is it above your home?', 'Find the nearest place to see the Milky Way'],
  aike: ['Where did lightning strike?', 'Watch thunder cross Estonia'], kosmos: ['What did Estonia look like that day?', 'A satellite picture of every day since 2000'], linnud: ['When do the birds return?', 'The map shows when each one arrives'],
  eksam: ['Where do people pass the test?', 'Driving tests by office and school'], hanked: ['Which tender suits me?', 'Open public tenders in Estonia'],
  muistne: ['Who lived here before us?', 'Hillforts, stone graves and Stone Age villages'], moisad: ['Which manor was here?', 'Manors and their old German names'], vrakid: ['Which ships lie on the seabed?', 'Submarines, warships and sailing ships'],
  vabadussoda: ['Where were battles fought?', 'War of Independence sites 1918–1920'], tuletornid: ['Which lighthouse is nearest?', 'How old and how tall it is'], varinad: ['When did Estonia shake?', 'Earthquakes and meteorite craters'],
  raudteed: ['Where did trains once run?', 'Lost lines, stations and bridges'], vanapilt: ['What did this place look like?', 'An old photo and the same place now'], nimed: ['How many share your name?', 'Where they live and how old they are'],
  rahvastik: ['What goes hand in hand?', 'Pay, unemployment, education and flat prices across Estonia'],
  ajaleht: ['What was in the paper that day?', 'Pick a day and open an old newspaper'],
};
(async () => {
  const b = await chromium.launch(), font = D(R + 'font/bricolage.woff2'), rebane = D(R + 'favicon.svg');
  await Promise.all(Object.entries(L).filter(([k]) => !process.argv[2] || k === process.argv[2]).map(async ([k, [h, t]]) => {
    const oo = k === 'yhis', v = oo ? '' : css.match(new RegExp(`\\.${k} \\{ --v: (#\\w+)`))[1], tume = k === 'koolitee', p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    const taust = oo ? `<div class="oo"></div><svg class="i" viewBox="0 0 1200 630"><path d="M0 594Q400 545 760 560T1200 590V630H0z" fill="#10163a"/></svg><img src="${D(A + 'yhis/rebane.webp')}" style="position:absolute;right:34px;bottom:42px;height:450px">` : `<img class="i" src="${D(A + k + '/jagamine.jpg')}"><div class="i" style="background:linear-gradient(90deg,${v} 49%,transparent 60%)"></div>`;
    await p.setContent(`<meta charset="utf-8"><style>@font-face{font-family:B;src:url(${font});font-weight:200 800}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;color:${tume ? '#17181a' : '#fff'};font-family:B;position:relative;overflow:hidden}.i{position:absolute;inset:0;width:1200px;height:630px}.oo{position:absolute;inset:0;background:radial-gradient(60% 46% at 74% 62%,rgba(214,120,150,.30),transparent),radial-gradient(48% 60% at 34% 10%,rgba(74,196,170,.20),transparent),linear-gradient(#0b0f2d,#232356 56%,#51407a)}.m{position:absolute;left:64px;top:54px;display:flex;align-items:center;gap:14px;font-size:36px;letter-spacing:-.035em;font-weight:800}.m i{font-style:normal;color:${tume ? '#a33c08' : oo ? '#ff9a5c' : '#ffd9bd'}}.t{position:absolute;left:64px;top:128px;bottom:30px;width:530px;display:flex;flex-direction:column;justify-content:center}h1,p{text-wrap:balance}h1{font-size:${h.length > 30 ? 66 : h.length > 21 ? 74 : 84}px;line-height:.99;letter-spacing:-.04em;font-weight:800;margin-bottom:22px}p{font-size:32px;line-height:1.25;max-width:14.5em}</style>${taust}<div class="m"><img src="${rebane}" width="54" height="54"><b>rebane<i>.tech</i></b></div><div class="t"><h1>${h}</h1><p>${t}</p></div>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${A}${k}/jagamine.en.jpg`, type: 'jpeg', quality: 86 }); await p.close();
  }));
  await b.close();
})();
