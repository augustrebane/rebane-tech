'use strict';
/* Taevaraud, liides: stiil. Lisatakse lehele alles siis, kui mäng avatakse (R.liides.stiil()).
   Klassid algavad eesliitega tr-, et demo lehe stiil ei segaks. Muutujad --p-… (pildid) paneb liides.js. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {};
U.FONDID = 'https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@400;600;700&family=Alegreya:ital,wght@0,400;0,500;0,700;1,400;1,500&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;1,400&display=swap';
U.CSS = `
.tr{
  --puit0:#0e0a07;--puit1:#17110c;--puit2:#241a12;--puit3:#38291b;
  --raud0:#121316;--raud1:#212329;--raud2:#383b42;--raud3:#6b7079;
  --linane:#efe5cf;--linane2:#c3b597;--linane3:#9b8d72;
  --tint:#2a1a0f;--tint2:#5a402a;--madar:#a8362a;--madar2:#e0694f;--madart:#8a2a1c;--pott:#3a5a86;--pott2:#8fb4e6;--kask:#e2b44c;--roh:#8fce7e;
  --huum:#ff6a35;--huum2:#ffb469;
  /* KEST: kõigi akende ühine alus (rpg/LEPING.md, jaotis 12). Pinnad tumedamast heledamani, jooned, veeris, päise kõrgus, vöö paksus ja neli kirjasuurust */
  --pind0:#0d0a08;--pind:#15110d;--pind2:#1f1913;--pind3:#2c241b;--joon:rgba(226,186,110,.14);--joon2:rgba(226,186,110,.36);--pronks:#64502f;
  --veeris:24px;--pais:54px;--voo:6px;--k-suur:26px;--k-ala:20px;--k-tekst:16.5px;--k-vaike:14.5px;
  --f-pealk:'Grenze Gotisch','Luminari','Palatino Linotype','Book Antiqua',Palatino,Georgia,serif;
  --f-tekst:'Alegreya','Palatino Linotype','Book Antiqua',Palatino,Georgia,serif;
  --f-sans:'Alegreya Sans','Optima','Candara','Noto Sans','Segoe UI',Roboto,system-ui,sans-serif;
  --ts:1;
  position:absolute;inset:0;overflow:hidden;z-index:5;font:400 calc(16px*var(--ts))/1.35 var(--f-sans);color:var(--linane);text-align:left;letter-spacing:0;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none;outline:0;font-variant-numeric:lining-nums;-webkit-font-smoothing:antialiased;isolation:isolate;cursor:default}
