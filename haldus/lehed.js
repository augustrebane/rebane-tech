'use strict';
/* Kõik rebane.tech-i lehed ühes nimekirjas: neid kasutavad haldus/tervis.js (kas leht avaneb), juhtimine.js (sulgemine) ja seo.js (nimed ja kontroll).
   [tunnus, nimi, aadress]. Tunnus on sama mis failis tagasiside/juhtimine.js. */
const AVAANDMED = [['kodu', 'Kodu ümbrus'], ['koolitee', 'Koolitee'], ['majad', 'Majade vanus'], ['tulevik', 'Ehitused ja planeeringud'], ['vanad', 'Vanad kaardid'], ['fotod', 'Fotod õhust'], ['kula', 'Küla lugu'], ['parand', 'Pärandi kaart'], ['vesi', 'Kraanivesi'], ['suplus', 'Supluskohad'], ['meri', 'Keera merd'], ['laevad', 'Laevad'], ['saared', 'Eesti saared'], ['matk', 'Matkarajad'], ['loomad', 'Loomad ja linnud'], ['linnud', 'Rändlinnud'], ['maapind', 'Maapind'], ['maasees', 'Maapõu'], ['vaade', 'Vaade tornist'], ['paike', 'Päike ja varjud'], ['oo', 'Valgusreostus'], ['virmalised', 'Virmalised'], ['aike', 'Äike'], ['kosmos', 'Satelliidipildid'], ['synnipaev', 'Sünnipäeva ilm'], ['rahvastik', 'Eesti arvudes'], ['palgakodu', 'Aastapalga kodu'], ['laadimine', 'Elektriauto laadimine'], ['elekter', 'Elektri hind'], ['eksam', 'Sõidueksam'], ['hanked', 'Hankeradar'], ['vanapilt', 'Vana pilt'], ['muistne', 'Muistsed kohad'], ['moisad', 'Mõisad'], ['raudteed', 'Kadunud raudteed'], ['vabadussoda', 'Vabadussõda'], ['ajaleht', 'Päev ajalehes'], ['nimed', 'Nime lugu'], ['vrakid', 'Laevavrakid'], ['tuletornid', 'Tuletornid'], ['varinad', 'Maavärinad'], ['kohanimed', 'Nimede lõpud'], ['bussiga', 'Bussiga kohale'], ['joulud', 'Valged jõulud'], ['vihmapiisk', 'Vihmapiisa tee'], ['oopaev', 'Eesti liikumas']];
const LEHED = [
  { nimi: 'Põhilehed', kinni: 1, r: [['avaleht', 'Avaleht', '/'], ['avaandmed', 'Avaandmete esileht', '/eestiavaandmed/']] },
  { nimi: 'Avaandmed', kinni: 1, r: AVAANDMED.map(([k, n]) => [k, n, `/eestiavaandmed/${k}/`]) },
  { nimi: 'Mäng', r: [['taevaraud', 'Taevaraud', '/taevaraud/']] },
  { nimi: 'Lukus lehed', r: [['koostoo', 'Katseprojekt', '/koostoo/'], ['pootsman', 'Pootsman', '/pootsman/'], ['maastik', 'Maastik', '/maastik/']] },
  { nimi: 'Omaniku lehed', r: [['projektid', 'Projektide töölaud', '/projektid/'], ['sisselogimine', 'Sisselogimine', '/sisselogimine/']] },
  { nimi: 'Abilehed', r: [['privaatsus', 'Privaatsus', '/privaatsus/'], ['mangupriv', 'Mängu privaatsus', '/taevaraud/privaatsus/']] },
];
/** Avaandmete lehed samades rühmades nagu avaandmete esilehel. */
const TEEMAD = [['Sinu kodukoht', 'kodu vanad tulevik bussiga majad paike fotod maasees maapind vaade koolitee loomad vesi kula'], ['Ajalugu ja lood', 'vanapilt muistne moisad ajaleht nimed raudteed vabadussoda vrakid tuletornid varinad kohanimed parand'], ['Taevas ja ilm', 'virmalised kosmos oo aike synnipaev joulud'], ['Meri ja loodus', 'meri vihmapiisk matk laevad linnud suplus saared'], ['Veel kasulikku', 'rahvastik oopaev palgakodu elekter laadimine eksam hanked']];
const KOIK = LEHED.flatMap(g => g.r), SULETAVAD = LEHED.filter(g => g.kinni).flatMap(g => g.r);
/** Aadress tavaliseks nimeks; inglise leht saab lisa „(EN)“. */
const lehenimi = l => { const t = String(l || '').replace(/(index|en)\.html$/, ''), r = KOIK.find(x => x[2] === t); return (r ? r[1] : t.replace(/^\/|\/$/g, '') || 'Avaleht') + (/\ben\.html$/.test(l) ? ' (EN)' : ''); };
