'use strict';
/* Taevaraud, liides: Loojasaare kaardi märgid. Iga koht on sepistatud medaljon oma sümboliga; seisu näitab rõngas (põlev teekivi, käidud, käimata), ülesandeid leek.
   U.kohamark(id, { liik, o }) → svg-tekst. Joonised on kastis −12…12; f = täis kuju, j = joon, t = tume sisselõige, tj = tume joon. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {};
const F = d => '<path d="' + d + '" class="f"/>', J = (d, w) => '<path d="' + d + '" class="j"' + (w ? ' stroke-width="' + w + '"' : '') + '/>', T = d => '<path d="' + d + '" class="t"/>', TJ = (d, w) => '<path d="' + d + '" class="tj"' + (w ? ' stroke-width="' + w + '"' : '') + '/>', O = (x, y, r, k) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + (k || 'f') + '"/>';
const LAINE = (y, x0, n) => 'M' + (x0 || -10) + ' ' + y + 'q2.500-2.600 5 0' + 't5 0'.repeat((n || 4) - 1);
const rist = (x, y, h, a) => 'M' + (x - .9) + ' ' + y + 'v' + (-h) + 'h1.800v' + h + 'zM' + (x - a) + ' ' + (y - h * .74) + 'h' + a * 2 + 'v1.800h' + -a * 2 + 'z';
const SUMBOL = {
  /* küla: maja, mille koldes põleb tuli */
  kyla: F('M-10.500 .5L0-9.500 10.500 .5l-1.500 1.700L7.500 1V9.500h-15V1l-1.500 1.200zM4-8.500h3v4L4-7z') + T('M0 8.300C-2.900 8.300-4.200 6.300-3.800 4.200-3.500 2.500-2 1.500-1.700-.8-.2 0 .8 1.200.8 2.600 1.500 2.200 1.800 1.500 1.700.8 3.200 2 4 3.500 3.700 5.200 3.400 7.200 2 8.300 0 8.300z'),
  /* hülgerand: hüljes kivil, lained all */
  rand: F('M-10.500 4.500C-9.500 1.800-7 .6-4 0-.8-.6 1-2.400 2.200-5 3.300-7.500 5.400-8.900 7.700-8.300 9.300-7.900 10.200-6.700 10.300-5.300L8.400-4.600C7.400-3.800 7.300-2.200 7.500-.6 7.800 2 7 4 5 5.200L1.500 6H-6.500L-9 7.800-11 7z') + O(7.7, -6, .8, 't') + J(LAINE(9.8), 1.7),
  /* tühjad talud: tare, mille uks on ristis laudadega kinni */
  talud: F('M-11 0L-6.500-7.500h13L11 0 9.500 1.500 8.500 .7V8.500h-17V.7L-9.500 1.500z') + TJ('M-7.200-5.400L-9.200-1.800M-3.300-5.600L-4.500-1.600M.8-5.600V-1.600M4.700-5.600L5.700-1.600M7.400-4.600L8.800-1.800', .9) + T('M-3 1.500h6v7h-6z') + J('M-3 2.300L3 7.700M3 2.300L-3 7.700', 1.4),
  /* katkumägi: kolm risti kalmul */
  katkumagi: F('M-11.500 9.500C-8 4.500-3.500 3.500 0 3.500S8 4.500 11.500 9.500z') + F(rist(0, 5, 14, 3.4)) + F(rist(-6.4, 6.4, 9.6, 2.3)) + F(rist(6.4, 6.4, 9.6, 2.3)),
  /* kirik: torn ja löövihoone */
  krypt: F('M-8.500 9.500V-2.500L-5-9.500-1.500-2.500V1.500L6.500 1.500 10 5V9.500z') + F('M-5.500-12h1v3h-1zM-6.400-11h2.800v1h-2.800z') + T('M-6 0h2v3h-2zM-6.200 5.500h2.400v4h-2.400zM1 5h1.600v2.600H1zM4 5h1.600v2.600H4zM7 5.600h1.400v2H7z') + TJ('M-1.500 3.800H9', .8),
  /* krüpt: võlvkaar ja trepp alla */
  krypt2: F('M-10 9.500V-1C-10-6.500-5.500-10 0-10S10-6.500 10-1V9.500H6.500V-1C6.500-4.500 3.500-6.700 0-6.700S-6.500-4.500-6.500-1V9.500z') + F('M-5-1.500H-1V1.200H1.200V3.900H3.400V6.600H5V9.500H-5z') + TJ('M0-10v3M-7.300-7.500l2.100 2.300M7.300-7.500L5.200-5.200', .9),
  /* soo: hundinuiad vees */
  raba: F('M-1.300-10.500q1.300-1 2.600 0V-3.500q-1.300 1-2.600 0zM-7.300-6.500q1.200-.9 2.400 0V.2q-1.200.9-2.400 0zM4.900-7.800q1.200-.9 2.400 0V-1q-1.200.9-2.400 0z') + J('M0-3V6.500M-6.100 .5V6.500M6.100-.8V6.500M0 5C-1.500 2-3-.5-3.300-4M6 5C7.600 2.500 9.600 1 10-3.500', 1.4) + J(LAINE(9), 1.7),
  /* uppunud küla: kell poolenisti vees */
  uppunud: F('M-1.400-9.500a1.400 1.400 0 1 1 2.800 0C4.800-8.600 6-5.800 6.300-2.500 6.500 0 7.300 1.800 8.800 3.200H-8.800C-7.300 1.800-6.500 0-6.300-2.500-6-5.800-4.800-8.600-1.400-9.500z') + TJ('M-6.300-.8H6.300', 1) + J(LAINE(6.2), 1.7) + J(LAINE(10), 1.4),
  /* ussikuningas: madu krooniga */
  ussipesa: J('M-9.500 8.800H4.500C8 8.800 9.500 6.800 9.500 5S8 1.700 5 1.700H-3.500C-6.500 1.700-7.800 .2-7.800-1.500S-6.500-4.600-3.500-4.600H3', 3.4) + F('M1.500-7.200C4-8 7.500-7 9.800-4.600 7.500-2.400 4-1.600 1.500-2.300z') + F('M1.500-7.800L1.200-11.600 3.200-9.700 4.700-12 6-9.500 8.200-10.800 7.600-7z') + O(5.6, -5.2, .8, 't'),
  /* varesemets: vares */
  mets: F('M-11-6.200L-6.800-7.800C-5.500-9.500-3-9.800-1.200-8.400.8-6.900 2-4.500 5-2.500L11.500 3.800 6.500 3 9 7 3.500 4.800C.5 5.800-3 4.800-4.800 2C-6.200-.2-6.300-3-6.600-5z') + J('M-1.200 5L-2 9.500M2 5L1.800 9.500M-4.200 9.700H4', 1.4) + O(-4.4, -6.7, .8, 't'),
  /* hiis: tammeleht */
  hiis: F('M-.8 11L-.6 7C-3.500 7.800-5.500 6.500-5.200 4.300-7.800 4-8.800 2-7.500 0-9-1.600-8.600-3.900-6.300-4.600-6.500-7-4.600-8.600-2.600-7.800-2.200-9.900-1-11 0-11S2.200-9.900 2.600-7.800C4.600-8.600 6.500-7 6.300-4.600 8.600-3.900 9-1.600 7.500 0 8.800 2 7.800 4 5.200 4.300 5.500 6.500 3.500 7.800.6 7L.8 11z') + TJ('M0-8V8M0 3.500L-4 1M0 3.500L4 1M0-.8L-4-3.200M0-.8L4-3.200', 1),
  /* tamme juured */
  juured: F('M-7.500-11H7.500L3.600-7.500C2.800-5 2.800-2.500 3.300-.5L9.800 3 11 7 7.800 4.800 5.500 4.200 7.400 9.800 3.700 6 2 3.400 1.200 11H-1.200L-2 3.400-3.700 6-7.400 9.800-5.500 4.200-7.800 4.800-11 7-9.800 3-3.300-.5C-2.800-2.500-2.800-5-3.600-7.500z'),
  /* mõisapark: värav */
  park: F('M-11-5.500h4.500V9.500H-11zM6.500-5.500H11V9.500H6.500z') + O(-8.75, -8.2, 2.1) + O(8.75, -8.2, 2.1) + J('M-6.500-2C-4-6 4-6 6.500-2M-6.500 7.600H6.500M-3.900-3.500V9.500M-1.300-4.600V9.500M1.300-4.600V9.500M3.900-3.500V9.500', 1.4),
  /* tuhamõis: sammastega häärber */
  mois: F('M-11.500-2.500L0-9.500 11.500-2.500V-.5h-23zM-11.500 7.500h23v2.500h-23z') + F('M-9.500 .5h3v6h-3zM-4.300 .5h2.600v6h-2.600zM1.700 .5h2.600v6H1.700zM6.500 .5h3v6h-3z') + T('M0-6.800l3.800 2.600h-7.600z'),
  /* rauakoda: alasi ja sädemed */
  rauakoda: F('M-11.500-2.500H-6.500V-4H10.500C10.500-.5 7.500 1.200 4 1.500L3.200 5.500H6.500V9.500H-6.500V5.500H-3.200L-4 1.500C-8 1.500-11 .5-11.500-2.500z') + F('M-1-11.500l1 2.700 2.600.4-2.200 1.400.4 2-1.800-1.300-1.800 1.300.4-2-2.200-1.400 2.600-.4zM6.200-9.500l1.200 1.200-1.200 1.200L5-8.300zM-7-8.800l1 1-1 1-1-1z'),
  /* kaevandus: kirka ja haamer risti */
  kaevandus: J('M-8 9.500L5-5M8 9.500L-5-5', 2.4) + F('M-.5-10.500C4.500-11 9-8.500 11-3.500 8.500-5.500 6.500-6.300 4.500-6L3-7.500C2.500-9 1.200-10 -.5-10.500z') + F('M-11-5.500L-6-10.500-1.800-6.300-6.800-1.300z'),
  /* seitsme sulg: seitse tuld suletud ukse ümber */
  sulg: O(0, -9, 1.7) + O(7, -5.6, 1.7) + O(8.8, 2, 1.7) + O(3.9, 8.1, 1.7) + O(-3.9, 8.1, 1.7) + O(-8.8, 2, 1.7) + O(-7, -5.6, 1.7) + F('M-3.800 5.500V-1C-3.800-3.500-2-5 0-5S3.800-3.500 3.800-1V5.500z') + T('M-.8-.5a1.200 1.200 0 1 1 1.600 0L1.400 3H-1.400z'),
  /* päikesehaud: loojuv pool päikest */
  haud: F('M-7 3.500A7 7 0 0 1 7 3.500z') + J('M0-5.800V-10.500M-6.600-3L-9.800-6.200M6.600-3L9.800-6.200M-3.500-5L-5.200-9M3.500-5L5.200-9', 1.7) + J('M-11 5.800H11M-7.500 8.800H7.500M-3.500 11.500H3.500', 1.6),
  /* põhjatu kaev */
  kaev: F('M-9.500 1.500H9.500V4.500H8V10H-8V4.500H-9.500z') + J('M-7 1.500V-7M7 1.500V-7', 2) + F('M-10-6L0-11.500 10-6 9-4.600 0-9.500-9-4.600z') + J('M0-7V-2.500', 1) + F('M-2.200-2.800H2.200L1.600 .8H-1.600z') + TJ('M-8 7.200H8M-3 4.500V7.200M3 4.500V7.200M0 7.200V10', .9),
  /* hukkunud laev */
  laev: F('M-11.500-.5C-6 3 3 3.500 11 1.500L7.500 7.500H-6C-9 5.500-10.500 3-11.500-.5z') + J('M-1.500 2L1-10.500M-5.500-6L6-3.800', 1.6) + F('M1.200-9.500C4.500-8 5.500-6 5.800-4.200L.2-5.200z') + J(LAINE(10), 1.7),
  /* talukelder: vaat */
  kelder: F('M-6-10H6C8.500-6.500 9.200-3 9.200 0S8.500 6.500 6 10H-6C-8.500 6.500-9.200 3-9.200 0S-8.500-6.500-6-10z') + TJ('M-7.800-6.300H7.800M-9 -2.600H9M-9 2.600H9M-7.800 6.300H7.800', 1.2) + O(0, 0, 1.4, 't'),
  /* pilliroosaar */
  roosaar: J('M-6.500 6C-7 1-8-3-10-6.500M-3.300 6C-3.300 0-4-5-5-10M0 6V-8M3.300 6C3.300 0 4-5 5-10.500M6.500 6C7 1 8-3 10-6', 1.7) + F('M-9.500 7.500C-6 4.500 6 4.500 9.500 7.500z') + J(LAINE(10.4), 1.5) + F('M-6-11.500l1.900 .6-.5 4.200-1.700-.4zM6-12l-1.900 .6.5 4.200 1.700-.4zM-1-9.500L0-12 1-9.500V-5.500H-1z'),
  /* vesiveski: vesiratas */
  veski: '<circle r="7.200" cy="-1.500" class="j" stroke-width="2"/><circle r="3.200" cy="-1.500" class="j" stroke-width="1.400"/>' + J('M0-12V9M-10.500-1.500H10.500M-7.400-8.900L7.400 5.900M7.400-8.900L-7.400 5.900', 1.7) + O(0, -1.5, 1.5) + J(LAINE(10.6), 1.7),
  /* hundikoobas: hundi käpajälg */
  hundikoobas: F('M0-.5C3.500-.5 7 3 6.600 6.200 6.300 8.800 3.500 9.500 0 8.200-3.500 9.500-6.300 8.800-6.600 6.200-7 3-3.500-.5 0-.5z') + '<ellipse cx="-3.300" cy="-6" rx="2.300" ry="3.400" class="f"/><ellipse cx="3.300" cy="-6" rx="2.300" ry="3.400" class="f"/><ellipse cx="-8.300" cy="-1.500" rx="2.100" ry="3" transform="rotate(-18 -8.300 -1.500)" class="f"/><ellipse cx="8.300" cy="-1.500" rx="2.100" ry="3" transform="rotate(18 8.300 -1.500)" class="f"/>' + J('M-3.700-9.600l-.4-2M3.700-9.600l.4-2', 1.3),
  /* kabel */
  kabel: F('M-8 9.500V0L0-6.500 8 0V9.500z') + F('M-.8-12h1.600V-5H-.8zM-2.800-10.400h5.600v1.600h-5.600z') + T('M-2 9.500V4.800a2 2 0 0 1 4 0V9.500z') + O(0, -.8, 1.3, 't'),
  /* viinaköök: katel ja toru */
  viinakook: F('M-9.500 9.500V3C-9.500-1-7-3-4.200-3.200L-3.700-6.500H-1.300L-.8-3.200C2-3 4.500-1 4.500 3V9.500z') + J('M-2.500-6.500C-2.500-10.500 1-10.500 4-9L8.800-6V2.500', 1.8) + F('M6.300 3.500h5V9.500h-5z') + TJ('M-9.500 3.200H4.500', 1.1) + O(8.8, .8, 1),
  /* ---- paiga kaart (liides-paik.js) ---- */
  /* teekivi: püstine kivi ringidega */
  teekivi: F('M-6 9.500L-7.200-3.500C-7-8-3.800-11.500 .3-11.300 4.600-11.100 7-7.500 6.800-3L6 9.500z') + '<circle cy="-3.400" r="4.300" class="tj" stroke-width="1.300"/><circle cy="-3.400" r="1.600" class="t"/>' + TJ('M0 .9V4.300', 1.3) + O(0, 6, 1.5, 't') + F('M-11 10.800h22v1.400h-22z'),
  /* suletud kirst */
  kirst: F('M-10.500-1.500V-3.500C-10.500-7-8.500-8.500-5.500-8.500H5.500C8.500-8.500 10.500-7 10.500-3.500V-1.500H2.800V-3H-2.800V-1.500z') + F('M-10.500 .2H-2.800V2.800H2.800V.2H10.500V8.500H-10.500z') + O(0, -.6, 1.1),
  /* aidakast: kirst rauast vöödega */
  aidakast: F('M-11-4.500C-11-8-9-9.500-6-9.500H6C9-9.500 11-8 11-4.500V-1H-11zM-11 .6H11V9H-11z') + TJ('M-6.800-9.500V9M6.800-9.500V9', 1.6) + '<rect x="-2.300" y="-2.600" width="4.600" height="5.400" rx=".8" class="t"/>' + O(0, -.2, .9),
  /* pood: kott mündiga */
  pood: F('M-3.500-10.500H3.500L5-8 2.800-5.500C7.500-3 9.800 1.200 9.300 5.200 8.900 8.600 5.500 10 0 10S-8.900 8.600-9.300 5.200C-9.800 1.200-7.500-3-2.800-5.500L-5-8z') + TJ('M-3-5.400H3', 1.2) + '<circle cy="2.700" r="3.500" class="tj" stroke-width="1.400"/>' + TJ('M0 .9V4.500', 1.3),
  /* ravi: kauss ja ürdioks */
  ravi: F('M-9.500 .5H9.500C9.500 5.500 6 8.300 3 8.800V10.500H-3V8.800C-6 8.300-9.500 5.500-9.500 .5z') + J('M.5-.5C.5-4 2-7.500 5.500-11', 1.5) + F('M2-5.200C-.8-4.800-3-6-3.600-8.600-1-9 1.200-7.800 2-5.200zM3.200-6.200C6-5.200 8.600-6 9.800-8.300 7.200-9.500 4.600-8.700 3.200-6.200z'),
  /* mäletaja: kirikinnas */
  mall: F('M-6.500 10V2.500C-9.500 .5-10.500-2.500-9.600-4.200-8.800-5.700-7-5.300-5.900-3.500V-7C-5.900-9.700-3.300-11.200 .2-11.200S6.800-9.500 6.800-6.500V10z') + TJ('M-6.500 6.800H6.800M-5.900-1L-3.700-3.200-1.500-1 .7-3.200 2.900-1 5.100-3.200 6.800-1.500M-5.900 2.800L-3.700 .6-1.500 2.800 .7 .6 2.900 2.800 5.100 .6 6.800 2.300', 1.2),
  /* inimene */
  inimene: O(0, -4.600, 4.700) + F('M-8.500 9.500C-8.500 3.500-5 1.200 0 1.200S8.500 3.500 8.500 9.500z'),
  /* murdunud šaht */
  saht: F('M-10.500 9.500L-7-9.500H-4L-6.800 9.500zM7-3.500H4.200L5 9.500H8.500z') + F('M-9-11L10.500-4.500 9.800-2-9.500-8.400z') + F('M-5.500 9.500L-3 4.500 0 6.500 2.500 3.500 4.600 9.500z') + J('M-1.500 1L-3.200-1.800M1.500-.5L2-3.400', 1.4)
};