.tr.suur{--ts:1.14}
.tr *,.tr *::before,.tr *::after{box-sizing:border-box}
.tr :where(button,input){font:inherit;color:inherit;letter-spacing:inherit;margin:0;border-radius:0;-webkit-appearance:none;appearance:none}
.tr :where(button){border:0;background:none;padding:0;text-align:inherit;cursor:pointer;touch-action:manipulation}
.tr p,.tr h2,.tr h3,.tr h4,.tr ul,.tr ol,.tr dl,.tr dd,.tr figure{margin:0;padding:0;font-weight:inherit;list-style:none}
.tr svg{display:block}
.tr :focus-visible{outline:2px solid var(--kask);outline-offset:2px}
.tr-paneel:focus,.tr-raamat:focus,.tr-kirjaleht:focus,.tr-dialoog:focus,.tr-ekraan:focus{outline:0!important}
.tr .tr-peida,.tr [hidden]{display:none!important}
.tr canvas{display:block}
.tr *{font-variant-numeric:lining-nums!important}
.tr .tr-num,.tr .tr-num *{font-variant-numeric:lining-nums tabular-nums!important}
.tr .lugu,.tr .tr-jutt,.tr .tr-tykk,.tr .tr-tykk *,.tr .tr-lugu,.tr .tr-lugu *,.tr q{font-variant-numeric:oldstyle-nums!important}
.tr-kiht{position:absolute;inset:0}
.tr-sildid{z-index:1;pointer-events:none;width:100%;height:100%}
.tr-maailm{z-index:2;touch-action:none}
.tr-hud{z-index:3;pointer-events:none}
.tr-hud>*{position:absolute}
.tr-hud button{pointer-events:auto;touch-action:none}
.tr-i{width:1.5em;height:1.5em;fill:currentColor;flex:none}
.tr-i.j{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tr-mark{width:1.6em;height:1.6em;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}

/* ---------- Nupud ----------
   tavaline: tume plaat õhukese pronksjoonega · .pea: akna ainus peamine tegu · .vaikne: ilma plaadita · .oht: punakas kiri · .tr-ruut: ainult ikoon.
   Mänguvaates (.tr-hud) jäävad nupud rauast, sest seal on nad pildi, mitte akna osa. */
.tr .tr-nupp{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.5em;min-height:46px;min-width:46px;padding:0 18px;border:1px solid var(--pronks);border-radius:3px;background:linear-gradient(#2d251c,#1e1812);box-shadow:0 0 0 1px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,236,200,.1);font:700 1.03em/1.1 var(--f-sans);color:var(--linane);text-align:center;text-shadow:0 1px 1px rgba(0,0,0,.85);touch-action:manipulation}
.tr .tr-nupp:active,.tr .tr-nupp.all{background:linear-gradient(#100c09,#17120d);border-color:var(--kask);color:#fff}
.tr .tr-nupp:active>*{transform:translateY(1px)}
.tr .tr-nupp.pea{background:linear-gradient(#a83b28,#74231a);border-color:#cc7053;color:#fff5e6;box-shadow:0 0 0 1px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,220,190,.3)}
.tr .tr-nupp.pea:active,.tr .tr-nupp.pea.all{background:linear-gradient(#5b1811,#74231a)}
.tr .tr-nupp.vaikne{background:none;border-color:transparent;box-shadow:none;color:var(--linane2)}
.tr .tr-nupp.vaikne:active{background:rgba(255,236,200,.1);color:var(--linane)}
.tr .tr-nupp.oht:not(.pea):not([aria-disabled=true]){color:#ffab94}
.tr .tr-nupp[aria-disabled=true]{background:#17130f;border-color:#3b3222;color:#a1967f;box-shadow:0 0 0 1px rgba(0,0,0,.7);text-shadow:none}
.tr .tr-nupp small{font:500 .9em/1.1 var(--f-sans);color:var(--kask);margin-left:.25em}
.tr .tr-nupp.pea small{color:#ffe0b4}
.tr .tr-ruut{width:46px;height:46px;padding:0}
.tr .tr-ruut .tr-i{width:24px;height:24px}
.tr-tapp{position:absolute;right:-5px;top:-5px;width:14px;height:14px;transform:rotate(45deg);background:var(--huum);border:2px solid #2a0f08;box-shadow:0 0 10px var(--huum);pointer-events:none}
@media (hover:hover){.tr .tr-nupp:hover{border-color:#b08d53;background:linear-gradient(#3a3024,#282018)}.tr .tr-nupp.pea:hover{border-color:#eb9a78;background:linear-gradient(#bb4630,#86291e)}.tr .tr-nupp.vaikne:hover{border-color:transparent;background:rgba(255,236,200,.08);color:var(--linane)}.tr .tr-nupp[aria-disabled=true]:hover{background:#17130f;border-color:#3b3222}}
.tr .tr-hud .tr-nupp{padding:0 10px;border:9px solid transparent;border-radius:0;border-image:var(--p-nupp) 24 fill/12px stretch;background:linear-gradient(var(--nt,#25211f),var(--nt,#25211f)) padding-box,linear-gradient(#2a2a2d,#2a2a2d) 50%/calc(100% - 4px) calc(100% - 16px) no-repeat border-box,linear-gradient(#2a2a2d,#2a2a2d) 50%/calc(100% - 16px) calc(100% - 4px) no-repeat border-box;box-shadow:none}
.tr .tr-hud .tr-nupp:active,.tr .tr-hud .tr-nupp.all{border-image-source:var(--p-nupp-all);--nt:#0e0b0b}
.tr .tr-hud .tr-ruut{padding:0}
.tr .tr-hud .tr-ruut .tr-i{width:26px;height:26px}
/* kunstniku nupuraud on kirju: tumedam laik ikooni all hoiab selle selgena */
.tr.kunst .tr-hud .tr-nupp::before{content:'';position:absolute;inset:0;background:radial-gradient(closest-side,rgba(9,7,6,.66),rgba(9,7,6,.34) 70%,rgba(9,7,6,0));pointer-events:none}
.tr.kunst .tr-hud .tr-nupp>*:not(.tr-tapp){position:relative}
@media (hover:hover){.tr .tr-hud .tr-nupp:hover{filter:brightness(1.16)}}

/* ---------- Mänguvaade ---------- */
.tr-kera{position:relative;width:var(--kd);height:var(--kd);flex:none}
.tr-kera canvas{width:100%;height:100%}
.tr-kera b{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font:800 max(14px,calc(var(--kd)*.235))/1 var(--f-sans);text-shadow:0 0 3px #000,0 1px 3px #000,0 0 8px rgba(0,0,0,.9);font-variant-numeric:lining-nums tabular-nums;pointer-events:none}
.tr-keratekst{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);white-space:nowrap;font:700 15px/1 var(--f-sans);text-shadow:0 1px 3px #000,0 0 6px #000;padding-bottom:6px;opacity:0;transition:opacity .15s}
.tr-kera:hover .tr-keratekst{opacity:1}
.tr-kerad{display:flex;align-items:flex-end;left:6px;top:6px}
.tr-kerad .tr-kera+.tr-kera{margin-left:-7px}
.tr-tase{position:absolute;isolation:isolate;z-index:3;display:grid;place-items:center;width:30px;height:30px;font:800 15px/1 var(--f-sans);color:#ffe9c2;text-shadow:0 1px 2px #000;pointer-events:none}
.tr-tase::before{content:'';position:absolute;inset:3px;transform:rotate(45deg);background:linear-gradient(135deg,#5a4630,#2a1f14);border:2px solid #8c8a86;box-shadow:0 1px 4px #000;z-index:-1}
.tr-xp{left:0;right:0;bottom:0;height:7px;background:#0b0806 var(--p-voo-must) 0 100%/auto 7px;overflow:hidden;box-shadow:0 -1px 0 #000,0 -2px 6px rgba(0,0,0,.6)}
.tr-xp i{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--p-voo-kuld) 0 100%/auto 7px;transition:width .4s}
.tr-xp i::after{content:'';position:absolute;right:-1px;top:0;bottom:0;width:2px;background:#ffe9b0;box-shadow:0 0 8px 2px var(--kask)}

/* nupuratas telefonis */
.tr-osk{position:absolute;width:var(--d,52px);height:var(--d,52px);border-radius:50%;display:grid;place-items:center}
.tr .tr-osk{border-radius:50%}
.tr-osk>canvas,.tr-osk>.tr-rong{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;pointer-events:none}
.tr-osk .tr-rong{background:var(--p-oskusrong) center/100% 100%}
.tr-osk .tr-pilt{position:absolute;inset:7%;border-radius:50%;overflow:hidden;background:#17110d center/cover;box-shadow:inset 0 0 8px 2px rgba(0,0,0,.8)}
.tr-osk .tr-pilt>canvas{width:100%;height:100%}
.tr-osk .tr-taast{position:absolute;inset:7%;border-radius:50%;background:conic-gradient(rgba(6,4,3,.82) calc(var(--k,0)*1turn),transparent 0);display:grid;place-items:center;font:800 19px/1 var(--f-sans);color:#fff;text-shadow:0 0 4px #000,0 1px 3px #000;pointer-events:none}
.tr-osk.vaene .tr-pilt{filter:grayscale(.9) brightness(.5)}
.tr-osk.vaene::after{content:'';position:absolute;inset:7%;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(98,150,230,.65);pointer-events:none}
.tr-osk.all .tr-pilt{filter:brightness(1.35)}
.tr-osk.all{transform:scale(.94)}
.tr-osk.valmis .tr-pilt{animation:tr-valmis .45s}
.tr-osk .tr-klahv{position:absolute;right:-2px;bottom:-3px;min-width:18px;height:18px;padding:0 4px;display:grid;place-items:center;font:700 14px/1 var(--f-sans);background:#17120e;border:1px solid #6b5b44;color:var(--linane2);pointer-events:none}
.tr-alus .tr-osk .tr-arv{bottom:auto;top:-4px}
.tr-osk .tr-arv{position:absolute;right:-3px;bottom:-3px;min-width:22px;height:22px;padding:0 4px;display:grid;place-items:center;font:800 15px/1 var(--f-sans);border-radius:11px;background:#1b1410;border:1.5px solid #8c8a86;color:#fff;pointer-events:none}
.tr-osk.tyhi{opacity:.42}
.tr-osk.rynne .tr-rong{background-image:var(--p-ryndrong)}
.tr-osk.rynne .tr-pilt{inset:10%;background:radial-gradient(circle at 38% 30%,#7d2c20,#3b130d 62%,#1d0906);display:grid;place-items:center;color:#f6dcbf}
.tr-osk.rynne .tr-pilt .tr-i{width:56%;height:56%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.7))}
.tr-osk.rynne.tegu .tr-pilt .tr-i{transform:translateY(-7px) scale(.84)}
.tr-osk.rynne.tegu .tr-pilt{background:radial-gradient(circle at 38% 30%,#4c6a92,#1e314c 62%,#0d1623)}
.tr-osk.rynne.oskusega .tr-pilt{inset:8%}
.tr-osk .tr-klahv .tr-i{width:15px;height:15px}
.tr-plaat .tr-osk.parem .tr-klahv{padding:0 1px}
.tr-osk .tr-osksilt{position:absolute;left:50%;top:50%;transform:translate(-50%,52%);white-space:nowrap;font:800 15px/1 var(--f-sans);text-shadow:0 0 4px #000,0 1px 3px #000,0 0 7px #000;pointer-events:none}
.tr-osk.jook .tr-pilt{background:#120c09}
.tr-osk.vajalik{animation:tr-vajalik .8s infinite}
.tr-osk .tr-poiked{position:absolute;left:0;right:0;top:-3px;display:flex;justify-content:center;gap:4px;pointer-events:none}
.tr-pring{position:absolute;inset:-2px;border-radius:50%;background:conic-gradient(#cfe39a calc(var(--t,1)*1turn),rgba(207,227,154,.2) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));opacity:0;transition:opacity .35s;pointer-events:none}
.tr-pring.kaib{opacity:1}
.tr-poiked i{width:9px;height:9px;transform:rotate(45deg);background:#2a2018;border:1.5px solid #8c8a86}
.tr-poiked i.on{background:var(--kask);box-shadow:0 0 5px var(--kask)}
@keyframes tr-valmis{0%{filter:brightness(2.6)}100%{filter:none}}
@keyframes tr-vajalik{0%,100%{filter:none}50%{filter:brightness(1.5) drop-shadow(0 0 9px #ff5038)}}
.tr-kang{left:0;top:0;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;opacity:.4;transition:opacity .25s;background:radial-gradient(circle,rgba(12,8,6,.1) 30%,rgba(12,8,6,.55) 68%,rgba(12,8,6,.15) 71%);box-shadow:inset 0 0 0 2px rgba(200,190,170,.35)}
.tr-kang i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:var(--p-oskusrong) center/100% 100%,radial-gradient(circle at 36% 30%,#6f6a64,#2b2724 70%)}
.tr-kang.on{opacity:.9;transition:none}

/* arvuti alusriba */
.tr-alus{left:50%;bottom:0;transform:translateX(-50%);display:flex;align-items:flex-end;pointer-events:none}
.tr-alus .tr-kera{pointer-events:auto;z-index:2}
.tr-plaat{position:relative;display:flex;align-items:center;gap:8px;height:80px;margin:0 -18px;padding:14px 26px 4px;pointer-events:auto;border:7px solid transparent;border-bottom:0;border-image:var(--p-aaris) 14/7px round;background:linear-gradient(rgba(10,7,5,.35),rgba(10,7,5,.62)),var(--p-puit) 0 0/200px;background-clip:padding-box;box-shadow:0 -3px 14px rgba(0,0,0,.7)}
.tr-plaat .tr-xp{position:absolute;left:12px;right:12px;top:0;bottom:auto;height:11px;background-size:auto 11px;pointer-events:auto;box-shadow:0 1px 0 #000}
.tr-plaat .tr-xp i{background-size:auto 11px}
.tr-plaat .tr-osk{position:relative;--d:var(--pesa,50px);flex:none}
.tr-plaat .tr-vahe{width:2px;height:44px;background:linear-gradient(transparent,#6b5b44,transparent)}
.tr-plaat .tr-osk .tr-osksilt{display:none}
.tr-menyyd{display:grid;grid-template-columns:repeat(3,34px);gap:3px}
.tr-menyyd button small{display:none}
.tr-menyyd.lai{grid-template-columns:repeat(6,40px);gap:4px}
.tr-menyyd.lai button{width:40px;height:50px;align-content:center;gap:1px}
.tr-menyyd.lai button small{display:block;font:600 14px/1 var(--f-sans);color:var(--linane3)}
.tr-menyyd.lai .tr-i{width:24px;height:24px}
.tr-menyyd button{position:relative;width:34px;height:28px;display:grid;place-items:center;background:rgba(10,7,5,.5);border:1px solid #54462f;color:var(--linane2)}
.tr-menyyd button:hover{color:#fff;border-color:#a08a5c}
.tr-menyyd .tr-i{width:20px;height:20px}
.tr-menyyd .tr-tapp{width:10px;height:10px;right:-3px;top:-3px}

/* ülariba: minikaart, nupud, jälgija */
.tr-mini{right:6px;top:6px;width:var(--md);height:var(--md)}
.tr-mini canvas{position:absolute;inset:5%;width:90%;height:90%;border-radius:50%}
.tr .tr-mini{border-radius:50%}
.tr-mini .tr-nr{position:absolute;right:0;bottom:-3px;font:500 12px/1 var(--f-sans);color:rgba(214,196,158,.62);text-shadow:0 1px 2px #000,0 0 3px #000;pointer-events:none}
.tr-mini::after{content:'';position:absolute;inset:0;background:var(--p-kaardirong) center/100% 100%;pointer-events:none}
.tr-kiir{display:flex;gap:8px;right:8px}
/* koju ja tagasi: samasugune nupp nagu põige; kuulamise ajal täitub võru, ootav nael hõõgub */
.tr-kojupilt{position:absolute;inset:0;display:grid;place-items:center;color:#ffeccb;background:radial-gradient(circle at 38% 30%,#96692f,#432a11 66%,#1b1007)}
.tr-kojupilt.nael{color:#ffe0c0;background:radial-gradient(circle at 38% 30%,#a4491c,#4a1b0b 66%,#1c0a05)}
.tr-kojupilt .tr-i{width:60%;height:60%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.75))}
.tr-koju:active .tr-pilt{filter:brightness(1.35)}
.tr-koju:active{transform:scale(.94)}
.tr-koju .tr-klahv{z-index:2}
.tr-koju.tuhm .tr-pilt{filter:grayscale(.75) brightness(.55)}
.tr-koju::before{content:'';position:absolute;z-index:1;inset:-2px;border-radius:50%;background:conic-gradient(#ffd98c calc(var(--t,0)*1turn),rgba(255,217,140,.2) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));opacity:0;transition:opacity .3s;pointer-events:none}
.tr .tr-koju{transition:box-shadow .4s}
.tr .tr-koju.ootab{box-shadow:0 0 0 1.5px rgba(255,150,70,.7),0 0 13px 2px rgba(255,130,45,.45)}
/* jälgija soovitab: õrn hingav kuma, mitte vilkumine */
.tr .tr-koju.juhib{box-shadow:0 0 0 2px rgba(255,222,150,.85),0 0 16px 4px rgba(255,190,90,.5);animation:tr-kojukutse 2.8s ease-in-out infinite}
@keyframes tr-kojukutse{0%,100%{box-shadow:0 0 0 1.5px rgba(255,214,130,.5),0 0 9px 1px rgba(255,190,90,.25)}50%{box-shadow:0 0 0 2px rgba(255,228,165,.95),0 0 20px 6px rgba(255,190,90,.6)}}
.tr .tr-koju.kaib{box-shadow:0 0 16px 4px rgba(255,190,90,.5)}
.tr-koju.kaib::before{opacity:1}
.tr-kojuriba{left:50%;top:59%;transform:translateX(-50%);width:min(78vw,330px);text-align:center;pointer-events:none}
.tr.madal .tr-kojuriba{width:min(33vw,330px)}
.tr-kojuriba p{margin:0 0 7px;font:600 19px/1.2 var(--f-tekst);color:#ffe6b8;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 14px #000}
.tr.madal .tr-kojuriba p{font-size:17px}
.tr-kojuriba>div{height:9px;border:1px solid #6b5432;background:rgba(10,7,5,.82);box-shadow:0 0 0 2px rgba(0,0,0,.5)}
.tr-kojuriba i{display:block;height:100%;transition:transform .08s linear;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8a4a16,#ffb84f 70%,#fff0c4)}
.tr-kojuriba.tagasi i{background:linear-gradient(90deg,#5a1e10,#ff7a3c 70%,#ffd9b0)}
.tr-staat{display:flex;gap:4px;flex-wrap:wrap}
.tr-staat i{position:relative;isolation:isolate;width:28px;height:28px;display:grid;place-items:center;border:1.5px solid #6b5b44;background:var(--c,#2a2018);color:#fff}
.tr-staat i::after{content:'';position:absolute;inset:0;background:conic-gradient(rgba(0,0,0,.62) calc((1 - var(--k,1))*1turn),transparent 0)}
.tr-staat i>div>*{display:block;width:100%!important;height:100%!important}
.tr-staat i.hea{border-color:#7fa65f}
.tr-staat i.halb{border-color:#c0452f}
.tr-staat .tr-i{width:19px;height:19px}
.tr-staat b{position:absolute;z-index:1;right:-2px;bottom:-4px;font:800 14px/1 var(--f-sans);text-shadow:0 0 3px #000,0 0 3px #000}
/* ülesande jälgija (liides-ylesanded.js): iga ülesanne on tahvel, raudsihik istub tahvli vasakul serval. Kohad ja kõrgused annab sea(), siin on ainult sujuv liikumine nende vahel. */
.tr-jalgija{--sk:50px;--sv:32px;--ux:.34s cubic-bezier(.3,.75,.25,1);font:500 calc(15.5px*var(--ts))/1.23 var(--f-sans);text-shadow:0 1px 2px #000;color:var(--linane);pointer-events:none;transition:opacity .24s}
.tr-jalgija[hidden]{display:none}
.tr-jalgija.varjus{opacity:0}
.tr-jalgija.kohe,.tr-jalgija.kohe *,.tr-jalgija.kohe *::before,.tr-jalgija.kohe *::after{transition:none!important}
.tr .tr-jalgija button{pointer-events:auto;text-align:left}
.tr .tr-jalgija.varjus button,.tr-jalgija .varjus button,.tr .tr-jalgija button.varjus{pointer-events:none}
.tr-yl{position:absolute;z-index:0;top:0;right:0;display:block;width:var(--jl,280px);transition:transform var(--ux),height var(--ux),width var(--ux),opacity .24s}
.tr.puude .tr-yl{right:auto;left:23px}
/* kaks raami üksteise peal: kuldne põhilool, sinine kõrvallool; vahetus hajub */
.tr-yl::before,.tr-yl::after{content:'';position:absolute;inset:0;z-index:-1;border:14px solid transparent;border-image:var(--jr-muukuld) 56 fill/14px stretch;border-radius:9px;box-shadow:0 3px 10px rgba(0,0,0,.5);transition:opacity .3s,filter .8s}
.tr-yl::after{border-image-source:var(--jr-muu)}
.tr-yl.jalgitav::before{border-image-source:var(--jr-pea)}
.tr-yl.jalgitav::after{border-image-source:var(--jr-sini)}
.tr-yl.pea::after,.tr-yl.korval::before{opacity:0}
.tr-yl.uus::before,.tr-yl.uus::after{filter:brightness(1.75);transition:opacity .3s,filter .12s}
.tr.hiir .tr-yl.muu:hover::before,.tr.hiir .tr-yl.muu:hover::after,.tr.hiir .tr-yl.jalgitav:hover::before,.tr.hiir .tr-yl.jalgitav:hover::after{filter:brightness(1.3);transition:opacity .3s,filter .2s .06s}
.tr-ylaken{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.tr-ylsisu{position:absolute;top:0;right:0;display:block;width:var(--jl,280px);min-height:50px;padding:8px 13px 10px 36px;transition:opacity .16s}
.tr.puude .tr-ylsisu{right:auto;left:0}
.tr-yl h4{font:600 calc(21px*var(--ts))/1.08 var(--f-pealk);color:#ffd98c}
.tr-yl.korval h4{color:#cfe2ff}
.tr-yl.jalgitav h4{padding-right:calc(60px*var(--ts))}
.tr-yl .kaugus{position:absolute;top:8px;right:13px;width:3.7em;font:800 calc(15px*var(--ts))/1.5 var(--f-sans);color:#ffe9c2;white-space:nowrap;text-align:right;pointer-events:none;transition:opacity .16s,transform var(--ux)}
.tr-yl.korval .kaugus{color:#dbe8fa}
.tr-yl p{margin-top:2px;text-wrap:balance;text-decoration-line:line-through;text-decoration-color:transparent;text-decoration-thickness:1px}
.tr-yl .teel,.tr-yl .tapid{display:flex;align-items:center;height:calc(17px*var(--ts));margin-top:4px}
.tr-yl .teel{font:500 calc(14px*var(--ts))/1 var(--f-sans);color:#c9b486;white-space:nowrap}
.tr-yl .teel[hidden],.tr-yl .tapid[hidden],.tr-yl .loe[hidden]{display:none}
/* otsetee: teekivi, koju minek või nael viib sihi poole kiiremini kui jalad; lause ütleb, mida teha, ja on heledam kui paigad teel */
.tr-yl .teel>i{display:none;flex:none;width:8px;height:8px;margin:0 8px 0 2px;transform:rotate(45deg);background:linear-gradient(135deg,#ffe9ae,#c9832c);box-shadow:0 0 0 1px #1a0f06,0 0 7px rgba(255,170,60,.75)}
.tr-yl .teel[data-viis=kivi]>i{display:block}
.tr-yl .teel[data-viis=kivi],.tr-yl .teel[data-viis=koju],.tr-yl .teel[data-viis=nael]{color:#ffe2a0}
.tr-yl .kaugus.klahv{width:auto;min-width:23px;height:23px;top:7px;padding:0 6px;display:grid;place-items:center;font:700 14px/1 var(--f-sans);background:#17120e;border:1px solid #a37d3e;color:#ffe9c2;box-shadow:0 0 9px rgba(255,190,90,.35)}
.tr-yl .tapid{gap:3px;padding-left:1px}
.tr-yl .tapid>i{flex:none;width:9px;height:9px;transform:rotate(45deg) scale(.78);background:#0c0806;box-shadow:inset 0 0 0 1.3px #7d6a48}
.tr-yl .tapid.tihe>i{width:8px;height:8px;margin-right:-1px}
.tr-yl .tapid>i.on{background:linear-gradient(135deg,#fff0b8,#f0a93a);box-shadow:0 0 5px rgba(255,180,80,.65)}
.tr-yl.korval .tapid>i{box-shadow:inset 0 0 0 1.3px #55708f}
.tr-yl.korval .tapid>i.on{background:linear-gradient(135deg,#f2f8ff,#6fa3e6);box-shadow:0 0 5px rgba(110,170,255,.6)}
.tr-yl .tapid>i.uus,.tr-yl .tapid b.uus,.tr-yl .loe.uus{animation:tr-tappuus .9s ease-out}
@keyframes tr-tappuus{0%{filter:brightness(2.2)}}
.tr-yl .tapid b{margin-left:7px;font:800 calc(14px*var(--ts))/1 var(--f-sans);color:#ffe9c2}
.tr-yl.korval .tapid b{color:#dbe8fa}
.tr-yl .riba{flex:1;height:5px;background:#0c0806;box-shadow:inset 0 0 0 1px #7d6a48}
.tr-yl .riba i{display:block;height:100%;background:linear-gradient(90deg,#a8662a,#ffd98c);transition:width .5s}
/* kõrvalrida: alati üks rida, alati sama kõrge */
.tr-yl.muu{height:40px}
.tr-ylrida1{position:absolute;inset:0 calc(16px + 3.4em) 1px 24px;display:flex;align-items:center;gap:8px}
.tr-yl.muu h4{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:1px;font-size:calc(18px*var(--ts));line-height:1.25}
.tr-yl .loe{flex:none;font:800 calc(14px*var(--ts))/1.4 var(--f-sans);color:#e8c98b}
.tr-yl.korval .loe{color:#9cc3f2}
.tr-yl.muu .kaugus{top:calc(50% - .72em);font-size:calc(14px*var(--ts));line-height:1.4}
.tr-yl.tuleb,.tr-yl.laheb{opacity:0}
.tr .tr-jalgija .tr-yl.laheb{pointer-events:none}
/* sihik: nool, kohal leek, tehtud sammu järel linnuke */
.tr-sihik{position:absolute;left:calc(var(--sv)/-2);top:calc(50% - var(--sv)/2);width:var(--sv);height:var(--sv);background:var(--jr-rong) center/100% 100%;pointer-events:none}
.tr-yl.jalgitav .tr-sihik{left:0;top:0;width:var(--sk);height:var(--sk)}
.tr .tr-sihikunupp{position:absolute;z-index:1;left:calc(var(--sk)/-2);top:3px;width:var(--sk);height:var(--sk);border-radius:50%;transition:transform var(--ux)}
.tr-sihik::before,.tr-sihik::after{content:'';position:absolute;inset:20%;border-radius:50%;transition:opacity .3s}
.tr-sihik::before{background:radial-gradient(circle,rgba(255,180,74,.5),rgba(255,180,74,0) 70%)}
.tr-sihik::after{background:radial-gradient(circle,rgba(111,176,255,.5),rgba(111,176,255,0) 70%)}
.tr-yl.pea .tr-sihik::after,.tr-yl.korval .tr-sihik::before{opacity:0}
.tr-sihik>i,.tr-sihik>.leek{position:absolute;z-index:1;inset:0;opacity:0;transition:opacity .24s}
.tr-sihik svg{display:block;width:100%;height:100%}
.tr-sihik>.leek{inset:17%}
.tr-sihik .leek svg,.tr-sihik .leek *{animation:none}
.tr-sihik.nool>.noel{opacity:1}
.tr-yl.pea .tr-sihik.ei>.leek.kuld,.tr-yl.korval .tr-sihik.ei>.leek.sini{opacity:.5}
.tr-yl.pea .tr-sihik.kohal>.leek.kuld,.tr-yl.korval .tr-sihik.kohal>.leek.sini{opacity:1}
.tr-sihik>.koju,.tr-sihik>.nael{inset:26%;color:#ffdf9a;filter:drop-shadow(0 1px 1px #000)}
.tr-sihik.koju>.koju,.tr-sihik.nael>.nael{opacity:1}
.tr-sihik .noel path{transition:fill .3s,stroke .3s}
.tr-sihik .h{fill:#fff0b8}
.tr-sihik .v{fill:#f3b43e}
.tr-sihik .j{fill:none;stroke:#7a3f0c;stroke-width:1.1;stroke-linejoin:round}
.tr-yl.korval .tr-sihik .h{fill:#f2f8ff}
.tr-yl.korval .tr-sihik .v{fill:#86b6ee}
.tr-yl.korval .tr-sihik .j{stroke:#1f4678}
.tr-sihik .linnuke path{fill:none;stroke:#ffe9a8;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:32}
.tr-sihik .linnuke .t{stroke:#1a0d04;stroke-width:7.5}
.tr .tr-yl.tehtud .tr-sihik>.noel,.tr .tr-yl.tehtud .tr-sihik>.leek,.tr .tr-yl.tehtud .tr-sihik>.koju,.tr .tr-yl.tehtud .tr-sihik>.nael{opacity:0}
.tr-yl.tehtud .tr-sihik>.linnuke{opacity:1}
.tr-yl.tehtud .linnuke path{animation:tr-linnuke .45s ease-out}
@keyframes tr-linnuke{from{stroke-dashoffset:32}to{stroke-dashoffset:0}}
.tr-yl.tehtud p{color:#a99d87;text-decoration-color:rgba(255,207,122,.75);transition:color .3s,text-decoration-color .3s}
.tr-yl.valmis .kaugus{color:#bfe6a6}
.tr-yl.vahetub .tr-ylsisu,.tr-yl.vahetub .kaugus{opacity:0;transition:opacity .13s}
.tr-yljalus{position:absolute;top:0;right:0;display:flex;gap:6px;transition:transform var(--ux),opacity .24s}
.tr-yljalus.varjus,.tr .tr-yltapid.varjus{opacity:0;visibility:hidden;transition:transform var(--ux),opacity .2s,visibility 0s .2s}
.tr .tr-yljalus button{display:flex;align-items:center;gap:6px;min-height:28px;padding:2px 4px;font:500 14px/18px var(--f-sans);color:#cbbd9f}
.tr.hiir .tr-yljalus button:hover{color:#ffe9b8}
.tr-yljalus .tr-klahv{min-width:18px;height:18px;padding:0 4px;display:grid;place-items:center;font:700 14px/1 var(--f-sans);background:#17120e;border:1px solid #6b5b44;color:var(--linane2);text-shadow:none}
/* telefon: üks tahvel ja täpirida; täis täpp = siinsamas, suur = jälgitav */
.tr .tr-yltapid{position:absolute;top:0;left:23px;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 24px 8px 15px;transition:transform var(--ux),opacity .24s}
.tr-yltapid i{flex:none;width:9px;height:9px;transform:rotate(45deg);background:#1c1510;box-shadow:inset 0 0 0 1.5px #a37d3e,0 0 0 1px #0a0705,0 0 4px #000;transition:transform .25s,background-color .25s}
.tr-yltapid i.korval{background:#141a22;box-shadow:inset 0 0 0 1.5px #5e83b3,0 0 0 1px #0a0705,0 0 4px #000}
.tr-yltapid i.siin{background:#c98f35}
.tr-yltapid i.siin.korval{background:#6796d0}
.tr-yltapid i.on{transform:rotate(45deg) scale(1.35);background:#ffdf9a;box-shadow:0 0 0 1px #0a0705,0 0 8px #ffb84a}
.tr-yltapid i.on.korval{background:#dcebff;box-shadow:0 0 0 1px #0a0705,0 0 8px #6fb0ff}
.tr.puude .tr-jalgija{--sk:46px;font-size:calc(15px*var(--ts));line-height:1.2}
.tr.puude .tr-ylsisu{padding:7px 12px 9px 32px}
.tr.puude .tr-yl h4{font-size:calc(19px*var(--ts))}
.tr.puude .tr-yl .teel,.tr.puude .tr-yl .tapid{margin-top:3px}
.tr.puude .tr-yl .kaugus{top:7px;right:12px}
/* ainult nool ja kaugus */
.tr-jalgija.kokku .tr-yl.jalgitav{width:98px}
.tr-jalgija.kokku .tr-ylsisu>*{opacity:0;visibility:hidden;transition:opacity .12s,visibility 0s .12s}
.tr-ylsisu>*{transition:opacity .2s .12s}
.tr-jalgija.kokku .tr-yl.jalgitav .kaugus{transform:translateY(6px)}
.tr-jalgija.kokku .tr-sihikunupp{transform:translateY(-3px)}
.tr-jalgija.kokku .tr-yl.muu{opacity:0;visibility:hidden;pointer-events:none;transition:transform var(--ux),opacity .2s,visibility 0s .2s}

/* sihtmärgi ja bossi riba */
.tr-siht{display:flex;flex-direction:column;align-items:center;gap:2px;text-shadow:0 1px 3px #000,0 0 7px #000}
.tr-siht h4{font:700 17px/1.1 var(--f-sans);color:var(--c,var(--linane))}
.tr-siht small{font:500 14px/1.15 var(--f-sans);color:var(--linane2);text-align:center}
.tr-siht .tr-elu{width:190px}
/* Oskuse mõju sellele, kelle nimi üleval on: kuldne nool üles = hea, tuhm kilp = halb */
.tr-osk.mhea::before,.tr-osk.mhalb::before{content:'';position:absolute;z-index:2;left:50%;top:-7px;width:18px;height:13px;margin-left:-9px;pointer-events:none;filter:drop-shadow(0 1px 1px #000)}
.tr-osk.mhea::before{background:#ffd76a;clip-path:polygon(50% 0,100% 50%,100% 78%,50% 28%,0 78%,0 50%,50% 0,50% 50%,100% 100%,100% 100%,50% 58%,0 100%,0 100%,50% 50%)}
.tr-osk.mhalb::before{width:13px;height:15px;margin-left:-6.500px;background:#9a9184;clip-path:polygon(0 0,100% 0,100% 55%,50% 100%,0 55%)}
.tr-osk.mhalb .tr-pilt{filter:saturate(.45) brightness(.72)}
.tr-mojud{display:flex;gap:5px;justify-content:center;margin-top:2px}
.tr-mojud i{position:relative;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(14,9,7,.82);color:var(--c);border:1.5px solid var(--c)}
.tr-mojud svg{width:14px;height:14px}
.tr-mojud .hea{box-shadow:0 0 7px -1px var(--c)}
.tr-mojud .halb{color:#8d8579;border-color:#6d665c}
.tr-mojud .hea::after,.tr-mojud .halb::after{content:'';position:absolute;right:-4px;bottom:-3px;width:0;height:0;border:4.500px solid transparent}
.tr-mojud .hea::after{border-bottom:7px solid var(--c);border-top:0}
.tr-mojud .halb::after{border-top:7px solid #a89f92;border-bottom:0}
/* püstine telefon: kerade ja kaardi vahel, kindel laius */
.tr.pysti .tr-siht:not(.tr-boss) h4{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;line-height:17px}
.tr.pysti .tr-siht:not(.tr-boss) .tr-elu{width:100%;height:10px}
.tr.pysti .tr-siht:not(.tr-boss) small{line-height:15px;text-wrap:balance}
.tr.pysti .tr-staat{gap:3px}
.tr.pysti .tr-staat i{width:24px;height:24px}
.tr.pysti .tr-staat .tr-i{width:16px;height:16px}
.tr-elu{position:relative;height:12px;background:#180b08;border:2px solid #4d4a48;box-shadow:0 1px 4px #000,inset 0 0 5px #000;overflow:hidden}
.tr-elu i{position:absolute;inset:0;transform-origin:0 50%;background:linear-gradient(#d8503a,#8d2115 55%,#5f130b)}
.tr-elu i.jarel{background:#e9b06a;opacity:.75;transition:transform .5s .25s}
.tr-elu u{position:absolute;top:0;bottom:0;width:2px;background:#0c0705;box-shadow:1px 0 0 rgba(255,220,180,.25)}
.tr-boss h4{font:700 27px/1 var(--f-pealk);color:#ffe3c0;letter-spacing:.01em}
.tr-boss .tr-elu{width:100%;height:20px;border:0;outline:0}
.tr-boss .tr-eluraam{position:relative;width:100%;padding:5px;border:6px solid transparent;border-image:var(--p-aaris) 14 /7px round;background:#120b08;background-clip:padding-box}
.tr-boss.murtud .tr-elu i:not(.jarel){background:linear-gradient(#ffb469,#e2572c 55%,#8a2411)}
.tr .tr-hyya{margin-top:4px;min-height:46px;padding:0 20px;font-family:var(--f-pealk);font-size:21px;font-weight:600;animation:tr-hyya 1.6s infinite}
@keyframes tr-hyya{0%,100%{box-shadow:0 0 0 0 rgba(255,106,53,0),0 0 14px 1px rgba(255,106,53,.35)}50%{box-shadow:0 0 0 3px rgba(255,106,53,.25),0 0 26px 7px rgba(255,106,53,.6)}}

/* Hõljuvad tahvlid mängu kohal: teade, leid ja õpetuse vihje on ühesugused. Vasaku serva värv ütleb, millest jutt käib (--c). Ilmuvad ja kaovad hajudes, midagi ei liigu. */
.tr-teated{z-index:12;pointer-events:none}
.tr-teated>*{position:absolute}
.tr-teade,.tr-leid,.tr-vihje{color:var(--linane);background:linear-gradient(rgba(26,21,16,.93),rgba(14,11,9,.96));border:1px solid rgba(226,186,110,.24);border-radius:3px;box-shadow:inset 3px 0 0 var(--c,#c9a55a),0 0 0 1px rgba(0,0,0,.8),0 4px 14px rgba(0,0,0,.45);animation:tr-ilmu .16s}
.tr-rida{display:flex;flex-direction:column;align-items:flex-start;transition:top .3s cubic-bezier(.3,.75,.25,1),bottom .3s cubic-bezier(.3,.75,.25,1),opacity .2s}
.tr-teade.tuhm,.tr-leid.tuhm{opacity:0}
/* kiri, mis jääks kangelase peale, on läbipaistev */
.tr-teade,.tr-leid,.tr-vihje{transition:opacity .2s}
.tr-teated .labi{opacity:.13!important}
/* arvutis ja püstises telefonis on alumine serv paigal ja teine teade tuleb esimese kohale, külili telefonis on paigal ülemine serv */
.tr.hiir .tr-rida,.tr.pysti .tr-rida:not(.aknas){flex-direction:column-reverse}
.tr-teatekoht{display:flex;align-items:flex-start}
.tr.hiir .tr-teatekoht,.tr.pysti .tr-rida:not(.aknas) .tr-teatekoht{align-items:flex-end}
.tr-teade{display:flex;align-items:center;gap:10px;max-width:320px;margin:3px 0;padding:9px 15px 10px 16px;font:500 16px/1.24 var(--f-sans);text-shadow:0 1px 1px #000}
.tr-teade span,.tr-teade i{text-wrap:pretty}
.tr-teade>.tr-i{width:20px;height:20px;color:var(--c)}
.tr-teade .leek{flex:none;width:17px;height:22px}
.tr-teade .leek svg{display:block;width:17px;height:22px}
.tr-teade.lahkub{opacity:0;transition:opacity .16s}
.tr-teade canvas{width:28px;height:28px;object-fit:contain}
.tr-teade b{color:var(--c,var(--linane));font-weight:700}
.tr-teade.koht{display:block;max-width:min(320px,calc(100vw - 84px));padding:11px 18px 12px}
.tr-teade.koht b{display:block;font:600 20px/1.1 var(--f-pealk);color:#f3dfb4}
.tr-teade.koht i{display:block;font:italic 400 16.5px/1.34 var(--f-tekst);color:#d9caa8;margin-top:3px}
/* püstises telefonis on teated väiksemad ja maa paistab läbi; koha lugu on telefonis ilma kastita nagu subtiiter */
.tr.pysti .tr-rida:not(.aknas) .tr-teatekoht{max-width:100%}
.tr.pysti.puude .tr-rida:not(.aknas) .tr-teade{max-width:min(310px,100%);gap:9px;padding:6px 12px 7px;font-size:15.5px;background:linear-gradient(rgba(26,21,16,.8),rgba(14,11,9,.86))}
.tr.pysti.puude .tr-rida:not(.aknas) .tr-teade canvas{width:24px;height:24px}
.tr.puude .tr-rida:not(.aknas) .tr-teatekoht:has(>.koht){width:100%}
.tr.puude .tr-rida:not(.aknas) .tr-teade.koht{width:100%;max-width:none;padding:9px 26px 11px;text-align:center;border:0;box-shadow:none;background:radial-gradient(closest-side,rgba(9,6,4,.82),rgba(9,6,4,.56) 60%,rgba(9,6,4,0));text-shadow:0 1px 2px #000,0 0 6px #000,0 0 12px #000}
.tr.puude .tr-rida:not(.aknas) .tr-teade.koht b{font-size:calc(19px*var(--ts2,1))}
.tr.puude .tr-rida:not(.aknas) .tr-teade.koht i{font-size:calc(16px*var(--ts2,1));line-height:1.28;text-wrap:balance}
.tr-rida.kesk{flex-direction:column-reverse}
/* lahtise akna ajal: arvutis akna alumises servas, telefonis akna pealkirja kohal */
.tr-rida.aknas{position:absolute;z-index:46;left:50%;bottom:24px;transform:translateX(-50%);flex-direction:column-reverse;align-items:center;pointer-events:none}
.tr-rida.aknas .tr-teatekoht{align-items:flex-end}
.tr-rida.aknas .tr-teade{max-width:min(520px,calc(100vw - 40px));background:linear-gradient(#221c15,#15110d);box-shadow:inset 3px 0 0 var(--c,#c9a55a),0 0 0 1px #000,0 6px 22px #000}
.tr:not(.avatud):not(.ekraanil) .tr-rida.aknas{opacity:0;transition:opacity .16s}
.tr.pysti .tr-rida.aknas,.tr.madal .tr-rida.aknas{left:6px;right:58px;top:1px;bottom:auto;transform:none;flex-direction:column;align-items:stretch}
.tr.pysti .tr-rida.aknas .tr-teatekoht,.tr.madal .tr-rida.aknas .tr-teatekoht{align-items:flex-start}
.tr.madal .tr-rida.aknas{left:70px;right:auto;top:0}
.tr.pysti .tr-rida.aknas .tr-teade,.tr.madal .tr-rida.aknas .tr-teade{flex:1;min-height:42px;padding-block:5px 6px}
.tr.jutuaeg .tr-rida.aknas{top:12px;bottom:auto;flex-direction:column}
.tr.pysti.ekraanil .tr-rida.aknas,.tr.madal.ekraanil .tr-rida.aknas{right:6px}
.tr.jutuaeg .tr-rida:not(.aknas){opacity:0;transition:opacity .16s}
/* suur pealkiri üle ekraani: uus paik, tase, tehtud ülesanne */
.tr-loosung{left:0;right:0;top:var(--ty,24%);text-align:center;padding:0 16px;text-shadow:0 2px 5px #000,0 0 22px #000;animation:tr-loosung 3.6s both}
.ekraanil .tr-loosung{visibility:hidden}
.tr-loosung h2{font:600 calc(clamp(38px,11vmin,64px)*var(--ts2,1))/1 var(--f-pealk);color:#fbeed6;text-wrap:balance}
.tr-loosung p{font:italic 500 calc(18px*var(--ts2,1))/1.3 var(--f-tekst);color:#ddcfae;margin-top:9px;text-wrap:balance}
.tr-loosung .tr-riba2{height:9px;width:min(230px,60%);margin:12px auto 0;background:var(--p-voo-tume) center/auto 9px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.tr-loosung.huum h2{color:#ffd0a6;text-shadow:0 0 18px var(--huum),0 0 46px var(--huum),0 2px 4px #000}
.tr-loosung.lyhike{animation-duration:2.4s}
.tr-loosung.lahkub{animation:none;opacity:0;transition:opacity .15s}
.tr.ekraanil .tr-loosung{display:none}
/* telefonis väiksem ja pehme varju peal: maa selle all võib olla hele */
.tr.puude .tr-loosung{padding:7px 24px 10px;background:radial-gradient(closest-side,rgba(9,6,4,.6),rgba(9,6,4,.34) 60%,rgba(9,6,4,0))}
.tr.puude .tr-loosung h2{font-size:calc(clamp(30px,9vmin,38px)*var(--ts2,1))}
.tr.puude .tr-loosung p{font-size:calc(17px*var(--ts2,1));line-height:1.24;margin-top:6px}
.tr.puude .tr-loosung .tr-riba2{height:7px;margin-top:8px;background-size:auto 7px}
.tr.puude .tr-teade:not(.koht) span{overflow-wrap:break-word}
/* lühike püstine ekraan: kirjad on kitsas nurgas juhtkangi kohal */
.tr.nurgakirjad .tr-loosung{padding:6px 6px 8px}
.tr.nurgakirjad .tr-loosung h2{font-size:calc(28px*var(--ts2,1))}
.tr.nurgakirjad .tr-loosung p{font-size:calc(16px*var(--ts2,1))}
.tr.pysti.puude.nurgakirjad .tr-rida:not(.aknas) .tr-teade.koht{padding:7px 8px 9px}
/* pika nimega leiu teade jääb külili telefonis koju minemise ribast (33vw keskel) vasakule */
.tr.madal.puude .tr-rida:not(.aknas) .tr-teade:not(.koht){max-width:min(320px,calc(50vw - min(16.5vw,165px) - 20px))}
.tr.madal.nurgakirjad .tr-rida:not(.aknas) .tr-teade{max-width:var(--rl,190px);padding:5px 10px 6px;gap:7px;font-size:15px}
.tr.madal.nurgakirjad .tr-rida.kesk .tr-teade.koht{max-width:none;padding:6px 6px 8px}
.tr.madal.nurgakirjad .tr-rida.kesk .tr-teade.koht i{font-size:calc(15px*var(--ts2,1));line-height:1.2}
.tr.madal.nurgakirjad .tr-utlus{padding:6px 8px 8px;font-size:calc(15.5px*var(--ts));line-height:1.2}
.tr.madal.nurgakirjad .tr-leid{padding:6px 10px 7px}
.tr.madal.nurgakirjad .tr-leid>canvas{display:none}
.tr.madal.nurgakirjad .tr-leid h4{font-size:16px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.tr.madal.nurgakirjad .tr-leid p{font-size:14px}
.tr.madal.nurgakirjad .tr-leid .tr-nupp{min-height:40px;margin-top:5px}
.tr.pysti.puude.nurgakirjad .tr-rida:not(.aknas) .tr-teade.koht i{font-size:calc(15.5px*var(--ts2,1));line-height:1.24}
.tr.pysti.puude.nurgakirjad .tr-utlus{padding:7px 8px 9px;font-size:calc(16px*var(--ts));line-height:1.22}
.tr.pysti.puude.nurgakirjad .tr-vihje{padding:8px 11px 9px 13px;font-size:15.5px}
@keyframes tr-loosung{0%{opacity:0}7%,84%{opacity:1}100%{opacity:0}}
.tr-utlus{position:absolute;left:0;top:0;z-index:10;width:max-content;max-width:min(330px,calc(100vw - 24px));padding:12px 22px 14px;text-align:center;pointer-events:none;opacity:0;font:italic 500 calc(18px*var(--ts))/1.28 var(--f-tekst);color:#ffe2c0;text-shadow:0 1px 2px #000,0 0 6px #000,0 0 12px #000;background:radial-gradient(closest-side,rgba(9,5,4,.8),rgba(9,5,4,.5) 60%,rgba(9,5,4,0));text-wrap:balance}
.tr-utlus b{display:block;font:600 22px/1.05 var(--f-pealk);font-style:normal;color:#ff9a6a;margin-bottom:3px}
.tr.pysti .tr-utlus,.tr.pysti .tr-utlus.all{max-width:calc(100vw - 24px)}
.tr.pysti.puude .tr-utlus{padding:9px 24px 11px;font-size:calc(17px*var(--ts));line-height:1.25}
.tr-utlus.l-nimega b{color:#ffdc6b}
.tr-utlus.all{max-width:min(620px,calc(100vw - 420px))}
.tr.puude .tr-utlus.l-jutt{padding:6px 16px 9px;font-size:calc(16px*var(--ts));line-height:1.22}
.tr.puude .tr-utlus.l-jutt b{font-size:18px;margin-bottom:1px}
.tr.madal .tr-utlus.all{max-width:max(260px,min(372px,calc(100vw - 474px)))}
.tr-utlus.l-hyyd span,.tr-utlus.l-parast span{color:#ffe9b8}
.tr-aar{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 52%,rgba(150,14,6,.62) 100%)}
.tr-aar.on{animation:tr-aar 1s infinite}
@keyframes tr-aar{0%,100%{opacity:.55}14%{opacity:1}30%{opacity:.6}42%{opacity:.88}}
/* leitud ese: pilt, nimi ja mis läheb paremaks */
.tr-leid{display:flex;align-items:center;gap:12px;width:min(268px,calc(100vw - 112px));padding:10px 12px 11px 14px;pointer-events:auto;cursor:pointer}
.tr-leid>canvas{width:50px;height:62px;object-fit:contain;flex:none;filter:drop-shadow(0 0 5px color-mix(in srgb,var(--c) 60%,transparent))}
.tr-punktipilt{display:block;flex:none;width:38px;height:38px;color:var(--c);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--c) 50%,transparent))}
.tr-punktipilt svg{width:100%;height:100%;display:block}
.tr.madal .tr-leid{width:100%}
/* püstises telefonis üks madal rida: pilt, nimi ja nupp kõrvuti */
.tr.pysti.puude .tr-leid{width:min(360px,100%);gap:10px;padding:7px 8px 7px 12px}
.tr.pysti.puude .tr-leiud.paremal .tr-leid{margin-left:auto}
.tr.pysti.puude .tr-leid>canvas{width:40px;height:50px}
.tr.pysti.puude .tr-leid div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px}
.tr.pysti.puude .tr-leid h4{font-size:17px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;align-self:end}
.tr.pysti.puude .tr-leid p{grid-row:2;align-self:start;font-size:14.5px}
.tr.pysti.puude .tr-leiud.napp .tr-leid{padding-block:3px;gap:8px}
.tr.pysti.puude .tr-leiud.napp .tr-leid>canvas{width:32px;height:40px}
.tr.pysti.puude .tr-leiud.napp h4{font-size:15.5px;-webkit-line-clamp:1}
.tr.pysti.puude .tr-leiud.napp p{font-size:14px;line-height:1.15}
.tr.pysti.puude .tr-leid .tr-nupp{grid-column:2;grid-row:1/3;width:auto;min-width:78px;margin-top:0;padding-inline:12px}
.tr-leid div{flex:1;min-width:0}
.tr-leid h4{font:600 19px/1.08 var(--f-pealk);color:var(--c);text-shadow:0 1px 1px #000}
.tr-leid p{font:600 15px/1.25 var(--f-sans);margin-top:1px}
.tr .tr-leid .tr-nupp{width:100%;min-height:44px;margin-top:8px}
.tr-hea{color:var(--roh)}.tr-halb{color:#ff8f78}

/* õpetus */
.tr-vihje{z-index:11;pointer-events:none;display:flex;align-items:center;gap:12px;max-width:min(330px,calc(100% - 24px));padding:10px 16px 11px 18px;font:500 16.5px/1.3 var(--f-sans);text-shadow:0 1px 1px #000}
.tr.lai .tr-vihje{max-width:490px}
.tr-vihje kbd{display:inline-block;font:600 14.5px/1 var(--f-sans);padding:3px 7px;border:1px solid #6f5c3a;border-radius:3px;background:rgba(0,0,0,.4);color:#ffe9c2}
.tr-vihje b{color:var(--kask);font-weight:700}
.tr-sorm{position:absolute;z-index:11;width:52px;height:52px;margin:-26px;border-radius:50%;border:3px solid #ffe9c2;background:rgba(255,233,194,.22);pointer-events:none;animation:tr-sorm 1.7s infinite}
.tr-sorm.paremale{animation-name:tr-sormp}
@keyframes tr-sorm{0%{transform:scale(1.4);opacity:0}25%,60%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes tr-sormp{0%{transform:translate(0,0) scale(1.3);opacity:0}20%{transform:none;opacity:1}75%{transform:translate(38px,-26px);opacity:1}100%{transform:translate(38px,-26px) scale(1.3);opacity:0}}

/* ---------- Paneelid ---------- */
.tr-varjuta{z-index:19;background:radial-gradient(ellipse at 50% 40%,rgba(9,6,4,.62),rgba(5,3,2,.9));animation:tr-ilmu .18s}
@keyframes tr-ilmu{from{opacity:0}}
/* Aken. Kõigil sama suurus ja koht: sakk, rist ja raam ei liigu, kui üks aken teise vastu vahetub. Raam on õhuke, pind rahulik, ainus ornament on kirivöö päise all. */
.tr-paneel{position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;background:radial-gradient(ellipse 80% 60% at 50% 0,rgba(74,54,35,.34),transparent 72%),linear-gradient(rgba(21,17,13,.93),rgba(12,9,7,.97)),var(--p-puit) 50% 0/192px;background-color:var(--pind);animation:tr-ava .16s ease-out;font-size:1em}
@keyframes tr-ava{from{opacity:0}}
.tr-pais{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;height:calc(var(--pais) + var(--voo));padding:0 6px var(--voo) var(--veeris)}
.tr-pais::after,.tr.lai .tr-paneel.vahtidega::before{content:'';position:absolute;left:0;right:0;bottom:0;height:var(--voo);background:var(--p-voo-tume) 50% 0/auto var(--voo);box-shadow:0 -1px 0 #000,0 1px 0 #000,0 3px 7px rgba(0,0,0,.55);pointer-events:none}
.tr-pais h2{flex:1;min-width:0;font:600 var(--k-suur)/1 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px 0}
.tr-pais .tr-raha{display:inline-flex;align-items:center;gap:6px;font:700 16px/1 var(--f-sans);color:#ffe0a0;white-space:nowrap}
.tr-pais .tr-raha .tr-i{width:19px;height:19px;color:#e2b44c}
.tr .tr-pais .tr-sulge{flex:none;align-self:flex-start;width:44px;height:44px;min-height:44px;min-width:44px;margin-top:calc((var(--pais) - 44px)/2)}
.tr-sisu{position:relative;flex:1;min-height:0;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;padding:12px;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-sisu.kinni{overflow:hidden;touch-action:none}
/* jalus: kuni neli vihjet, mida hiir ja klahvid selles aknas teevad (ainult arvutis) */
.tr-vihjeriba{flex:none;display:none;align-items:center;justify-content:center;gap:6px 26px;height:34px;padding:0 var(--veeris);border-top:1px solid var(--joon);font:500 14.5px/1 var(--f-sans);color:#a99c80;white-space:nowrap;overflow:hidden}
.tr.lai.hiir .tr-vihjeriba{display:flex}
.tr-vihjeriba>span{display:inline-flex;align-items:center;gap:8px}
.tr-vihjeriba kbd,.tr-klahvike{display:inline-grid;place-items:center;min-width:22px;height:20px;padding:0 6px;border:1px solid #57482f;border-radius:3px;background:rgba(0,0,0,.35);font:600 calc(14px*var(--ts))/1 var(--f-sans);color:var(--linane2)}
.tr-kerivihje{position:absolute;z-index:46;left:0;top:0;height:44px;display:grid;place-items:end center;padding-bottom:3px;color:var(--kask);background:linear-gradient(rgba(12,9,7,0),rgba(12,9,7,.92) 78%);pointer-events:none}
.tr-kerivihje.all{color:var(--madart);background:none}
.tr-kerivihje .tr-i{width:19px;height:19px;transform:rotate(90deg);animation:tr-kerivihje 1.5s ease-in-out infinite}
@keyframes tr-kerivihje{50%{transform:translateY(2px) rotate(90deg)}}
.tr-kerib{overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
/* Sakid: ikoon ja nimi ilma plaadita, valitud on hele ja kuldse joonega. Arvutis päise sees, püstises telefonis all sõrme juures, külili telefonis vasakus servas */
.tr-vahed{position:relative;z-index:2;flex:none;display:flex;background:var(--pind0);box-shadow:0 -1px 0 #000,inset 0 1px 0 var(--joon2)}
.tr-vahed button{position:relative;flex:1 1 0;min-width:0;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 14px/1 var(--f-sans);color:#ab9d80;text-shadow:0 1px 1px #000}
.tr-vahed button::after{content:'';position:absolute;left:14%;right:14%;top:0;height:2px;background:var(--kask);box-shadow:0 0 9px rgba(226,180,76,.75);opacity:0}
.tr-vahed button[aria-selected=true]{color:#fff3da}
.tr-vahed button[aria-selected=true]::after{opacity:1}
.tr-vahed button[aria-selected=true] .tr-i{color:var(--kask)}
.tr-vahed .tr-i{width:22px;height:22px}
.tr-vahed .tr-tapp{right:calc(50% - 21px);top:7px;width:9px;height:9px;border-width:1px;box-shadow:0 0 6px var(--huum)}
.tr.lai .tr-paneel{inset:auto;left:50%;top:50%;width:min(1240px,calc(100% - 40px));height:min(780px,calc(100% - 36px));transform:translate(-50%,-50%);border-radius:4px;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px var(--pronks),inset 0 0 0 3px rgba(0,0,0,.6),0 0 0 1px #000,0 22px 80px 10px #000;padding:3px}
.tr.lai .tr-paneel::after{content:'';position:absolute;z-index:3;inset:-3px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cg transform='rotate(0 14 14)'%3E%3Cpath d='M1 27.500V6.500L6.500 1H27.500L23 6.500H8.500L6.500 8.500V23z' fill='%23413a30' stroke='%23000'/%3E%3Cpath d='M2.500 24V7.200L7.200 2.500H24' fill='none' stroke='%23c9b184' stroke-opacity='.7'/%3E%3Ccircle cx='6.600' cy='6.600' r='1.700' fill='%23e2c98f' stroke='%23000' stroke-width='.8'/%3E%3C/g%3E%3C/svg%3E") 0 0/28px 28px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cg transform='rotate(90 14 14)'%3E%3Cpath d='M1 27.500V6.500L6.500 1H27.500L23 6.500H8.500L6.500 8.500V23z' fill='%23413a30' stroke='%23000'/%3E%3Cpath d='M2.500 24V7.200L7.200 2.500H24' fill='none' stroke='%23c9b184' stroke-opacity='.7'/%3E%3Ccircle cx='6.600' cy='6.600' r='1.700' fill='%23e2c98f' stroke='%23000' stroke-width='.8'/%3E%3C/g%3E%3C/svg%3E") 100% 0/28px 28px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cg transform='rotate(180 14 14)'%3E%3Cpath d='M1 27.500V6.500L6.500 1H27.500L23 6.500H8.500L6.500 8.500V23z' fill='%23413a30' stroke='%23000'/%3E%3Cpath d='M2.500 24V7.200L7.200 2.500H24' fill='none' stroke='%23c9b184' stroke-opacity='.7'/%3E%3Ccircle cx='6.600' cy='6.600' r='1.700' fill='%23e2c98f' stroke='%23000' stroke-width='.8'/%3E%3C/g%3E%3C/svg%3E") 100% 100%/28px 28px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cg transform='rotate(270 14 14)'%3E%3Cpath d='M1 27.500V6.500L6.500 1H27.500L23 6.500H8.500L6.500 8.500V23z' fill='%23413a30' stroke='%23000'/%3E%3Cpath d='M2.500 24V7.200L7.200 2.500H24' fill='none' stroke='%23c9b184' stroke-opacity='.7'/%3E%3Ccircle cx='6.600' cy='6.600' r='1.700' fill='%23e2c98f' stroke='%23000' stroke-width='.8'/%3E%3C/g%3E%3C/svg%3E") 0 100%/28px 28px no-repeat}
.tr.lai .tr-pais{padding:0 8px var(--voo) var(--veeris)}
.tr.lai .tr-pais h2{flex:0 1 auto;margin-right:auto;font-size:28px}
.tr.lai .tr-sisu{padding:20px var(--veeris)}
.tr.lai .tr-paneel.vahtidega{display:grid;grid-template:calc(var(--pais) + var(--voo)) minmax(0,1fr) auto/minmax(0,1fr) auto}
.tr.lai .vahtidega>.tr-pais{grid-area:1/2;padding-left:14px}
.tr.lai .vahtidega>.tr-pais h2,.tr.lai .vahtidega>.tr-pais::after{display:none}
.tr.lai .tr-paneel.vahtidega::before{z-index:2;left:3px;right:3px;bottom:auto;top:calc(3px + var(--pais))}
.tr.lai .vahtidega>.tr-sisu{grid-area:2/1/3/3}
.tr.lai .vahtidega>.tr-vihjeriba{grid-area:3/1/4/3}
.tr.lai .vahtidega>.tr-vahed{grid-area:1/1;justify-content:flex-start;height:var(--pais);padding-left:10px;background:none;box-shadow:none}
.tr.lai .tr-vahed button{flex:0 1 auto;flex-direction:row;gap:9px;min-height:var(--pais);padding:0 17px;font-size:17px}
.tr.lai .tr-vahed button::after{left:12px;right:12px;top:auto;bottom:0}
.tr.lai .tr-vahed .tr-i{width:21px;height:21px}
.tr.lai .tr-vahed kbd{font:500 14px/1 var(--f-sans);color:#a09272}
.tr.lai .tr-vahed .tr-tapp{right:5px;top:11px}
.tr.hiir .tr-vahed button:hover{color:#fff3da;background:linear-gradient(transparent,rgba(255,220,160,.07))}
.tr.kitsaslai .tr-vahed button{padding:0 11px;gap:7px;font-size:16px}
.tr.kitsaslai .tr-vahed kbd{display:none}
.tr.pysti{--pais:48px;--veeris:14px}
.tr.madal{--pais:46px;--voo:4px;--veeris:12px}
.tr.madal .tr-paneel.vahtidega{padding-left:66px}
.tr.madal .tr-vahed{position:absolute;left:0;top:0;bottom:0;width:64px;flex-direction:column;box-shadow:1px 0 0 #000,inset -1px 0 0 var(--joon2)}
.tr.madal .tr-vahed button{min-height:44px;gap:2px}
.tr.madal .tr-vahed button::after{left:auto;right:0;top:16%;bottom:16%;width:2px;height:auto}
.tr.madal .tr-vahed .tr-i{width:20px;height:20px}
.tr.madal .tr-vahed .tr-tapp{top:5px}
.tr.madal .tr-pais h2{font-size:23px}
.tr.madal .tr-sisu{padding:8px 10px}
/* ühe veeruga aken (o.veerg): sisu on keskel ja kuni 680 px lai */
.tr.lai .tr-sisu.veerg{padding-inline:max(var(--veeris),calc(50% - 340px))}
/* Osa algab sildi ja õhukese joonega; kasti sisse kasti ei panda. .tr-lohk on ainult natuke tumedam pind. */
.tr-pealk{font:600 23px/1.08 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr h4.tr-pealk,.tr-osa{display:flex;align-items:center;gap:14px;font:700 calc(15px*var(--ts))/1.25 var(--f-sans);letter-spacing:.02em;color:var(--kask);text-shadow:none}
.tr h4.tr-pealk::after,.tr-osa::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--joon2),rgba(226,186,110,.06))}
.tr-tekst{font:400 1.06em/1.42 var(--f-tekst)}
.tr-vaike{font:500 .94em/1.25 var(--f-sans);color:var(--linane2)}
.tr-lohk{background:rgba(0,0,0,.26);border-radius:3px}
.tr-nupud{display:flex;flex-wrap:wrap;gap:8px}
.tr-nupud .tr-nupp{flex:1 1 auto}

/* ---------- Kott ---------- */
.tr-nukk{position:relative;margin:0 auto;width:calc(var(--n)*6 + 40px);height:calc(var(--n)*6 + 16px)}
.tr-pesa{position:absolute;display:grid;place-items:center;border:1px solid #4b3d28;border-radius:2px;background:radial-gradient(ellipse at 50% 40%,#1b1510,#0e0b08);box-shadow:inset 0 2px 8px rgba(0,0,0,.8),0 0 0 1px #000}
.tr-pesa>.tr-i{width:46%;height:46%;max-width:44px;max-height:44px;color:#57493a;opacity:.85}
.tr-pesa.sobib{border-color:var(--roh);box-shadow:0 0 0 1px var(--roh),0 0 16px rgba(143,206,126,.5)}
.tr-pesa.eisobi{border-color:#c0452f;box-shadow:0 0 0 1px #c0452f}
.tr-pesa.taidetud>.tr-i{display:none}
.tr-ruudud{position:relative;flex:none;width:calc(var(--u)*var(--cx,10));height:calc(var(--u)*var(--cy,6));background:linear-gradient(90deg,rgba(226,196,140,.13) 1px,transparent 1px) 0 0/var(--u) var(--u),linear-gradient(rgba(226,196,140,.13) 1px,transparent 1px) 0 0/var(--u) var(--u),linear-gradient(#120e0b,#0d0a08);box-shadow:0 0 0 1px #5a4930,0 0 0 2px #000;touch-action:none}
.tr-ese{position:absolute;left:0;top:0;display:grid;place-items:center;pointer-events:none;background:radial-gradient(ellipse at 50% 62%,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--c) 9%,transparent) 72%),#120e0b;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 45%,transparent)}
.tr-ese.h0{background:linear-gradient(rgba(120,110,95,.15),rgba(120,110,95,.11)),#120e0b;box-shadow:inset 0 0 0 1px rgba(150,140,120,.26)}
.tr-ese canvas{width:94%;height:94%;object-fit:contain}
.tr-ese.valitud{box-shadow:inset 0 0 0 2px #fff1d0,0 0 14px var(--c);z-index:2}
.tr-ese.tundmatu canvas{filter:brightness(.4) saturate(.4)}
.tr-ese.tundmatu::after{content:'?';position:absolute;font:700 calc(var(--u,36px)*.62)/1 var(--f-pealk);color:#ff8f78;text-shadow:0 0 6px #000,0 0 6px #000}
.tr-ese.eikolba canvas{filter:sepia(1) hue-rotate(-45deg) saturate(2.4) brightness(.72)}
.tr-ese .tr-myyk{position:absolute;left:1px;bottom:1px;width:15px;height:15px;color:#ffd98a;filter:drop-shadow(0 0 2px #000)}
.tr-ese .tr-uus{position:absolute;right:2px;top:2px;width:8px;height:8px;transform:rotate(45deg);background:var(--kask)}
.tr-ese.lendab{z-index:60;transition:none;filter:drop-shadow(0 8px 8px #000)}
.tr-koht{position:absolute;pointer-events:none;background:rgba(143,206,126,.3);box-shadow:inset 0 0 0 2px var(--roh)}
.tr-koht.ei{background:rgba(192,69,47,.32);box-shadow:inset 0 0 0 2px #e0593f}
/* koha aken (pood, sepikoda, aidakast): .tr-kohaosa on koha enda asi, .tr-minuosa alati sinu pool. --w1 ja --h1 on koha osa mõõdud */
.tr-koht2{display:flex;height:100%}
.tr-koht2.kahes{justify-content:space-between}
.tr-koht2.kahes.paar{justify-content:center;gap:max(16px,4%)}
.tr-koht2.kahes.paar .tr-minuosa>h4{height:var(--pr);margin-bottom:6px}
.tr-koht2.pysti{flex-direction:column;align-items:center;justify-content:space-between}
.tr-kohaosa{position:relative;flex:none;width:var(--w1);height:var(--h1);min-height:0}
.tr-minuosa{flex:none;width:calc(var(--u)*10);display:flex;flex-direction:column}
.tr-minuosa>h4{flex:none;margin:0 0 7px}
.tr .tr-minuosa>h4.nuppudega,.tr h4.tr-kastipais.nuppudega{height:var(--pr);margin:0 0 6px}
.tr-minuosa>.tr-nukk+h4{margin-top:10px!important}
.tr h4.tr-pealk.nuppudega::after{order:1}
.tr-kottriba{order:2;display:flex;align-items:center;gap:6px}
/* kitsas kott: müüginupud ei murdu. Kahe nupu korral (.kahega) kaob telefonis ikoon ja hind läheb nime alla, päris kitsas aknas kaob ka sõna „Kotis“ */
.tr-minuosa>.nuppudega{container-type:inline-size}
.tr-kottriba .tr-nupp>span{white-space:nowrap}
@container (max-width:265px){.tr .tr-kottriba .tr-nupp:not(.tr-ruut)>.tr-i{display:none}}
@container (max-width:440px){.tr .kahega .tr-kottriba .tr-nupp:not(.tr-ruut)>.tr-i{display:none}.kahega .tr-kottriba .tr-nupp small{display:block}}
@container (max-width:340px){.kahega>span:first-child{display:none}}
@container (max-width:290px){.tr .kahega .tr-kottriba{gap:4px;margin-left:-14px}.tr .kahega .tr-kottriba .tr-nupp:not(.tr-ruut){padding-left:5px;padding-right:5px;font-size:14px}.tr .kahega .tr-kottriba .tr-nupp small{font-size:14px}}
.tr.pysti .tr-koht2 .tr-pealk.nuppudega::after{display:none}
.tr.pysti .tr-koht2 .tr-kottriba{flex:1;justify-content:flex-end}
.tr.pysti .kohavaade .tr-sisu,.tr.pysti .minavaade .tr-sisu{padding:8px}
/* kott ja kangelase leht: vasak pool (.tr-minavasak) on mõlemas sama. --w1 ja --h1 on kangelase lava mõõdud, --pr päiserea kõrgus */
.tr-mina{display:flex;gap:var(--vahe,32px);height:100%}
.tr-mina.pysti{flex-direction:column;align-items:center;gap:8px}
.tr-mina.pysti.keri{height:auto}
.tr-minavasak{flex:none;width:var(--w1)}
.tr-minanimi{display:none;align-items:center;gap:12px;height:var(--pr);margin-bottom:10px;white-space:nowrap;overflow:hidden}
.tr-mina.lai .tr-minanimi{display:flex}
.tr-minanimi h3{font:600 var(--k-suur)/1.2 var(--f-pealk);color:#fbeed6}
.tr-minanimi span{font:500 16px/1.2 var(--f-sans);color:var(--linane2);padding-top:5px}
.tr-minakuju{display:flex;flex-direction:column;justify-content:center;height:var(--h1)}
.tr-neli{display:flex;height:50px;margin-top:8px}
.tr-neli>*{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px;text-align:center;border-radius:3px}
.tr-neli>*+*{box-shadow:-1px 0 0 var(--joon)}
.tr-neli b{font:800 21px/1 var(--f-sans);color:#fff6e4}
.tr-neli span{font:500 14.5px/1.1 var(--f-sans);color:var(--linane2)}
.tr-mina.lai .tr-neli{height:58px;margin-top:12px}
.tr-mina.lai .tr-neli b{font-size:26px}
.tr.hiir .tr-neli button:hover{background:linear-gradient(transparent,rgba(255,236,200,.06))}
.tr-minaparem{flex:1 1 auto;min-width:0;width:100%;display:flex;flex-direction:column}
.tr-minapais{flex:none;display:flex;align-items:center;gap:10px;height:var(--pr);margin-bottom:6px;font:500 16px/1.2 var(--f-sans);color:var(--linane2)}
.tr-mina.lai .tr-minapais{margin-bottom:10px}
.tr-minapais b{font-weight:800;color:#fff6e4}
.tr-minapais .tr-kude{flex:1}
.tr-venib{flex:1}
.tr-vabaruum.napib b{color:#ff9f7e}
.tr-mina.pysti:not(.keri) .tr-minapais{width:calc(var(--u)*10);margin-inline:auto}
.tr-minaruudud{flex:none;width:calc(var(--u)*10);margin-inline:auto}
.tr-minaall{margin-top:auto}
.tr-varu b{display:inline-flex;align-items:center;gap:7px;font-size:22px}
.tr-varu b .tr-i{width:21px;height:21px}
.tr-varu .null{opacity:.55}
/* väikesed nupud ruudustiku päises */
.tr .tr-nupp.pisike{min-height:34px;min-width:34px;padding:0 11px;font-size:16px}
.tr .tr-nupp.pisike .tr-i{width:19px;height:19px}
.tr .tr-nupp.pisike.tr-ruut{width:34px;height:34px;padding:0}
.tr.puude .tr-nupp.pisike{min-height:44px;min-width:44px}
.tr.puude .tr-nupp.pisike.tr-ruut{width:44px;height:44px}
/* seletus arvu juures */
.tr-seletus{position:absolute;z-index:46;width:max-content;max-width:min(330px,calc(100% - 16px));padding:9px 13px 11px;border-radius:3px;background:#17120d;box-shadow:0 0 0 1px #000,0 0 0 2px var(--pronks),0 10px 26px 4px rgba(0,0,0,.75);pointer-events:none;animation:tr-ilmu .12s}
.tr-seletus b{display:block;font:700 calc(16px*var(--ts))/1.25 var(--f-sans);color:#ffe3ae}
.tr-seletus span{display:block;font:500 calc(15.5px*var(--ts))/1.35 var(--f-sans);color:#e6dac0;text-wrap:pretty}
.tr-tous,.tr-langus{animation:tr-arvtous 1.3s ease-out}
.tr-langus{animation-name:tr-arvlangus}
@keyframes tr-arvtous{0%,45%{color:#9be58a;text-shadow:0 0 10px rgba(120,220,100,.8)}}
@keyframes tr-arvlangus{0%,45%{color:#ff9078;text-shadow:0 0 10px rgba(230,80,50,.8)}}

/* ---------- Esemekaart ----------
   nimi ja liik · üks suur arv ja otsus (.tr-otsus) · mis muutub (.tr-vordlus) · omadused · erivägi · lugu. Teod on samas raamis all: vaiksed reas, peamine kogu laiuses */
.tr-kaart{position:relative;display:flex;flex-direction:column;width:100%;color:var(--linane);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 17%,#15110d) 0,#15110d 118px);border:1px solid color-mix(in srgb,var(--c) 52%,#1a1410);border-radius:4px;box-shadow:0 0 0 1px #000,0 14px 40px #000}
.tr-kaart.h5{border-color:var(--c)}
.tr-kirivoo{flex:none;height:17px;border-radius:3px 3px 0 0;background:#2a221a 50% 0/auto 100% repeat-x;box-shadow:0 1px 0 #000,0 3px 7px rgba(0,0,0,.5)}
.tr.madal .tr-kirivoo{height:11px}
.tr-vihik .lyhi .tr-kirivoo{height:11px}
.tr-kaart .tr-kaardisisu{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px}
.tr-kaart .tr-kaardisisu>*{flex:none}
.tr-kaart .tr-kaardisisu.pikk{-webkit-mask:linear-gradient(#000 calc(100% - 34px),transparent);mask:linear-gradient(#000 calc(100% - 34px),transparent);padding-bottom:30px}
.tr-kaart .r.erivagi,.tr-kaart .r.needus,.tr-kaart .tr-vordlus,.tr-kaart .tr-vooriba,.tr-kaart .tr-pesad{margin-block:4px}
.tr-kaardipea{display:flex;gap:14px;align-items:center;min-height:72px}
.tr-kaardipea .tr-nisk{position:relative;flex:none;width:72px;height:88px;display:grid;place-items:center}
.tr-kaardipea .tr-nisk canvas{width:72px;height:88px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))}
.tr-kaardipea h3{font:600 25px/1.04 var(--f-pealk);color:var(--c);text-shadow:0 1px 2px #000;text-wrap:balance;overflow-wrap:break-word;hyphens:auto}
.tr-kaardipea p{font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:var(--linane2);margin-top:4px}
.tr-aste{display:inline-flex;gap:5px;padding:3px 2px}
.tr-kaardipea .tr-aste{margin-top:5px}
.tr-aste i{width:7px;height:7px;transform:rotate(45deg);box-shadow:inset 0 0 0 1px rgba(226,196,140,.34)}
.tr-aste i.on{background:var(--c);box-shadow:none}
.tr-esemeastmed{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 18px;margin-top:8px;font:600 calc(16px*var(--ts))/1.2 var(--f-sans)}
.tr-esemeastmed>div{display:flex;align-items:center;gap:10px}
.tr-kaart .tr-vooriba{height:7px;margin:0 -16px;background:var(--b,var(--p-voo-must)) 50% 0/auto 7px}
.tr-pearida{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 18px;margin-top:2px}
.tr-kaart .tr-suurarv{display:flex;align-items:baseline;gap:8px;font:500 calc(16px*var(--ts))/1.1 var(--f-sans);color:var(--linane2)}
.tr-kaart .tr-suurarv b{font:800 34px/1 var(--f-sans);color:#fff6e4;font-variant-numeric:lining-nums}
.tr-kaart .tr-suurarv~.tr-suurarv b{font-size:25px}
.tr-otsus{display:inline-flex;align-items:baseline;gap:6px;font:700 calc(18px*var(--ts))/1.1 var(--f-sans);color:var(--linane2)}
.tr-otsus.tr-hea{color:var(--roh)}
.tr-otsus.tr-halb{color:#ff8f78}
.tr-pearida>.tr-suurarv~.tr-otsus{margin-left:auto}
.tr-otsus .tr-i{width:14px;height:14px;align-self:center}
.tr-kaart .r{font:500 calc(16px*var(--ts))/1.3 var(--f-sans)}
.tr-kaart .r.tapsem{color:var(--linane2);font-size:calc(15.5px*var(--ts));margin-top:-1px}
.tr-kaart .r.arv{color:#fff}
.tr-kaart .r.kiri{position:relative;padding-left:18px;color:#a9c9ff}
.tr-kaart .r.kiri::before{content:'';position:absolute;left:3px;top:.45em;width:7px;height:7px;transform:rotate(45deg);background:currentColor;opacity:.75}
.tr-kaart .r.erivagi{padding:1px 0 2px 15px;color:#ffd2a0;border-left:3px solid var(--huum2)}
.tr-kaart .r.needus{padding:1px 0 2px 15px;color:#ffa494;border-left:3px solid #c0452f}
.tr-kaart .r.needus+.r.needus{margin-top:-10px;padding-top:5px}
.tr-kaart .r.side{color:#e6c5ff}
.tr-kaart .r.komplekt{color:#8fe0b0}
.tr-kaart .r.lugu{font:italic 400 calc(16.5px*var(--ts))/1.38 var(--f-tekst);color:#d9c7a2}
.tr-kaart .r.hind{color:var(--linane2);font-size:calc(15.5px*var(--ts))}
.tr-kaart .r.hind .tr-i{width:17px;height:17px}
.tr-kaart .r.hall{color:#988c79}
.tr-malu{display:flex;flex-direction:column;gap:7px}
.tr-malu .osa{position:relative;padding-left:27px}
.tr-malu .osa::before{content:'';position:absolute;left:5px;top:4px;width:12px;height:12px;transform:rotate(45deg);border:2px solid #8a7a5c;background:#1c1510}
.tr-malu .osa.lahti::before{background:var(--huum2);border-color:#ffe0b0;box-shadow:0 0 9px var(--huum)}
.tr-malu .osa+.osa::after{content:'';position:absolute;left:12px;top:-11px;height:10px;width:2px;background:#6b5b44}
.tr-malu .osa q{display:block;quotes:none;font:italic 400 calc(16.5px*var(--ts))/1.34 var(--f-tekst);color:#ecd9b2}
.tr-malu .osa small{display:block;font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:#ffc98c}
.tr-malu .osa.kinni small{color:var(--linane2)}
.tr-kude{position:relative;height:9px;background:#0b0806 var(--p-voo-must) 0 0/auto 9px;box-shadow:0 0 0 1px #000,0 0 0 2px #4b4030;overflow:hidden}
.tr-kude i{position:absolute;left:0;top:0;bottom:0;background:var(--p-voo-huum) 0 0/auto 9px}
.tr-kude.kuld i{background-image:var(--p-voo-kuld)}
.tr-vordlus{display:flex;flex-direction:column;gap:5px;padding:9px 0;border:solid var(--joon);border-width:1px 0}
.tr-vordlus h4{font:500 calc(15px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-vordlus .read{display:grid;grid-template-columns:repeat(auto-fill,minmax(163px,1fr));gap:4px 13px}
.tr-vordlus .read>div{display:flex;align-items:baseline;gap:5px;font:500 calc(15.5px*var(--ts))/1.3 var(--f-sans)}
.tr-vordlus .tr-i{width:11px;height:11px;align-self:center}
.tr-vordlus span{flex:1;min-width:0;overflow-wrap:anywhere;color:var(--linane)}
.tr-vordlus b{font-weight:800;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}
.tr-pesad{display:flex;gap:8px;flex-wrap:wrap}
.tr-pesad>span{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:var(--p-margipesa,none) 50%/100% 100% no-repeat,radial-gradient(circle at 40% 34%,#2c231b,#0f0b08);box-shadow:inset 0 2px 5px #000,0 0 0 2px #6b6660;color:#5d5243}
.tr-pesad>span.on{background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a);color:#2a1608}
.tr-pesad .tr-mark{width:21px;height:21px}
.tr-pesad{align-items:center}
.tr-pesad small{font:500 15px/1.2 var(--f-sans);color:#8d8574}
.tr-kaardikiht{z-index:40;display:flex;align-items:flex-end;justify-content:center;padding:8px;background:rgba(6,4,3,.6);animation:tr-ilmu .15s}
.tr-kaardikiht .tr-leht2{position:relative;display:flex;flex-direction:column;width:min(100%,430px);max-height:100%;animation:tr-ilmu .14s}
.tr-kaardikiht .tr-kaart{min-height:0;flex:0 1 auto}
.tr.lai .tr-kaardikiht,.tr .tr-kaardikiht:has(.kaheks){align-items:center}
/* teod on kaardiga ühes raamis */
.tr:not(.madal) .tr-kaardikiht .tr-kaart:has(+.tr-nupud:not(:empty)){border-bottom:0;border-radius:4px 4px 0 0;clip-path:inset(-60px -60px 0 -60px)}
.tr:not(.madal) .tr-kaardikiht :where(.tr-leht2)>.tr-nupud{padding:8px 16px 16px;background:#15110d;border:1px solid color-mix(in srgb,var(--c,#8c7a58) 52%,#1a1410);border-top:0;border-radius:0 0 4px 4px;box-shadow:0 0 0 1px #000,0 14px 40px #000;clip-path:inset(0 -60px -60px -60px)}
.tr-kaardikiht .tr-kaardisisu{overflow:hidden auto;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-kaardikiht .tr-nupud{flex:none}
.tr-kaardikiht .tr-nupud:empty{display:none}
.tr-teod{display:flex;flex-wrap:wrap;gap:2px 4px;width:calc(100% + 16px);margin:0 -8px}
.tr .tr-teod .tr-nupp{flex:0 1 auto;padding:0 9px;font-size:calc(16px*var(--ts));font-weight:600}
.tr-teod .tr-nupp.oht{margin-left:auto}
.tr-teod .tr-i{width:19px;height:19px}
.tr.kitsas .tr-teod .tr-i{display:none}
/* pikk kaart arvutis kahes veerus: vasakul pilt, arvud ja võrdlus, paremal omadused ja lugu; teod ühes reas */
.tr-kaart .poolA,.tr-kaart .poolB{display:contents}
.tr .tr-kaardikiht .tr-leht2.kaheks{width:min(100%,820px)}
.tr .kaheks .tr-kaardisisu{display:grid;grid-template-columns:minmax(0,372fr) minmax(0,380fr);gap:0 34px;padding:18px 20px 16px}
.tr .kaheks .poolA,.tr .kaheks .poolB{display:flex;flex-direction:column;gap:6px}
.tr .kaheks .poolB{padding:8px 34px 0 0}
.tr .tr-leht2.kaheks .tr-kaardipea{flex-direction:column;gap:12px;padding:0;text-align:center}
.tr .kaheks .tr-nisk,.tr .kaheks .tr-nisk canvas{width:170px;height:176px}
.tr .kaheks .tr-kaardipea h3{font-size:30px}
.tr .kaheks .tr-pearida{margin-top:10px}
.tr .kaheks .poolB .tr-vooriba{margin:4px 0}
.tr .kaheks .tr-nupud{flex-wrap:nowrap;align-items:center;padding:10px 20px 18px}
.tr .kaheks .tr-teod{flex:1 0 auto;flex-wrap:nowrap;width:auto;margin:0}
.tr .kaheks .tr-teod .oht{order:-1;margin-left:0}
.tr .kaheks .tr-nupud>.tr-nupp{flex:0 1 300px}
/* rist esemelehe kohal; laial ekraanil kaardi nurgas, telefonis külili nuppude tulba ülaosas */
.tr-leherist{flex:none;display:flex;justify-content:flex-end;min-height:52px;padding-bottom:6px}
.tr.lai .tr-leherist,.tr .kaheks .tr-leherist{position:absolute;right:7px;top:7px;z-index:2;min-height:0;padding:0}
.tr.lai .tr-leherist .tr-nupp,.tr .kaheks .tr-leherist .tr-nupp{border-color:transparent;background:none;box-shadow:none;color:var(--linane2)}
.tr.lai.hiir .tr-leherist .tr-nupp:hover{color:#fff;background:rgba(255,236,200,.09)}
.tr.lai .tr-leherist~.tr-kaart .tr-kaardipea{padding-right:40px}
.tr.madal .tr-kaardikiht .tr-leht2{flex-direction:row;width:min(100%,640px);align-items:stretch}
.tr.madal .tr-kaardikiht .tr-leht2{gap:10px}
.tr.madal .tr-kaardikiht .tr-nupud{flex:0 0 190px;flex-direction:column;flex-wrap:nowrap;justify-content:flex-end}
.tr.madal .tr-teod{flex-direction:column;width:100%;margin:0}
.tr.madal .tr-teod .tr-nupp{justify-content:flex-start;margin:0;background:#17120d;border-color:rgba(226,186,110,.2)}
.tr.madal .tr-kaardikiht .tr-leherist~.tr-nupud:empty{display:flex;flex-basis:56px}
.tr.madal .tr-leherist{position:absolute;right:0;top:0;z-index:1;min-height:0;padding:0}
.tr.madal .tr-kaardikiht .tr-nupud .tr-nupp{flex:0 1 auto}
/* telefoni klaviatuur katab alumise poole: kirjutamise ajaks läheb kaart üles */
.tr.puude .tr-kaardikiht:has(input:focus){align-items:flex-start}
.tr-vihik{position:absolute;z-index:45;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
.tr-vihik .tr-kaart{width:374px}
.tr-vihik .tr-kaart.lai{width:440px}
.tr-vihik .tr-kaart .tr-silt2{position:absolute;left:8px;top:-9px;padding:2px 9px;font:700 calc(15px*var(--ts))/1.1 var(--f-sans);background:#1c1510;border:1px solid #6b5b44;color:var(--linane2)}

/* ---------- Äratundmine ---------- */
.tr-aratund{z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;background:radial-gradient(ellipse at 50% 38%,rgba(20,13,9,.9),rgba(3,2,1,.98) 70%);animation:tr-ilmu .3s;overflow:hidden}
.tr-aratund>canvas.sademed{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.tr-aratund .tr-laud{position:relative;width:min(100%,400px);display:flex;flex-direction:column;align-items:center}
.tr-aratund .tr-kuma{position:absolute;left:50%;top:86px;width:380px;height:380px;margin:-190px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 62%,transparent),color-mix(in srgb,var(--c) 16%,transparent) 42%,transparent 68%);opacity:0;transform:scale(.4)}
.tr-aratund .tr-suurpilt{position:relative;width:132px;height:172px;display:grid;place-items:center}
.tr-aratund .tr-suurpilt canvas{width:132px;height:172px;object-fit:contain}
.tr-aratund .tr-read{position:relative;width:100%;display:flex;flex-direction:column;gap:7px;text-align:center}
.tr-aratund h3{text-align:center;font:600 clamp(28px,8vw,38px)/1.02 var(--f-pealk);color:var(--c);text-shadow:0 2px 4px #000,0 0 22px var(--c);text-wrap:balance}
.tr-aratund .r{font:500 17px/1.3 var(--f-sans);transition:opacity .45s,filter .45s;text-wrap:balance}
.tr-aratund .r.ootel{opacity:0;filter:blur(5px)}
.tr-aratund .r.erivagi{color:#ffd9a8}
.tr-aratund .r.lugu{font:italic 400 18px/1.38 var(--f-tekst);color:#ecd9b2}
.tr-aratund .r.liik{color:var(--linane2)}
.tr-aratund .r.kiri{color:#b6d0ff}
.tr-aratund .r.needus{color:#ff9d8a}
.tr-kudum{position:relative;height:18px;width:min(100%,300px);margin:2px auto;overflow:hidden}
.tr-kudum canvas{position:absolute;left:50%;top:0;transform:translateX(-50%)}

/* ---------- Peatükikaart ---------- */
.tr-aratund.tr-ptkkaart{gap:14px;padding:16px 20px;pointer-events:auto;cursor:pointer;text-align:center;background:radial-gradient(ellipse at 50% 45%,rgba(16,11,8,.985),rgba(4,3,2,.99));animation-duration:.16s}
.tr-ptkkaart .nr{font:italic 500 20px/1 var(--f-tekst);color:var(--linane2)}
.tr-ptkkaart h2{font:600 clamp(40px,11vmin,66px)/1 var(--f-pealk);color:#fbeed6;text-shadow:0 2px 4px #000;text-wrap:balance}
.tr-ptkkaart .voo{height:9px;width:230px;background:var(--p-voo-tume) 50% 50%/auto 9px}
.tr-ptkkaart .tr-lugu{max-width:min(560px,100%)}
.tr .tr-ptkkaart .tr-nupp{min-width:200px;min-height:50px;margin-top:14px;font-size:18px}
.tr.madal .tr-ptkkaart{gap:9px}
.tr.madal .tr-ptkkaart .tr-nupp{margin-top:5px;min-height:46px}

/* ---------- Küsimus kahe nupuga ---------- */
.tr-kysi{width:min(100%,440px);max-height:100%;display:flex;flex-direction:column;padding:22px 24px 20px;background:linear-gradient(#211a14,#14100c);border-radius:3px;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px var(--pronks),0 0 0 1px #000,0 18px 60px #000}
.tr-kysi h3{flex:none;font:600 calc(25px*var(--ts))/1.1 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000;text-wrap:balance}
.tr-kysi p{min-height:0;overflow:hidden auto;touch-action:pan-y;margin-top:7px;font:500 calc(17px*var(--ts))/1.38 var(--f-sans);color:#dccfb1;text-wrap:pretty}
.tr-kysi .tr-nupud{flex:none;margin-top:20px;gap:10px}
.tr-kysi .tr-nupud .tr-nupp{flex:1 1 0;min-height:48px}
.tr.madal .tr-kaardikiht .tr-kysi .tr-nupud{flex:none;flex-direction:row}
.tr.madal .tr-kaardikiht:has(.tr-kysi){align-items:center}
.tr.madal .tr-kaardikiht .tr-kysi .tr-nupud .tr-nupp{flex:1 1 0}
/* „Ei" on lühike, tegu ei ole: vastuse nupp saab ülejäänud laiuse ja jääb ühele reale */
.tr .tr-kaardikiht .tr-kysi .tr-nupud .tr-nupp.ei{flex:0 1 96px}
.tr.kitsas .tr-kaardikiht .tr-kysi .tr-nupud .tr-nupp.ei{flex-basis:64px}

/* sama nägu teistel küsimuse moodi kaartidel (nime hüüdmine, kahe seisu valik) */
.tr .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist)) .tr-kaart{border-color:var(--pronks);background:linear-gradient(#211a14,#16110d);box-shadow:0 0 0 1px #000,0 14px 44px rgba(0,0,0,.8)}
.tr:not(.madal) .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist)) .tr-kaart:has(+.tr-nupud){box-shadow:0 -1px 0 #000,-1px 0 0 #000,1px 0 0 #000}
.tr .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist)) .tr-kaardisisu{padding:20px 22px 16px}
.tr .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist)) h3.tr-pealk{display:block;font:600 calc(25px*var(--ts))/1.1 var(--f-pealk);color:#fbeed6}
.tr .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist)) p.tr-tekst{font:500 calc(17px*var(--ts))/1.38 var(--f-sans);color:#dccfb1}
.tr:not(.madal) .tr-kaardikiht .tr-leht2:not(:has(.tr-leherist))>.tr-nupud{border-color:var(--pronks);background:#16110d}

/* ---------- Surm: tume taust hajub sisse omaette kihina, kiri ja nupp on kohe näha. Teo osa on kindla kõrgusega: kui rida nupu all muutub, ei liigu miski ---------- */
.tr-ekraan.surm{background:none}
.tr-surmvari{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(38,9,6,.80),rgba(5,3,2,.96) 74%);animation:tr-ilmu .5s}
.tr-surmvari.koos{background:radial-gradient(ellipse at 50% 40%,rgba(38,9,6,.52),rgba(5,3,2,.82) 78%)}
.tr-ekraan .tr-surm{justify-content:center;gap:12px;padding:16px 20px;text-align:center}
.tr-surm canvas{flex:none;margin-bottom:6px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.8))}
.tr-surm h2{font:600 clamp(40px,11vmin,60px)/1 var(--f-pealk);color:#f6cfbb;text-shadow:0 2px 4px #000}
.tr-surm p{max-width:460px;font:500 calc(17px*var(--ts))/1.35 var(--f-sans);color:#dccfb1;text-shadow:0 1px 3px #000;text-wrap:balance}
.tr-surm p.lugu{font:italic 400 calc(19px*var(--ts))/1.4 var(--f-tekst);color:#f0e2c8}
.tr-surmtegu{flex:none;display:flex;flex-direction:column;align-items:center;gap:11px;min-height:142px;margin-top:12px}
.tr-surmtegu .tr-nupp.pea{min-width:268px;min-height:52px;font-size:calc(18px*var(--ts))}
.tr-surmtegu .mis{font-size:calc(16px*var(--ts));color:var(--linane2)}
.tr-surmtegu p.leebem{font-size:calc(16px*var(--ts));color:var(--roh)}
.tr.madal .tr-surm{--ts:1;gap:7px;padding:8px 20px}      /* külili telefonis ei ole siin suuremale kirjale ruumi */
.tr.madal .tr-surm h2{font-size:calc(34px*var(--ts))}
.tr.madal .tr-surm p.lugu{font-size:calc(17px*var(--ts))}
.tr.madal .tr-surmtegu{gap:7px;min-height:104px;margin-top:4px}
.tr.madal .tr-surmtegu .tr-nupp.pea{min-height:46px}
@media (max-height:350px){.tr.madal .tr-surm canvas{display:none}}      /* kindakiri on ainult ilu: ilma selleta mahub ka nupp „Leebem võitlus" ekraanile */
.tr-surmtegu p.leebem{display:grid;align-content:center;min-height:46px}
.tr.suur:not(.madal) .tr-surmtegu .leebem{min-height:50px}      /* suurema kirjaga on lause nupust kõrgem: ruum on ette varutud, et ekraan ei nihkuks */
.tr.kitsas .tr-surmtegu p.leebem{font-size:16px}

/* ---------- Leht ja oskused ---------- */
.tr-lehesisu{flex:1 1 0;min-height:0;margin:0 -6px;padding:0 6px}
.tr-mina.pysti .tr-lehesisu{flex:none;overflow:visible}
.tr-omad{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:6px 0 12px}
.tr-omad>div{display:flex;align-items:center;min-height:56px}
.tr-omad>div+div{box-shadow:-1px 0 0 var(--joon)}
.tr-omad>div>button:first-child{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:4px 0 4px 16px;border-radius:3px}
.tr-omad>div:first-child>button:first-child{padding-left:0}
.tr-omad b{font:800 25px/1 var(--f-sans);color:#fff6e4}
.tr-omad span{font:500 15.5px/1.1 var(--f-sans);color:var(--linane2)}
.tr-omad .pohi b{color:#ffd070}
.tr .tr-omad .tr-lisa{width:38px;height:38px;min-width:38px;min-height:38px;margin-right:16px;color:#ffdf9c;border-color:#a7843f}
.tr.puude .tr-omad .tr-lisa{width:44px;height:44px;margin-right:12px}
.tr.hiir .tr-omad>div>button:first-child:hover{background:linear-gradient(90deg,rgba(255,236,200,.07),transparent)}
.tr-omad.puntis{margin:6px 0 10px}
.tr-omad.puntis>div{justify-content:center;min-height:50px}
.tr-omad.puntis>div>button:first-child{padding:3px 0;align-items:center}
.tr-omad.puntis b{font-size:22px}
.tr-omad.puntis.jagada>div{align-items:flex-end;gap:1px;height:66px}
.tr-omad.puntis.jagada>div>button:first-child{flex:none;width:44px;justify-content:space-between;padding:1px 0 11px}
.tr-omad.puntis.jagada span{white-space:nowrap;align-self:flex-start;width:0;margin-left:5px}
.tr-omad.puntis.virn>div{flex-direction:column;align-items:stretch;height:auto;padding:0 5px;gap:4px}
.tr-omad.puntis.virn>div>button:first-child{width:auto;gap:5px;padding:2px 0}
.tr-omad.puntis.virn span{align-self:center;width:auto;margin:0}
.tr .tr-omad.puntis.virn .tr-lisa{width:auto}
.tr .tr-omad.puntis .tr-lisa{margin:0}
.tr.kitsas .tr-omad.puntis b{font-size:20px}
.tr-pealk .tr-punkte{order:2}
.tr h4.tr-pealk:has(.tr-punkte)::after{order:1}
.tr-punkte{font:700 16px/1.25 var(--f-sans);color:#ffe2a6;white-space:nowrap}
.tr-ryhmad{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}
.tr-ryhm{margin-bottom:12px}
.tr-ryhm:last-child{margin-bottom:0}
.tr-ryhm h4{margin:0 0 4px}
.tr-naitajad{display:grid;grid-template-columns:minmax(0,1fr)}
.tr-naitaja{display:flex;align-items:center;justify-content:space-between;gap:14px;width:calc(100% + 12px);margin:0 -6px;min-height:28px;padding:2px 6px;border-bottom:1px solid rgba(226,186,110,.09)!important}
.tr.puude .tr-naitaja{min-height:44px}
.tr-naitaja span{font:500 calc(16px*var(--ts))/1.2 var(--f-sans);color:#d6c9ac}
.tr-naitaja b{flex:0 1 auto;min-width:0;max-width:76%;font:700 calc(16.5px*var(--ts))/1.2 var(--f-sans);color:#fff6e4;text-align:right}
.tr.hiir .tr-naitaja:hover{background:rgba(255,236,200,.05)}
.tr-vastu{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:6px 0 8px}
.tr-vastu button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:66px;border-radius:3px;text-align:center;background:linear-gradient(color-mix(in srgb,var(--c) 13%,transparent),transparent 80%)}
.tr-vastu .tr-i{width:21px;height:21px;color:var(--c)}
.tr-vastu b{font:800 16.5px/1 var(--f-sans);color:#fff6e4}
.tr-vastu span{font:500 14px/1 var(--f-sans);color:var(--linane2)}
.tr.hiir .tr-vastu button:hover{background:linear-gradient(color-mix(in srgb,var(--c) 24%,transparent),rgba(255,236,200,.04))}
.tr-harud{display:flex;margin-bottom:10px;box-shadow:inset 0 -1px 0 var(--joon2)}
.tr-harud button{position:relative;flex:1 1 0;min-width:0;min-height:46px;padding:0 10px;font:600 17px/1 var(--f-sans);text-align:center;color:var(--linane2);text-shadow:0 1px 1px #000}
.tr-harud button::after{content:'';position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--kask);box-shadow:0 0 9px rgba(226,180,76,.7);opacity:0}
.tr.hiir .tr-harud button:hover{color:#fff3da;background:linear-gradient(transparent,rgba(255,220,160,.07))}
.tr-harud button[aria-selected=true]{color:#fff3da}
.tr-harud button[aria-selected=true]::after{opacity:1}
/* ---------- Oskused: kolm haru, valitud oskuse leht, kuus nuppu ---------- */
.tr-oskused{display:grid;height:100%;min-height:0}
.tr-oskused .puud{min-width:0;min-height:0;display:flex;flex-direction:column}
.tr-oskused .harud{display:flex;flex:1;min-height:0}
.tr-oskused .haru{position:relative;flex:none}
.tr-oskused .haru+.haru::before,.tr.lai .tr-oskuseleht::before{content:'';position:absolute;left:-12px;top:0;bottom:0;width:1px;background:linear-gradient(transparent,var(--joon) 14% 86%,transparent)}
.tr.lai .tr-oskuseleht::before{left:-24px;background:linear-gradient(transparent,var(--joon2) 10% 90%,transparent)}
.tr.kitsaslai .tr-oskused .haru+.haru::before{left:-7px}
.tr.kitsaslai .tr-oskuseleht::before{left:-11px}
.tr-oskused .haru h3{font:600 23px/1.1 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr.kitsaslai .tr-oskused .haru h3{font-size:20px}
.tr-oskused .haru>.tr-vaike{height:36px;margin-top:3px;font-size:14.5px;line-height:18px}
.tr-oskused .haru>.tr-harupuu{margin-top:15px}
.tr-oskused .all{display:flex;align-items:flex-end;justify-content:space-between;gap:14px}
.tr-oskused .all .tr-unusta{flex:none}
.tr-oskused .all .selgitus{flex:1 1 0;min-width:0;padding-bottom:9px;text-align:right;line-height:1.25;text-wrap:balance}
.tr-oskused .all .selgitus.nuputa{color:#ffe2a6;font-weight:700}
.tr-harupuu{position:relative;flex:none}
.tr-harupuu>svg{position:absolute;inset:0;overflow:visible}
.tr-harupuu>svg path{fill:none;stroke:rgba(226,186,110,.17);stroke-width:2}
.tr-harupuu>svg .lahti{stroke:rgba(226,186,110,.5)}
.tr-harupuu>svg .on{stroke:#d3a141;stroke-width:3}
.tr-oskus{position:absolute;display:flex;flex-direction:column;align-items:center;text-align:center}
:is(.tr-oskus,.tr-oskuseleht) .pilt{position:relative;flex:none}
:is(.tr-oskus,.tr-oskuseleht) .pilt .in{position:absolute;inset:7%;border-radius:50%;overflow:hidden;background:#17110d;box-shadow:inset 0 0 8px #000}
:is(.tr-oskus,.tr-oskuseleht) .pilt .in canvas{width:100%;height:100%}
:is(.tr-oskus,.tr-oskuseleht) .pilt::after{content:'';position:absolute;inset:0;background:var(--p-oskusrong) center/100% 100%}
:is(.tr-oskus,.tr-oskuseleht .pilt).passiivne .in{border-radius:0;transform:rotate(45deg) scale(.76)}
:is(.tr-oskus,.tr-oskuseleht .pilt).passiivne .in canvas{transform:rotate(-45deg) scale(1.42)}
.tr-oskus.passiivne .pilt::after,.tr-oskuseleht .pilt.passiivne::after{background:none;inset:12%;transform:rotate(45deg);border:4px solid #55565c;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #000}
.tr-oskus .aste{position:absolute;z-index:3;left:50%;bottom:-8px;transform:translateX(-50%);height:19px;padding:0 6px;display:flex;align-items:center;gap:4px;border-radius:3px;font:700 14px/1 var(--f-sans);white-space:nowrap;color:#fff3da;background:#130e0a;box-shadow:inset 0 0 0 1px #7b6440,0 0 0 1px #000}
.tr-oskus .aste em{font-style:normal;color:#a9c9ff}
.tr-oskus .juurde{position:absolute;z-index:3;right:-4px;top:-4px;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;color:#241505;background:linear-gradient(#f3d27f,#bb862b);box-shadow:0 0 0 2px #100b07,0 0 10px rgba(226,180,76,.4)}
.tr-oskus .juurde .tr-i{width:16px;height:16px;stroke-width:3.6}
.tr-oskus>span{margin-top:11px;padding:1px 3px;border-radius:3px;font:500 16px/1.1 var(--f-sans);color:var(--linane);text-shadow:0 1px 2px #000,0 0 5px #0d0a08}
.tr:not(.lai) .tr-oskus>span,.tr.kitsaslai .tr-oskus>span{margin-top:10px;font-size:14.5px;line-height:16px}
.tr-oskus.uus .in{filter:saturate(.6) brightness(.7)}
.tr-oskus.lukus .in{filter:grayscale(1) brightness(.5)}
.tr-oskus.lukus .pilt::after{filter:brightness(.62)}
.tr-oskus.uus .aste{color:var(--linane2);box-shadow:inset 0 0 0 1px #57482f,0 0 0 1px #000}
.tr-oskus.lukus .aste{font-weight:500;color:#a99c80;box-shadow:inset 0 0 0 1px #3b3222,0 0 0 1px #000}
.tr-oskus.uus>span{color:var(--linane2)}
.tr-oskus.lukus>span{color:#a99c80}
.tr-oskus .pilt::before{content:'';position:absolute;inset:-4px;border-radius:50%;opacity:0;box-shadow:0 0 0 2px var(--kask),0 0 16px rgba(226,180,76,.6),inset 0 0 14px rgba(226,180,76,.35);transition:opacity .14s}
.tr-oskus.passiivne .pilt::before{inset:6%;border-radius:0;transform:rotate(45deg)}
.tr.hiir .tr-oskus:hover .pilt::before{opacity:.45}
.tr-oskus[aria-pressed=true] .pilt::before{opacity:1}
.tr-oskus[aria-pressed=true]>span,.tr.hiir .tr-oskus:hover>span{color:#fff}
/* enne → pärast ühes reas (oskuse järgmine aste, sepikoda) */
.tr-vahetus{white-space:nowrap;color:var(--linane3)}
.tr-vahetus.pikk{white-space:normal}
.tr-vahetus b{font-weight:700;color:var(--linane)}
.tr-vahetus .uus{color:#a6df93}
.tr-vahetus.halb .uus{color:#ffab94}
.tr-oskuseleht{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column}
.tr-oskuseleht .pea{flex:none;display:flex;align-items:center;gap:16px}
.tr-oskuseleht .pea>div:last-child{flex:1;min-width:0}
.tr-oskuseleht .pea .pilt{width:74px;height:74px}
.tr-oskuseleht h3{font:600 27px/1.02 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000}
.tr-oskuseleht .aste{margin-top:4px;font:600 16px/1.2 var(--f-sans);color:var(--linane2)}
.tr-astmed{display:flex;gap:3px;margin-top:7px}
.tr-astmed i{flex:1;height:5px;border-radius:1px;background:rgba(226,186,110,.16)}
.tr-astmed .on{background:var(--kask)}
.tr-astmed .lisa{background:#7ea6de}
.tr-oskuseleht .jutt{flex:1 1 0;min-height:0;margin-top:14px;padding-right:4px;font:400 calc(16.5px*var(--ts))/1.42 var(--f-sans)}
.tr-oskuseleht .jutt>p+p{margin-top:9px}
.tr-oskuseleht .tuum{font:italic 500 calc(17.5px*var(--ts))/1.35 var(--f-tekst);color:#e9d8b4}
.tr-oskuseleht .jutt h4{margin:13px 0 7px}
.tr-oskuseleht .jutt h4 b,.tr-oskuseleht .uus{color:#a6df93}
.tr-oskuseleht .hind{display:flex;flex-wrap:wrap;gap:2px 22px;color:var(--linane2)}
.tr-oskuseleht .koos{color:var(--linane2);font-size:.94em}
.tr-oskuseleht .nupule,.tr-nupukoht .nupule{flex:none;display:flex;flex-direction:column;gap:8px}
.tr-oskuseleht .nupule{margin-top:14px}
.tr-oskuseleht .tr-opi{flex:none;width:100%;min-height:50px;margin-top:16px}
.tr .tr-unusta{min-height:34px;padding:0 10px;margin-left:-10px;font-size:15px;font-weight:500}
.tr .jutt .tr-unusta{margin-left:0;padding:0}
.tr.puude .tr-unusta{min-height:44px}
.tr-oskuseleht.uus .pea,.tr-oskuseleht.uus .jutt{animation:tr-ilmu .14s}
/* oskuse nupu number (või hiire märk) puus ja valikus */
.tr-oskus .nr,.tr-oskvali .nr{position:absolute;z-index:3;left:-4px;top:-3px;display:flex;gap:2px;font-style:normal}
.tr-oskus .nr>*,.tr-oskvali .nr>*{min-width:19px;height:19px;padding:0 3px;display:grid;place-items:center;border-radius:3px;font:700 14px/1 var(--f-sans);color:#ffe9bd;background:#17120e;box-shadow:inset 0 0 0 1px #8f7443,0 0 0 1px #000}
.tr-oskus .nr .tr-i,.tr-oskvali .nr .tr-i{width:19px;height:19px;padding:2px}
.tr-pesad6{display:flex;gap:9px}
.tr-pesad6 button{position:relative;width:48px;height:48px;flex:none}
.tr-pesad6 button .in{position:absolute;inset:3px;border-radius:50%;overflow:hidden;background:#17110d}
.tr-pesad6 button .in canvas{width:100%;height:100%}
.tr-pesad6 button::after{content:'';position:absolute;inset:0;background:var(--p-oskusrong) center/100% 100%}
.tr-pesad6 button i{position:absolute;z-index:2;right:-3px;bottom:-3px;font:700 14px/1 var(--f-sans);font-style:normal;padding:2px 4px;background:#17120e;border:1px solid #6b5b44;color:var(--linane2)}
.tr-pesad6 button.on::before{content:'';position:absolute;inset:-3px;border-radius:50%;box-shadow:0 0 0 2px var(--kask),0 0 12px rgba(226,180,76,.6)}
.tr-pesad6 button{border-radius:50%;touch-action:none}
.tr-pesad6 button.parem{margin-left:9px}
.tr-pesad6 button.parem::before{content:'';position:absolute;left:-10px;top:7px;bottom:7px;width:1px;border-radius:0;background:linear-gradient(transparent,#7b6440,transparent);box-shadow:none}
.tr-pesad6 button.parem.on::before{left:-3px;top:-3px;bottom:-3px;right:-3px;width:auto;border-radius:50%;background:none;box-shadow:0 0 0 2px var(--kask),0 0 12px rgba(226,180,76,.6)}
.tr-pesad6 button.parem i{padding:1px;line-height:0}
.tr-pesad6 button.parem i .tr-i{width:17px;height:17px}
.tr-pesad6 button.tyhi .in{background:#0d0907;box-shadow:inset 0 0 10px #000}
.tr-pesad6 button.tyhi::after{opacity:.5}
.tr.hiir .tr-pesad6 button:hover .in{filter:brightness(1.25)}
/* lohistatav oskus ja koht, kuhu ta läheb */
.tr-oskveos{position:absolute;left:-29px;top:-29px;z-index:5;width:58px;height:58px;border-radius:50%;overflow:hidden;pointer-events:none;box-shadow:0 0 0 2px #1a120a,0 0 0 4px var(--kask),0 8px 22px 4px rgba(0,0,0,.8)}
.tr-oskveos canvas{width:100%;height:100%}
.tr-oskveos.maha{filter:grayscale(.85) brightness(.62);box-shadow:0 0 0 2px #1a120a,0 0 0 3px #8c7a58}
.tr.oskveos,.tr.oskveos *{cursor:grabbing!important}
.veab .in,.veab .tr-pilt{opacity:.35}
.tr.oskveos :is(.tr-pesad6 button,.tr-paigutus .kaar button) .in,.tr.oskveos .tr-paigutus .kaar button .tr-pilt{transition:filter .12s}
:is(.tr-pesad6 button,.tr-paigutus .kaar button).siht{z-index:4;filter:brightness(1.3)}
.tr-pesad6 button.siht::before,.tr-pesad6 button.parem.siht::before{content:'';position:absolute;left:-5px;top:-5px;right:-5px;bottom:-5px;width:auto;border-radius:50%;background:none;box-shadow:0 0 0 3px #ffe2a6,0 0 18px 4px rgba(255,206,110,.7)}
/* telefoni „Paiguta nupud" oskuse lehel: väike pilt näitab, kus selle oskuse nupp kaares on */
.tr .tr-paiguta{min-height:48px;justify-content:center;gap:10px}
.tr .tr-paiguta.nuputa{color:#ffe2a6;border-color:#a98a4c}
.tr-kaarepilt{flex:none;width:39px;height:40px}
.tr-kaarepilt circle{fill:#0c0806;stroke:#6b5b44;stroke-width:6}
.tr-kaarepilt .tais{fill:#6b5b44;stroke:#8c7a58}
.tr-kaarepilt .on{fill:#ffcf6d;stroke:#ffe9bd}
/* telefoni vaade: üleval õpitud oskused, all nurgas sama kaar mis mängus */
.tr-paigutus{height:100%;min-height:0;display:grid;grid-template:"juhis juhis" auto "list list" minmax(0,1fr) "info kaar" auto/minmax(0,1fr) auto;gap:6px 14px}
.tr-paigutus.vasak{grid-template:"juhis juhis" auto "list list" minmax(0,1fr) "kaar info" auto/auto minmax(0,1fr)}
.tr.madal .tr-paigutus{grid-template:"juhis kaar" auto "list kaar" minmax(0,1fr) "info kaar" auto/minmax(0,1fr) auto}
.tr.madal .tr-paigutus.vasak{grid-template:"kaar juhis" auto "kaar list" minmax(0,1fr) "kaar info" auto/auto minmax(0,1fr)}
.tr-paigutus .juhis{grid-area:juhis;font:500 calc(15px*var(--ts))/1.3 var(--f-sans);color:var(--linane2);text-wrap:balance}
.tr-paigutus .list{grid-area:list;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));grid-auto-rows:min-content;align-content:start;gap:8px 4px;padding:6px 2px 2px}
.tr.lai .tr-paigutus .list{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px 8px}
.tr-paigutus .info{grid-area:info;align-self:end;display:flex;flex-direction:column;gap:6px;min-width:0}
.tr-paigutus .info h3{font:600 21px/1.08 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000;overflow-wrap:break-word}
.tr-paigutus .info p{font:500 calc(15px*var(--ts))/1.3 var(--f-sans);color:var(--linane2)}
.tr-paigutus.valitud .info p{color:#ffe2a6}
.tr-paigutus .info .tr-nupp{min-height:46px}
.tr.lai .tr-paigutus .info{max-width:300px}
.tr.madal .tr-paigutus .info{flex-direction:row;align-items:center;gap:12px}
.tr.madal .tr-paigutus .info>:is(h3,p){flex:0 1 auto}
.tr.madal .tr-paigutus .info .tr-valmis{margin-left:auto;min-width:112px}
.tr-paigutus .kaar{grid-area:kaar;position:relative;align-self:end}
.tr-paigutus .kaar .tr-osk{touch-action:none}
.tr-paigutus .kaar .vaba .tr-rong{opacity:.5}
.tr-paigutus .kaar .vaba .tr-pilt{background:#0d0907}
.tr-paigutus .kaar .poige{opacity:.3;pointer-events:none;color:#eef2d8}
.tr-paigutus .kaar .poige .tr-pilt{display:grid;place-items:center}
.tr-paigutus .kaar .poige .tr-i{width:60%;height:60%}
.tr-paigutus.valitud .kaar button::before{content:'';position:absolute;inset:-3px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,214,130,.55),0 0 12px rgba(255,206,110,.4)}
.tr-paigutus .kaar button[aria-pressed=true]::before,.tr-paigutus .kaar button.siht::before{content:'';position:absolute;inset:-4px;border-radius:50%;box-shadow:0 0 0 3px #ffe2a6,0 0 18px 4px rgba(255,206,110,.7)}
.tr-oskvali{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:2px;text-align:center;touch-action:none;border-radius:4px}
.tr-paigutus .list.keriks .tr-oskvali{touch-action:pan-y}
.tr-oskvali .pilt{position:relative;width:48px;height:48px;flex:none}
.tr-oskvali .in{position:absolute;inset:7%;border-radius:50%;overflow:hidden;background:#17110d}
.tr-oskvali .in canvas{width:100%;height:100%}
.tr-oskvali .pilt::after{content:'';position:absolute;inset:0;background:var(--p-oskusrong) center/100% 100%}
.tr-oskvali>span{font:500 14.5px/16px var(--f-sans);color:var(--linane);text-shadow:0 1px 2px #000}
.tr-oskvali[aria-pressed=true] .pilt::before{content:'';position:absolute;inset:-4px;border-radius:50%;box-shadow:0 0 0 2px var(--kask),0 0 16px rgba(226,180,76,.6)}
.tr-oskvali[aria-pressed=true]>span,.tr.hiir .tr-oskvali:hover>span{color:#fff}
.tr.hiir .tr-oskvali:hover .in{filter:brightness(1.25)}
.tr-paigutus .tr-oskvali:not(.nupul)>span{color:#ffe2a6;font-weight:700}
.tr.lai .tr-paigutus .tr-oskvali .pilt{width:60px;height:60px}
.tr-paigutus.tihe .list{gap:5px 2px;padding-top:4px}
.tr-paigutus.tihe .tr-oskvali{gap:3px;padding:0}
.tr-paigutus.tihe .tr-oskvali .pilt{width:44px;height:44px}
.tr-paigutus.tihe .tr-oskvali>span{font-size:14px;line-height:15px}
/* väga väike telefon: ainult pildid, et kõik oskused oleksid korraga näha; valitud oskuse nimi on kaare kõrval */
.tr-paigutus.pisi .list{grid-template-columns:repeat(6,1fr);gap:7px 2px}
.tr-paigutus.pisi .tr-oskvali>span{display:none}
.tr-paigutus.pisi .tr-oskvali .pilt{width:44px;height:44px}
.tr-paigutus.pisi .tr-oskvali:not(.nupul) .in{box-shadow:0 0 0 3px #d9ac4c}
/* arvuti kiirvalik riba kohal */
.tr-kaardikiht:has(>.tr-oskvalik){background:none;animation:none}
.tr-oskvalik{position:absolute;padding:11px 14px 13px;outline:0;background:linear-gradient(rgba(28,21,15,.97),rgba(14,10,7,.98));border:1px solid #6b5636;border-radius:4px;box-shadow:0 0 0 1px #000,0 10px 34px rgba(0,0,0,.8);animation:tr-ilmu .12s}
.tr-oskvalik h4{display:flex;align-items:center;gap:7px;margin-bottom:10px;font:600 19px/1.1 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr-oskvalik h4 .tr-i{width:19px;height:19px}
.tr-oskvalik .read{display:grid;grid-template-columns:repeat(4,96px);gap:12px 4px}
.tr-oskused.madal{column-gap:18px}
.tr-oskused.sildita .nupule .tr-vaike{display:none}
.tr-oskused.kitsalt .tr-pesad6 button{width:44px;height:44px}
.tr-oskused.pysti{grid-template-rows:auto auto minmax(0,1fr);justify-items:center}
.tr-oskused.pysti>.tr-harud,.tr-oskused.pysti>.tr-oskuseleht{width:100%}
.tr-oskused.pysti>.tr-oskuseleht{margin-top:12px;padding-top:12px;border-top:1px solid var(--joon)}
.tr:not(.lai) .tr-oskuseleht .pea{gap:12px}
.tr:not(.lai) .tr-oskuseleht .pea .pilt{display:none}
.tr:not(.lai) .tr-oskuseleht h3{font-size:24px}
.tr:not(.lai) .tr-oskuseleht .jutt{margin-top:9px}
.tr:not(.lai) .tr-oskuseleht .jutt h4{margin:9px 0 5px}
.tr:not(.lai) .tr-oskuseleht .nupule{margin-top:9px;gap:6px}
.tr:not(.lai) .tr-oskuseleht .tr-opi{margin-top:10px}
.tr:not(.lai) .tr-pesad6{gap:0;justify-content:space-between;max-width:400px}
.tr.kitsaslai .tr-pesad6{gap:5px}
.tr-oskused.napp>.tr-harud{margin-bottom:4px}
.tr-oskused.napp>.tr-oskuseleht{margin-top:4px;padding-top:7px}
.tr-oskused.pysti .pea>div:last-child{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:12px}
.tr-oskused.pysti .tr-astmed{grid-column:1/-1;margin-top:5px}
.tr-oskused.napp .jutt{margin-top:7px!important}
.nupule .nuputa{color:#ffe2a6;font-weight:700}
.tr-oskused.napp .nupule .tr-vaike:not(.nuputa),.tr-oskused.pisi .nupule .tr-vaike{display:none}
.tr-oskused.napp .tr-opi{min-height:46px}
.tr-oskused.pisi .tr-astmed{display:none}
.tr-oskused.pisi .jutt{margin-top:2px!important}
.tr-oskused.pisi .jutt h4{margin:3px 0!important}
.tr-oskused.pisi .nupule{margin-top:6px!important}
.tr-oskused.pisi .tr-opi{margin-top:7px!important}
.tr.madal .tr-oskused .puud{justify-content:space-between}
.tr:is(.kitsas,.kitsaslai) .tr-pesad6 button{width:45px;height:45px}
.tr:not(.lai) .tr-pesad6 button.parem{margin-left:0}
.tr:not(.lai) .tr-pesad6 button.parem:not(.on):not(.siht)::before{display:none}

/* raamat ei kata kogu ekraani: ülesannete jälgija ei tohi sakkide vahelt paista */
.tr.avatud .tr-jalgija,.tr.avatud .tr-jalgija *{visibility:hidden}

/* ---------- Raamat (kesta sees): nahkkaaned messingnurkadega, lehtede virn, kaks lehepoolt, vöökirjaga järjehoidja ja peatükkide kangasakid ---------- */
.tr .raamatupaneel .tr-sisu{padding:0}
/* tumedam punane ja pruun, et väike kiri oleks paberil loetav (vähemalt 4,5 : 1) */
.tr-raamat,.tr-kirjaleht{--madart:#7e2418;--tint3:#573d24;--tint4:#61351a}
.tr-raamat{--pl:20px;--tw:0px;--paber:radial-gradient(ellipse 75% 60% at 50% 38%,rgba(255,244,216,.42),rgba(250,236,200,.10) 70%,transparent),linear-gradient(rgba(229,211,171,.54),rgba(221,201,158,.56)),var(--p-parg) 0 0/430px;position:absolute;inset:0;display:flex;flex-direction:column}
.tr-raamat .tr-kaaned{position:absolute;inset:0 var(--tw) 0 0;background:linear-gradient(90deg,transparent calc(50% - 30px),rgba(0,0,0,.5) calc(50% - 24px),rgba(150,84,50,.38) 50%,rgba(0,0,0,.5) calc(50% + 24px),transparent calc(50% + 30px)),linear-gradient(rgba(62,22,13,.62),rgba(28,10,6,.8)),var(--p-nahk) 0 0/190px;box-shadow:inset 0 0 0 1px #000,inset 0 3px 12px rgba(255,210,150,.12)}
.tr-raamat .tr-kaaned i{display:none}
.tr-raamat .tr-kaaned svg{display:block;width:100%;height:100%}
.tr-raamat .tr-plokk{position:absolute;inset:60px 6px 5px;border-radius:3px;background:repeating-linear-gradient(0deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px);box-shadow:0 0 0 1px #2a1508,0 5px 14px #000}
.tr-raamat .tr-lehed{position:relative;z-index:2;flex:1;min-height:0;margin:0 9px 9px;color:var(--tint);display:flex;flex-direction:column}
.tr-raamat .tr-lehepind{position:absolute;inset:0;border-radius:3px;background:linear-gradient(90deg,rgba(96,54,18,.30),transparent 7%,transparent 93%,rgba(96,54,18,.30)),linear-gradient(rgba(96,54,18,.16),transparent 5%,transparent 95%,rgba(96,54,18,.22)),var(--paber);box-shadow:0 0 0 1px rgba(58,32,12,.8),inset 0 0 46px rgba(128,80,30,.30)}
.tr-raamat .tr-lehepind.parem{display:none}
.tr-raamat .tr-lehepea,.tr-raamat .tr-voog,.tr-raamat .tr-jalus{position:relative;z-index:1}
.tr-raamat .tr-lehepea{display:none}
.tr-raamat .tr-voog{flex:1;min-height:0;overflow:hidden;margin:16px var(--pl) 0;touch-action:none}
.tr-raamat .tr-tykk{height:100%;column-gap:calc(var(--pl)*2);column-fill:auto;font:400 calc(17.5px*var(--ts))/1.43 var(--f-tekst);transition:transform .32s cubic-bezier(.3,.7,.2,1);user-select:text;-webkit-user-select:text}
.tr-raamat .tr-jalus{flex:none;display:flex;align-items:center;gap:4px;min-height:44px;padding:0 9px 3px;color:var(--tint2);font:500 16px/1 var(--f-tekst)}
.tr .tr-raamat .tr-keera{flex:none;width:52px;height:44px;display:grid;place-items:center;color:var(--madart)}
.tr .tr-raamat .tr-keera[aria-disabled=true]{opacity:.2}
.tr.hiir .tr-raamat .tr-keera:not([aria-disabled=true]):hover{color:#c43a22}
.tr-raamat .tr-keera .tr-i{width:26px;height:26px}
.tr .tr-raamat .tr-sisukord{flex:none;min-height:44px;padding:0 8px;font:italic 500 16px/1 var(--f-tekst);color:var(--madart)}
.tr-raamat .tr-sisukord[hidden]{display:none}
.tr-raamat .tr-lknr{flex:1;display:flex;justify-content:center}
.tr-raamat .tr-lknr i{flex:1;font-style:normal;text-align:center}
.tr-raamat .tr-paelake{display:none}
.tr-raamat .tr-poore{position:absolute;z-index:3;top:0;bottom:0;left:0;width:100%;pointer-events:none;transform-origin:0 50%;background:linear-gradient(90deg,rgba(60,32,10,.5),transparent 22%,rgba(255,240,205,.22) 60%,rgba(60,32,10,.3)),var(--paber);box-shadow:0 0 30px rgba(40,20,5,.7)}
.tr-raamat .tr-poore.tagasi{background:linear-gradient(270deg,rgba(60,32,10,.5),transparent 22%,rgba(255,240,205,.22) 60%,rgba(60,32,10,.3)),var(--paber)}
.tr-raamat .tr-poore.kaks{width:50%;left:50%}
.tr-raamat .tr-poore.kaks.tagasi{left:0;transform-origin:100% 50%}
/* Peatükkide sakid: kangaribad lehtede vahelt, valitud sakk on sama paber mis leht. Püstises telefonis lehe ülaserval, külili telefonis akna päises ilma kangata */
.tr-raamat .tr-jarj{flex:none;display:flex;gap:4px;padding:9px 13px 0;position:relative;z-index:1}
.tr-raamat .tr-jarj button{position:relative;flex:1 1 0;min-width:0;min-height:48px;padding:5px 1px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:7px 7px 0 0;font:600 14px/1 var(--f-sans);color:#e9dabb;text-shadow:0 1px 1px rgba(0,0,0,.8);background:linear-gradient(rgba(12,8,5,.18),rgba(12,8,5,.30) 60%,rgba(0,0,0,.5)),repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px),linear-gradient(var(--v),var(--v));box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,226,170,.13)}
.tr-raamat .tr-jarj button[aria-selected=true]{color:var(--madart);text-shadow:none;font-weight:800;background:linear-gradient(#e2d0a4,#dcc899);box-shadow:0 0 0 1px rgba(58,32,12,.8)}
.tr-raamat .tr-jarj .tr-i{width:20px;height:20px}
.tr.hiir .tr-raamat .tr-jarj button:not([aria-selected=true]):hover{filter:brightness(1.22)}
/* arvutis ja tahvlis: raamat laual, kaks lehte kõrvuti, sakid paremal küljel, järjehoidja selja kohal */
.tr.lai .tr-raamat{--pl:38px;--tw:122px;inset:15px 14px 17px 18px;display:flex;padding-right:var(--tw)}
.tr.lai .tr-raamat .tr-kaaned{border-radius:7px;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 4px rgba(18,6,3,.5),inset 0 0 0 5px rgba(214,158,84,.34),inset 0 3px 12px rgba(255,210,150,.12),0 8px 26px #000}
.tr.lai .tr-raamat .tr-kaaned i{display:block;position:absolute;width:44px;height:44px;filter:drop-shadow(0 1px 2px #000)}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(1){left:-3px;top:-3px}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(2){right:-3px;top:-3px;transform:scaleX(-1)}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(3){left:-3px;bottom:-3px;transform:scaleY(-1)}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(4){right:-3px;bottom:-3px;transform:scale(-1)}
.tr.lai .tr-raamat .tr-plokk{inset:11px calc(var(--tw) + 10px) 10px 10px;background:repeating-linear-gradient(90deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px) 0 0/7px 100% no-repeat,repeating-linear-gradient(90deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px) 100% 0/7px 100% no-repeat,repeating-linear-gradient(0deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px)}
.tr.lai .tr-raamat .tr-lehed{margin:10px 16px 16px}
.tr.lai .tr-raamat .tr-lehepind,.tr.madal .tr-raamat .tr-lehepind{display:block;right:50%;border-radius:4px 0 0 4px;background:linear-gradient(90deg,rgba(96,54,18,.26),transparent 8%,transparent 78%,rgba(255,246,216,.26) 89%,rgba(92,52,18,.24) 96%,rgba(44,20,6,.70) 100%),linear-gradient(rgba(96,54,18,.14),transparent 5%,transparent 95%,rgba(96,54,18,.20)),var(--paber)}
.tr.lai .tr-raamat .tr-lehepind.parem,.tr.madal .tr-raamat .tr-lehepind.parem{left:50%;right:0;border-radius:0 4px 4px 0;background:linear-gradient(270deg,rgba(96,54,18,.26),transparent 8%,transparent 78%,rgba(255,246,216,.26) 89%,rgba(92,52,18,.24) 96%,rgba(44,20,6,.70) 100%),linear-gradient(rgba(96,54,18,.14),transparent 5%,transparent 95%,rgba(96,54,18,.20)),var(--paber)}
.tr.lai .tr-raamat .tr-lehepea{flex:none;display:grid;grid-template-columns:1fr 1fr;align-items:center;justify-items:center;padding:16px 0 4px}
.tr-raamat .tr-lehepea h2{display:flex;align-items:center;gap:12px;height:32px;min-width:0;font:600 30px/1 var(--f-pealk);color:var(--madart)}
.tr-raamat .tr-lehepea h2::before,.tr-raamat .tr-lehepea h2::after{content:'';flex:none;width:44px;height:7px;background:linear-gradient(90deg,transparent,#8a2a1c 85%) 0 50%/36px 1px no-repeat,linear-gradient(#8a2a1c,#8a2a1c) 100% 50%/5px 5px no-repeat}
.tr-raamat .tr-lehepea h2::after{transform:scaleX(-1)}
.tr.tr .tr-raamat .tr-lehed.sees h2,.tr-raamat .tr-raamatunimi{font:italic 500 17px/1 var(--f-tekst);color:var(--tint4)}
.tr-raamat .tr-lehed.sees h2::before,.tr-raamat .tr-lehed.sees h2::after{opacity:.5}
.tr.lai .tr-raamat .tr-voog{margin-top:6px}
.tr.lai .tr-raamat .tr-tykk{font-size:calc(16.5px*var(--ts));line-height:1.42}
.tr.lai .tr-raamat .tr-jalus{padding:0 18px 4px;min-height:44px}
.tr.lai .tr-raamat .tr-lknr{position:absolute;inset:0 0 4px;align-items:center;pointer-events:none}
.tr.lai .tr-raamat .tr-keera.jargmine{margin-left:auto}
.tr.lai .tr-raamat .tr-paelake{position:absolute;z-index:3;display:block;left:calc((100% - var(--tw))/2 - 7px);top:4px;bottom:-12px;width:15px;background:linear-gradient(90deg,rgba(0,0,0,.42),transparent 22%,transparent 74%,rgba(0,0,0,.34)),linear-gradient(rgba(0,0,0,.6),transparent 26px,transparent calc(100% - 60px),rgba(0,0,0,.18)),var(--p-pael) 0 0/15px;box-shadow:2px 1px 4px rgba(40,18,4,.55);pointer-events:none;clip-path:polygon(-6px 0,21px 0,21px 100%,15px 100%,12.500px calc(100% - 7px),10px 100%,7.500px calc(100% - 7px),5px 100%,2.500px calc(100% - 7px),0 100%,-6px 100%)}
.tr.lai .tr-raamat .tr-jarj{position:absolute;right:0;top:44px;width:calc(var(--tw) + 14px);flex-direction:column;gap:8px;padding:0}
.tr.lai .tr-raamat .tr-jarj button{flex:none;flex-direction:row;justify-content:flex-start;gap:9px;min-height:48px;margin-right:8px;padding:0 8px 0 24px;border-radius:0 7px 7px 0;font-size:17px;background:linear-gradient(90deg,rgba(0,0,0,.62) 10px,rgba(12,8,5,.24) 32px,rgba(12,8,5,.24) 80%,rgba(0,0,0,.34)),repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px),linear-gradient(var(--v),var(--v));box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),inset -2px 0 0 1px rgba(255,226,170,.12),0 3px 7px rgba(0,0,0,.6)}
.tr.lai .tr-raamat .tr-jarj button[aria-selected=true]{margin-right:0;background:linear-gradient(90deg,rgba(80,44,14,.55) 11px,rgba(96,54,18,.1) 28px,transparent 44px),linear-gradient(#e2d0a4,#d4bf8e);box-shadow:0 0 0 1px rgba(58,32,12,.8),0 3px 7px rgba(0,0,0,.6)}
.tr.lai .tr-raamat .tr-jarj .tr-i{width:21px;height:21px}
.tr.kitsaslai .tr-raamat{--pl:28px;--tw:58px}
.tr.kitsaslai .tr-raamat .tr-jarj button{flex-direction:column;justify-content:center;gap:4px;min-height:56px;padding:0 0 0 14px;font-size:14px}
/* teekonna loend ja ülesanne on arvutis kõrvuti lahti: seal ei ole midagi keerata */
.tr.lai .tr-lehed.register .tr-jalus,.tr.madal .tr-lehed.register .tr-jalus{display:none}
.tr.lai .tr-lehed.register .tr-voog{margin-bottom:20px}
/* telefon külili: kaks lehte, peatükid akna päises */
.tr.madal .raamatupaneel .tr-pais h2{display:none}
.tr.madal .tr-raamat{--pl:22px}
.tr.madal .tr-raamat .tr-plokk{inset:5px 4px 4px}
.tr.madal .tr-raamat .tr-lehed{margin:7px 8px 7px}
.tr.madal .tr-raamat .tr-voog{margin:11px var(--pl) 38px}
.tr.madal .tr-lehed.register .tr-voog{margin-bottom:10px}
.tr.madal .tr-raamat .tr-jalus{position:absolute;left:0;right:0;bottom:0;min-height:0;height:42px;padding:0 4px;pointer-events:none}
.tr.madal .tr-raamat .tr-jalus button{pointer-events:auto}
.tr.madal .tr-raamat .tr-keera.jargmine{margin-left:auto}
.tr.madal .tr-raamat .tr-lknr{position:absolute;inset:0;align-items:center}
/* kitsas raamat (568 px telefon külili): leheküljenumber ei jää nupu „Sisukord“ peale */
.tr.madal .tr-raamat .tr-jalus{container-type:inline-size}
@container (max-width:500px){.tr.madal .tr-raamat .tr-lknr i:first-child{padding-left:44px}}
.tr-pais .tr-jarj{flex:1;min-width:0;display:flex;height:var(--pais);margin-left:-6px}
.tr-pais .tr-jarj button{position:relative;flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 5px;font:500 15px/1 var(--f-sans);color:#ab9d80;text-shadow:0 1px 1px #000}
.tr-pais .tr-jarj button::after{content:'';position:absolute;left:8px;right:8px;bottom:0;height:2px;background:var(--kask);opacity:0}
.tr-pais .tr-jarj button[aria-selected=true]{color:#fff3da;font-weight:700}
.tr-pais .tr-jarj button[aria-selected=true]::after{opacity:1}
.tr-pais .tr-jarj button[aria-selected=true] .tr-i{color:var(--kask)}
.tr-pais .tr-jarj .tr-i{width:18px;height:18px}

/* lehe sisu */
.tr-tykk h3{font:600 1.42em/1.08 var(--f-pealk);color:var(--madart);margin:0 0 .3em;break-after:avoid;break-inside:avoid}
.tr-raamat .tr-tykk h3{font-size:1.72em;line-height:1.04;text-align:center;text-wrap:balance;padding-bottom:20px;margin-bottom:.3em;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='14' viewBox='0 0 180 14'%3E%3Cg fill='none' stroke='%238a2a1c'%3E%3Cpath d='M4 7H66M114 7H176' stroke-opacity='.7'/%3E%3Cpath d='M66 7C72 7 73 1.500 78 1.500S83 7 90 7 97 1.500 102 1.500 108 7 114 7' stroke-width='1.200'/%3E%3Cpath d='M66 7C72 7 73 12.500 78 12.500S83 7 90 7 97 12.500 102 12.500 108 7 114 7' stroke-width='1.200'/%3E%3C/g%3E%3Cpath d='M90 2.500L94.500 7 90 11.500 85.500 7zM4 7L1.500 5v4zM176 7l2.500-2v4z' fill='%238a2a1c'/%3E%3C/svg%3E") 50% 100%/auto 14px no-repeat}
.tr-tykk h4{font:700 1.06em/1.2 var(--f-tekst);margin:.8em 0 .2em;color:#4a1f12;break-after:avoid;break-inside:avoid}
.tr-tykk h4 small{display:block;font:italic 500 .92em/1.2 var(--f-tekst);color:var(--tint4)}
.tr-tykk p{margin:0 0 .6em;orphans:2;widows:2;hyphens:auto}
.tr-tykk p.algus::first-letter{font:700 2.55em/.98 var(--f-pealk);float:left;color:#f8e9c6;margin:.07em .17em 0 0;padding:.03em .2em .13em;border:1px solid #5a160c;border-radius:2px;background:repeating-linear-gradient(45deg,rgba(255,224,160,.17) 0 1px,transparent 1px 5px),repeating-linear-gradient(-45deg,rgba(255,224,160,.17) 0 1px,transparent 1px 5px),linear-gradient(135deg,#a53a26,#74190e)}
.tr-tykk p.selge::first-letter{font-family:var(--f-tekst)}
.tr-tykk .kiri{font-style:italic}
.tr-tykk .raiutud{letter-spacing:.045em;font-size:.93em;font-weight:500;color:#3d2411;padding-left:.9em;border-left:3px solid rgba(138,42,28,.42)}
.tr-tahed{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0 4px}
.tr-tahed span{width:1.5em;height:1.75em;display:grid;place-items:center;font:700 1.35em/1 var(--f-pealk);color:#ffdf9a;border-bottom:3px solid #c99a4c;background:rgba(255,226,160,.07)}
.tr-tahed .puudu{border-bottom-style:dotted;border-bottom-color:rgba(255,170,110,.75);background:none}
.tr-tykk .nimekiri{display:flex;gap:5px;flex-wrap:wrap;margin:.2em 0 .7em}
.tr-tykk .nimekiri span{width:1.5em;height:1.75em;display:grid;place-items:center;font:700 1.35em/1 var(--f-pealk);color:var(--madart);border-bottom:3px solid var(--madart);background:rgba(255,250,235,.45)}
.tr-tykk .nimekiri .puudu{border-bottom-style:dotted;border-bottom-color:rgba(138,42,28,.5);background:none}
.tr-tykk .margisuur{float:right;margin:2px 0 6px 14px;width:92px;height:92px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 32%,#c9a26b,#8d6438);box-shadow:inset 0 0 0 3px #6a4624,0 2px 6px rgba(60,30,8,.5);color:#2a1608}
.tr-tykk .margisuur .tr-mark{width:58px;height:58px}
.tr-tykk .hall{color:var(--tint3)}
.tr-tykk .liik{text-align:center;font-style:italic}
.tr-tykk .murtud{break-before:column}
.tr-tykk hr{border:0;height:9px;margin:.7em 0;background:var(--p-voo-madar) 50% 0/auto 9px;opacity:.82;break-inside:avoid}
.tr-tykk .margid{display:flex;flex-wrap:wrap;gap:6px 14px;margin:.4em 0 .7em}
.tr-tykk .tr-kude{margin:.25em 0 .5em}
.tr-tykk .linnuke{color:#4c6b2a;font-weight:700}
/* sisukorra rida: märk, nimi, täpid ja leheküljenumber */
.tr .tr-tykk .kaust{display:flex;align-items:center;gap:13px;width:100%;min-height:50px;padding:5px 4px 6px 3px;break-inside:avoid;font:600 1.03em/1.18 var(--f-tekst);color:var(--tint);text-align:left;border-radius:3px}
.tr.hiir .tr-tykk button.kaust:hover{background:rgba(158,90,34,.13)}
.tr-tykk .kaust .tr-i,.tr-tykk .kaust .tr-mark{display:block;color:var(--madart);width:26px;height:26px}
.tr-tykk .kaust small{display:block;font:500 .86em/1.2 var(--f-sans);color:var(--tint3)}
.tr-tykk .kaust b{font-weight:700}
.tr-tykk .kaust canvas{width:38px;height:44px;object-fit:contain;flex:none}
.tr-tykk .kaust>span{min-width:0}
.tr-tykk .kaust .punktid{flex:1;min-width:18px;height:5px;margin-top:3px;background:radial-gradient(circle,rgba(90,50,20,.62) 1px,transparent 1.500px) 0 50%/7px 5px repeat-x}
.tr-tykk .kaust .lk{flex:none;min-width:1.1em;text-align:right;color:var(--tint2)}
.tr.lai .tr-tykk .kaust{min-height:58px;font-size:1.12em}
.tr.lai .tr-tykk .kaust .tr-i,.tr.lai .tr-tykk .kaust .tr-mark{width:29px;height:29px}
.tr.lai .tr-tykk .kaust small{font-size:.82em}
.tr.lai .tr-tykk .kaust canvas{width:42px;height:48px}
/* joonised */
.tr-joonis{position:relative;margin:0 0 .5em;break-inside:avoid;text-align:center}
.tr-tykk p.algus{orphans:3}
.tr-joonis.paik:not(:has(+p.algus)){break-after:avoid}
.tr-joonis[hidden]{display:none}
.tr-joonis .pilt{display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.tr-joonis canvas{display:block;flex:none;max-width:100%}
.tr-joonis figcaption{font:italic 500 .98em/1.2 var(--f-tekst);color:#5f3a1e;margin-top:3px}
.tr-joonis.paik canvas{-webkit-mask:radial-gradient(ellipse closest-side,#000 62%,transparent);mask:radial-gradient(ellipse closest-side,#000 62%,transparent)}
.tr .tr-joonis.saar{display:block;width:100%;margin:auto 0 0}
.tr-joonis.saar canvas{-webkit-mask:radial-gradient(ellipse closest-side,#000 74%,transparent);mask:radial-gradient(ellipse closest-side,#000 74%,transparent)}
.tr.hiir .tr-joonis.saar:hover{background:radial-gradient(ellipse closest-side,rgba(158,90,34,.16),transparent)}
.tr-joonis.olend .pilt{background:radial-gradient(ellipse 34% 9px at 50% calc(100% - 9px),rgba(60,30,10,.5),transparent),repeating-linear-gradient(0deg,rgba(70,38,14,.34) 0 1px,transparent 1px 4px) 50% 100%/62% 17px no-repeat;-webkit-mask:linear-gradient(90deg,transparent 12%,#000 34%,#000 66%,transparent 88%);mask:linear-gradient(90deg,transparent 12%,#000 34%,#000 66%,transparent 88%)}
.tr-joonis.byst .pilt{-webkit-mask:linear-gradient(#000 76%,transparent 99%);mask:linear-gradient(#000 76%,transparent 99%)}
.tr-joonis.byst canvas{-webkit-mask:linear-gradient(90deg,transparent 1%,#000 20%,#000 80%,transparent 99%);mask:linear-gradient(90deg,transparent 1%,#000 20%,#000 80%,transparent 99%)}
.tr-joonis.ese .pilt{align-items:center;background:radial-gradient(ellipse closest-side,rgba(255,250,232,.8),transparent)}
.tr-joonis.ese canvas{height:88%;width:auto;filter:sepia(.28) drop-shadow(0 3px 3px rgba(60,30,8,.55))}
.tr-joonis.nagu{float:left;margin:2px 12px 4px 0}
.tr-joonis.nagu .pilt{border-radius:50%;box-shadow:inset 0 0 0 1px rgba(90,46,18,.7),inset 0 0 0 4px rgba(255,248,226,.5),inset 0 0 0 5px rgba(90,46,18,.4);background:radial-gradient(circle at 50% 34%,rgba(255,250,232,.85),rgba(190,150,92,.4))}
.tr-tykk .isik{display:flow-root;break-inside:avoid;margin-bottom:.35em}
.tr-tykk .nimesilt{margin-bottom:.2em;break-after:avoid}

/* teekond: loend ja ülesande leht */
.tr-raamat .tr-tykk.register{display:flex;gap:calc(var(--pl)*2);columns:auto}
.tr-regleht{flex:1 1 0;min-width:0;height:100%}
.tr-regleht[hidden]{display:none}
.tr-regleht{display:flex;flex-direction:column}
.tr-regleht.loend>*{flex:none}
.tr-regkeha,.tr-regleht.loend{scrollbar-gutter:stable}
.tr-regkeha{flex:1;min-height:0;padding-bottom:18px;-webkit-mask:linear-gradient(#000 calc(100% - 22px),transparent);mask:linear-gradient(#000 calc(100% - 22px),transparent)}
.tr-regleht.loend{padding-bottom:18px;-webkit-mask:linear-gradient(#000 calc(100% - 22px),transparent);mask:linear-gradient(#000 calc(100% - 22px),transparent)}
.tr.puude .tr-regkeha,.tr.puude .tr-regleht.loend{padding-bottom:36px;-webkit-mask:linear-gradient(#000 calc(100% - 40px),transparent calc(100% - 15px));mask:linear-gradient(#000 calc(100% - 40px),transparent calc(100% - 15px))}
/* paberil on kerimise nool lehe sees, mitte leheküljenumbri või nuppude peal */
.tr .tr-kerivihje.all{margin-top:-30px}
.tr-regleht .tr-kerib,.tr-regleht.tr-kerib{scrollbar-color:rgba(138,72,36,.55) transparent}
.tr-regleht.sisse>*{animation:tr-ilmu .16s ease-out}
.tr .tr-tykk .tr-regosa{display:flex;align-items:center;gap:10px;width:100%;margin:.7em 0 .15em;font:600 1.22em/1.1 var(--f-pealk);color:var(--madart)}
.tr .tr-tykk .tr-regosa:first-child{margin-top:0}
.tr-regosa::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(138,42,28,.6),rgba(138,42,28,.08))}
.tr .tr-tykk button.tr-regosa{min-height:44px;margin-top:.3em}
.tr-regosa b{font:700 16px/1 var(--f-sans);color:var(--tint4)}
.tr-regosa .tr-avanool{order:2;width:9px;height:9px;margin:-4px 5px 0 0;border:solid var(--madart);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s}
.tr-regosa[aria-expanded=true] .tr-avanool{transform:rotate(-135deg);margin-top:5px}
.tr-ptkrida{display:inline-flex;gap:5px;order:2;padding-right:4px}
.tr-ptkrida i{width:9px;height:9px;transform:rotate(45deg);border:1.500px solid #8a2a1c;opacity:.6}
.tr-ptkrida .labi{background:#8a2a1c;opacity:1}
.tr-ptkrida .kasil{background:linear-gradient(135deg,#8a2a1c 50%,transparent 50%);opacity:1}
.tr .tr-tykk .tr-ylrida{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:8px 10px 9px 10px;text-align:left;font:500 1em/1.2 var(--f-tekst);color:var(--tint);border-radius:3px}
.tr-ylrida .leek{flex:none;align-self:flex-start;width:19px;height:24px;margin-top:2px}
.tr-ylrida .leek svg,.tr-praegu .leek svg{animation:none;filter:drop-shadow(0 1px 1px rgba(60,28,6,.55))}
.tr-ylrida .nimi{flex:1;min-width:0}
.tr-ylrida b{display:block;font-weight:700;font-size:1.06em}
.tr-ylrida .samm{display:block;margin-top:1px;color:#4a3018}
.tr-ylrida small{display:block;font:500 .87em/1.2 var(--f-sans);color:#4f371f}
.tr-ylrida .arv{flex:none;font:700 15px/1 var(--f-sans);color:#5a402a}
.tr .tr-tykk .tr-ylrida.valmis{color:var(--tint3);min-height:44px;padding-block:5px}
.tr.hiir .tr-tykk .tr-ylrida.valmis{min-height:36px}
.tr-ylrida.valmis b{font-weight:500;font-size:1em}
.tr-ylrida.valmis .linnuke{flex:none;width:18px;text-align:center;font-style:normal}
.tr.hiir .tr-tykk .tr-ylrida:hover{background:rgba(158,90,34,.12)}
.tr .tr-tykk .tr-ylrida.valitud{background:linear-gradient(90deg,rgba(176,98,34,.30),rgba(176,98,34,.10));box-shadow:inset 3px 0 0 #a8431f}
.tr-ylrida .lint{flex:none;align-self:flex-start;width:16px;height:30px;margin-top:-8px;visibility:hidden;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='30' viewBox='0 0 16 30'%3E%3Cpath d='M1 0H15V29L8 22 1 29Z' fill='%232f5487' stroke='%23122440'/%3E%3Cpath d='M4 0V22M12 0V22' stroke='%23bcd4f4' stroke-opacity='.55'/%3E%3C/svg%3E") 50% 0/16px 30px no-repeat}
.tr-ylrida.pea .lint{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='30' viewBox='0 0 16 30'%3E%3Cpath d='M1 0H15V29L8 22 1 29Z' fill='%239c2f1e' stroke='%234a130a'/%3E%3Cpath d='M4 0V22M12 0V22' stroke='%23e9b973' stroke-opacity='.55'/%3E%3C/svg%3E")}
.tr-ylrida.jalgitav .lint{visibility:visible}
.tr-tykk .tr-ylliik{margin:0 0 .1em;text-align:center;font:600 .98em/1.2 var(--f-sans);color:var(--tint4);letter-spacing:.02em}
.tr-ylandja{display:flow-root;margin:.1em 0 .55em}
.tr-ylandja .tr-joonis{margin:0 11px 0 0}
.tr-ylandja p{display:flex;flex-direction:column;justify-content:center;min-height:60px;margin:0;line-height:1.2}
.tr-ylandja small{font:italic 500 .95em/1.2 var(--f-tekst);color:var(--tint4)}
.tr-praegu{display:flex;gap:11px;margin:.2em 0 .6em;padding:9px 12px 9px 10px;border:1px solid rgba(150,82,26,.5);border-left:4px solid #c9801f;border-radius:2px;background:linear-gradient(90deg,rgba(255,226,150,.62),rgba(255,240,200,.35))}
.tr-praegu.korval{border-color:rgba(60,96,150,.42);border-left-color:#3f72b4;background:linear-gradient(90deg,rgba(196,216,244,.62),rgba(232,238,240,.35))}
.tr-praegu>div{flex:1;min-width:0}
.tr-praegu .leek{flex:none;width:20px;height:26px}
.tr-praegu .leek svg{display:block;width:20px;height:26px}
.tr-tykk .tr-praegu p{margin:0;font-weight:700;font-size:1.04em;line-height:1.3}
.tr-praegu small{display:block;margin-top:3px;font:italic 500 .95em/1.2 var(--f-tekst);color:var(--tint4)}
.tr-praegu .tr-ylriba{position:relative;display:block;margin:6px 0 4px;background:rgba(70,38,14,.8);border-radius:2px;overflow:hidden}
.tr-praegu .tr-ylriba i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#a8641a,#7c430e)}
.tr-praegu.korval .tr-ylriba i{background:linear-gradient(#3f72b4,#2b538f)}
.tr-praegu .tr-ylriba b{position:relative;display:block;text-align:center;font:700 calc(14.5px*var(--ts))/1.32 var(--f-sans);color:#fff}
.tr-sammud{list-style:none;margin:0 0 .6em;padding:0;color:var(--tint3)}
.tr-sammud li{position:relative;padding:0 0 .2em 23px;line-height:1.3;font-size:.94em}
.tr-sammud li::before{content:'✓';position:absolute;left:3px;color:#4c6b2a;font-weight:700}
.tr-tykk .tr-yltasu{margin:.1em 0 .3em}
.tr-yltasu b{margin-right:.5em;font:600 1.1em/1 var(--f-pealk);color:var(--madart)}
.tr-regjalg{flex:none;display:flex;gap:10px;padding:7px 0 3px}
.tr .tr-raamat .tr-raamatunupp{flex:1 1 0;min-width:0;min-height:46px;display:flex;align-items:center;justify-content:center;gap:9px;padding:4px 10px;font:700 1em/1.1 var(--f-tekst);color:#5a1f12;border:1px solid #9a5c34;border-radius:3px;background:linear-gradient(rgba(255,250,232,.66),rgba(244,228,190,.5));box-shadow:0 1px 2px rgba(70,36,10,.28)}
.tr.hiir .tr-raamat .tr-raamatunupp:not(.on):hover{background:linear-gradient(rgba(255,252,240,.95),rgba(248,232,194,.85));color:#8a2a1c}
.tr .tr-raamat .tr-raamatunupp:active>*{transform:translateY(1px)}
.tr-raamatunupp .tr-i{width:21px;height:21px;color:#8a2a1c}
.tr-raamatunupp .leek{flex:none;width:16px;height:21px}
.tr-raamatunupp .leek svg{animation:none}
/* punane on ainult see, mida saab teha: „Jälgi seda"; jälgitava juures on samas kohas vaikne kiri */
.tr .tr-raamat .tr-raamatunupp.jalgi:not(.on),.tr.hiir .tr-raamat .tr-raamatunupp.jalgi:not(.on):hover{color:#fbeed0;border-color:#4a130a;background:linear-gradient(#a03a25,#74190e);text-shadow:0 1px 1px rgba(40,6,0,.7)}
.tr.hiir .tr-raamat .tr-raamatunupp.jalgi:not(.on):hover{background:linear-gradient(#b4452d,#85200f)}
.tr .tr-raamat .tr-raamatunupp.on{color:#7a2a18;border-color:transparent;background:none;box-shadow:none;cursor:default}
.tr.pysti .tr-tykk .tr-raamatunupp,.tr.kitsaslai .tr-tykk .tr-raamatunupp{gap:7px;font-size:.96em;padding:4px}
.tr.madal .tr-regjalg{padding:4px 0 0}
/* väike telefon külili: „Näita kaardil" mahub ilma pildita kahele reale (inglise keeles oli muidu neli) */
.tr.madal .tr-regjalg{container-type:inline-size}
@container (max-width:250px){.tr .tr-raamat .tr-raamatunupp{gap:5px;padding:4px 5px;font-size:.94em;text-align:center}.tr .tr-raamat .tr-raamatunupp:not(.jalgi)>.tr-i{display:none}}
.tr.madal .tr-raamat .tr-tykk h3{padding-bottom:16px}

/* üks kiri */
.tr-kirjaleht{position:absolute;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 24px));max-height:calc(100% - 28px);display:flex;flex-direction:column;padding:22px 24px 14px;color:var(--tint);background:radial-gradient(ellipse at center,transparent 55%,rgba(96,56,18,.55)),var(--p-parg) 0 0/340px;box-shadow:0 14px 60px #000,0 0 0 1px #3a2412;animation:tr-ilmu .16s ease-out}
.tr.rebitud .tr-kirjaleht{padding:30px 28px 20px;background:none;box-shadow:none}
.tr.rebitud .tr-kirjaleht::before{content:'';position:absolute;z-index:-1;inset:-6px -9px -8px;background:var(--p-pargament) center/100% 100%;filter:drop-shadow(0 10px 20px #000)}
.tr-kirjaleht h2{font:600 30px/1.02 var(--f-pealk);color:var(--madart);margin-bottom:10px;padding-bottom:12px;background:var(--p-voo-madar) 0 100%/auto 8px repeat-x}
.tr-kirjaleht .tr-tykk{font:400 calc(18.5px*var(--ts))/1.42 var(--f-tekst)}
.tr.puude .tr-kirjaleht .tr-tykk{padding-bottom:36px!important;-webkit-mask:linear-gradient(#000 calc(100% - 40px),transparent calc(100% - 15px));mask:linear-gradient(#000 calc(100% - 40px),transparent calc(100% - 15px))}

/* ---------- Kaart: täidab kogu paneeli, päis ja kõik muu hõljub selle peal ---------- */
.kaardipaneel .tr-pais{z-index:6;margin-bottom:calc(0px - var(--pais) - 12px);height:calc(var(--pais) + 12px);padding-bottom:12px;background:linear-gradient(rgba(7,8,9,.90),rgba(7,8,9,.66) 52%,transparent);pointer-events:none}
.kaardipaneel .tr-pais>*{pointer-events:auto}
.kaardipaneel .tr-pais::after{display:none}
.tr.lai .kaardipaneel .tr-pais{margin-bottom:0;background:none}
.tr.lai .kaardipaneel .tr-pais{height:auto}
.tr.madal .kaardipaneel .tr-pais h2{display:none}
.tr.madal .kaardipaneel .tr-harud.paises{margin-right:auto!important}
.tr .kaardipaneel .tr-sisu{padding:0}
.tr-kaardid{position:relative;height:100%;overflow:hidden;background:#0d1319}
.tr-saar{position:absolute;inset:0;touch-action:none}
.tr-ilmakaart{overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#1b2733,#0c1218 78%);cursor:grab}
.tr-ilmakaart:active{cursor:grabbing}
.tr-ilm{position:absolute;left:0;top:0;will-change:transform}
.tr-ilmpilt,.tr-ilm .ilmajoon{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none;-webkit-user-select:none;user-select:none}
.tr-ilm .pilt{position:absolute;left:0;top:0;width:100%;height:100%}
.tr-ilm .meri{position:absolute;left:0}
.tr-ilm .arkab{animation:trarkab 2.2s .35s cubic-bezier(.3,.1,.3,1) both}
@keyframes trarkab{0%{opacity:0;filter:brightness(2.4) saturate(1.7) sepia(.5)}45%{opacity:1;filter:brightness(1.7) saturate(1.4) sepia(.25)}100%{opacity:1;filter:none}}
.tr-ilm .ilmajoon svg{display:block;overflow:hidden}
.tr-ilm path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}
.tr-ilm .teed .all{stroke:rgba(9,6,4,.55);stroke-width:4.4px}
.tr-ilm .teed .kaidud{stroke:#d8bd8c;stroke-width:1.7px;opacity:.85}
.tr-ilm .teed .laevatee{stroke:#9fc3d6;stroke-width:1.5px;stroke-dasharray:6 7;opacity:.6}
.tr-ilm .teed .teada{stroke:#aeb8bf;stroke-width:2px;stroke-dasharray:.1 7.5}
.tr-ilm .teed .kuldall{stroke:rgba(255,150,30,.34);stroke-width:8px}.tr-ilm .teed .kuldall.sini{stroke:rgba(70,140,255,.34)}
.tr-ilm .teed .kuld{stroke:#ffd257;stroke-width:2.6px;stroke-dasharray:9 7}.tr-ilm .teed .kuld.sini{stroke:#a9d0ff}
/* kaardil ei tuksu ega jookse midagi: kaheteist teekivi kuma, leegid, rõngas ja jooksev teejoon korraga tegid kogu pildi rahutuks */
.tr-ilmakaart .tr-leek{animation:none}
.tr-ilm text.pohi{font:600 38px var(--f-pealk);fill:#a08a5c;opacity:.6;text-anchor:middle}
.tr-kohad{position:absolute;inset:0;pointer-events:none}
.tr-ilmakaart .tr-koht{position:absolute;left:0;top:0;background:none;box-shadow:none;will-change:transform;--mm:40px}
.tr-ilmakaart .tr-koht.lisa{--mm:30px}
.tr-koht .med{position:absolute;left:0;top:0;width:var(--mm);height:var(--mm);transform:translate(-50%,-50%) scale(var(--zf,1));transition:filter .15s,transform .18s,opacity .18s}
.tr-koht .med>*{position:absolute;pointer-events:none}
.tr-koht .med .plaat{inset:0}
.tr-med{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px rgba(0,0,0,.85));--g:#eadfc4}
.tr-med .aar{fill:#0b0908}.tr-med .kant{fill:none;stroke:#0c0a08;stroke-width:1}.tr-med .neet{fill:#f3dfae;stroke:#1a0f06;stroke-width:.7}.tr-med .katkend{fill:none;stroke:#a7a295;stroke-width:1.7;stroke-dasharray:3.2 2.6}
.tr-med .f{fill:var(--g)}.tr-med .j{fill:none;stroke:var(--g);stroke-linecap:round;stroke-linejoin:round}.tr-med .t{fill:#1a1512}.tr-med .tj{fill:none;stroke:#1a1512;stroke-linecap:round}
.tr-med.polev{--g:#ffe7ae}.tr-med.kaimata{--g:#b7b1a2}.tr-med.siin{--g:#fff1d6}
.tr-koht .kuma{left:50%;top:50%;width:250%;height:250%;margin:-125% 0 0 -125%;border-radius:50%;background:radial-gradient(circle,rgba(255,170,60,.50),rgba(255,130,30,.18) 42%,transparent 68%);opacity:.8}
@keyframes trkuma{50%{opacity:.55}}
.tr-koht .kustunud,.tr-kseletus .kustunud{width:9px;height:9px;transform:rotate(45deg);background:linear-gradient(135deg,#a9a49a,#5b5751);border:1.5px solid #0f0c0a;border-radius:1px}
.tr-koht .kustunud{left:50%;bottom:-5px;margin-left:-6px}
.tr-koht .kolju{left:-9px;top:-7px;width:18px;height:19px}
.tr-koljuke{display:block;width:100%;height:100%;overflow:visible}.tr-koljuke .v{fill:#f0c9b4;stroke:#2a0b05;stroke-width:1.8}.tr-koljuke .s{fill:#5b1408}
.tr-koht .leek{right:-13px;top:-15px;width:22px;height:28px}
.tr-koht .leek.jalgib{right:-18px;top:-22px;width:32px;height:41px;filter:drop-shadow(0 0 9px rgba(255,190,90,.75))}
.tr-leek{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 1px 2px #000);transform-origin:50% 90%;animation:trleek 1.7s ease-in-out infinite}
.tr-leek .v{stroke:#2a1204;stroke-width:1.6;stroke-linejoin:round}.tr-leek.korval .v{stroke:#0b1c33}
@keyframes trleek{25%{transform:scale(1.04,.97) skewX(2deg)}55%{transform:scale(.97,1.05) skewX(-2deg)}80%{transform:scale(1.03,.99) skewX(1deg)}}
.tr-koht .kilp{left:50%;bottom:calc(100% - 3px);width:32px;height:38px;margin-left:-16px}
.tr-kilp{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px #000)}
.tr-kilp .v{fill:#f3dfae;stroke:#1c0d05;stroke-width:1.4}.tr-kilp .s{fill:url(#kmSiin)}.tr-kilp .f{fill:#fff1d6}.tr-kilp .j{fill:none;stroke:#fff1d6;stroke-linecap:round;stroke-linejoin:round}
.tr-koht .silt{position:absolute;left:0;top:0;white-space:nowrap;text-align:center;font:600 calc(19px*var(--sk,1))/1.04 var(--f-pealk);color:#f6e8c6;text-shadow:0 0 2px #000,0 0 4px #000,0 1px 3px #000,0 0 12px rgba(0,0,0,.95)}
.tr-koht .silt::before{content:'';position:absolute;z-index:-1;inset:-5px -16px;background:radial-gradient(ellipse closest-side,rgba(5,5,5,.60),rgba(5,5,5,.34) 58%,transparent)}
.tr-koht .silt b{display:block;font-weight:600}
.tr-koht .silt small{display:block;font:600 calc(14px*var(--ts))/1.05 var(--f-sans);letter-spacing:.2px;color:#cbb98f}
.tr-koht .silt small.raske{color:#ff9478}
.tr-koht.lisa .silt{font:italic 500 calc(16.5px*var(--sk,1))/1.04 var(--f-tekst);color:#eadcbc}
.tr-koht.s1 .silt{color:#c3c9cd}.tr-koht.s1 .silt small{color:#a3abb1}.tr-koht.s1 .silt small.raske{color:#e98d76}
.tr-koht.siin .silt b{color:#ffcf9c}
.tr-koht.hov .med{filter:brightness(1.28)}.tr-koht.hov .silt{color:#fff}
.tr-koht.valitud{z-index:3}.tr-koht.valitud .silt{color:#fff6dc}
.tr-koht.valitud .med::after{content:'';position:absolute;inset:-7px;border-radius:50%;border:2px solid #ffd257;box-shadow:0 0 10px rgba(255,190,70,.75),inset 0 0 8px rgba(255,190,70,.5)}
.tr-koht.siin{z-index:2}
.tr-koht .silt{transition:opacity .16s}.tr-koht.vait:not(.hov) .silt{opacity:0;visibility:hidden;transition:opacity .16s,visibility 0s .16s}
.tr-koht.pisi .med{transform:translate(-50%,-50%) scale(.52);opacity:.8}
.tr-koht.uus .med{animation:truuskoht 1.5s 1s cubic-bezier(.2,1.4,.4,1) both}
@keyframes truuskoht{0%{transform:translate(-50%,-50%) scale(.2);filter:brightness(4)}60%{filter:brightness(2.2)}100%{transform:translate(-50%,-50%) scale(var(--zf,1));filter:none}}
.tr-paigakaart{background:radial-gradient(ellipse at 50% 46%,#18222c,#0b1015 80%)}
.tr-paigakaart .pilt{position:absolute;inset:0;width:100%;height:100%}
.tr-paigakaart .mina{position:absolute;left:0;top:0;z-index:4;width:72px;height:72px;pointer-events:none}
.tr-paigakaart .tr-koht .silt{font-size:calc(17.5px*var(--sk,1))}
.tr-paigakaart .m-uks .silt{font-size:calc(19px*var(--sk,1))}
.tr-paigakaart .tr-koht .silt small{font-size:calc(13.5px*var(--ts))}
.tr-paigakaart .m-npc .silt,.tr-paigakaart .m-aidakast .silt{color:#e9dcbb}
.tr-paigakaart .ootab .silt,.tr-paigakaart .m-siht .silt{color:#ffd873}
.tr-paigakaart .m-koht .silt{font:italic 500 calc(15px*var(--sk,1))/1.04 var(--f-tekst);color:#cfc3a4}
.tr-paigakaart .m-uks.s1 .silt{color:#c3c9cd}
.tr-paigakaart .tr-koht{z-index:1}.tr-paigakaart .m-koht.tr-koht{z-index:0}.tr-paigakaart .jalgib,.tr-paigakaart .valitud{z-index:3}
.tr-kohasiht small{display:block;margin-top:2px;font:600 calc(14.5px*var(--ts))/1.25 var(--f-sans);color:var(--kask)}
.tr-paigakaart .kuma{width:210%;height:210%;margin:-105% 0 0 -105%}
.tapp{display:block;width:8px;height:8px;transform:rotate(45deg);background:#cdbd97;border:1.5px solid #14100c;border-radius:1px;box-shadow:0 0 5px rgba(0,0,0,.7)}
.tr-koht .med .tapp{left:50%;top:50%;margin:-5.500px 0 0 -5.500px}
.tr-koht .med .ketas{inset:0;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fffaf0 18%,var(--c) 42%);border:2px solid #140b06;box-shadow:0 1px 4px #000}
.tr-paigakaart .m-siht .leek{left:50%;right:auto;top:auto;bottom:-2px;margin-left:-11px}
.tr-paigakaart .m-siht .leek.jalgib{margin-left:-16px}
.tr-kaardiarvud .tapp{margin:0 5px 0 2px;width:9px;height:9px;background:linear-gradient(135deg,#f3e6c4,#9d8a5f)}
.tr-kseletus .sina{display:block;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#d9533a,#8f2716 60%,#430d05);border:2px solid #c98f3c;box-shadow:0 0 0 1px #0c0705}
.tr .tr-koharida .tr-kohatagasi{position:absolute;z-index:2;right:4px;top:4px;width:40px;height:40px;display:grid;place-items:center;color:#b9ac8d;cursor:pointer}
.tr.hiir .tr-koharida .tr-kohatagasi:hover{color:#fff}
.tr-koharida .tr-kohatagasi .tr-i{width:17px;height:17px}
.tr-koharida .tr-kohatagasi~.tr-kohaylal h3{padding-right:34px}
.tr-kaardiaar{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 24px rgba(3,5,7,.72)}
.tr.pysti .tr-kaardioote{place-items:start center;padding-top:28%}
.tr-kaardioote{position:absolute;inset:0;display:grid;place-items:center;font:600 22px var(--f-pealk);color:#d7a061;background:#11171d;animation:trkuma 1.6s ease-in-out infinite}
/* arvud kaardi serval ilma kastita: avastatud paigad, põlevad teekivid, võidetud bossid (nimed tulevad hiirega ja märkide seletuses) */
.tr-kaardiarvud{display:flex;align-items:center;gap:20px;font:600 15.5px/1 var(--f-sans);color:#a99f88;white-space:nowrap;text-shadow:0 0 3px #000,0 1px 3px #000}
.tr-kaardiarvud:empty{display:none}
.tr-kaardiarvud>span{display:inline-flex;align-items:center;gap:4px}
.tr-kaardiarvud b{font-weight:800;color:#f0e2c2}
.tr-kaardiarvud .tr-i{width:17px;height:17px;color:#cdb680;margin-right:3px;filter:drop-shadow(0 1px 2px #000)}
.tr-kaardiarvud .romb{width:9px;height:9px;margin:0 6px 0 3px;transform:rotate(45deg);background:linear-gradient(135deg,#ffe9ae,#c9832c);border:1px solid #1a0f06;box-shadow:0 0 6px rgba(255,170,60,.7)}
.tr-kaardiarvud .kolju{width:15px;height:16px;margin-right:3px}
.tr-kaardialus{position:absolute;z-index:4;right:8px;top:62px;pointer-events:none}
.tr-kaardialus>*{pointer-events:auto}
.tr.lai .tr-kaardialus{left:16px;right:auto;top:auto;bottom:16px;display:flex;align-items:center;gap:22px}
.tr.madal .tr-kaardialus{left:8px;right:auto;top:auto;bottom:8px}
.tr:not(.lai) .tr-kaardiarvud{position:absolute;z-index:4;left:14px;top:66px;gap:16px;pointer-events:none}
.tr.madal .tr-kaardiarvud{left:12px;top:60px}
.tr:not(.lai) .tr-ilmakaart:has(.tr-kseletus) .tr-kaardiarvud{visibility:hidden}
/* nupud on üks rühm: ühine serv, vahel ainult joon */
.tr-kaardinupud{display:flex;flex-direction:column;overflow:hidden;background:rgba(17,14,11,.88);border:1px solid var(--joon2);border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.8),0 3px 10px rgba(0,0,0,.5)}
.tr.lai .tr-kaardinupud,.tr.madal .tr-kaardinupud{flex-direction:row}
.tr-kaardinupud button{width:44px;height:44px;display:grid;place-items:center;padding:0;color:#d9c9a3;font:700 20px/1 var(--f-sans);cursor:pointer}
.tr-kaardinupud button+button{box-shadow:0 -1px 0 var(--joon)}
.tr.lai .tr-kaardinupud button+button,.tr.madal .tr-kaardinupud button+button{box-shadow:-1px 0 0 var(--joon)}
.tr.hiir .tr-kaardinupud button:hover{background:rgba(255,236,200,.09);color:#fff}
.tr-kaardinupud button:active{background:rgba(226,180,76,.22)}
.tr-kaardinupud svg{width:21px;height:21px}
.tr-kaardinupud .tr-leek{width:20px;height:26px;animation:none}
.tr-ilmakaart.laeb .tr-kohad,.tr-ilmakaart.laeb .tr-kaardinupud,.tr-ilmakaart.laeb .tr-kaardiarvud,.tr-ilmakaart.laeb .tr-kaardivari{visibility:hidden}
.tr-kseletus{position:absolute;right:60px;top:62px;z-index:5;display:grid;gap:6px;padding:12px 16px 13px;background:#110e0b;border:1px solid var(--joon2);border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.8),0 6px 20px rgba(0,0,0,.6);font:500 15.5px/1.2 var(--f-sans);color:#e6d8b6;cursor:pointer}
.tr.lai .tr-kseletus,.tr.madal .tr-kseletus{right:auto;top:auto;left:16px;bottom:72px}
.tr.madal .tr-kseletus{left:8px;bottom:58px;grid-template-columns:auto auto;gap:4px 16px;padding:8px 12px}
.tr-kseletus .allikas{grid-column:1/-1;font:500 13px/1.25 var(--f-tekst,inherit);color:#a99a80}
.tr-kseletus>div{display:flex;align-items:center;gap:10px}
.tr-kseletus .mini{width:24px;height:24px;flex:none;display:grid;place-items:center}
.tr-kseletus .mini.kilp{height:27px}.tr-kseletus .mini.leek svg{width:18px;height:24px;animation:none}.tr-kseletus .mini.kolju svg{width:18px;height:19px}
.tr-kseletus i.tee{width:24px;height:0;border-top:3px dashed #ffd257;flex:none}
/* ülesannete loend otse kaardil, ilma raamita (serv läheb tasapisi tumedaks): klõps teeb ülesande jälgitavaks ja viib kaardil õigesse kohta. Praegust sammu näitab ainult jälgitav, teistel on nimi ja paik */
.tr-kaardivari{position:absolute;left:0;top:0;bottom:0;width:330px;pointer-events:none;background:linear-gradient(90deg,rgba(6,9,12,.84),rgba(6,9,12,.70) 56%,rgba(6,9,12,0))}
.tr-kteekond{position:absolute;left:16px;top:18px;z-index:4;width:280px;max-height:calc(100% - 100px);display:flex;flex-direction:column}
.tr-kteekond h4{flex:none;margin:0 0 8px 10px}
.tr-kteekond .tr-kerib{flex:0 1 auto;min-height:0;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-kteekond button{position:relative;display:flex;align-items:flex-start;gap:10px;width:100%;min-height:44px;padding:8px 8px 9px 10px;margin-bottom:2px;border-radius:3px;text-align:left;color:var(--linane2);cursor:pointer}
.tr-kteekond button>span:not(.leek){flex:1;min-width:0}
.tr-kteekond button.jalgitav{background:linear-gradient(90deg,rgba(226,180,76,.20),rgba(226,180,76,.04));box-shadow:inset 2px 0 0 var(--kask)}
.tr.hiir .tr-kteekond button:not(.jalgitav):hover{background:rgba(255,236,200,.08)}
.tr-kteekond button.siin:not(.jalgitav){background:rgba(255,236,200,.07)}
.tr-kteekond .leek{flex:none;width:15px;height:20px;margin-top:1px}.tr-kteekond .leek .tr-leek{animation:none}
.tr-kteekond b{display:block;font:700 calc(16.5px*var(--ts))/1.2 var(--f-sans);color:#eadfc6}
.tr-kteekond .jalgitav b{color:#ffe2a0}
.tr-kteekond small{display:block;font:500 calc(15px*var(--ts))/1.28 var(--f-sans);color:#dccfb1;margin-top:2px}
.tr-kteekond em{display:block;font:500 calc(14.5px*var(--ts))/1.25 var(--f-sans);color:#aa9e84;margin-top:1px}
/* valitud koha kaart: ainus kast kaardi peal */
.tr-koharida{position:absolute;z-index:5;left:8px;right:8px;bottom:8px;display:flex;flex-direction:column;gap:8px;padding:10px;background:linear-gradient(rgba(24,20,16,.95),rgba(14,11,9,.97));border:1px solid var(--joon2);border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.85),0 8px 26px rgba(0,0,0,.6)}
.tr.lai .tr-koharida{left:auto;right:16px;bottom:16px;width:320px;padding:0 0 16px;gap:12px;max-height:calc(100% - 32px);overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr.madal .tr-koharida{left:auto;right:8px;bottom:8px;width:238px;padding:0 0 10px;gap:7px;max-height:calc(100% - 62px);overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-koharida h3{font:600 23px/1.04 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 3px #000}
.tr-koharida p{font:500 calc(16px*var(--ts))/1.32 var(--f-sans);color:#d5c8ab}
.tr-koharida .tr-nupp{width:100%}
.tr-koharida>*{flex:none}
.tr-kohaylal{display:flex;gap:12px;align-items:flex-start}
.tr-kohaylal .tr-kohakirjeldus{flex:1;min-width:0}
.tr-kohapilt{flex:none;width:84px;height:84px;border-radius:2px;background:#12181e;box-shadow:0 0 0 1px #000}
.tr.lai .tr-kohaylal,.tr.madal .tr-kohaylal{flex-direction:column;gap:0}
.tr.lai .tr-kohapilt{width:100%;height:128px;border-radius:2px 2px 0 0;box-shadow:none;-webkit-mask:linear-gradient(#000 50%,transparent);mask:linear-gradient(#000 50%,transparent)}
.tr.madal .tr-kohapilt{width:100%;height:66px;border-radius:2px 2px 0 0;box-shadow:none;-webkit-mask:linear-gradient(#000 45%,transparent);mask:linear-gradient(#000 45%,transparent)}
.tr.lai .tr-kohakirjeldus{width:100%;padding:0 18px;position:relative}
.tr.lai .saarel .tr-kohakirjeldus{margin-top:-24px}
.tr.lai .tr-koharida.siin,.tr.madal .tr-koharida.siin{padding-top:14px}
.tr.madal .tr-kohakirjeldus{width:100%;padding:0 12px;position:relative}
.tr.madal .saarel .tr-kohakirjeldus{margin-top:-20px}
.tr.lai .tr-koharida>p,.tr.lai .tr-koharida>button{margin:0 18px;width:auto}
.tr.madal .tr-koharida>p,.tr.madal .tr-koharida>button{margin:0 12px;width:auto}
.tr.madal .tr-koharida>.tr-nupp{position:sticky;bottom:0}
.tr.lai .tr-koharida h3{font-size:27px}
.tr-koharida.siin .tr-kohakirjeldus p{margin-top:4px}
.tr-koharida .tr-kmarged{margin:3px 0 5px;font:500 calc(15px*var(--ts))/1.3 var(--f-sans);color:#b3a78c}
.tr-kmarged span+span::before{content:'·';margin:0 7px;color:#857861}
.tr-kmarged .siin{color:var(--kask);font-weight:700}
.tr-kmarged .rahu{color:var(--roh)}
.tr-kmarged .raske{color:#ff9478}
.tr-koharida .tr-kohasiht{display:flex;gap:10px;align-items:flex-start;color:#eadcb8;font:500 calc(15.5px*var(--ts))/1.28 var(--f-sans)}
.tr .tr-koharida button.tr-kohasiht{align-items:center;position:relative;min-height:44px;padding:8px 10px 9px;text-align:left;border-radius:3px;background:rgba(255,236,200,.045);box-shadow:inset 0 0 0 1px var(--joon)}
.tr .tr-koharida button.tr-kohasiht.jalgib{background:linear-gradient(90deg,rgba(226,180,76,.20),rgba(226,180,76,.05));box-shadow:inset 2px 0 0 var(--kask)}
.tr-kohasiht>span:not(.leek){flex:1;min-width:0}
.tr-kohasiht em{flex:none;align-self:center;font:700 14.5px/1.1 var(--f-sans);color:var(--kask)}
.tr-kohasiht:not(.jalgib) em{color:#b9ac8d}
.tr-kohasiht b{color:#ffe4a6}
.tr-kohasiht .leek{flex:none;width:15px;height:20px}.tr-kohasiht .leek .tr-leek{animation:none}
.tr-koharida p.tr-kohaboss{display:flex;gap:9px;align-items:center;margin-top:7px;color:#f0b9a4}
.tr-koharida p.tr-kohaboss.voidetud{color:#b9c79a}
.tr-kohaboss .kolju{flex:none;width:16px;height:17px}.tr-kohaboss.voidetud .tr-koljuke .v{fill:#b9c79a}.tr-kohaboss.voidetud .tr-koljuke .s{fill:#26301b}
.tr-koharida p.tr-kohavihje{color:#b9ac8d;font-size:calc(15px*var(--ts))}
/* alamsakid päises on sama kõrged mis akna sakid: kuldne joon on samal kõrgusel */
.tr-harud.paises{flex:none;align-self:flex-start;height:var(--pais);margin:0 4px 0 0;box-shadow:none}
.tr-harud.paises .sakileek{display:inline-block;width:12px;height:16px;margin:-3px 0 0 6px;vertical-align:middle;filter:drop-shadow(0 0 5px rgba(255,170,60,.55))}
.tr-harud.paises .sakileek svg{display:block;width:100%;height:100%}
.tr-harud.paises button{flex:none;min-width:44px;min-height:var(--pais);padding:0 14px;font-size:17px}
.tr-pais.kitsas h2{display:none}
.tr.pysti .tr-harud.paises button{padding:0 8px;font-size:16px}

/* ---------- Vestlus: madal aken all, rääkija vasakul, jooksev jutt keskel, vastused paremal ---------- */
.tr-dialoog{position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;background:linear-gradient(transparent 50%,rgba(6,4,3,.6) 88%);cursor:pointer;animation:tr-ava .16s ease-out}
.tr-hud,.tr-sildid{transition:opacity .18s}
.tr.jutuaeg .tr-hud,.tr.jutuaeg .tr-sildid{opacity:0;pointer-events:none}
.tr.jutuaeg .tr-hud *{pointer-events:none}
.tr-dialoog .tr-kast{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(112px,1fr) auto;width:min(100%,560px);min-height:min(304px,54%);max-height:calc(100% - 60px);margin:0 auto;padding:10px 14px 12px;border-radius:3px;background:radial-gradient(ellipse 50% 90% at 12% 100%,rgba(140,88,44,.20),transparent 70%),linear-gradient(rgba(21,17,13,.98),rgba(12,9,7,.99));box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px var(--pronks),0 0 0 1px #000,0 10px 40px rgba(0,0,0,.7)}
.tr-dialoog .tr-kast::before{content:'';position:absolute;left:2px;right:2px;top:2px;height:var(--voo);background:var(--p-voo-tume) 50% 0/auto var(--voo);box-shadow:0 1px 0 #000}
.tr-byst{position:absolute;left:8px;top:-46px;width:104px;height:104px;overflow:hidden;pointer-events:none;-webkit-mask:linear-gradient(transparent,#000 9%,#000 82%,transparent),linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(transparent,#000 9%,#000 82%,transparent) intersect,linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.tr-byst canvas{position:absolute;left:50%;bottom:0;transform:translateX(-50%);max-width:none;filter:drop-shadow(0 0 1px #000) drop-shadow(0 3px 8px rgba(0,0,0,.8));animation:tr-ilmub .25s}
.tr-jutuosa{display:contents}
.tr-dialoog h3{min-height:42px;padding:11px 50px 0 106px;font:600 24px/1.1 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr-dialoog .pildita h3{display:none}
.tr-dialoog .pildita .tr-jutt{margin:8px 48px 0 0}
.tr.lai .pildita .tr-jutt,.tr.madal .pildita .tr-jutt{margin:0}
.tr.jutuaeg .tr-loosung{top:9%}
.tr.jutuaeg .tr-teade.koht{display:none}
.tr-dialoog .tr-kast.kogu{min-height:min(500px,66%)}
.tr-dialoog .tr-jutt{grid-row:2;position:relative;height:0;min-height:100%;margin-top:4px;padding-right:6px;overflow:hidden auto;touch-action:pan-y;overscroll-behavior:contain;font:400 calc(18.5px*var(--ts))/1.4 var(--f-tekst);color:#f6eddb}
/* serv hajub sealt, kus juttu on veel: ülal, all või mõlemal pool */
.tr-jutt{scrollbar-width:thin;scrollbar-color:#6b5b44 transparent;scrollbar-gutter:stable;--yla:0px;--ala:0px;-webkit-mask:linear-gradient(transparent,#000 var(--yla),#000 calc(100% - var(--ala)),transparent);mask:linear-gradient(transparent,#000 var(--yla),#000 calc(100% - var(--ala)),transparent)}
.tr-jutt.keritud{--yla:22px}
.tr-jutt.veel{--ala:26px}
.tr-jutt p{margin:0 0 7px;transition:opacity .3s}
.tr-jutt p.vana{opacity:.5}
.tr-jutt p.mina{color:#bcd3f3}
.tr-jutt p.mina b{margin-right:.5em;font-weight:700;color:#8fb4e6}
.tr-jutt p.mina b::after{content:':'}
.tr-jutt p.jut{font-style:italic;color:#dcc89f}
.tr-jutt p.valitud{padding-left:17px;font-size:.92em;color:#d3ae66;position:relative}
.tr-jutt p.valitud::before{content:'';position:absolute;left:2px;top:.5em;width:7px;height:7px;transform:rotate(45deg);background:var(--madar)}
.tr-jutt .ootel{opacity:0}
.tr-jutt i{color:#ffd9a8}
.tr-valikud{grid-row:3;display:flex;flex-direction:column;gap:5px;margin-top:9px;min-height:46px;overflow:hidden auto;touch-action:pan-y}
.tr-valikud.loeb{flex-direction:row-reverse;align-items:center;justify-content:flex-start;gap:8px}
/* vastused: ühesugused vaiksed read; loo osa on kuldse servaga, lahkumine ilma pinnata */
.tr-valikud button.valik{display:flex;align-items:center;gap:11px;flex:none;width:100%;min-height:44px;padding:6px 13px;font:600 calc(17px*var(--ts))/1.2 var(--f-sans);text-align:left;color:var(--linane);background:rgba(255,236,200,.05);box-shadow:inset 0 0 0 1px var(--joon);border-radius:3px}
.tr-valikud button.valik::before{content:attr(data-nr);flex:none;min-width:10px;text-align:center;font:700 15px/1 var(--f-sans);color:#a18a5c}
.tr-valikud button.valik.eri{color:#ffecc0;background:rgba(226,180,76,.10);box-shadow:inset 0 0 0 1px var(--joon2)}
.tr-valikud button.valik.eri::before{color:var(--kask)}
.tr-valikud button.valik.lahku{color:var(--linane2);background:none;box-shadow:none}
.tr-valikud button.valik:active,.tr.hiir .tr-valikud button.valik:hover,.tr-valikud button.valik:focus-visible{color:#fff;background:rgba(226,180,76,.18);box-shadow:inset 0 0 0 1px var(--kask);outline:0}
.tr.puude .tr-valikud button.valik::before{display:none}
.tr-valikud .jargmine{flex:none;min-width:132px}
.tr-valikud .jargmine .tr-klahvike{margin-left:4px}
.tr .tr-jutukinni{position:absolute;right:6px;top:10px;width:44px;height:44px;min-height:44px}
/* arvutis ja rõhtsas telefonis kõrvuti */
.tr.lai .tr-dialoog{padding-bottom:16px}
.tr.lai .tr-dialoog .tr-kast,.tr.madal .tr-dialoog .tr-kast{grid-template-rows:auto minmax(0,1fr);width:min(100%,1080px)}
.tr.lai .tr-dialoog .tr-kast{grid-template-columns:216px minmax(0,1fr) clamp(210px,25vw,272px);column-gap:20px;height:auto;min-height:252px;max-height:min(420px,70%);padding:20px 20px 18px}
.tr.madal .tr-dialoog .tr-kast{grid-template-columns:118px minmax(0,1fr) 208px;column-gap:12px;min-height:174px;max-height:min(250px,72%);padding:14px 14px 12px}
.tr.lai .tr-byst{left:8px;top:auto;bottom:3px;width:232px;height:262px}
.tr.madal .tr-byst{left:4px;top:auto;bottom:3px;width:128px;height:160px}
.tr.lai .tr-dialoog h3,.tr.madal .tr-dialoog h3{grid-column:2;grid-row:1;min-height:0;padding:0 8px 3px 0}
.tr.lai .tr-dialoog h3{font-size:27px}
.tr.madal .tr-dialoog h3{font-size:21px}
.tr.lai .tr-dialoog .tr-jutt,.tr.madal .tr-dialoog .tr-jutt{grid-column:2;grid-row:2;margin-top:2px}
.tr.lai .tr-dialoog .tr-kast.kogu{min-height:min(330px,60%)}
.tr.madal .tr-dialoog .tr-kast.kogu{min-height:min(236px,68%)}
.tr.lai .tr-dialoog .tr-jutt{font-size:calc(19px*var(--ts));line-height:1.42}
.tr.madal .tr-dialoog .tr-jutt{font-size:calc(17px*var(--ts));line-height:1.35}
.tr.lai .tr-valikud,.tr.madal .tr-valikud{grid-column:3;grid-row:1/3;margin:0;padding-left:18px;align-self:stretch;justify-content:flex-end;border-left:1px solid var(--joon)}
.tr.madal .tr-valikud{padding-left:12px;gap:4px}
.tr.lai .tr-valikud.loeb,.tr.madal .tr-valikud.loeb{flex-direction:column-reverse;align-items:stretch;justify-content:flex-start;gap:2px}
.tr.lai.hiir .tr-valikud button.valik{min-height:38px;padding:5px 12px}
.tr.madal .tr-valikud button.valik{min-height:44px;padding:4px 9px;font-size:calc(16px*var(--ts))}
.tr.lai .tr-kast.pildita,.tr.madal .tr-kast.pildita{width:min(100%,880px)}
.tr.lai .tr-kast.pildita{grid-template-columns:0 minmax(0,1fr) clamp(200px,24vw,250px);column-gap:14px}
.tr.madal .tr-kast.pildita{grid-template-columns:0 minmax(0,1fr) 200px;column-gap:8px}
.tr-kast.pildita .tr-byst{display:none}
.tr.lai .tr-jutukinni,.tr.madal .tr-jutukinni{right:0;top:-52px}

/* ---------- Sepp, pood, Ell ---------- */
.tr-lava{position:absolute;inset:0;cursor:grab;touch-action:pan-y;outline:none;--lk:400px;background:radial-gradient(ellipse 46% 56% at 50% 46%,rgba(196,140,80,.20),rgba(120,78,42,.08) 56%,transparent 78%),radial-gradient(ellipse 46% 13% at 50% 94%,rgba(196,132,72,.24),transparent 78%)}
.tr-lava.haaratud{cursor:grabbing}
/* klaviatuuriga valitud kangelane: helendav ring jalgade all, mitte raam ümber (omaniku leid 29.12.2026: „imelik ruut“) */
.tr .tr-lava:focus{outline:0}
.tr-lava:focus-visible:not(.hiirega){background:radial-gradient(ellipse calc(var(--lk)*.3) calc(var(--lk)*.062) at 50% 92%,transparent 62%,rgba(255,214,120,.62) 72%,rgba(255,170,70,.2) 84%,transparent),radial-gradient(ellipse 46% 56% at 50% 46%,rgba(196,140,80,.20),rgba(120,78,42,.08) 56%,transparent 78%)}
.tr-lava canvas{position:absolute;left:50%;top:0;transform:translateX(-50%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));transition:opacity .22s}
.tr-lava[data-kuju=tyhi] canvas,.tr-lava:not([data-kuju]) canvas{opacity:0}
.tr-lava[data-kuju=vaike] canvas{opacity:.55;filter:blur(1.2px) brightness(.8)}
.tr-lava[hidden]{display:none}
/* pööratav alus: õhuke sälkudega võru, mis pöörleb koos kangelasega */
.tr-lavaketas{position:absolute;left:50%;top:93.5%;width:calc(var(--lk)*.50);height:calc(var(--lk)*.50);transform:translate(-50%,-50%);pointer-events:none}
.tr-lavaketas::after{content:'';position:absolute;left:12%;right:12%;top:43%;height:14%;background:radial-gradient(closest-side,rgba(0,0,0,.8),rgba(0,0,0,.45) 55%,transparent)}
.tr-lavaketas i{position:absolute;inset:0;transform:rotateX(80.5deg);border-radius:50%;background:radial-gradient(circle closest-side,rgba(8,6,4,.55) 0 70%,transparent 90%);box-shadow:inset 0 0 0 2px rgba(214,170,96,.34)}
.tr-lavaketas i::before{content:'';position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,150,.55) 0 1.4deg,transparent 1.4deg 30deg);-webkit-mask:radial-gradient(circle closest-side,transparent 84%,#000 85% 93%,transparent 94%);mask:radial-gradient(circle closest-side,transparent 84%,#000 85% 93%,transparent 94%)}
.tr-lavavihje{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;font:500 14.5px/1.2 var(--f-sans);color:#d9c9a4;text-shadow:0 1px 2px #000,0 0 6px #000;white-space:nowrap;pointer-events:none;transition:opacity .5s}
.tr-lavavihje .tr-i{width:18px;height:18px;color:var(--kask)}
.tr-lavavihje.kaob{opacity:0}
.tr-lavavihje[hidden]{display:none}
.tr-nukk.riba{margin:0}
.tr-nukk.riba .tr-pesa{border-width:1px}
.tr-nukk .tr-ese{overflow:hidden}
.tr-nukk .tr-ese canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.tr-pesa.esile{box-shadow:0 0 0 2px #ffce45,0 0 14px rgba(255,206,69,.55);z-index:1}
.tr-toor{display:flex;flex-wrap:wrap;gap:4px 14px;font:700 16px/1.2 var(--f-sans)}
.tr-toor span,.tr-toor button{display:inline-flex;align-items:center;gap:5px}
.tr-minapais .tr-toor{gap:0;margin-left:-7px}
.tr-minapais .tr-toor button{min-height:44px;min-width:44px;padding:0 7px}
.tr.madal .tr-minapais .tr-toor{margin-right:-8px}
.tr.madal .tr-minapais .tr-toor button{padding:0 5px}
.tr-toor .tr-i{width:19px;height:19px}
.tr-toor .puudu{color:#ff8f78}
/* ---------- Sepikoda: ülal ese ja tooraine, all tööde loend ja valitud töö leht ---------- */
.tr-sepilaud{height:100%;min-height:0;display:grid;gap:16px 28px;grid-template:auto minmax(0,1fr)/minmax(0,1fr)}
.tr-sepilaud.kaks{grid-template-columns:minmax(0,322px) minmax(0,1fr)}
.tr-sepilaud.kaks .tr-seppese{grid-column:1/-1}
.tr-seppese{min-width:0;display:flex;align-items:center;gap:16px}
.tr-seppese .koht{position:relative;flex:none;width:66px;height:76px;display:grid;place-items:center;border-radius:3px;background:radial-gradient(ellipse at 50% 88%,rgba(255,112,48,.42),rgba(60,24,10,.35) 62%,rgba(0,0,0,.35));box-shadow:inset 0 0 0 1px rgba(226,160,100,.4)}
.tr-seppese .koht canvas{width:60px;height:70px;object-fit:contain}
.tr-seppese .koht.tyhi{color:#c98b55}
.tr-seppese .koht.tyhi .tr-i{width:34px;height:34px;opacity:.75}
.tr.hiir .tr-seppese button.koht:hover{box-shadow:inset 0 0 0 1px var(--kask)}
.tr-seppese .jutt{flex:1;min-width:0}
.tr-seppese h3{font:600 23px/1.06 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000}
.tr-seppese p{margin-top:3px;text-wrap:balance;font:500 calc(15.5px*var(--ts))/1.25 var(--f-sans);color:var(--linane2)}
.tr-seppese .varu{flex:none}
.tr-toor.nimedega{gap:1px 13px;font:500 14.5px/1.3 var(--f-sans);color:#cbb992}
.tr-toor.nimedega b{font-size:16px;color:#fbeed6}
.tr-toor.nimedega .tr-i{width:18px;height:18px}
.tr-toor.nimedega i.nimi{font-style:normal}
.tr-seppese:not(.napp) .tr-toor{display:grid;grid-template-columns:auto auto;gap:7px 20px}
.tr .tr-seppese .tr-abi{flex:none;width:34px;min-width:34px;height:34px;min-height:34px;padding:0;border:1px solid var(--pronks);border-radius:50%;font:700 17px/1 var(--f-sans)}
.tr .tr-seppese .tr-abi.all{color:#fff;border-color:var(--kask)}
.tr.puude .tr-seppese .tr-abi{width:44px;min-width:44px;height:44px}
.tr-seppood{min-height:0;display:flex;flex-direction:column;padding-right:4px}
.tr-seppood h4,.tr-seppleht h4,.tr-seppabi h4{flex:none}
.tr-seppood h4{margin:15px 0 3px}
.tr-seppood h4:first-child{margin-top:0}
.tr-seppood>.tr-seppjutt{margin-bottom:14px}
.tr-seppood>.tr-muutub+.tr-seppjutt{margin-top:12px}
.tr-sepptoo{flex:none;border-bottom:1px solid var(--joon)}
.tr-sepptoo .paa{position:relative;display:flex;align-items:center;gap:11px;width:100%;min-height:43px;padding:4px 8px 5px 10px;text-align:left;color:inherit}
.tr.puude .tr-sepptoo .paa{min-height:50px}
.tr.suur .tr-sepptoo .paa{min-height:49px}
.tr-sepptoo:not(.koos) .paa{padding-top:2px;padding-bottom:3px}
.tr-sepptoo:not(.koos) .tx b{white-space:nowrap}      /* pikk hind läheb kahele reale, nimi mitte: rida jääb sama kõrgeks */
.tr-sepptoo:not(.koos) .tx small{width:0;min-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-sepptoo .paa::before{content:'';position:absolute;left:0;top:5px;bottom:5px;width:3px;border-radius:2px;background:var(--kask);opacity:0}
.tr.hiir .tr-sepptoo .paa:hover{background:rgba(255,236,200,.05)}
.tr-sepptoo.avatud .paa,.tr.hiir .tr-sepptoo.avatud .paa:hover{background:linear-gradient(90deg,rgba(226,180,76,.17),rgba(226,180,76,.05))}
.tr-sepptoo.avatud .paa::before{opacity:1}
.tr-sepptoo .ik,.tr-sepppais .ik,.tr-seppabi .ik{flex:none;width:26px;height:26px;display:grid;place-items:center;color:#dfbd7d}
.tr-sepptoo .ik .tr-i,.tr-sepppais .ik .tr-i,.tr-seppabi .ik .tr-i{width:23px;height:23px}
.tr-sepptoo .tx{flex:1;min-width:0}
.tr-sepptoo .tx b{display:block;font:600 calc(17px*var(--ts))/1.15 var(--f-sans);color:var(--linane)}
.tr-sepptoo.avatud .tx b{color:#fff}
.tr-sepptoo .tx small{display:block;margin-top:1px;font:500 calc(14.5px*var(--ts))/1.2 var(--f-sans);color:#a99c80}
.tr-sepptoo.oht .ik,.tr-seppabi .oht .ik,.tr-seppleht.oht .tr-sepppais .ik{color:#f2937a}
.tr-sepptoo.kinni .ik{color:#7d7058}
.tr-sepptoo.kinni .tx b{color:#a99c80;font-weight:500}
.tr-sepptoo.koos .paa,.tr.hiir .tr-sepptoo.koos .paa:hover{align-items:flex-start;padding-top:8px;padding-bottom:9px;background:none}
.tr-sepptoo.koos .tx small{margin-top:4px}
.tr-hinnad{flex:none;display:inline-flex;align-items:center;gap:4px 11px;font:700 15.5px/1.1 var(--f-sans);color:#f3e6ca}
.tr-hinnad>span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.tr-hinnad .tr-i{width:16px;height:16px}
.tr-hinnad .puudu b{color:#ff9a84}
.tr-hinnad .saad b{color:#a6df93}
.tr-sepptoo:not(.kinni) .tx{min-width:min-content}      /* kitsas veerus läheb hind kahele reale, mitte nime peale */
.tr-sepptoo .tr-hinnad{flex:0 1 auto;flex-wrap:wrap;justify-content:flex-end}
.tr-sepptoo .pooleli{flex:none;font:600 14.5px/1 var(--f-sans);color:var(--kask)}
.tr-pesatapid{display:inline-flex;gap:5px}
.tr-pesatapid i{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #8a7a5c}
.tr-pesatapid .on{background:#c29a63;box-shadow:none}
.tr-seppleht{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column}
.tr-sepilaud.kaks .tr-seppleht::before{content:'';position:absolute;left:-14px;top:0;bottom:0;width:1px;background:linear-gradient(transparent,var(--joon) 8% 92%,transparent)}
.tr-seppleht.uus .sisu,.tr-seppleht.uus .tr-sepppais{animation:tr-ilmu .14s}
.tr-sepppais{flex:none;display:flex;align-items:center;gap:11px}
.tr-sepppais h3{font:600 25px/1.05 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000}
.tr-seppleht .sisu{flex:1 1 0;min-height:0;margin-top:7px;padding-right:4px;display:flex;flex-direction:column;gap:11px}
.tr-seppleht .sisu>*{flex:none}
.tr-seppleht .sisu>h4{margin:6px 0 -3px}
.tr-seppjutt{font:500 calc(16.5px*var(--ts))/1.36 var(--f-sans);color:#e2d3b1;text-wrap:pretty}
.tr-seppjutt.vaike{font-size:calc(15.5px*var(--ts));color:var(--linane2)}
.tr-seppjutt.puudu{color:#ffab94}
.tr-seppjutt.puudu small{display:block;font-size:calc(15.5px*var(--ts));color:var(--linane2)}
.tr-muutub{margin-top:3px}
.tr-muutub>div{display:flex;align-items:baseline;justify-content:space-between;gap:3px 16px;padding:7px 2px 8px;border-bottom:1px solid var(--joon);font:500 calc(16.5px*var(--ts))/1.25 var(--f-sans);color:var(--linane2)}
.tr-muutub .omadus{color:#b9d3ff}
.tr-omadused{display:flex;flex-direction:column;gap:6px}
.tr-omadused button{display:flex;align-items:center;gap:11px;width:100%;min-height:44px;padding:7px 12px;border-radius:3px;text-align:left;font:500 calc(16.5px*var(--ts))/1.24 var(--f-sans);color:#b9d3ff;background:rgba(255,236,200,.035);box-shadow:inset 0 0 0 1px var(--joon)}
.tr-omadused button>i{flex:none;width:17px;height:17px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #8a7a5c}
.tr-omadused button>span{flex:1;min-width:0}
.tr-omadused button small{display:block;font:500 14.5px/1.2 var(--f-sans);color:#a99c80}
.tr-omadused button b{color:var(--linane)}
.tr-omadused .mk{color:var(--linane2)}
.tr-omadused .vana{color:var(--linane2)}
.tr-omadused em{flex:none;color:#c29a63}
.tr.hiir .tr-omadused button:not(.kinni):hover{box-shadow:inset 0 0 0 1px var(--joon2)}
.tr-omadused .all,.tr.hiir .tr-omadused button.all:hover{background:rgba(226,180,76,.1);box-shadow:inset 0 0 0 1px var(--kask)}
.tr-omadused .all>i{background:var(--kask);box-shadow:inset 0 0 0 4px #2a2115,0 0 0 1.5px var(--kask)}
.tr-omadused .kinni{color:#8f8570;box-shadow:inset 0 0 0 1px rgba(226,186,110,.08)}
.tr-sepptegu{flex:none;margin-top:12px;display:flex;flex-direction:column;gap:8px}
.tr-sepptegu .tr-nupp{width:100%;min-height:50px;gap:16px}
.tr-sepptegu .tr-nupp .tr-hinnad{padding-left:16px;border-left:1px solid rgba(255,225,190,.28);color:inherit}
.tr-karast .riba{display:flex;gap:3px;height:9px;margin-bottom:10px}
.tr-karast .riba i{flex:1 1 0;border-radius:2px;background:#8d8574}
.tr-karast .riba .taevaraud{background:#ff7a50}
.tr-karast .riba .needus{background:#a873d2}
.tr-karast>div:not(.riba){display:flex;gap:14px;padding:7px 2px 8px;border-bottom:1px solid var(--joon);font:500 calc(16px*var(--ts))/1.3 var(--f-sans);color:var(--linane2)}
.tr-karast b{flex:none;width:52px;font:800 21px/1.1 var(--f-sans);color:#cfc6b2}
.tr-karast strong{color:var(--linane)}
.tr-karast .taevaraud b{color:#ff8f6b}
.tr-karast .needus b{color:#cf9df0}
.tr-saak{display:flex;flex-wrap:wrap;gap:8px 24px;font:600 calc(17px*var(--ts))/1.3 var(--f-sans)}
.tr-saak>span{display:inline-flex;align-items:center;gap:7px}
.tr-saak .tr-i{width:22px;height:22px}
.tr-saak b{font-size:calc(20px*var(--ts))}
.tr-pesad>span.uuspesa{box-shadow:0 0 0 2px #e2b44c;color:#e2b44c}
.tr-seppleht .tr-pesad{padding:3px}
.tr-seppleht .tr-pesad small{color:var(--linane2)}
.tr-pesad.suur{gap:12px;padding:3px}
.tr-pesad.suur button{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 34%,#2c231b,#0f0b08);box-shadow:0 0 0 2px #6b6660;color:#2a1608}
.tr-pesad.suur button.on{background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a)}
.tr-pesad.suur button.valitud{box-shadow:0 0 0 2px var(--kask),0 0 12px rgba(226,180,76,.55)}
.tr-pesad.suur small{flex:1 1 150px}
.tr-seppabi{min-height:0;padding-right:4px}
.tr-seppabi .read{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:8px 28px;margin:8px 0 14px}
.tr-seppabi .read>div{display:flex;gap:12px}
.tr-seppabi p{font:500 calc(15.5px*var(--ts))/1.27 var(--f-sans);color:var(--linane2)}
.tr-seppabi p b{display:block;font:600 calc(17px*var(--ts))/1.2 var(--f-sans);color:var(--linane)}
.tr:not(.lai) .tr-sepilaud{gap:11px}
.tr-seppese.napp{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:5px 12px}
.tr-seppese.napp .koht{grid-row:1/3;width:54px;height:64px}
.tr-seppese.napp .koht canvas{width:48px;height:54px}
.tr-seppese.napp h3{font-size:21px}
.tr-seppese.napp p{font-size:calc(15px*var(--ts));line-height:1.2}
.tr-seppese.napp .varu{grid-area:2/2/3/4}
.tr-seppese.napp .tr-toor{gap:2px 18px}
.tr-seppese.napp .nimi{display:none}
.tr button.tr-toor{min-height:44px;align-items:center}
.tr-seppese.napp button.tr-toor{margin-block:-12px;align-content:center}
.tr-seletus .tr-varurida{display:flex;gap:10px;margin-top:9px}
.tr-varurida .tr-i{display:block;width:20px;height:20px}
.tr:has(.tr-seletus) .tr-kerivihje{z-index:30}      /* kerimise nool ja hajuv serv jäävad seletuse alla, muidu ei saa selle keskmisi ridu lugeda */
.tr.madal .sepipeit .tr-sepilaud.kaks{grid-template-columns:max(var(--vasak,380px),min(300px,46%)) minmax(0,1fr)}      /* madalal ekraanil on kantavate rida kitsas, tööde veerg ei või nii kitsaks jääda */
.tr.lai .tr-seppese.napp{grid-template-columns:auto minmax(0,1fr) auto auto}
.tr.lai .tr-seppese.napp .varu{grid-column:2/5}
.tr-seppese.napp .tr-abi{grid-area:1/4}
.tr-seppese.napp .muu{grid-area:1/3;padding:0 10px;margin-right:-6px;font-size:15.5px;color:var(--kask)}
.tr.pysti .tr-sepilaud{padding:3px 6px 0}
.tr.pysti .tr-seppood{padding-right:0}
.tr-sepppais>.tr-nupp{margin-left:-10px;margin-right:-8px}
.tr:not(.lai) .tr-sepppais h3{font-size:23px}
.tr:not(.lai) .tr-seppleht .sisu{margin-top:2px}
.tr.madal .tr-seppese h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tr.madal .tr-seppese .koht{width:46px;height:50px}
.tr.madal .tr-seppese .koht canvas{width:42px;height:46px}
.tr:not(.lai) .tr-pais .tr-toor{margin-left:auto;gap:2px 16px;font-size:15.5px}
.tr:not(.lai) .tr-pais .tr-toor+.tr-raha{margin-left:12px}
.tr:not(.lai) .tr-pais .nimi{display:none}
.tr.madal .tr-sepptoo .paa{min-height:44px}
/* kitsas tööde loend: hind läheb töö nime alla, kõrval jookseks ta nime peale */
.tr-seppood{container-type:inline-size}
@container (max-width:290px){.tr-sepptoo .paa{flex-wrap:wrap;gap:1px 11px}.tr-sepptoo .paa>.tx{flex:1 1 calc(100% - 37px)}.tr-sepptoo .paa>.tx+*{margin-left:37px}.tr-sepptoo:not(.kinni) .tx small{display:none}}
@container (max-width:300px){.tr.suur .tr-sepptoo:not(.kinni) .tx small{display:none}.tr.suur .tr-sepptoo .tx b{white-space:normal}}
.tr-koht2.sepipeit .tr-minuosa>:is(.nuppudega,.tr-ruudud,.tr-minaall){display:none}
.tr-koht2.sepipeit.pysti .tr-kohaosa{flex:1 1 0;height:auto;margin-bottom:10px}
.tr-koht2.sepipeit.kahes{display:block;position:relative}
.tr-koht2.sepipeit.kahes .tr-kohaosa{width:100%;height:100%}
.tr-koht2.sepipeit.kahes .tr-minuosa{position:absolute;left:0;bottom:0}
.sepipeit .tr-sepilaud.kaks{grid-template-columns:max(264px,var(--vasak,380px)) minmax(0,1fr);gap:8px 24px}
.sepipeit .tr-sepilaud.kaks .tr-seppood h4:first-child{display:none}
.sepipeit .tr-sepilaud.kaks .tr-seppese{grid-column:1}
.sepipeit .tr-sepilaud.kaks .tr-seppood{grid-column:1;margin-bottom:var(--rida,0)}
.sepipeit .tr-sepilaud.kaks .tr-seppleht{grid-area:1/2/3/3}
.sepipeit .tr-sepilaud.kaks .tr-seppleht::before{left:-12px}
.tr-pood{height:100%;display:flex;flex-direction:column}
.tr-pood .tr-harud{flex:none}
.tr-lett{flex:1 1 0;min-height:0}
.tr-lett>h4,.tr-sisu.veerg>h4{margin:16px 0 8px!important}
.tr-lett>h4:first-child{margin-top:4px!important}
.tr-kaubad{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:8px;width:100%}
.tr-kaubad.joogid{grid-template-columns:repeat(auto-fit,minmax(168px,1fr))}
.tr-kaup{--c:var(--linane);position:relative;display:flex;align-items:center;gap:12px;min-height:84px;width:100%;padding:6px 14px 6px 8px;border-radius:3px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 11%,transparent),transparent 130px),rgba(255,236,200,.035);box-shadow:inset 0 0 0 1px var(--joon);text-align:left}
.tr.hiir .tr-kaup:hover{background:linear-gradient(90deg,color-mix(in srgb,var(--c) 20%,transparent),transparent 160px),rgba(255,236,200,.07);box-shadow:inset 0 0 0 1px var(--joon2)}
.tr-kaup .pilt{position:relative;flex:none;width:62px;height:72px;display:grid;place-items:center}
.tr-kaup .pilt canvas{width:62px;height:72px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.tr-kaup .pilt .parem{position:absolute;right:-3px;bottom:0;width:16px;height:16px;color:var(--roh);filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000)}
.tr-kaubamark{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a);color:#2a1608}
.tr-kaup>span{flex:1;min-width:0;font:600 calc(17px*var(--ts))/1.18 var(--f-sans);color:var(--c);overflow-wrap:break-word;text-wrap:balance}
.tr-kaup small{display:block;margin-top:3px;font:500 calc(14.5px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-kaup em{display:inline-flex;align-items:center;gap:5px;font:800 18px/1 var(--f-sans);font-style:normal;color:#ffe0a0;white-space:nowrap}
.tr-kaup em .tr-i{width:15px;height:15px;color:var(--kask)}
.tr-kaup.vaene .pilt{filter:grayscale(.8) brightness(.62)}
.tr-kaup.vaene em,.tr-kaup.vaene em .tr-i{color:#ff8f78}
.tr-kaubad.joogid .tr-kaup{min-height:64px}
.tr-kaubad.joogid .pilt,.tr-kaubad.joogid .pilt canvas{width:44px;height:52px}
.tr:not(.lai) .tr-kaup{min-height:70px}
.tr:not(.lai) .tr-kaup .pilt,.tr:not(.lai) .tr-kaup .pilt canvas{width:50px;height:58px}
.tr:not(.lai) .tr-kaubad.joogid .tr-kaup{min-height:56px;gap:6px;padding:4px 10px 4px 4px}
.tr:not(.lai) .tr-kaubad.joogid .pilt,.tr:not(.lai) .tr-kaubad.joogid .pilt canvas{width:36px;height:44px}
/* keritava loendi alumine serv hajub, kui allpool on veel */
.hajub{-webkit-mask:linear-gradient(#000 calc(100% - 38px),rgba(0,0,0,.12));mask:linear-gradient(#000 calc(100% - 38px),rgba(0,0,0,.12))}
.tr.kitsas .tr-lett>h4:first-child{display:none}
.tr.kitsas .tr-kaubad.joogid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.tr.kitsas .tr-kaubad.joogid .tr-kaup{gap:4px;padding:4px 7px 4px 2px}
.tr.kitsas .tr-kaubad.joogid .tr-kaup>span,.tr.kitsas .tr-kaubad.joogid .tr-kaup em{font-size:16px}
.tr.kitsas .tr-kaubad.joogid .tr-kaup em .tr-i{display:none}
.tr-tyhi{padding:22px 4px;font:500 calc(16.5px*var(--ts))/1.4 var(--f-sans);color:var(--linane2);text-align:center;text-wrap:balance}
/* tühi olek: üks lause ja üks nupp akna keskel */
.tr-sisu.tyhjalt{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.tr-sisu.tyhjalt .tr-tekst{max-width:30em;font-size:calc(20px*var(--ts));font-style:italic;color:#e6dac0;text-wrap:balance}
.tr-lauateod{margin-top:22px;justify-content:space-between}
.tr-lauateod .tr-nupp{flex:0 1 auto}
.tr-lauateod .tr-nupp.pea{min-width:220px;margin-left:auto}
.tr.pysti .tr-lauateod .tr-nupp{flex:1 1 100%}
.tr-porsihind{display:flex;align-items:center;gap:8px;margin:12px 0 16px!important;font:700 18px/1.2 var(--f-sans);color:#ffe0a0}
.tr-porsihind .tr-i{width:19px;height:19px;color:var(--kask)}
.tr-porsihind.vaene,.tr-porsihind.vaene .tr-i{color:#ff8f78}
.tr-porsad{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(30%,122px),1fr));gap:8px}
.tr-porsad button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;min-height:118px;padding:10px 4px 11px;border-radius:3px;background:rgba(255,236,200,.035);box-shadow:inset 0 0 0 1px var(--joon);font:500 16px/1.1 var(--f-sans);text-align:center}
.tr-porsad canvas{width:72px;height:74px;object-fit:contain}
.tr-porsad span{display:block}
.tr-porsad span::first-letter{text-transform:uppercase}
.tr.hiir .tr-porsad button:hover{background:rgba(255,236,200,.08);box-shadow:inset 0 0 0 1px var(--joon2)}
.tr-porsad .vaene canvas{opacity:.45}
.tr-kastipais{flex:none;width:100%}
.tr-kastipais.tr-harud{align-items:center;margin:0 0 6px;height:44px}
.tr-kastipais.tr-harud button{min-height:44px}
.tr-kastipais.tr-harud .tr-nupp{flex:0 0 44px}
.tr-needused{display:grid;gap:10px}
.tr.lai .tr-needused,.tr.madal .tr-needused{grid-template-columns:repeat(3,minmax(0,1fr))}
.tr-kaevujutt{font:italic 400 calc(20px*var(--ts))/1.4 var(--f-tekst);color:#ddd2f6;text-align:center;text-wrap:balance}
.tr-kaevujutt+p{margin:6px 0 16px!important;text-align:center}
.tr.madal .tr-kaevujutt{font-size:calc(17px*var(--ts))}
.tr.madal .tr-kaevujutt+p{margin:2px 0 8px!important}
.tr-kaevusisu{display:grid;align-content:safe center}
.tr.lai .tr-kaevusisu{padding:34px max(var(--veeris),calc(50% - 480px)) 64px}
.tr.lai .tr-needused{gap:18px;margin-top:30px}
.tr-needus{display:grid;gap:3px;align-content:start;width:100%;padding:12px 16px;border-radius:3px;text-align:left;background:radial-gradient(120% 140% at 0 0,rgba(92,66,150,.34),rgba(0,0,0,.4) 62%);box-shadow:inset 0 0 0 1px rgba(170,140,240,.36)}
.tr.lai .tr-needus{min-height:260px;gap:10px;padding:26px 24px;text-align:center;background:radial-gradient(90% 70% at 50% 0,rgba(98,72,160,.42),rgba(0,0,0,.36) 78%)}
.tr.lai .tr-needus b{font-size:calc(28px*var(--ts))}
.tr.lai .tr-needus .halb{margin-top:auto}
.tr.lai .tr-needus{grid-template-rows:auto 1fr auto auto}
.tr-needus b{font:600 calc(23px*var(--ts))/1.05 var(--f-pealk);color:#e6d9ff}
.tr-needus i{font:italic 400 calc(16.5px*var(--ts))/1.3 var(--f-tekst);color:var(--linane2)}
.tr-needus span{font:500 calc(16px*var(--ts))/1.28 var(--f-sans);margin-top:2px}
.tr-needus .halb{color:#ff8f78}
.tr-needus .hea{color:var(--roh);margin-top:0}
.tr-needus:hover,.tr-needus:active{background:radial-gradient(120% 140% at 0 0,rgba(130,96,210,.5),rgba(20,12,34,.6) 70%);box-shadow:inset 0 0 0 2px rgba(200,176,255,.7)}
.tr-valik3{display:flex;flex-direction:column;gap:7px}
.tr-valik3 button{width:100%;min-height:50px;padding:8px 14px;font:500 17px/1.22 var(--f-sans);color:#b9d3ff;background:rgba(0,0,0,.42);box-shadow:inset 0 0 0 1px rgba(143,180,230,.35)}
.tr-valik3 button:hover,.tr-valik3 button:active{background:rgba(58,90,134,.4);color:#fff}

@keyframes tr-sidev{from{transform:translateX(-90px) rotate(-120deg);opacity:0}}
@keyframes tr-sidep{from{transform:translateX(90px) rotate(120deg);opacity:0}}
/* ---------- Menüü ja seaded ---------- */
.tr-paus{display:grid;grid-template-columns:340px minmax(0,360px);gap:0 88px;justify-content:center;align-content:center;align-items:center;min-height:100%}
.tr-pausid{display:flex;flex-direction:column;gap:10px}
.tr .tr-pausnupp{justify-content:flex-start;min-height:52px;padding:0 20px;gap:16px;font-size:calc(18px*var(--ts))}
.tr .tr-pausnupp .tr-i{width:22px;height:22px;color:var(--kask)}
.tr .tr-pausnupp.pea .tr-i{color:#ffe0b4}
.tr .tr-pausnupp.vaikne{min-height:46px;font-weight:600}
.tr .tr-pausnupp.vaikne .tr-i{color:#9b8d72}
.tr-pausjoon{height:1px;margin:4px 0 -2px;background:linear-gradient(90deg,var(--joon2),rgba(226,186,110,.04))}
.tr-pausmina{display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.tr-pausmina .tr-kirik{line-height:0;box-shadow:0 0 0 1px #000,0 0 0 2px #5a4930,0 10px 34px rgba(0,0,0,.7)}
.tr-pausmina .tr-kirik canvas{width:176px;height:176px}
.tr-pausmina h3{font:600 calc(34px*var(--ts))/1.05 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 3px #000;overflow-wrap:anywhere}
.tr-pausmina p{margin-top:5px;color:#dccfb1}
.tr-pausmina .tr-vaike{color:var(--linane2)}
.tr-pausmina .tr-konto{margin-top:12px}
.tr.pysti .tr-paus{display:flex;flex-direction:column-reverse;justify-content:flex-end;align-items:stretch;gap:18px;min-height:0}
.tr.pysti .tr-pausmina{flex-direction:row;text-align:left;gap:14px}
.tr.pysti .tr-pausmina>div:last-child{min-width:0}
.tr.pysti .tr-pausmina .tr-kirik canvas{width:78px;height:78px}
.tr.pysti .tr-pausmina h3{font-size:calc(26px*var(--ts))}
.tr.pysti .tr-pausmina p{margin-top:2px}
.tr.pysti .tr-pausmina .tr-konto{margin-top:4px;justify-content:flex-start;text-align:left}
.tr.kitsas .tr-paus{gap:10px}
.tr.kitsas .tr-pausid{gap:6px}
.tr.kitsas .tr-pausnupp,.tr.kitsas .tr-pausnupp.vaikne{min-height:44px}
.tr.madal .tr-paus{grid-template-columns:minmax(0,290px) minmax(0,300px);gap:0 40px}
.tr.madal .tr-pausid{gap:6px}
.tr.madal .tr-pausnupp{min-height:46px}
.tr.madal .tr-pausmina{gap:10px}
.tr.madal .tr-pausmina .tr-kirik canvas{width:112px;height:112px}
.tr.madal .tr-pausmina h3{font-size:calc(26px*var(--ts))}
.tr-tagasi{display:flex;align-items:center;gap:10px;margin:-4px 0 6px -8px}
.tr.lai .tr-tagasi{max-width:1080px;margin:-8px auto 10px}
.tr.lai .tr-tagasi .tr-nupp{padding:0 12px}
.tr-tagasi .tr-nupp .tr-i{transform:scaleX(-1);width:18px;height:18px}
.tr-tagasi h3{font:600 calc(26px*var(--ts))/1 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000}
.tr-tagasi h3::before{content:'';display:inline-block;width:1px;height:20px;margin-right:16px;vertical-align:-2px;background:var(--joon2)}
.tr.pysti .tr-tagasi h3,.tr.madal .tr-tagasi h3{display:none}
.tr-seadevaade{display:flex;flex-direction:column;gap:22px}
.tr.lai .tr-seadevaade,.tr.madal .tr-seadevaade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 64px;align-items:start;max-width:1080px;margin:0 auto}
.tr.madal .tr-seadevaade{gap:0 28px}
.tr-seadevaade>div{display:flex;flex-direction:column;gap:20px}
.tr-seaderyhm{container-type:inline-size}
.tr-seaderyhm>h4{margin-bottom:4px;padding:0 12px}
.tr-seadevaade .tr-konto.pikk{margin:0;padding:0 12px}
.tr-raskus[aria-pressed=true]{background:rgba(226,180,76,.1);box-shadow:inset 0 0 0 1px var(--kask)}
.tr .tr-abiread{display:grid;gap:0 64px;max-width:640px;margin:0 auto}
.tr.lai .tr-abiread{grid-template-columns:repeat(2,minmax(0,1fr));max-width:1080px}
.tr-abiread>div{display:grid;grid-template-columns:138px minmax(0,1fr);gap:16px;align-items:center;min-height:48px;padding:5px 12px;border-bottom:1px solid var(--joon)}
.tr-abiread dt{justify-self:start}
.tr-abiread .tr-klahvike{height:auto;min-height:26px;padding:4px 10px;color:#f0dfb8;white-space:nowrap}
.tr.pysti .tr-abiread>div{grid-template-columns:132px minmax(0,1fr);gap:12px}
.tr.pysti .tr-abiread .tr-klahvike,.tr.puude .tr-abiread .tr-klahvike{white-space:normal;line-height:1.15;text-align:left;place-items:center start}
.tr .tr-nupud .tr-kohane{flex:0 0 auto}
.tr-seade{display:flex;align-items:center;gap:16px;min-height:56px;width:100%;padding:6px 12px;border-bottom:1px solid var(--joon)}
.tr.hiir button.tr-seade:hover{background:rgba(255,236,200,.045)}
.tr-seade>span{flex:1;min-width:0;font:500 calc(17px*var(--ts))/1.18 var(--f-sans)}
.tr-seade.valikuga{flex-wrap:wrap;gap:8px 16px}
.tr-seade.valikuga>span{flex:1 1 130px}
.tr.lai .tr-seade{min-height:48px;padding-block:4px}
.tr-seade small{display:block;font:500 calc(14.5px*var(--ts))/1.22 var(--f-sans);color:var(--linane2)}
.tr-lyliti{position:relative;flex:none;width:52px;height:28px;border-radius:14px;background:#0c0907;box-shadow:inset 0 0 0 1px #5a4930,inset 0 2px 5px #000;transition:background-color .14s}
.tr-lyliti::after{content:'';position:absolute;left:4px;top:4px;width:20px;height:20px;border-radius:50%;background:linear-gradient(#a59a86,#6b6353);box-shadow:0 1px 3px #000;transition:transform .14s,background-color .14s}
[aria-checked=true] .tr-lyliti{background:#6a4a1b;box-shadow:inset 0 0 0 1px #b58a3f,inset 0 2px 5px rgba(0,0,0,.6)}
[aria-checked=true] .tr-lyliti::after{transform:translateX(24px);background:linear-gradient(#ffe2a0,#d99f3e)}
.tr-lyli{flex:none;display:flex;border-radius:3px}
.tr-lyli button{min-width:54px;min-height:44px;padding:0 13px;text-align:center;font:500 calc(16px*var(--ts))/1 var(--f-sans);background:rgba(12,9,7,.72);box-shadow:inset 0 0 0 1px #57482f;color:var(--linane2);margin-left:-1px}
.tr-lyli button:first-child{border-radius:3px 0 0 3px;margin-left:0}
.tr-lyli button:last-child{border-radius:0 3px 3px 0}
.tr.madal.suur .tr-lyli button{padding:0 8px}
@container (max-width:280px){.tr .tr-lyli button{padding:0 8px}}
.tr.hiir .tr-lyli button:hover{color:#fff}
.tr-lyli button[aria-pressed=true]{position:relative;z-index:1;background:#4a3515;color:#fff4dc;box-shadow:inset 0 0 0 1px #d3a349;font-weight:700}

/* ---------- Täisekraanid ---------- */
.tr-ekraan{z-index:18;display:flex;flex-direction:column;align-items:center;background:#0c0908;overflow:hidden}
.tr-ekraan>.tr-taustpilt{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tr-ekraan>.tr-avaelu{position:absolute;inset:0;width:100%;height:100%;transition:opacity .6s;pointer-events:none}
.tr-ekraan .tr-sees{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;min-height:0}
.tr-logo{position:relative;font:700 clamp(62px,min(19vw,24vh),150px)/.95 var(--f-pealk);text-align:center;color:transparent;white-space:nowrap}
.tr-logo canvas{display:block;margin:0 auto}
.tr-demo{align-self:center;margin:2px 0 4px;padding:3px 12px 2px;border:1px solid #c8a35a;border-radius:3px;background:rgba(12,8,5,.72);font:600 calc(16px*var(--ts))/1.2 var(--f-sans);letter-spacing:.22em;text-indent:.22em;color:#ffdf9a;text-shadow:0 1px 2px #000}
.tr-avaveerg .tr-demo{align-self:flex-start}
/* DEMO riba avalehel: mis siin on ja mis tuleb; pilt on teeserist */
.tr-demoriba{position:relative;display:flex;align-items:center;gap:12px;min-height:58px;margin:6px 0 4px;padding:7px 108px 7px 10px;border:1px solid rgba(200,163,90,.62);border-radius:3px;background:rgba(12,8,5,.78);color:#f0dfc0;text-align:left;overflow:hidden;cursor:pointer}
.tr-demoriba .tr-demo{align-self:center;flex:none;margin:0;padding:3px 8px 2px;font-size:calc(14px*var(--ts));letter-spacing:.16em;text-indent:.16em}
.tr-demoriba .kiri{position:relative;z-index:1;display:block;font:600 calc(16px*var(--ts))/1.15 var(--f-sans);text-shadow:0 1px 2px #000}
.tr-demoriba b,.tr-demoriba small{display:block;font-weight:600}
.tr-demoriba small{margin-top:3px;font-size:calc(14px*var(--ts));color:#ffd98c;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(255,217,140,.5)}
.tr-demoriba .pilt{position:absolute;right:0;top:0;bottom:0;width:118px;background:50% 50%/cover no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 46%);mask:linear-gradient(90deg,transparent,#000 46%)}
.tr.hiir .tr-demoriba:hover{border-color:#e6bf74;background:rgba(30,20,12,.86)}
.tr-avaveerg .tr-demoriba{align-self:stretch;max-width:352px}
.tr.pysti .tr-demoriba{align-self:stretch;padding-right:84px}
.tr.pysti .tr-demoriba .pilt{width:96px}
.tr.pysti .kitsik .tr-demoriba{min-height:46px;margin:2px 0 0;padding-block:4px}
.tr.pysti .kitsik .tr-demoriba b{display:none}
.tr.pysti .kitsik .tr-demoriba small{margin:0}
.tr-demoriba.vana b{text-wrap:balance}.tr .tr-ekraan.kitsik .tr-demoriba.vana b{display:block}.tr .tr-ekraan.kitsik .tr-demoriba.vana small{display:none}      /* siin on tähtis see, mis on avatud */
.tr.madal .tr-demoriba{width:0;min-width:min(100%,340px);padding-right:62px}      /* laius ei tohi vasakut poolt laiemaks venitada */
.tr.madal .tr-demoriba .pilt{width:84px}
/* Kitsas avaleht, kus on ka lehe enda kontonupp (rebane.tech): riba, logo ja hoiatus annavad ruumi, et valitud kangelane oleks näha */
.tr-ekraan.kitsik:has(.tr-demoriba) .tr-konto{min-height:0}
.tr.pysti .kitsik:has(.tr-demoriba) .tr-avapea{margin-top:0}
@media (max-height:640px){.tr.pysti .kitsik:has(.tr-demoriba) .tr-logo img{max-height:56px}}
.tr.pysti .kitsik:has(.tr-demoriba) .tr-avasees{gap:6px;padding-block:8px}
.tr.pysti .kitsik:has(.tr-demoriba) :is(.tr-avaparem,.tr-avanupud){gap:5px}
.tr.pysti .kitsik .tr-avakaks .tr-nupp{padding-inline:8px;font-size:.92em}
.tr.madal .kitsik:has(.tr-demoriba) .tr-kangelane{min-height:48px;padding-block:2px}
.tr.madal .kitsik:has(.tr-demoriba) .tr-kirik{width:38px;height:38px;overflow:hidden}
.tr.madal .kitsik .tr-kontokoht .tr-nupp{min-height:44px;font-size:15px}
.tr.madal .kitsik:has(.tr-demoriba):has(.tr-kontokoht) .tr-helita{display:none}      /* heli saab sisse lülitada seadetes */
.tr-ekraan>.tr-demoriba.kaardil{position:absolute;bottom:26px;min-height:72px;margin:0;padding:9px 134px 9px 14px;background:rgba(12,8,5,.86);box-shadow:0 8px 26px rgba(0,0,0,.6)}
.tr-demoriba.kaardil .kiri{font-size:calc(18px*var(--ts))}
.tr-demoriba.kaardil small{font-size:calc(15px*var(--ts))}
.tr-demoriba.kaardil .pilt{width:140px}
.tr-ekraan>.tr-demoriba.kaardil.pildita{padding-right:14px}
.tr-demoriba.pildita .pilt{display:none}
/* Teeser */
.tr:has(.tr-demokaart) .tr-kerivihje{display:none}      /* all oleva loendi kerimise nool jääks muidu kaardi peale */
.tr .tr-demokaart{cursor:default}
.tr-demokaart .tr-demotekst{display:flex;flex-direction:column;align-items:center;gap:11px;min-width:0}
.tr-demokaart h2{font-size:clamp(32px,7.4vmin,54px)}
.tr-teeser{flex:none;width:min(100%,720px,calc((100vh - 370px)*1.778));min-width:min(100%,300px)}
/* Suurel ekraanil on liides suurendatud (L.z), seal on 100vh tegelikust ruumist suurem: laius tuleb kaardi enda kõrgusest */
.tr .tr-demokaart{container-type:size;justify-content:safe center;overflow-y:auto}
@supports (width:1cqh){.tr:not(.madal) .tr-demokaart .tr-teeser{width:min(100%,720px,calc((100cqh - 264px - 120px*var(--ts,1))*1.778))}}
.tr-teeserpilt{position:relative;display:block;width:100%;aspect-ratio:16/9;padding:0;border:1px solid rgba(200,163,90,.5);border-radius:4px;background:#0c0906;overflow:hidden;cursor:pointer;box-shadow:0 0 0 1px #000,0 12px 40px #000}
.tr-teeserpilt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.1s ease}
.tr-teeserpilt img.on{opacity:1}
.tr-teeserpilt .tapid{position:absolute;right:12px;bottom:10px;display:flex;gap:8px}
.tr-teeserpilt .tapid i{width:8px;height:8px;transform:rotate(45deg);background:rgba(12,8,5,.7);box-shadow:0 0 0 1px rgba(255,223,154,.7)}
.tr-teeserpilt .tapid i.on{background:#ffdf9a}
.tr .tr-demokaart .tr-teeserlause{position:relative;min-height:2.7em;margin-top:10px;font:italic 400 calc(18px*var(--ts))/1.32 var(--f-tekst);color:#f0dfc0;text-wrap:balance}
.tr-teeser.pildita .tr-teeserpilt{display:none}
.tr.madal .tr-demokaart{flex-direction:row;gap:22px}
.tr.madal .tr-demokaart .tr-demotekst{flex:1 1 0;max-width:400px;gap:7px}
.tr.madal .tr-demokaart h2{font-size:clamp(24px,8vmin,34px)}
.tr.madal .tr-teeser{width:min(48%,calc((100vh - 110px)*1.778))}
.tr-motto{font:italic 400 clamp(17px,2.6vmin,22px)/1.3 var(--f-tekst);color:#f0dfc0;text-align:center;text-shadow:0 1px 3px #000,0 0 12px #000;text-wrap:balance}
.tr-logo img{max-width:100%}
.tr-logo>i{position:absolute;inset:0;-webkit-mask:var(--l) center/100% 100% no-repeat;mask:var(--l) center/100% 100% no-repeat;mix-blend-mode:screen;pointer-events:none}
.tr-logo>i::before{content:'';position:absolute;inset:0 -60%;background:linear-gradient(105deg,transparent 40%,rgba(255,96,24,.35) 45%,rgba(255,206,130,.85) 50%,rgba(255,96,24,.35) 55%,transparent 60%);transform:translateX(-60%);animation:tr-kuumus 9s ease-in-out 1.6s infinite}
.tr-logo>i::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 58% 88%,rgba(255,96,20,.62),rgba(255,60,10,.2) 55%,transparent 80%);animation:tr-hoog 5.2s ease-in-out infinite}
@keyframes tr-kuumus{0%{transform:translateX(-60%)}34%,100%{transform:translateX(60%)}}
@keyframes tr-hoog{0%,100%{opacity:.25}50%{opacity:1}}
/* esimene avanemine: nimi tuleb hõõgudes pimedusest, siis tunnuslause ja nupud. Nupud on kohe vajutatavad, muutub ainult läbipaistvus */
.tr-ekraan.esimene .tr-logo{animation:tr-nimituleb 2.1s cubic-bezier(.2,.7,.2,1) both}
.tr-ekraan.esimene .tr-motto{animation:tr-ilmu 1.3s ease-out 1s both}
.tr-ekraan.esimene .tr-avaloend,.tr-ekraan.esimene .tr-avanupud{animation:tr-ilmu .7s ease-out .25s both}
.tr-ekraan.esimene .tr-avajalg,.tr-ekraan.esimene .tr-keel,.tr-ekraan.esimene .tr-versioon{animation:tr-ilmu .8s ease-out .7s both}
@keyframes tr-nimituleb{0%{opacity:0;filter:brightness(4) saturate(2.2) blur(7px)}35%{opacity:1;filter:brightness(2.6) saturate(1.8) blur(1px)}100%{filter:none}}
/* peamine nupp hingab nagu süsi */
.tr .tr-avanupud .tr-avapeamine{position:relative}
.tr .tr-avanupud .tr-avapeamine::after{content:'';position:absolute;inset:-1px;border-radius:inherit;box-shadow:0 0 22px 3px rgba(255,92,40,.5),inset 0 0 18px rgba(255,170,90,.32);animation:tr-hoog 3.4s ease-in-out infinite;pointer-events:none}
/* Avaleht ja uus kangelane (liides-ekraanid.js). Arvutis: vasakul veerg ilma kastita, paremal seisab valitud kangelane pildi ees, keel ja versioon nurkades. Telefonis üks veerg, külili kaks. */
.tr-avavari{position:absolute;left:0;top:0;bottom:0;pointer-events:none;background:linear-gradient(90deg,rgba(7,6,8,.9),rgba(7,6,8,.76) 46%,rgba(7,6,8,0))}
.tr-avaveerg{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;gap:12px;padding:38px 0 20px;min-height:0}
.tr-avaveerg>*{flex:none}
.tr-avaveerg>.tr-kerib{flex:0 1 auto;min-height:0}
.tr-avaveerg>.tr-avavahe,.tr-avavahe{flex:1 1 0;min-height:0}
.tr-avapea{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px}
.tr-avaveerg .tr-avapea{align-items:flex-start}
.tr-avaveerg .tr-logo{margin-left:var(--nihe,0)}
.tr-avaveerg .tr-motto{text-align:left}
.tr-avaloend{display:flex;flex-direction:column;gap:6px;min-height:0}
.tr-reake{position:relative;flex:none}
.tr .tr-reake .tr-nupp{position:absolute;right:8px;top:calc(50% - 23px)}
.tr .tr-reake .tr-nupp .tr-i{width:22px;height:22px}
.tr-reake .tr-kangelane{padding-right:60px}
.tr-kangelane{position:relative;display:flex;align-items:center;gap:14px;width:100%;min-height:74px;padding:8px 14px 8px 11px;border-radius:3px;background:rgba(15,12,10,.8);box-shadow:inset 0 0 0 1px var(--joon);text-align:left;transition:background-color .14s,box-shadow .14s}
.tr.hiir .tr-kangelane:hover{background:rgba(44,35,25,.86)}
.tr-kangelane[aria-pressed=true]{background:rgba(66,48,20,.86);box-shadow:inset 0 0 0 1px rgba(226,180,76,.55),inset 3px 0 0 var(--kask)}
.tr.hiir .tr-kangelane[aria-pressed=true]:hover{background:rgba(78,57,24,.9)}
.tr-kangelane .tr-kirik,.tr-kangelane .tr-kirik canvas{flex:none;width:52px;height:52px}
.tr-kangelane h3{font:600 calc(24px*var(--ts))/1.02 var(--f-pealk);color:#fbeed6;overflow-wrap:anywhere}
.tr-kangelane p{margin-top:2px;font:500 calc(15px*var(--ts))/1.22 var(--f-sans);color:var(--linane2)}
.tr-kangelane>div{flex:1;min-width:0}
.tr-avaloend.tihe .tr-kangelane{min-height:54px;padding-block:5px}
.tr-avaloend.tihe .tr-kirik,.tr-avaloend.tihe .tr-kirik canvas{width:40px;height:40px}
.tr-avaloend.tihe h3{font-size:calc(21px*var(--ts))}
.tr-avaloend.tihe p{display:inline;margin:0}
.tr-avaloend.tihe p+p::before{content:' · '}
.tr-avaloend.tihe .koht,.tr.kitsas .tihe .aeg{display:none}
.tr.kitsas .tihe p+p::before{content:none}
.tr-kangelane .karm,.tr-kangelasekaart .karm{color:#ff9d8a}
.tr .tr-kangelasekaart .tr-kaardisisu{display:flex;flex-direction:row;align-items:center;gap:18px}
.tr-kangelasekaart .tr-kaardisisu>div:last-child{flex:1;min-width:0}
.tr-kysi h3,.tr-surm h2,.tr-kangelasekaart h3{overflow-wrap:anywhere}
.tr-kangelasekaart .tr-kirik{flex:none;line-height:0}
.tr-kangelasekaart .tr-kirik canvas{width:78px;height:78px}
.tr-kangelasekaart p{margin-top:3px;color:var(--linane2)}
.tr-avanupud{flex:none;display:flex;flex-direction:column;gap:8px}
.tr-avakaks{display:flex;gap:8px}
.tr .tr-avakaks .tr-nupp{flex:1 1 0;padding:0 6px}
.tr .tr-avanupud .tr-avapeamine{min-height:54px;font-size:1.2em}
.tr-avajalg .tr-konto{justify-content:flex-start;text-align:left}
.tr-avajalg .tr-helita{padding-left:18px}
.tr-ekraan[data-laad=veeruga]>.tr-keel{position:absolute;right:22px;top:20px;margin:0}
.tr-ekraan[data-laad=veeruga]>.tr-versioon{position:absolute;right:22px;bottom:14px;padding:3px 9px;border-radius:3px;background:rgba(10,8,7,.78);color:#d6c9aa}
/* telefon */
.tr-avasees{justify-content:space-between;padding:14px;background:linear-gradient(rgba(7,6,8,0) 34%,rgba(7,6,8,.62) 56%,rgba(7,6,8,.84))}
.tr.pysti .tr-avasees{gap:12px}
.tr-avasees .tr-avapea{margin-top:3.5%}
.tr-avaparem{display:flex;flex-direction:column;gap:8px;width:min(100%,460px);min-height:0;flex:0 1 auto}
.tr-avaparem>*{flex:none}
.tr-avaparem>.tr-kerib{flex:0 1 auto;min-height:0}
.tr.madal .tr-avasees{background:linear-gradient(90deg,rgba(7,6,8,0) 42%,rgba(7,6,8,.66) 56%,rgba(7,6,8,.8));flex-direction:row;align-items:center;justify-content:center;gap:22px;padding:8px 18px}
.tr.madal .tr-avasees .tr-avapea{align-self:flex-start;margin-top:12px}
.tr.madal .tr-avasees .tr-motto{max-width:20em}
.tr.madal .tr-avaparem{width:min(50%,420px);max-height:100%;gap:6px}
.tr.madal .tr-avanupud{gap:6px}
.tr.madal .tr-avanupud .tr-nupp{min-height:44px}
.tr.madal .tr-kangelane{min-height:64px;padding-block:5px}
/* avalehe taust: saare kaart (liides-avakaart.js) */
.tr-avakaart{position:absolute;inset:0;overflow:hidden;background:#0d1420;opacity:0;transition:opacity 1s ease-out}
.tr-avakaart.valmis{opacity:1}
.tr-avakaart>.tr-avaelu{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.tr-avakaart>:is(.kaart,.rada){position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;will-change:transform}
.tr-avakaart>.kaart canvas{display:block;width:100%;height:100%}
.tr-avakaart .rada svg{display:block;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round}
.tr-avakaart .rada .kuma{stroke:#ff9a3c;stroke-width:9;opacity:.26}
.tr-avakaart .rada .joon{stroke:#ffd78a;stroke-width:3;stroke-dasharray:.5 9.5;animation:tr-rada 1.6s linear infinite}
@keyframes tr-rada{to{stroke-dashoffset:-10}}
.tr-avakaart>.vari{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 78% 86% at var(--vx,60%) 48%,transparent 52%,rgba(5,6,10,.8))}
.tr-avakaart>.margid{position:absolute;inset:0;pointer-events:none}
.tr-avakaart .mark{position:absolute;left:0;top:0;width:0;height:0;pointer-events:auto;cursor:pointer;color:#d6c8a8}
.tr-avakaart .mark canvas{position:absolute;left:-21px;top:-21px;width:42px;height:42px;border-radius:50%;box-shadow:0 0 0 3px #14100c,0 0 0 5px #8d7a52,0 6px 14px #000;filter:brightness(.78);transition:filter .3s}
.tr-avakaart .mark span{position:absolute;left:34px;top:0;transform:translateY(-50%);white-space:nowrap;text-shadow:0 1px 2px #000,0 0 6px #000,0 0 14px #000}
.tr-avakaart .mark b{display:block;font:600 calc(22px*var(--ts))/1 var(--f-pealk)}
.tr-avakaart .mark small{display:block;font:500 calc(15px*var(--ts))/1.15 var(--f-sans)}
.tr-avakaart .mark.vait span{visibility:hidden}
.tr-avakaart .mark.vasak span{left:auto;right:34px;text-align:right}
.tr-avakaart .mark.peidus{display:none}
.tr-avakaart .mark.valitud{z-index:2;color:#fff1d6}
.tr-avakaart .mark.valitud canvas{left:-28px;top:-28px;width:56px;height:56px;filter:none;box-shadow:0 0 0 3px #14100c,0 0 0 6px #ffcf6e,0 0 40px 10px rgba(255,170,70,.5)}
.tr-avakaart .mark.valitud span{left:44px}
.tr-avakaart .mark.valitud.vasak span{left:auto;right:44px}
.tr-avakaart .mark.valitud b{font-size:calc(31px*var(--ts))}
.tr.hiir .tr-avakaart .mark:hover canvas{filter:brightness(1.1)}
.tr.madal .tr-avakaart .mark small,.tr-avakaart.kitsas .margid{display:none}
.tr-avakaart.tyhi>.vari{opacity:.6}
.kaardiga>.tr-avavari{background:linear-gradient(90deg,rgba(7,8,12,.95),rgba(7,8,12,.84) 52%,rgba(7,8,12,0))}
.kaardiga>.tr-avasees{pointer-events:none;background:linear-gradient(rgba(7,8,12,.88),rgba(7,8,12,0) 27%,rgba(7,8,12,0) 42%,rgba(7,8,12,.94) 62%)}
.kaardiga>.tr-avasees>*{pointer-events:auto}
.tr.madal .kaardiga>.tr-avasees{background:linear-gradient(90deg,rgba(7,8,12,.5),rgba(7,8,12,.2) 34%,rgba(7,8,12,.88) 56%)}
/* telefonis: keel on üleval, heli ja versioon ühel real, et loendi ja pealkirja vahele jääks kaart */
.tr.pysti .kaardiga .tr-avapea{margin-top:0}
.tr.pysti .kaardiga .tr-avapea>.tr-keel{align-self:center}
.tr-avarida{display:flex;align-items:center;justify-content:center;gap:4px 14px;flex-wrap:wrap}
.tr.pysti .kaardiga .tr-avaloend .tr-kangelane{min-height:54px;padding-block:5px}
/* suur kangelane pildi ees */
.tr-suurkuju{position:absolute;top:0;bottom:0;width:0}
.tr-suurkuju>.kyngas{position:absolute;left:0;bottom:0;transform:translateX(-50%);-webkit-mask:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mask:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);pointer-events:none}
.tr-suurkuju>.alus{position:absolute;left:0;bottom:calc(var(--lk,400px)*.04);transform:translateX(-50%)}
.tr-suurkuju>.alus::before{content:'';position:absolute;left:23%;right:23%;bottom:calc(var(--lk,400px)*.04);height:calc(var(--lk,400px)*.052);background:radial-gradient(closest-side,rgba(0,0,0,.9),rgba(0,0,0,.5) 55%,transparent)}
.tr-suurkuju .tr-lava{background:none;box-shadow:none}
.tr-suurkuju .tr-lava:focus-visible:not(.hiirega){background:radial-gradient(ellipse calc(var(--lk)*.3) calc(var(--lk)*.055) at 50% 93%,transparent 62%,rgba(255,214,120,.62) 72%,rgba(255,170,70,.2) 84%,transparent)}
/* kangelane lähedalt: jalad jäävad ekraanilt välja, klaviatuuriga valituna helendab tema taga valgus; pööramiseks haaratakse kehast, mitte tühjalt kaardilt */
.tr-suurkuju.lahi>.alus::before{display:none}
.tr-suurkuju.lahi .tr-lava{pointer-events:none}
.tr-suurkuju.lahi .tr-lava::after{content:'';position:absolute;inset:8% 29% 0;pointer-events:auto}
.tr-suurkuju.lahi .tr-lava:focus-visible:not(.hiirega){background:radial-gradient(ellipse 34% 40% at 50% 42%,rgba(255,214,120,.34),rgba(255,170,70,.12) 60%,transparent)}
.tr-suurkuju.lahi .tr-lava canvas{filter:drop-shadow(-14px 8px 22px rgba(0,0,0,.8))}
.tr-suurkuju .tr-lavaketas{display:none}
.tr-suurkuju .tr-lava canvas,.tr-suurkuju .pilt{filter:brightness(.84) contrast(1.07) drop-shadow(-2px 1px 4px rgba(255,74,30,.2))}
.tr-suurkuju .pilt{position:absolute;left:50%;bottom:calc(var(--lk,400px)*.048);transform:translateX(-50%);opacity:0;transition:opacity .22s}
.tr-suurkuju .pilt.naha{opacity:1}
.tr-suurkuju.tyhi{display:none}
.tr-konto{display:flex;align-items:center;justify-content:center;gap:9px;margin:1px 0 0;font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:#e6d8ba;text-align:center;text-shadow:0 1px 3px #000,0 0 10px #000}
.tr-ekraan .tr-konto,.tr-pausmina .tr-konto{display:grid;grid-template-columns:auto minmax(0,auto)}
.tr-ekraan .tr-konto>i,.tr-pausmina .tr-konto>i{grid-area:1/1}
.tr-ekraan .tr-konto>span,.tr-ekraan .tr-konto::after,.tr-pausmina .tr-konto>span,.tr-pausmina .tr-konto::after{grid-area:1/2;min-width:0}
.tr-ekraan .tr-konto::after,.tr-pausmina .tr-konto::after{content:attr(data-varu) / '';visibility:hidden}      /* ruum on kõige pikema lause jaoks alati varutud: kui konto olek muutub, ei liigu ükski nupp sõrme alt ära */
.tr-ekraan .tr-konto{padding:8px 12px 9px}
.tr-ekraan .tr-konto[data-olek=seade]{align-items:flex-start;text-align:left;border-radius:3px;background:rgba(48,31,10,.8);box-shadow:inset 0 0 0 1px rgba(226,170,76,.42),inset 3px 0 0 #e2a03c;color:#ffe6bd;text-shadow:none}
.tr-ekraan .tr-konto[data-olek=seade]>i{margin-top:.34em;background:#f0b04a}
.tr-ekraan.kitsik .tr-konto{padding:6px 12px 7px;min-height:calc(13px + 2.5em)}
.tr.madal .tr-ekraan.kitsik .tr-konto{min-height:0;padding-block:3px}
.tr.madal .kitsik .tr-avajalg{gap:2px}
.tr.madal .kitsik .tr-avanupud{gap:4px}
.tr.madal .kitsik .tr-demoriba b{display:none}
.tr.madal .kitsik .tr-demoriba small{margin:0}
.tr.madal .kitsik .tr-avakaks .tr-nupp{padding-inline:8px;font-size:.92em}
.tr-ekraan.kitsik .tr-konto::after{content:none}      /* väike telefon: valitud kangelane peab mahtuma, seepärast on hoiatus lühem; terve lugu on seadetes ja kaardil */
.tr-ekraan.kitsik .tr-konto[data-olek=seade]>span{display:none}
.tr-ekraan.kitsik .tr-konto[data-olek=seade]::after{content:attr(data-luhi);visibility:visible}
.mototu .tr-motto,.tr.pysti .kitsik .tr-motto,.tr.pysti .kitsik .tr-versioon{display:none}
.tr .kitsik .tihe .aeg{display:none}
.tr .kitsik .tihe p+p::before{content:none}
.tr-kontotakaart ul{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.tr-kontotakaart li{position:relative;padding-left:20px;font:500 calc(17px*var(--ts))/1.32 var(--f-sans);color:#f3e4c6}
.tr-kontotakaart li::before{content:'';position:absolute;left:3px;top:.5em;width:7px;height:7px;transform:rotate(45deg);background:#e2a03c}
.tr-kontotakaart .vaike{margin-top:12px;font-size:calc(15px*var(--ts));color:var(--linane2)}
.tr-helita{min-height:44px;align-self:center;padding:4px 14px;background:none;border:0;cursor:pointer;font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:#e6d8ba;text-shadow:0 1px 3px #000,0 0 10px #000}
.tr-versioon{margin:0;text-align:center;font:400 calc(14px*var(--ts))/1.3 var(--f-sans);color:#b8ab8e;text-shadow:0 1px 2px #000,0 0 8px #000}
.tr-helita u{color:#ffd58a;text-underline-offset:3px}
/* keelevaliku nupul on lipp */
.tr-lipp{flex:none;display:block;width:24px;height:15.3px;box-shadow:0 0 0 1px rgba(8,5,4,.9),0 0 0 2px rgba(255,240,210,.38)}
.tr-lyli button.lipuga{display:flex;align-items:center;justify-content:center;gap:9px;padding:0 12px}
.tr-lyli button[aria-pressed=false] .tr-lipp{filter:brightness(.82) saturate(.9)}
.tr.kitsas .tr-lyli button.lipuga{gap:7px;padding:0 8px}
.tr.kitsas .tr-lipp{width:20px;height:12.7px}
.tr-keel{justify-content:center;gap:8px}
.tr-keel button{flex:0 0 auto;min-width:114px;color:#f0dfb8;background:rgba(12,9,8,.78);box-shadow:inset 0 0 0 1px rgba(214,170,96,.42)}
.tr.hiir .tr-keel button[aria-pressed=false]:hover{background:rgba(120,46,30,.7);color:#fff}
.tr.madal .tr-avapea .tr-keel{margin-top:10px;align-self:stretch}
.tr.kitsas .tr-keel button{min-width:102px}
/* telefonis on lause kord ühel, kord kahel real: ruum on ette varutud, et nupud ei hüppaks */
.tr:not(.lai) .tr-pausmina .tr-konto,.tr-avaparem>.tr-konto,.tr.kitsaslai .tr-avajalg .tr-konto,.tr.lai.suur .tr-avajalg .tr-konto{min-height:2.5em}
.tr.kitsas .tr-pausmina .tr-konto{font-size:15px}
.tr.kitsas .tr-avasees{padding-block:8px}
.tr.kitsas .tr-avaparem{gap:6px}
.tr-konto i{flex:none;width:9px;height:9px;border-radius:50%;background:#8c7f68;box-shadow:0 0 0 2px rgba(0,0,0,.55)}
.tr-konto[data-olek=korras] i{background:var(--roh)}
.tr-konto[data-olek=otsin] i{background:var(--kask);animation:tr-konto 1s ease-in-out infinite alternate}
.tr-konto[data-olek=katkes] i,.tr-konto[data-olek=viga] i,.tr-konto[data-olek=tais] i,.tr-konto[data-olek=uuem] i,.tr-konto[data-olek=lahku] i{background:var(--madar2)}
.tr-konto.pikk{justify-content:flex-start;align-items:flex-start;margin:0 auto 18px;max-width:1080px;text-align:left}
.tr-sisu>.tr-versioon{margin-top:14px}
.tr-konto.pikk i{margin-top:5px}
.tr-konto small{display:block;margin-top:2px;font:500 calc(14px*var(--ts))/1.35 var(--f-sans);color:var(--linane2)}
.tr-konto small:empty{display:none}
@keyframes tr-konto{to{opacity:.3}}
.tr-seisud{display:flex;flex-direction:column;gap:8px;min-width:0;margin-top:8px}
.tr .tr-seis{min-height:78px;padding:8px 44px 8px 16px;background:linear-gradient(#251d15,#17120d);box-shadow:inset 0 0 0 1px var(--pronks),0 0 0 1px #000}
.tr .tr-seis::after{content:'';position:absolute;right:20px;top:50%;width:9px;height:9px;margin-top:-5px;border:solid var(--kask);border-width:2px 2px 0 0;transform:rotate(45deg)}
.tr.hiir .tr-seis:hover{background:linear-gradient(#34291d,#211a13)}
.tr-kontokaart .tr-tekst{font-size:calc(18px*var(--ts))}
/* „Kumba jätkad?“ on üks kaart nagu teised küsimused, valikud on noolega read selle sees */
.tr .tr-kaardikiht .tr-kontokaart:has(.tr-seisud){border:1px solid var(--pronks);border-radius:4px;background:linear-gradient(#211a14,#14100c);box-shadow:0 0 0 1px #000,0 14px 44px rgba(0,0,0,.8)}
.tr .tr-kaardikiht .tr-kontokaart:has(.tr-seisud)>.tr-kaart{border:0;background:none;box-shadow:none}
.tr:not(.madal) .tr-kontokaart>.tr-seisud{margin:0;padding:0 16px 12px}
.tr.madal .tr-kontokaart>.tr-seisud{padding:12px 12px 8px 0}
.tr.madal .tr-kontokaart>*{flex:1 1 0;min-width:0}
.tr.madal .tr-seisud{margin-top:0}
.tr.madal .tr-kontokaart .tr-nupud{align-content:center}
.tr-klassid{flex:none;display:flex;gap:8px;width:100%}
.tr-klass{position:relative;flex:1 1 0;min-width:0;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:hidden;border:1px solid var(--pronks);border-radius:3px;background:var(--pind0);filter:brightness(.62) saturate(.7)}
.tr-klass[aria-pressed=true]{filter:none;border-color:var(--kask);box-shadow:0 0 22px -6px var(--huum2)}
.tr-klass>canvas,.tr-klass>.tr-klassipilt{position:absolute!important;left:0;top:0;max-width:none}
.tr-klass span{position:relative;width:100%;padding:16px 0 5px;text-align:center;font:600 24px/1 var(--f-pealk);color:#fbeed6;text-shadow:0 2px 3px #000,0 0 9px #000;background:linear-gradient(transparent,rgba(10,7,5,.85) 60%)}
.tr-klass[aria-pressed=true] span{box-shadow:inset 0 -2px 0 var(--kask)}
.tr-klassiread{display:flex;flex-direction:column;gap:6px}
.tr-klassirida{min-height:64px;padding-left:16px}
.tr-uusinfo{width:100%;padding:2px 2px 2px 0}
.tr .tr-uusinfo>*+*{margin-top:8px}
.tr-uusinfo .lause{font:italic 400 calc(19.5px*var(--ts))/1.32 var(--f-tekst);color:#f3ddb0}
.tr-uusinfo .harud{display:flex;flex-direction:column;gap:5px}
.tr-uusinfo .harud b{font:600 calc(19px*var(--ts))/1.1 var(--f-pealk);color:var(--kask)}
.tr-uusinfo .harud span{color:var(--linane2)}
.tr-uuskarm{flex:none;border-top:1px solid var(--joon)}
.tr-uusnupud{flex:none;display:flex;gap:8px;width:100%}
.tr-uusnupud .tr-nupp:last-child{flex:1}
.tr-avaveerg.uus{padding-top:30px}
.tr-avaveerg.uus .tr-motto{font-size:calc(22px*var(--ts))}
.tr-avaveerg.uus>.tr-uuskarm{margin-top:auto}
.tr-uussees{padding:12px 14px;gap:10px}
.tr-uussees>.tr-klassid,.tr-uussees>.tr-uusinfo,.tr-uussees>.tr-uuskarm,.tr-uussees>.tr-uusnupud{max-width:460px}
.tr-uussees>.tr-uusinfo{flex:0 1 auto;min-height:0}
.tr-uussees .tr-motto{flex:none;font-size:calc(20px*var(--ts))}
.tr.madal .tr-uussees{display:grid;grid-template-columns:repeat(2,minmax(0,383px));justify-content:center;align-items:stretch;gap:14px}
.tr.madal .tr-uussees>div{display:flex;flex-direction:column;justify-content:center;gap:8px;min-height:0}
.tr.madal .tr-uusinfo{flex:0 1 auto;min-height:0}
.tr.madal .tr-uusnupud{margin-top:auto}
.tr.madal .tr-uussees .tr-motto{--ts:1}      /* suur kiri läheks siin kahele reale ja üle ekraani serva */
.tr .tr-sisend{width:100%;min-height:54px;padding:6px 14px;font:600 28px/1.1 var(--f-pealk);color:#fff1d8;text-align:center;background:rgba(0,0,0,.5);border:0;border-bottom:2px solid var(--kask);box-shadow:inset 0 3px 12px #000;user-select:text;-webkit-user-select:text;touch-action:auto;caret-color:var(--huum)}
.tr .tr-sisend::placeholder{color:#8d7c5e}
.tr-laadur{height:26px;width:min(100%,420px);position:relative;overflow:hidden;box-shadow:0 0 0 2px #0a0705,0 0 0 4px #4b4640,0 6px 20px #000;background:#0b0806}
.tr-laadur canvas{position:absolute;left:0;top:0}
.tr-lugu{font:400 clamp(19px,2.9vmin,25px)/1.5 var(--f-tekst);color:#f0e2c8;text-shadow:0 1px 4px #000,0 0 14px #000;text-align:center;text-wrap:pretty;max-width:30em}
.tr-lugu p+p{margin-top:.8em}
.tr-ilmub{animation:tr-ilmub 1.4s both}
@keyframes tr-ilmub{from{opacity:0;filter:blur(6px)}}

/* ---------- Koos mängimine (liides-koos.js) ---------- */
/* sõbra märk: raudrõngas, selle soones elu sõbra värvi, sees tema nägu. Kohad annab L.sobraKoht, siin on ainult sujuv liikumine nende vahel. */
.tr-sobramark{--ms:46px;position:relative;isolation:isolate;flex:none;display:block;width:var(--ms);height:var(--ms);border-radius:50%;background:radial-gradient(circle,rgba(10,7,5,.9) 62%,transparent 71%)}
.tr-sobramark::before{content:'';position:absolute;z-index:1;inset:0;background:var(--jr-sobrarong) center/100% 100%;pointer-events:none}
.tr-sobramark .nagu{position:absolute;inset:14.5%;display:grid;place-items:center;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--c) 34%,#2a221b),#0f0b08 78%);color:var(--c);transition:filter .3s,opacity .3s}
.tr-sobramark .nagu canvas{display:block;width:100%;height:100%;filter:brightness(1.2) saturate(1.12)}
.tr-sobramark .nagu .tr-i{width:62%;height:62%}
.tr-sobramark .elu{position:absolute;z-index:2;inset:0}
.tr-sobramark .elu svg{display:block;width:100%;height:100%;transform:rotate(-90deg)}
.tr-sobramark .elu circle{fill:none;stroke:var(--c);stroke-width:3.7;stroke-dasharray:100;transition:stroke-dashoffset .25s linear,stroke .3s}
.tr-sobramark .nool{position:absolute;z-index:4;inset:-16.7%;opacity:0;transition:opacity .25s,transform .12s linear;pointer-events:none}
.tr-sobramark .nool svg{display:block;width:100%;height:100%}
.tr-sobramark .nool path{fill:var(--c);stroke:#0c0705;stroke-width:1.6;stroke-linejoin:round}
.tr-sobramark .mis{position:absolute;z-index:3;inset:0;display:grid;place-items:center;color:#ffe9c2;filter:drop-shadow(0 1px 2px #000);pointer-events:none}
.tr-sobramark .mis .tr-i{width:46%;height:46%}
.kaugel>.tr-sobramark .nool{opacity:1}
/* seisud: tuleb alles, mäng on peidus, side on maas, langenud, elu vähe */
.laeb>.tr-sobramark .nagu,.ootab>.tr-sobramark .nagu{filter:grayscale(.7) brightness(.75)}
.eemal>.tr-sobramark .nagu,.katkes>.tr-sobramark .nagu{filter:grayscale(1) brightness(.42)}
.langes>.tr-sobramark .nagu{filter:grayscale(1) brightness(.4) sepia(1) hue-rotate(-38deg) saturate(3.2)}
.langes>.tr-sobramark .mis{color:#ffb9a6}
.laeb>.tr-sobramark .elu circle,.ootab>.tr-sobramark .elu circle{stroke-dasharray:26 74;stroke-dashoffset:0!important;opacity:.85;transform-origin:50% 50%;animation:tr-koosring 1.6s linear infinite}
.eemal>.tr-sobramark .elu circle,.katkes>.tr-sobramark .elu circle{opacity:.35}
.hada>.tr-sobramark .elu circle{stroke:#ff5a3c}
.hada>.tr-sobramark::after{content:'';position:absolute;inset:-3px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,80,50,.55),0 0 12px 2px rgba(255,70,40,.6);animation:tr-soberhada .9s ease-in-out infinite}
@keyframes tr-soberhada{0%,100%{opacity:.25}50%{opacity:1}}
/* märgid mänguvaates */
.tr-sobrad{pointer-events:none}
.tr-sobrad[hidden]{display:none}
.tr.avatud .tr-sobrad{visibility:hidden}
.tr-sobrad .tr-sobramark{width:var(--ms);height:var(--ms)}
.tr .tr-sober{position:absolute;left:0;top:0;pointer-events:auto;text-align:left;text-shadow:0 1px 2px #000,0 0 5px #000;transition:transform .34s cubic-bezier(.3,.75,.25,1),opacity .3s;animation:tr-sobertuleb .35s ease-out}
.tr .tr-sober.laheb{opacity:0;pointer-events:none}
@keyframes tr-sobertuleb{from{opacity:0}}
.tr-sober b{overflow:hidden;white-space:nowrap;color:var(--c)}
.tr-sober small{white-space:nowrap}
/* arvutis: tahvel nagu ülesannete kõrvalread */
.tr-sobrad.loend .tr-sober{display:flex;align-items:center;width:222px;height:48px;padding-right:13px}
.tr-sobrad.loend .tr-sober::before{content:'';position:absolute;inset:4px 0 4px 22px;z-index:-1;border:14px solid transparent;border-image:var(--jr-muukuld) 56 fill/14px stretch;border-radius:9px;box-shadow:0 3px 10px rgba(0,0,0,.45);transition:filter .2s}
.tr-sobrad.loend .tr-sober:hover::before{filter:brightness(1.3)}
.tr-sobrad.loend b{flex:1;min-width:0;margin-left:9px;padding-bottom:1px;font:600 18px/1.25 var(--f-pealk)}
.tr-sobrad.loend small{flex:none;margin-left:8px;font:600 14px/1.3 var(--f-sans);color:#e2d4b6}
.tr-sobrad.loend .langes small{color:#ff9c86}
/* telefonis: märk ja nimi selle all; kaugus on märgi serval ainult siis, kui sõpra ekraanil näha ei ole */
.tr-sobrad.tulp .tr-sober,.tr-sobrad.rida .tr-sober{width:52px;height:calc(var(--ms) + 16px)}
.tr-sobrad.rida .tr-sober{left:auto;right:0}
.tr-sobrad.tulp .tr-sobramark,.tr-sobrad.rida .tr-sobramark{margin:0 auto}
.tr-sobrad.tulp b,.tr-sobrad.rida b{display:block;width:52px;font:700 14px/16px var(--f-sans);text-align:center}
.tr-sobrad.tulp small,.tr-sobrad.rida small{display:none}
.tr-sobrad.tulp .kaugel small,.tr-sobrad.rida .kaugel small{position:absolute;z-index:5;left:50%;top:calc(var(--ms) - 15px);display:block;padding:0 4px;transform:translateX(-50%);font:800 14px/15px var(--f-sans);color:#fff4dc;background:rgba(9,6,4,.82);border-radius:7px}
.tr-sobrad.nimeta .tr-sober{height:var(--ms)}
.tr-sobrad.nimeta b{display:none}
/* püstises telefonis on tulp vasakus servas (vasakukäelisel paremas): teated ja vihjed hõljuvad selle kõrval, mitte peal */
.tr.koosriba.koosvasak .tr-teade{max-width:calc(100vw - 72px)}
.tr.koosriba.koosvasak .tr-utlus{max-width:calc(100vw - 124px)}
.tr.koosriba.koosvasak .tr-leid{margin-left:54px;width:min(340px,calc(100% - 54px))}
.tr.koosriba.koosparem .tr-leid{margin-right:54px;width:min(340px,calc(100% - 54px))}
.tr.pysti.kitsas.koosriba .tr-leid>canvas{display:none}
.tr.koosriba.koosparem .tr-teade{max-width:calc(100vw - 96px)}
/* Aken „Mängi koos“. Pooled: kutsu ja liitu kõrvuti (avalehel kangelane ja kood). Kohad: neli mängijat reas. Sõnumi koht (.tr-koosteateala) on igas olekus sama ja selle ruum on ette varutud. */
.tr.lai .tr-sisu.tr-koossisu{padding-inline:max(var(--veeris),calc(50% - 540px))}
.tr-koosleht{display:flex;flex-direction:column;gap:16px;min-height:100%}
.tr-koosleht>*{flex:none}
.tr-koospooled{display:grid;gap:14px}
.tr.lai .tr-koospooled,.tr.madal .tr-koospooled{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:0 56px;align-items:stretch}
.tr.lai .tr-koospooled{flex:1 0 auto;align-content:center}
.tr.madal .tr-koospooled{gap:0 26px}
.tr-koospool{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}
.tr-koospool>.mark{position:absolute;left:0;top:-3px;display:grid;place-items:center;width:34px;height:34px;color:var(--kask)}
.tr-koospool>.mark .tr-i{width:26px;height:26px}
.tr-koospool>.mark~h3{padding-left:44px}
.tr-koospool h3{font:600 calc(25px*var(--ts))/1.1 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 2px #000}
.tr-koospool>p,.tr-koospool .ei,.tr-koospool div>p{font:500 calc(16.5px*var(--ts))/1.35 var(--f-sans);color:var(--linane2)}
.tr-koospool>:last-child{margin-top:6px}
.tr-koospool .teod .tr-nupp{width:100%;min-height:54px;font-size:1.1em}
.tr.lai .tr-koosleht.mangus .tr-koospool{align-items:center;text-align:center;gap:10px;padding:12px 0}
.tr.lai .tr-koosleht.mangus .tr-koospool>.mark{position:static;width:72px;height:72px;margin-bottom:4px;border-radius:50%;background:radial-gradient(circle,rgba(64,48,28,.9),rgba(12,9,7,.95) 72%);box-shadow:0 0 0 1px #000,0 0 0 3px var(--pronks),0 0 0 4px #000,0 8px 22px rgba(0,0,0,.6)}
.tr.lai .tr-koosleht.mangus .tr-koospool>.mark .tr-i{width:38px;height:38px}
.tr.lai .tr-koosleht.mangus .tr-koospool>.mark~h3{padding-left:0}
.tr.lai .tr-koospool h3{font-size:calc(30px*var(--ts))}
.tr.lai .tr-koosleht.mangus .tr-koospool>p{max-width:26em;min-height:2.7em;text-wrap:balance}
.tr.lai .tr-koosleht.mangus .tr-koospool>:last-child{width:min(100%,380px);margin-top:auto}
.tr-koosvoi{display:flex;align-items:center;gap:12px;color:#ab9d80;font:500 calc(16px*var(--ts))/1 var(--f-sans)}
.tr-koosvoi::before,.tr-koosvoi::after{content:'';flex:1;height:1px;background:var(--joon2)}
.tr.lai .tr-koosvoi,.tr.madal .tr-koosvoi{flex-direction:column}
.tr.lai .tr-koosvoi::before,.tr.madal .tr-koosvoi::before{width:1px;height:auto;background:linear-gradient(transparent,var(--joon2))}
.tr.lai .tr-koosvoi::after,.tr.madal .tr-koosvoi::after{width:1px;height:auto;background:linear-gradient(var(--joon2),transparent)}
.tr.lai .avalehel .tr-koosvoi,.tr.madal .avalehel .tr-koosvoi{gap:0}
.tr.pysti .avalehel .tr-koosvoi{display:none}
.tr-kooskood{display:flex;gap:8px;align-items:stretch;container-type:inline-size}
.tr-kooskood .vali{flex:1 1 auto;min-width:0}
.tr-kooskood .teod{flex:0 0 120px}
.tr-kooskood .tr-sisend{letter-spacing:.06em;text-transform:uppercase;font-size:calc(24px*var(--ts))}
.tr-kooskood .tr-sisend::placeholder,.tr-kooskood .tr-sisend.tuhm:not(.koodiga){text-transform:none;letter-spacing:0}
.tr-kooskood input.tr-sisend:not(:placeholder-shown),.tr-kooskood .tr-sisend.koodiga{font-family:var(--f-sans);font-weight:700;letter-spacing:.1em}
/* kitsas veerg (püstine tahvel, väike telefon): terve kood peab väljal näha olema */
@container (max-width:330px){.tr .tr-kooskood .teod{flex-basis:96px}.tr .tr-kooskood .teod .tr-nupp{padding:0 6px}.tr .tr-kooskood .tr-sisend{padding-inline:8px}.tr .tr-kooskood input.tr-sisend:not(:placeholder-shown),.tr .tr-kooskood .tr-sisend.koodiga{font-size:21px;letter-spacing:.04em}}
@container (max-width:265px){.tr .tr-kooskood .teod{flex-basis:84px}.tr.suur .tr-kooskood .teod{flex-basis:88px}.tr .tr-kooskood input.tr-sisend:not(:placeholder-shown),.tr .tr-kooskood .tr-sisend.koodiga{font-size:18px;letter-spacing:.02em}}      /* 568 × 320 */
@container (min-width:331px) and (max-width:345px){.tr.suur .tr-kooskood input.tr-sisend:not(:placeholder-shown),.tr.suur .tr-kooskood .tr-sisend.koodiga{font-size:24px}}      /* 360 px telefon: suurema kirjaga ei mahuks laiade tähtedega kood ära */
.tr-kooskood .tr-sisend:disabled{color:var(--linane2);border-bottom-color:var(--pronks);opacity:1}
.tr-kooskood .tr-sisend.tuhm{display:grid;place-items:center;white-space:nowrap;overflow:hidden;border-bottom-color:var(--pronks);color:#a1967f;user-select:none;-webkit-user-select:none}
.tr-koosvalik{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,168px),1fr));gap:6px}
.tr-koosvalik button{display:flex;align-items:center;gap:11px;min-width:0;min-height:60px;padding:6px 12px 6px 9px;border-radius:3px;background:rgba(15,12,10,.6);box-shadow:inset 0 0 0 1px var(--joon);text-align:left;transition:background-color .14s,box-shadow .14s}
.tr.hiir .tr-koosvalik button:hover{background:rgba(44,35,25,.8)}
.tr-koosvalik button[aria-checked=true]{background:rgba(66,48,20,.86);box-shadow:inset 0 0 0 1px rgba(226,180,76,.55),inset 3px 0 0 var(--kask)}
.tr-koosvalik .tr-kirik,.tr-koosvalik .tr-kirik canvas{flex:none;width:40px;height:40px}
.tr-koosvalik button>span:last-child{flex:1;min-width:0}
.tr .tr-koosuus{width:100%;min-height:54px;margin-top:10px;font-size:1.1em}
.tr-koosvalik b{display:block;font:600 calc(21px*var(--ts))/1.05 var(--f-pealk);color:#fbeed6;overflow-wrap:anywhere}
.tr-koosvalik b+span{display:block;margin-top:2px;font:500 calc(15px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-koospool .ei{margin-top:8px;font-size:calc(15px*var(--ts))}
/* sõnum: ruum on ette varutud, seega ei nihuta teade midagi */
.tr-koosteateala{display:grid;align-items:center}
.tr-koosteateala>*{grid-area:1/1;min-width:0}
.tr-koosteade,.tr-koosvaru{display:flex;align-items:center;gap:15px;padding:10px 18px}
.tr-koosteade{border-radius:3px;background:rgba(8,20,30,.5);box-shadow:inset 3px 0 0 #6fc4ea;animation:tr-ilmu .15s}
.tr-koosvaru{visibility:hidden}
.tr-koosvaru [data-t]::before{content:attr(data-t)}
.tr-koosvaru>i,.tr-koosteade>.tr-i{flex:none;width:24px;height:24px;color:#8fdcff}
.tr-koosteade>div,.tr-koosvaru>div{min-width:0}
.tr-koosteade b,.tr-koosvaru b{display:block;font:700 calc(17px*var(--ts))/1.25 var(--f-sans);color:#e9f6ff}
.tr-koosteade>div>span,.tr-koosvaru span{display:block;margin-top:2px;font:500 calc(16px*var(--ts))/1.32 var(--f-sans);color:var(--linane2)}
.tr-koosvaru em{display:block;height:calc(24px*var(--ts))}
.tr-koosteade.viga{background:rgba(70,20,12,.5);box-shadow:inset 3px 0 0 #e0593f}.tr-koosteade.viga b{color:#ffd9cc}.tr-koosteade.viga>.tr-i{color:#ff9c86}
.tr-koosteade.palve{background:rgba(90,58,12,.5);box-shadow:inset 3px 0 0 #e2b44c}.tr-koosteade.palve b{color:#ffe7b5}.tr-koosteade.palve>.tr-i{color:var(--kask)}
.tr-koosteade .tr-konto{justify-content:flex-start;margin-top:5px;text-align:left}
.tr-ekraan .tr-koosteade .tr-konto,.tr-koosteade .tr-konto{display:flex;padding:0;min-height:0;background:none;box-shadow:none}      /* teates on ruumi ühele reale (.tr-koosvaru em): hoiatus on lühike */
.tr-ekraan .tr-koosteade .tr-konto::after,.tr-koosteade .tr-konto::after{content:none}
.tr-koosteade .tr-konto[data-olek=seade]>span{display:none}
.tr-ekraan .tr-koosteade .tr-konto[data-olek=seade]::after,.tr-koosteade .tr-konto[data-olek=seade]::after{content:attr(data-luhi);visibility:visible}
.tr-koosteade .tr-kontokoht{margin-top:9px}      /* lehel rebane.tech on siin ka sisselogimise nupp */
.tr-koosteade .ring{flex:none;width:24px;height:24px;border-radius:50%;border:3px solid rgba(143,220,255,.25);border-top-color:#8fdcff;animation:tr-koosring 1s linear infinite}
@keyframes tr-koosring{to{transform:rotate(1turn)}}
/* kolm fakti */
.tr-koosfaktid{display:grid;gap:12px 28px}
.tr.lai .tr-koosfaktid,.tr.madal .tr-koosfaktid{grid-template-columns:repeat(3,minmax(0,1fr))}
.tr-koosfaktid li{display:flex;align-items:center;gap:13px;min-width:0}
.tr-koosfaktid .tr-i{flex:none;width:26px;height:26px;color:#a8925f}
.tr-koosfaktid b{display:block;font:700 calc(16px*var(--ts))/1.2 var(--f-sans);color:var(--linane)}
.tr-koosfaktid span{display:block;margin-top:1px;font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:var(--linane2)}
.tr.lai .tr-koosfaktid{padding-top:16px;border-top:1px solid var(--joon)}
.tr-koosmarkus{font:500 calc(14.5px*var(--ts))/1.45 var(--f-sans);color:#a99c80}
.tr.lai .tr-koosmarkus{text-align:center}
/* neli kohta */
.tr-koosloend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.tr-koosloend li{position:relative;display:flex;flex-direction:column;align-items:center;gap:9px;min-width:0;padding:20px 12px 13px;border-radius:3px;background:rgba(15,12,10,.6);box-shadow:inset 0 0 0 1px var(--joon);text-align:center}
.tr-koosloend li.mina{background:rgba(58,42,18,.5)}
.tr-koosloend li.vaba{background:none}
.tr-koosloend li>div{min-width:0;width:100%}
.tr-koosloend .tr-sobramark{--ms:76px}
.tr-koosloend b{display:block;font:600 calc(24px*var(--ts))/1.1 var(--f-pealk);color:var(--c);overflow-wrap:anywhere}
.tr-koosloend div>span{display:block;margin-top:2px;font:500 calc(15.5px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-koosloend small{display:block;margin-top:4px;font:600 calc(14.5px*var(--ts))/1.2 var(--f-sans);color:#c9b486}
.tr-koosloend .langes small,.tr-koosloend .katkes small{color:#ff9c86}
.tr-koosloend .laeb small{color:#8fdcff}
.tr-koosloend .vaba .tr-sobramark::before{background:none;border:2px dashed rgba(200,170,110,.34);border-radius:50%;inset:3px}
.tr-koosloend .vaba .elu{display:none}
.tr-koosloend .vaba .nagu{background:none}
.tr-koosloend .vaba .nagu .tr-i{width:40%;height:40%;color:#8b7b5c}
.tr-koosloend .vaba div>span{color:#ab9d80}
.tr-koosloend i.voor{display:none}
.tr-koosloend li.voor i.voor{position:absolute;z-index:4;right:-5%;top:-5%;display:grid;place-items:center;width:38%;height:38%;border-radius:50%;background:#1b140c;box-shadow:0 0 0 1px #000,0 0 0 2px var(--pronks);color:var(--kask)}
.tr-koosloend i.voor .tr-i{width:62%;height:62%}
.tr.lai:not(.kitsaslai) .tr-koosloend li{padding:24px 12px 16px;gap:11px}
.tr.lai:not(.kitsaslai) .tr-koosloend .tr-sobramark{--ms:88px}
/* kutse: kood suurelt, kuni oodatakse; hiljem üks rida */
.tr-kooskutse{display:flex;align-items:center;gap:14px 26px}
.tr-kooskutse>p:first-child{flex:1 1 200px;min-width:0;font:500 calc(16px*var(--ts))/1.35 var(--f-sans);color:var(--linane2)}
.tr-kooskutse p b{display:block;font:600 calc(21px*var(--ts))/1.1 var(--f-pealk);color:#fbeed6}
.tr-kooskutse p>span{display:block;margin-top:2px}
.tr-kooskutse .tr-nupud{flex:none;flex-wrap:nowrap}
.tr-kooskutse .tr-nupud .tr-nupp{flex:0 0 168px;padding:0 6px}
.tr-kooskutse.suur{flex-direction:column;justify-content:center;gap:18px;text-align:center}
.tr-kooskutse.suur>p:first-child{flex:none;max-width:40em;font-size:calc(17px*var(--ts));text-wrap:balance}
.tr-kooskutse.suur .tr-nupud .tr-nupp{flex-basis:210px;min-height:54px;font-size:1.1em}
.tr.lai .tr-kooskutse.suur{flex:1 0 auto}
.tr-kood{display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:nowrap}
.tr-kood b,.tr .tr-kooskutse .tr-kood b{width:30px;padding:7px 0 5px;text-align:center;font:700 25px/1 var(--f-sans);color:#fff1d8;background:rgba(0,0,0,.52);border-bottom:2px solid var(--kask);box-shadow:inset 0 2px 9px #000;user-select:text;-webkit-user-select:text}
.tr-kood i{font:700 24px/1 var(--f-sans);color:var(--kask)}
.tr .tr-kooskutse.suur .tr-kood{gap:6px}
.tr .tr-kooskutse.suur .tr-kood b{width:clamp(29px,9.4vw,54px);padding:.3em 0 .22em;font-size:clamp(28px,9vw,46px)}
.tr.madal .tr-kooskutse.suur .tr-kood b{width:34px;font-size:29px}
.tr-koosjalg{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;margin-top:auto}
.tr-koosloend .mine:empty{display:none}
.tr-koosloend .mine .tr-nupp{width:100%;min-height:44px;padding:0 10px}
.tr-koosloend .mujal small{color:#c9b486}
.mujal>.tr-sobramark .nagu{filter:grayscale(.7) brightness(.6)}
.mujal>.tr-sobramark .elu circle{opacity:0}
.tr-koosalati{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 8px;font:600 calc(15.5px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-koosalati i{flex:none;position:relative;width:42px;height:24px;border-radius:12px;background:rgba(0,0,0,.5);box-shadow:inset 0 0 0 1px var(--pronks)}
.tr-koosalati i::after{content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#a99c80;transition:transform .14s,background-color .14s}
.tr-koosalati[aria-checked=true] i::after{transform:translateX(18px);background:var(--kask)}
.tr.lai .tr-koosjalg .tr-koosalati{margin-left:auto}
/* arvutis vasakul: all keskel on teadete koht ja klõps läheks teatest läbi */
.tr.lai .tr-koosjalg{justify-content:flex-start;margin-left:-18px}
/* kitsas aknas ulatuks pikk teade ka vasakul nupuni: siis on teated all paremal */
.tr.kitsaslai:has(.tr-koosjalg) .tr-rida.aknas{left:auto;right:24px;transform:none;align-items:flex-end}
.tr.kitsaslai:has(.tr-koosjalg) .tr-rida.aknas .tr-teade{max-width:min(520px,calc(100vw - 290px))}
/* madal arvutiaken: sama paigutus, vähem õhku, et kõik mahuks kerimata */
.tr.lai .tr-koosleht.tihe{gap:12px}
.tr.lai .tr-koosleht.tihe .tr-koosloend li{padding:13px 10px 10px;gap:7px}
.tr.lai .tr-koosleht.tihe .tr-koosloend .tr-sobramark{--ms:66px}
.tr.lai .tr-koosleht.tihe .tr-kooskutse.suur{gap:13px}
.tr.lai .tr-koosleht.tihe .tr-kooskutse.suur .tr-kood b{width:48px;font-size:40px}
.tr.lai .tr-koosleht.tihe .tr-kooskutse.suur .tr-nupud .tr-nupp{min-height:48px}
.tr.lai .tr-koosleht.tihe .tr-koosfaktid{padding-top:12px}
.tr.kitsaslai .tr-kooskutse:not(.suur){gap:14px 18px}
.tr.kitsaslai .tr-kooskutse:not(.suur) .tr-nupud .tr-nupp{flex-basis:128px}
.tr.kitsaslai .tr-kooskutse:not(.suur) .tr-kood b{width:26px;font-size:22px}
.tr.kitsaslai .tr-koosvalik:has(button:nth-child(3)){grid-template-columns:repeat(2,minmax(0,1fr))}
.tr.kitsaslai .tr-koosvalik:has(button:nth-child(3)) .tr-kirik{display:none}
.tr.kitsaslai .tr-koosvalik:has(button:nth-child(3)) button{padding-left:15px}
/* telefon püsti: kohad kahes reas, kutse üksteise all; külili: kohad ühes reas, kood ja nupud paremal */
.tr.madal .tr-koosleht{gap:10px}
.tr.madal .tr-koosleht.mangus .tr-koospool>:last-child{margin-top:auto}
/* kitsas telefon: kood enne kohti, et see oleks kerimata näha */
.tr.kitsas .tr-koosleht.ootab>.tr-kooskutse{order:-1}
.tr.madal .tr-koosteade,.tr.madal .tr-koosvaru{padding:7px 14px}
.tr.pysti .tr-koosloend{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;gap:8px}
.tr.madal .tr-koosloend{gap:8px}
.tr.pysti .tr-koosloend li,.tr.madal .tr-koosloend li{flex-direction:row;gap:10px;min-height:84px;padding:7px 7px 7px 8px;text-align:left}
.tr.madal .tr-koosloend li{min-height:72px}
@media (max-width:345px){.tr.pysti .tr-koosloend small{min-height:2.4em}}
.tr.pysti .tr-koosloend li.mujal,.tr.madal .tr-koosloend li.mujal{flex-wrap:wrap}
.tr.pysti .tr-koosloend li.mujal>div,.tr.madal .tr-koosloend li.mujal>div{flex:1 1 0;width:auto}
.tr.pysti .tr-koosloend .mine,.tr.madal .tr-koosloend .mine{flex:0 0 100%}
.tr.pysti .tr-koosjalg .vaikne{order:9;flex-basis:100%}
.tr.pysti .tr-koosjalg .tr-nupp:not(.vaikne){flex:1 1 40%}
@media (max-width:760px){.tr.madal .tr-koosloend small{min-height:2.4em}}      /* kitsas veerus on seis („mäng on peidus") kahel real: ruum on ette varutud, et loend ei hüppaks */
.tr.pysti .tr-koosloend .tr-sobramark,.tr.madal .tr-koosloend .tr-sobramark{--ms:48px}
.tr.pysti .tr-koosloend b,.tr.madal .tr-koosloend b{font-size:calc(20px*var(--ts))}
.tr.pysti .tr-koosloend div>span,.tr.madal .tr-koosloend div>span{font-size:calc(15px*var(--ts))}
.tr.pysti .tr-koosloend small,.tr.madal .tr-koosloend small{margin-top:2px;font-size:calc(14px*var(--ts))}
.tr.pysti .tr-koosloend li.voor i.voor,.tr.madal .tr-koosloend li.voor i.voor{right:-9%;top:-9%;width:44%;height:44%}
.tr.pysti .tr-kooskutse{flex-direction:column;align-items:stretch;gap:12px}
.tr.pysti .tr-kooskutse>p:first-child{flex:none}
.tr.pysti .tr-kooskutse.suur{gap:16px}
.tr.pysti .tr-kooskutse .tr-nupud .tr-nupp,.tr.madal .tr-kooskutse .tr-nupud .tr-nupp{flex:1 1 0}
.tr.madal .tr-kooskutse{gap:8px 20px}
.tr.madal .tr-kooskutse .tr-nupud{flex:0 0 264px}
.tr.madal .tr-kooskutse:not(.suur){flex-wrap:wrap}
.tr.madal .tr-kooskutse:not(.suur)>p:first-child{min-width:200px}
.tr.madal .tr-kooskutse:not(.suur) .tr-nupud{margin-left:auto}
.tr.madal .tr-kooskutse.suur{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 28px;text-align:left}
.tr.madal .tr-kooskutse.suur>p:first-child{grid-row:1/3}
.tr.madal .tr-kooskutse.suur .tr-nupud .tr-nupp{min-height:46px}
/* Loojasaare kaardil on sõbrad sinu kilbi kõrval (sama märk mis minikaardil) */
.tr-koht .sobrad{position:absolute;left:calc(50% + 17px);bottom:calc(100% + 8px);display:flex;gap:3px;pointer-events:none}
.tr-koht .sobrad i{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#fffaf0 2px,var(--c) 2.8px);box-shadow:0 0 0 1.5px #140b06,0 1px 4px #000}
.tr-surmkoos{font:500 calc(17px*var(--ts))/1.35 var(--f-sans);color:#cfe9f6;text-shadow:0 1px 3px #000;text-align:center}
.tr .tr-nupp.lukus{color:#cbbd9f}

@media (prefers-reduced-motion:reduce){.tr *,.tr *::before,.tr *::after{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}}
/* Esemekaart, kott, aidakast, pood ja Elli laud: ülevaatuse 25.12 parandused */
.tr-kohaosa .tr-ruudud{overflow:hidden}
.tr-koht2.paar .tr-kohaosa{display:flex;flex-direction:column;align-items:center}
.tr-omad[data-punkte='0'] .tr-lisa{visibility:hidden}
.tr-teoselgitus{flex:1 1 100%;margin:0 0 4px!important;font:500 calc(15.5px*var(--ts))/1.32 var(--f-sans);color:#ffcf9a}
.tr .kaheks .tr-teoselgitus{flex:1 1 auto;margin:0!important}
/* külili telefonis seisab selgitus kohe nupu kohal: muidu läheks ta tulba ülaossa risti alla */
.tr.madal .tr-teoselgitus{flex:none;padding:8px 10px;background:#17120d;border:1px solid rgba(226,186,110,.2);border-radius:3px}
.tr-ese .tr-parem{position:absolute;right:2px;bottom:2px;width:14px;height:14px;color:var(--roh);filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000)}
.tr-kaup.vaene .pilt{filter:none}.tr-kaup.vaene .pilt>:not(.parem){filter:grayscale(.8) brightness(.62)}
.tr .kaheks .tr-nupud>.tr-nupp:first-child{margin-left:auto}
.tr-sisu:not(.tyhjalt):has(>.tr-lauateod){display:flex;flex-direction:column}
.tr-sisu:not(.tyhjalt):has(>.tr-lauateod)>*{flex:none}
.tr-sisu:not(.tyhjalt)>.tr-lauateod{margin-top:auto;padding-top:22px}
/* arvutis tuleb teade akna alla keskele: nupud jäävad selle kohale, et teade punast nuppu ei kataks */
.tr.lai .tr-sisu:not(.tyhjalt)>.tr-lauateod{padding-bottom:56px}
.tr.pysti:has(.tr-pais .tr-raha) .tr-rida.aknas .tr-teade{flex:0 1 auto;min-width:calc(100% - 68px)}
.tr.pysti .tr-teod .tr-nupp{padding:0 6px;gap:.35em}
.tr.pysti.suur .tr-teod:has(>:nth-child(3)) .tr-i{display:none}      /* suurema kirjaga mahuvad kolm tegu 360 px laiusele ainult ilma piltideta */
.tr .tr-nupp small{white-space:nowrap}
.tr-vihik .lyhi :is(.tr-malu,.r.lugu,.r.komplekt~.r.komplekt,.tr-vooriba~.tr-vooriba){display:none}
/* lühike vihik on ka tihedam: needuse ja pika võrdlusega ese peab mahtuma ekraanile ilma vähendamata, muidu läheks kiri alla 14 px */
.tr-vihik .lyhi .tr-kaardisisu{gap:3px;padding-block:10px 12px}
.tr-vihik .lyhi .tr-kaardipea{min-height:60px}
.tr-vihik .lyhi :is(.tr-nisk,.tr-nisk canvas){height:60px}
.tr-vihik .lyhi :is(.r.erivagi,.r.needus,.tr-vordlus,.tr-vooriba,.tr-pesad){margin-block:1px}
.tr-vihik .lyhi .tr-pesad>span{width:26px;height:26px}
.tr-kasttyhi{position:absolute;inset:0;display:grid;place-content:center;padding:0 12%;pointer-events:none}
/* ---------- Sepikoja kaks vaadet: „Tee paremaks" ja „Sulata" ----------
   .tr-sepikest: sakid (arvutis; telefonis on need päises), siis .tr-sepilaud (paremaks) või .tr-seppsulatus */
.tr-sepikest{height:100%;min-height:0;display:flex;flex-direction:column}
.tr-sepikest>.tr-harud{flex:none;margin-bottom:14px}
.tr-sepikest>.tr-sepilaud,.tr-sepikest>.tr-seppsulatus{flex:1 1 0;min-height:0;height:auto}
.tr-seppvaated.paises{margin:0 auto 0 -8px}
/* suure rahasumma või asenduskirjaga võib „Tee paremaks" minna kahele reale: rist jääb alati ekraanile */
.tr.pysti .tr-seppvaated.paises{flex:0 1 auto;min-width:0}
.tr.pysti .tr-seppvaated.paises button{flex:0 1 auto;padding:0 9px;white-space:normal;line-height:1.05}
.tr-seppsulatus{display:flex;flex-direction:column}
.tr-seppsulatus>*{flex:none}
.tr:not(.lai) .tr-seppsulatus>h4{display:none}
.tr.pysti .tr-seppsulatus{padding:0 6px}
.tr-seppkiir{display:flex;gap:8px;margin-top:9px;container-type:inline-size}
.tr:not(.lai) .tr-seppkiir{gap:6px;margin-top:0}
.tr-seppkiir>button:not(.tr-nupp){flex:1 1 0;min-width:0;min-height:44px;display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;gap:1px 8px;padding:0 6px;border-radius:3px;text-align:center;font:600 calc(16.5px*var(--ts))/1.05 var(--f-sans);background:rgba(255,236,200,.035);box-shadow:inset 0 0 0 1px var(--joon2)}
.tr.hiir .tr-seppkiir>button:not(.tr-nupp):hover{background:rgba(255,236,200,.08)}
.tr-seppkiir>button.all:not(.tr-nupp),.tr.hiir .tr-seppkiir>button.all:not(.tr-nupp):hover{background:rgba(226,180,76,.14);box-shadow:inset 0 0 0 1px var(--kask)}
.tr-seppkiir>button.tyhi>*{opacity:.55}
.tr-seppkiir b{font-weight:800;color:#fff6e4}
.tr-seppsulatus>h4.tr-kiirpais{min-height:34px;gap:12px}
.tr .tr-tyhjenda{flex:none}
.tr .tr-tyhjenda.peidus{visibility:hidden}
@container (max-width:330px){.tr-seppkiir>button:not(.tr-nupp)>span{flex:1 0 100%;order:1;font-size:calc(14.5px*var(--ts))}.tr-seppkiir>button:not(.tr-nupp)>b{font-size:17px}}
.tr-seppvalik{flex:1 1 0!important;min-height:0;margin-top:10px;display:flex;flex-direction:column;gap:9px;padding-right:4px}
.tr-seppvalik>*{flex:none}
.tr-seppvalik>.tr-osa{margin-top:10px}
/* kui kerimisriba ilmub, ei tohi read kitsamaks minna */
.tr.lai .tr-seppvalik,.tr.lai .tr-seppleht .sisu{scrollbar-gutter:stable}
.tr:not(.lai) .tr-seppvalik{margin-top:6px;gap:5px;padding-right:0}
.tr-soovid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:0 24px}
.tr-sepprida{display:flex;align-items:center;gap:10px;width:100%;min-width:0;min-height:49px;border-bottom:1px solid var(--joon);text-align:left}
.tr-sepprida .paa{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:48px;text-align:left}
.tr-sepprida .pilt{flex:none;width:40px;height:42px;display:grid;place-items:center;border-radius:2px;background:radial-gradient(ellipse at 50% 62%,color-mix(in srgb,var(--c) 30%,transparent),color-mix(in srgb,var(--c) 8%,transparent) 72%),#120e0b;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 40%,transparent)}
.tr-sepprida .pilt canvas{width:36px;height:38px;object-fit:contain}
.tr-sepprida .tx{flex:1;min-width:0}
.tr-sepprida .tx b,.tr-sepprida .tx small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-sepprida .tx b{font:600 calc(16.5px*var(--ts))/1.16 var(--f-sans)}
/* loendis läheb pikk nimi kahele reale, kolme punkti ei ole */
.tr-soovid .tr-sepprida .tx b{white-space:normal;text-wrap:balance}
.tr-sepprida .tx small{margin-top:1px;font:500 calc(14.5px*var(--ts))/1.2 var(--f-sans);color:var(--linane2)}
.tr-sepprida.vaart .tx small{color:#ffb38a;white-space:normal}
.tr-sepprida .tr-hinnad{gap:4px 9px}
.tr.hiir button.tr-sepprida:hover,.tr.hiir .tr-sepprida .paa:hover{background:rgba(255,236,200,.05)}
.tr .tr-sepprida>.tr-nupp{flex:none;min-width:34px;width:34px;min-height:40px;height:40px;padding:0}
.tr.puude .tr-sepprida>.tr-nupp{min-width:44px;width:44px;min-height:44px;height:44px}
.tr .tr-seppsaak{height:auto;min-height:46px;margin-top:8px}
.tr-seppsaak>*{justify-content:center;gap:2px;container-type:inline-size}
/* „+12" ilmub arvu kõrvale: ükski arv ei nihku */
.tr-seppsaak b{position:relative;gap:6px;font-size:19px}
.tr-seppsaak b .tr-num{font:inherit;color:inherit}
.tr-seppsaak b>span:first-child{line-height:0}
.tr-seppsaak b .tr-i{width:19px;height:19px}
.tr .tr-seppsaak i{position:absolute;left:100%;margin-left:5px;font-style:normal;color:#a6df93}
@container (max-width:88px){.tr .tr-seppsaak b i{margin-left:2px;font-size:14px}}
.tr-seppsulatus>.tr-sepptegu{margin-top:10px}
.tr:not(.lai) .tr-seppsulatus>.tr-sepptegu{margin-top:6px}
.tr:not(.lai) .tr-seppsulatus>.tr-sepptegu .tr-nupp{min-height:48px}
.tr:not(.lai) .tr-seppsaak{min-height:38px;margin-top:4px}
.tr:not(.lai) .tr-seppsaak b{font-size:17px;gap:5px}
.tr:not(.lai) .tr-seppsaak b .tr-i{width:17px;height:17px}
/* märk kotis: süte kuma ja leek nurgas; mida sulatada ei saa, on tuhm */
.tr-ese.sulab{z-index:1;background:radial-gradient(ellipse at 50% 90%,rgba(255,116,48,.62),rgba(120,44,16,.5) 60%,rgba(60,22,10,.5)),#120e0b;box-shadow:inset 0 0 0 2px #ff8d56}
/* väikeses ruudustikus on märk väiksem, et ese jääks äratuntavaks */
.tr-ese .tr-sulaleek{position:absolute;left:3px;top:3px;width:min(19px,calc(var(--u)*.42));height:min(19px,calc(var(--u)*.42));padding:2px;border-radius:2px;background:#1a0d07;color:#ff9a63}
.tr-ese i.tr-sulaleek{display:grid;place-items:center;padding:0;background:#ffd257;color:#241205;font:900 min(16px,calc(var(--u)*.36))/1 var(--f-sans)}
.tr-ese.sulab.hoia{box-shadow:inset 0 0 0 2px #ffd257}
.tr-ese.eisula canvas{opacity:.35}
.tr-pesad.suur button.uuspesa{color:var(--kask);box-shadow:0 0 0 2px rgba(226,180,76,.45)}
.tr-pesad.suur button.uuspesa.valitud{box-shadow:0 0 0 2px var(--kask),0 0 12px rgba(226,180,76,.55)}
/* küsimus: mida võib veel vaja minna, on kollases kastis ridadena, muud esemed väikeste piltidena; pikk loend keritakse, nupud jäävad paigale */
.tr-sulakysi>.pais{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:7px 20px}
.tr-sulakysi>.pais .tr-hinnad{gap:4px 16px;font-size:18px}
.tr-sulakysi>.pais b{color:#a6df93}
.tr-sulakysi>.sisu{min-height:0;overflow:hidden auto;touch-action:pan-y;display:flex;flex-direction:column;gap:13px;margin-top:13px}
.tr-sulakysi>.sisu>*{flex:none}
.tr-kysi.tr-sulakysi p{margin:0;overflow:visible}
.tr-sulakysi .pilt{flex:none;width:40px;height:42px;display:grid;place-items:center;border-radius:2px;background:radial-gradient(ellipse at 50% 62%,color-mix(in srgb,var(--c) 30%,transparent),color-mix(in srgb,var(--c) 8%,transparent) 72%),#120e0b;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 40%,transparent)}
.tr-sulakysi .pilt canvas{width:36px;height:38px;object-fit:contain}
.tr-sulatykid{display:flex;flex-wrap:wrap;align-content:flex-start;gap:5px}
.tr-sulahoia{display:flex;flex-direction:column;gap:8px;padding:10px 12px 11px;border-radius:3px;background:rgba(255,210,87,.06);box-shadow:inset 0 0 0 1px rgba(255,210,87,.32)}
.tr-kysi .tr-sulahoia p{color:#ffd257}
.tr-sulahoia>div{display:flex;align-items:center;gap:11px}
.tr-sulahoia b{display:block;font:600 calc(17px*var(--ts))/1.15 var(--f-sans)}
.tr-sulahoia small{display:block;margin-top:1px;font:500 calc(15px*var(--ts))/1.25 var(--f-sans);color:var(--linane2)}
.tr-sulaka{display:flex;align-items:center;gap:11px;min-height:46px;margin:-7px -12px 3px;padding:0 12px;border-bottom:1px solid rgba(255,210,87,.2);text-align:left;font:600 calc(16.5px*var(--ts))/1.2 var(--f-sans);color:var(--linane)}
.tr.hiir .tr-sulaka:hover{background:rgba(255,210,87,.07)}
.tr-sulaka i{flex:none;width:22px;height:22px;margin:0 9px;display:grid;place-items:center;border-radius:3px;box-shadow:inset 0 0 0 1.5px #a99c80}
.tr-sulaka i .tr-i{width:17px;height:17px;stroke-width:3.2;color:#1a120b;opacity:0}
.tr-sulaka.all i{background:#ffd257;box-shadow:none}
.tr-sulaka.all i .tr-i{opacity:1}
.tr.madal .tr-sulakysi{width:min(100%,640px);padding:14px 20px}
.tr.madal .tr-kysi.tr-sulakysi .tr-nupud{margin-top:12px}
.tr.madal .tr-sulakysi>.sisu{margin-top:8px;gap:8px 14px}
.tr.madal .tr-sulakysi>.sisu.kaks{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.tr.madal .tr-sulakysi .kaks>p{grid-column:1/-1}
.tr.madal .tr-sulahoia{gap:5px;padding-top:8px}
.tr.madal .tr-sulakysi .tr-sulahoia .pilt{height:36px}
.tr.madal .tr-sulakysi .tr-sulahoia .pilt canvas{height:33px}
.tr.madal .tr-sulaka{min-height:44px}
.tr-kysi:focus,.tr-oskvalik:focus{outline:0!important}
.tr-sepprida .tx small i{font-style:normal;font-weight:700;color:var(--roh)}
.tr-seppabi .tr-soovid{margin:6px 0 16px}
.tr-seppabi>.tr-seppjutt{margin:6px 0 14px}
.tr.kitsas .tr-seppese.napp .tr-toor{gap:2px 10px}
.tr-kerib :focus-visible{outline-offset:-2px}
.tr-saagid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:0 28px;margin-top:6px}
.tr-saagid>div{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:31px;border-bottom:1px solid var(--joon);font:600 calc(15.5px*var(--ts))/1.2 var(--f-sans)}
.tr-soovid{container-type:inline-size}
@container (max-width:300px){.tr-soovid .tr-sepprida .tr-hinnad{display:none}}      /* kitsas loend: nimi ja kasu on tähtsamad, hind on järgmisel lehel nupul */
.tr-seppsulatus.yhele .tr-seppvalik{overflow:hidden;justify-content:center}
.tr-seppsulatus.yhele .tr-sepprida{border-bottom:0}
.tr-sepppuudu{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:7px 0 4px}
.tr-sepppuudu>p{flex:1 1 165px}
`;
U.stiil = () => {                                                        // paneb stiili ja fondid lehele ühe korra
  if (document.getElementById('tr-stiil')) return; const s = document.createElement('style'); s.id = 'tr-stiil'; s.textContent = U.CSS; document.head.appendChild(s);
  U.fondid = new Promise(ok => {                                         // lõuendile joonistav kood ootab, kuni fondid on käes (või neid ei tule)
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = U.FONDID; l.onerror = () => ok(false);
    l.onload = () => { try { Promise.all(['600 20px "Grenze Gotisch"', '700 20px "Grenze Gotisch"', '700 16px "Alegreya Sans"', '800 16px "Alegreya Sans"', '500 16px "Alegreya Sans"', '400 18px "Alegreya"', '700 15px "Alegreya"', 'italic 500 15px "Alegreya"'].map(f => document.fonts.load(f, 'Aaõäöü0123!'))).then(() => ok(true), () => ok(false)); } catch (e) { ok(false); } }; document.head.appendChild(l);
  });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