/* Medaljon: rõngas on raud (käidud), messing (teekivi põleb) või katkendlik (käimata) */
const YHIS = '<svg class="tr-kmdefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<linearGradient id="kmRaud" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#b9b6ae"/><stop offset=".35" stop-color="#6d6b67"/><stop offset=".7" stop-color="#34322f"/><stop offset="1" stop-color="#585550"/></linearGradient>' +
  '<linearGradient id="kmMessing" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffe9ae"/><stop offset=".32" stop-color="#d79f45"/><stop offset=".7" stop-color="#7a4a18"/><stop offset="1" stop-color="#b9813a"/></linearGradient>' +
  '<radialGradient id="kmPohi" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#3b352e"/><stop offset=".6" stop-color="#1d1916"/><stop offset="1" stop-color="#0d0b0a"/></radialGradient>' +
  '<radialGradient id="kmHoog" cx=".5" cy=".62" r=".7"><stop offset="0" stop-color="#8a3c10"/><stop offset=".5" stop-color="#43200d"/><stop offset="1" stop-color="#170d08"/></radialGradient>' +
  '<radialGradient id="kmSiin" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="#d1452b"/><stop offset=".6" stop-color="#8a2413"/><stop offset="1" stop-color="#430d05"/></radialGradient>' +
  '<linearGradient id="kmLeek" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a1f"/><stop offset=".55" stop-color="#ffd55e"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>' +
  '<linearGradient id="kmSinileek" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3f7fd6"/><stop offset=".55" stop-color="#9cc8ff"/><stop offset="1" stop-color="#ecf6ff"/></linearGradient></defs></svg>';
/* o: { polev, kaidud, siin, vaike } */
const medaljon = (id, o) => {
  o = o || {}; const g = SUMBOL[id] || SUMBOL.kyla, ring = o.polev ? 'kmMessing' : 'kmRaud', pohi = o.siin ? 'kmSiin' : o.polev ? 'kmHoog' : 'kmPohi';
  return '<svg class="tr-med' + (o.polev ? ' polev' : '') + (o.kaidud ? ' kaidud' : ' kaimata') + (o.siin ? ' siin' : '') + '" viewBox="-22 -22 44 44" aria-hidden="true"><circle r="20.500" class="aar"/>' +
    (o.kaidud ? '<circle r="18.300" fill="url(#' + ring + ')"/><circle r="18.300" class="kant"/><circle r="15.200" class="kant"/>' + (o.polev ? [45, 135, 225, 315].map(a => '<path transform="rotate(' + a + ')" d="M0-21.500l2.400 3.200L0-15.100l-2.400-3.200z" class="neet"/>').join('') : [0, 90, 180, 270].map(a => '<circle r="1.200" cy="-16.750" transform="rotate(' + a + ')" class="neet"/>').join('')) : '<circle r="17" class="katkend"/>') +
    '<circle r="14.900" fill="url(#' + pohi + ')"/><g class="sumbol" transform="scale(' + (o.kaidud ? .92 : .88) + ')">' + g + '</g></svg>';
};
const LEEGIKUJU = ['M0 11C-5 11-8 7.800-7.600 3.600-7.200 0-4.200-2-3.600-6.800-3.500-8-3.700-9.300-4-10.500-.8-9 1.800-6 1.900-2.400 3.100-3.200 3.700-4.500 3.600-6 6.500-3.600 8-.6 7.700 3.400 7.300 7.800 4.500 11 0 11z', 'M0 9.500C-2.500 9.500-3.900 7.800-3.700 5.600-3.500 3.700-1.800 2.500-1.500-.2.3.8 1.700 2.200 1.800 4 2.400 3.600 2.700 3 2.700 2.200 3.900 3.300 4.100 4.700 3.900 6.100 3.500 8.300 2.100 9.500 0 9.500z'];
const LEEK = v => '<svg class="tr-leek ' + v + '" viewBox="-10 -14 20 26" aria-hidden="true"><path d="' + LEEGIKUJU[0] + '" fill="url(#' + (v === 'pea' ? 'kmLeek' : 'kmSinileek') + ')" class="v"/><path d="' + LEEGIKUJU[1] + '" fill="#fffbe6" opacity=".85"/></svg>';
/* Kangelase asukoht: vapikilp teravikuga alla */
const KILP = '<svg class="tr-kilp" viewBox="-15 -34 30 36" aria-hidden="true"><path d="M0 1L-6.500-7.500C-11-10-13-14.500-13-19.500V-31L0-33 13-31V-19.500C13-14.500 11-10 6.500-7.500z" class="v"/><path d="M0-2L-5.200-9C-8.800-11.200-10.400-15-10.400-19.300V-28.800L0-30.400 10.400-28.800V-19.300C10.400-15 8.800-11.200 5.200-9z" class="s"/>%</svg>';
const RELV = {
  sulane: '<path d="M-6-12.500L3-24.500M3.200-24.800L7.500-20.500" class="j" stroke-width="2"/><path d="M6.200-21.600l2.400 2.200-2.600 6.200-2-1.700z" class="f"/>',
  kytt: '<path d="M-4.500-27C6-24.500 6-14 -4.500-11.500" class="j" stroke-width="2"/><path d="M-4.500-27V-11.500" class="j" stroke-width="1"/><path d="M-6-19.250H6.500M3.800-21.600L6.800-19.250 3.800-16.900" class="j" stroke-width="1.500"/>',
  noid: '<path d="M2.500-10.500C1-14-1.500-15.500-1-19.500" class="j" stroke-width="2"/><circle cx="-.300" cy="-23.500" r="4.400" class="j" stroke-width="1.700"/><circle cx="-.300" cy="-23.500" r="1.800" class="f"/>'
};
/* Vägev vastane ootab: kolju */
const KOLJU = '<svg class="tr-koljuke" viewBox="-11 -11 22 23" aria-hidden="true"><path d="M0-10C5.800-10 9.500-6.200 9.500-1.500 9.500 1.500 8 3.500 6 4.600V8.500C6 9.600 5.200 10.200 4.200 10.200H-4.200C-5.200 10.200-6 9.600-6 8.500V4.600C-8 3.500-9.500 1.500-9.500-1.500-9.500-6.200-5.800-10 0-10z" class="v"/><path d="M-6.400-1.200C-6.400-3.200-5-4.200-3.600-4.200S-1.200-3.200-1.200-1.400-2.300 1.400-3.900 1.400-6.400.6-6.400-1.200zM6.400-1.200C6.400-3.200 5-4.200 3.600-4.200S1.200-3.200 1.200-1.400 2.300 1.400 3.900 1.400 6.400.6 6.400-1.200zM0 2.200L1.700 5.200H-1.700zM-3.100 7h1.200v3h-1.200zM-.6 7H.6v3H-.6zM1.900 7h1.200v3H1.900z" class="s"/></svg>';
U.kohamargid = { YHIS, SUMBOL, medaljon, kolju: KOLJU, leek: LEEK, leegiKuju: LEEGIKUJU, kilp: k => KILP.replace('%', RELV[k] || RELV.sulane) };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
