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

/* ---------- Nupud ---------- */
.tr .tr-nupp{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.45em;min-height:46px;min-width:46px;padding:0 10px;border:9px solid transparent;border-image:var(--p-nupp) 24 fill/12px stretch;background:linear-gradient(var(--nt,#25211f),var(--nt,#25211f)) padding-box,linear-gradient(#2a2a2d,#2a2a2d) 50%/calc(100% - 4px) calc(100% - 16px) no-repeat border-box,linear-gradient(#2a2a2d,#2a2a2d) 50%/calc(100% - 16px) calc(100% - 4px) no-repeat border-box;font:700 1.03em/1.1 var(--f-sans);color:var(--linane);text-align:center;text-shadow:0 1px 2px #000;touch-action:manipulation}
.tr .tr-nupp:active,.tr .tr-nupp.all{border-image-source:var(--p-nupp-all);--nt:#0e0b0b;color:#fff}
.tr .tr-nupp:active>*,.tr .tr-nupp.all>*{transform:translateY(1px)}
.tr .tr-nupp.pea{border-image-source:var(--p-nupp-pea);--nt:#681b15;color:#fff3e2}
.tr .tr-nupp.pea:active,.tr .tr-nupp.pea.all{border-image-source:var(--p-nupp-pea-all);--nt:#3c0e0b}
/* kunstniku nupuraud on kirju: tumedam laik teksti all hoiab kirja loetavana */
.tr.kunst .tr-nupp::before{content:'';position:absolute;inset:0;background:radial-gradient(closest-side,rgba(9,7,6,.66),rgba(9,7,6,.34) 70%,rgba(9,7,6,0));pointer-events:none}
.tr.kunst .tr-nupp.pea::before{background:radial-gradient(closest-side,rgba(40,6,3,.42),rgba(40,6,3,0))}
.tr.kunst .tr-nupp>*:not(.tr-tapp){position:relative}
.tr .tr-nupp.oht{color:#ffb09c}
.tr .tr-nupp[aria-disabled=true]{color:#a59c8c;filter:grayscale(.75) brightness(.78)}
.tr .tr-nupp small{font:500 .88em/1.1 var(--f-sans);color:var(--kask);margin-left:.25em}
.tr .tr-nupp.pea small{color:#ffd9a0}
.tr .tr-ruut{width:46px;height:46px;padding:0}
.tr .tr-ruut .tr-i{width:26px;height:26px}
.tr-tapp{position:absolute;right:-5px;top:-5px;width:14px;height:14px;transform:rotate(45deg);background:var(--huum);border:2px solid #2a0f08;box-shadow:0 0 10px var(--huum);pointer-events:none}
@media (hover:hover){.tr .tr-nupp:hover{filter:brightness(1.16)}.tr .tr-nupp[aria-disabled=true]:hover{filter:grayscale(.75) brightness(.78)}}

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
.tr-osk .tr-osksilt{position:absolute;left:50%;top:50%;transform:translate(-50%,52%);white-space:nowrap;font:800 15px/1 var(--f-sans);text-shadow:0 0 4px #000,0 1px 3px #000,0 0 7px #000;pointer-events:none}
.tr-osk.jook .tr-pilt{background:#120c09}
.tr-osk.vajalik{animation:tr-vajalik .8s infinite}
.tr-osk .tr-poiked{position:absolute;left:0;right:0;top:-3px;display:flex;justify-content:center;gap:4px;pointer-events:none}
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
.tr-plaat .tr-osk{position:relative;--d:50px;flex:none}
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
.tr-mini::after{content:'';position:absolute;inset:0;background:var(--p-kaardirong) center/100% 100%;pointer-events:none}
.tr-kiir{display:flex;gap:8px;right:8px}
.tr .tr-koju.tuhm{opacity:.62}
.tr .tr-koju.ootab{box-shadow:0 0 0 2px rgba(255,170,80,.75),0 0 14px 2px rgba(255,140,50,.5)}
.tr .tr-koju.kaib{box-shadow:0 0 0 2px #ffcf7a,0 0 18px 4px rgba(255,190,90,.65)}
.tr.tr .tr-nupp.tr-koju>.tr-klahv{position:absolute;right:-9px;bottom:-9px;min-width:18px;height:18px;padding:0 4px;display:grid;place-items:center;font:700 14px/1 var(--f-sans);background:#17120e;border:1px solid #6b5b44;color:var(--linane2);pointer-events:none}
.tr-kojuriba{left:50%;top:59%;transform:translateX(-50%);width:min(78vw,330px);text-align:center;pointer-events:none}
.tr-kojuriba p{margin:0 0 7px;font:600 19px/1.2 var(--f-tekst);color:#ffe6b8;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 14px #000}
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
.tr-jalgija{max-width:260px;font:500 15px/1.22 var(--f-sans);text-shadow:0 1px 2px #000,0 0 5px #000,0 0 9px rgba(0,0,0,.8);color:var(--linane)}
.tr .tr-jalgija button{display:block;width:100%;min-height:44px;padding:3px 0}
.tr-jalgija h4{font:600 19px/1.05 var(--f-pealk);color:var(--kask);display:flex;gap:.35em;align-items:center}
.tr-jalgija p{padding-left:2px}
.tr-jalgija .tehtud{color:var(--roh)}
.tr-jalgija b{color:var(--kask);font-weight:800}

/* sihtmärgi ja bossi riba */
.tr-siht{display:flex;flex-direction:column;align-items:center;gap:2px;text-shadow:0 1px 3px #000,0 0 7px #000}
.tr-siht h4{font:700 17px/1.1 var(--f-sans);color:var(--c,var(--linane))}
.tr-siht small{font:500 14px/1.15 var(--f-sans);color:var(--linane2);text-align:center}
.tr-siht .tr-elu{width:190px}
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

/* teated */
.tr-teated{z-index:12;pointer-events:none}
.tr-teated>*{position:absolute}
.tr-rida{display:flex;flex-direction:column;align-items:flex-start;gap:5px}
.tr-teade{display:flex;align-items:center;gap:8px;max-width:300px;padding:6px 12px 6px 8px;background:linear-gradient(90deg,rgba(16,11,8,.92),rgba(16,11,8,.78) 75%,rgba(16,11,8,0));border-left:3px solid var(--c,#8c7a58);font:500 15.5px/1.2 var(--f-sans);text-shadow:0 1px 2px #000;animation:tr-sisse .22s}
.tr-teade.lahkub{opacity:0;transform:translateX(-14px);transition:.3s}
.tr-teade canvas{width:30px;height:30px;object-fit:contain}
.tr-teade b{color:var(--c,var(--linane));font-weight:700}
.tr-teade.koht{display:block;max-width:min(290px,calc(100vw - 84px));padding:7px 26px 8px 12px;background:linear-gradient(90deg,rgba(16,11,8,.8),rgba(16,11,8,.62) 70%,rgba(16,11,8,0))}
.tr-teade.koht b{display:block;font:600 19px/1.1 var(--f-pealk);color:#f3dfb4}
.tr-teade.koht i{display:block;font:italic 400 16.5px/1.3 var(--f-tekst);color:#d9caa8;margin-top:2px}
@keyframes tr-sisse{from{opacity:0;transform:translateX(-18px)}}
.tr-loosung{left:0;right:0;top:24%;text-align:center;padding:0 16px;text-shadow:0 2px 5px #000,0 0 22px #000;animation:tr-loosung 3.6s both}
.tr-loosung h2{font:600 clamp(38px,11vmin,64px)/1 var(--f-pealk);color:#fbeed6}
.tr-loosung p{font:500 17px/1.25 var(--f-tekst);font-style:italic;color:var(--linane2);margin-top:8px}
.tr-loosung .tr-riba2{height:11px;width:min(250px,64%);margin:10px auto 0;background:var(--p-voo-tume) center/auto 11px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.tr-loosung.huum h2{color:#ffd0a6;text-shadow:0 0 18px var(--huum),0 0 46px var(--huum),0 2px 4px #000}
.tr-loosung.lyhike{animation-duration:2.4s}
.tr.pysti .tr-loosung.lyhike{top:43%}
@keyframes tr-loosung{0%{opacity:0;transform:translateY(12px) scale(.97)}12%,78%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-8px)}}
.tr-utlus{position:absolute;left:0;top:0;z-index:10;width:max-content;max-width:min(330px,calc(100vw - 24px));padding:12px 22px 14px;text-align:center;pointer-events:none;opacity:0;font:italic 500 calc(18px*var(--ts))/1.28 var(--f-tekst);color:#ffe2c0;text-shadow:0 1px 2px #000,0 0 6px #000,0 0 12px #000;background:radial-gradient(closest-side,rgba(9,5,4,.8),rgba(9,5,4,.5) 60%,rgba(9,5,4,0));text-wrap:balance}
.tr-utlus b{display:block;font:600 22px/1.05 var(--f-pealk);font-style:normal;color:#ff9a6a;margin-bottom:3px}
.tr.pysti .tr-utlus{max-width:calc(100vw - 76px)}
.tr-utlus.l-nimega b{color:#ffdc6b}
.tr-utlus.all{max-width:min(620px,calc(100vw - 420px))}
.tr.madal .tr-utlus.all{max-width:max(260px,min(372px,calc(100vw - 474px)))}
.tr-utlus.l-hyyd span,.tr-utlus.l-parast span{color:#ffe9b8}
.tr-aar{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 52%,rgba(150,14,6,.62) 100%)}
.tr-aar.on{animation:tr-aar 1s infinite}
@keyframes tr-aar{0%,100%{opacity:.55}14%{opacity:1}30%{opacity:.6}42%{opacity:.88}}
.tr-leid{display:flex;align-items:center;gap:10px;width:min(252px,calc(100vw - 112px));padding:8px 10px 8px 8px;pointer-events:auto;background:linear-gradient(rgba(14,10,8,.9),rgba(14,10,8,.94)),var(--p-riie);border:6px solid transparent;border-image:var(--p-aaris) 14 fill/7px round;background-clip:padding-box;border-image:var(--p-aaris) 14/7px round;box-shadow:0 0 22px -2px var(--c),0 3px 14px #000;animation:tr-leid .35s cubic-bezier(.2,1.5,.5,1)}
.tr-leid>canvas{width:56px;height:70px;object-fit:contain;flex:none;filter:drop-shadow(0 0 7px var(--c))}
.tr-leid div{flex:1;min-width:0}
.tr-leid h4{font:600 18px/1.05 var(--f-pealk);color:var(--c)}
.tr-leid p{font:700 15px/1.2 var(--f-sans)}
.tr-leid .tr-nupp{width:100%;margin-top:6px}
@keyframes tr-leid{from{opacity:0;transform:translateX(-40px) scale(.92)}}
.tr-hea{color:var(--roh)}.tr-halb{color:#ff8f78}

/* õpetus */
.tr-vihje{z-index:11;pointer-events:none;display:flex;align-items:center;gap:12px;max-width:min(330px,calc(100% - 24px));padding:9px 15px;background:rgba(14,10,7,.88);border:1px solid #7a6640;color:var(--linane);font:500 17px/1.25 var(--f-tekst);box-shadow:0 4px 18px #000;animation:tr-vihje .4s}
.tr-vihje::before{content:'';position:absolute;left:0;right:0;top:-6px;height:5px;background:var(--p-voo-kitsas) 0 0/auto 5px}
.tr-vihje kbd{font:700 15px/1 var(--f-sans);padding:3px 7px;border:1px solid #a08a5c;background:#2a2018;color:#ffe9c2}
.tr-vihje b{color:var(--kask);font-weight:700}
@keyframes tr-vihje{from{opacity:0;transform:translateY(10px)}}
.tr-sorm{position:absolute;z-index:11;width:52px;height:52px;margin:-26px;border-radius:50%;border:3px solid #ffe9c2;background:rgba(255,233,194,.22);pointer-events:none;animation:tr-sorm 1.7s infinite}
.tr-sorm.paremale{animation-name:tr-sormp}
@keyframes tr-sorm{0%{transform:scale(1.4);opacity:0}25%,60%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes tr-sormp{0%{transform:translate(0,0) scale(1.3);opacity:0}20%{transform:none;opacity:1}75%{transform:translate(38px,-26px);opacity:1}100%{transform:translate(38px,-26px) scale(1.3);opacity:0}}

/* ---------- Paneelid ---------- */
.tr-varjuta{z-index:19;background:radial-gradient(ellipse at 50% 40%,rgba(9,6,4,.62),rgba(5,3,2,.9));animation:tr-ilmu .18s}
@keyframes tr-ilmu{from{opacity:0}}
.tr-paneel{position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;background:linear-gradient(rgba(8,5,3,.42),rgba(8,5,3,.62)),var(--p-puit) 50% 0/192px;border:12px solid transparent;border-image:var(--p-raam) 62/31px round;background-clip:padding-box;box-shadow:0 10px 60px #000,inset 0 0 50px rgba(0,0,0,.75);animation:tr-ava .2s cubic-bezier(.2,.9,.3,1);font-size:1em}
.tr-paneel.taevas{border-image-source:var(--p-raam-taevas)}
@keyframes tr-ava{from{opacity:0;transform:translateY(14px)}}
.tr-pais{position:relative;flex:none;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 2px 7px 16px}
.tr-pais::after{content:'';position:absolute;left:0;right:0;bottom:0;height:9px;background:var(--p-voo-tume) 50% 0/auto 9px;box-shadow:0 1px 3px #000}
.tr-pais h2{flex:1;min-width:0;font:600 27px/1 var(--f-pealk);color:#fbeed6;text-shadow:0 2px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px 0}
.tr-pais .tr-raha{display:inline-flex;align-items:center;gap:5px;font:700 16px/1 var(--f-sans);color:#ffe0a0;white-space:nowrap}
.tr-pais .tr-raha .tr-i{width:20px;height:20px;color:#e2b44c}
.tr-sisu{position:relative;flex:1;min-height:0;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;padding:12px;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-sisu.kinni{overflow:hidden;touch-action:none}
.tr-kerivihje{position:absolute;z-index:46;left:0;top:0;width:28px;height:22px;display:grid;place-items:center;color:#f3dfae;background:rgba(14,9,6,.84);border:1px solid #6b5938;pointer-events:none}
.tr-kerivihje.all{color:var(--madart);background:none;border-color:transparent}
.tr-kerivihje .tr-i{width:18px;height:18px;transform:rotate(90deg);animation:tr-kerivihje 1.5s ease-in-out infinite}
@keyframes tr-kerivihje{50%{transform:translateY(2px) rotate(90deg)}}
.tr-kerib{overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-vahed{flex:none;display:flex;gap:2px;padding:4px 2px 0}
.tr-vahed button{position:relative;flex:1 1 0;min-width:0;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:6px solid transparent;border-image:var(--p-vaht) 22 fill/8px stretch;background:#3d2a1c padding-box;font:500 14px/1 var(--f-sans);color:#dcc7a4;text-shadow:0 1px 2px #000}
.tr-vahed button[aria-selected=true]{border-image-source:var(--p-vaht-sees);background-color:#6c4829;color:#1d0f05;text-shadow:0 1px 0 rgba(255,230,190,.35);font-weight:800}
.tr-vahed .tr-i{width:22px;height:22px}
.tr-vahed .tr-tapp{right:6px;top:-2px}
.tr.lai .tr-paneel{inset:auto;left:50%;top:50%;width:min(var(--pw,980px),calc(100% - 32px));height:min(var(--ph,680px),calc(100% - 24px));margin:0;transform:translate(-50%,-50%);animation-name:tr-ilmu;border-width:14px;border-image-width:33px}
.tr.lai .tr-pais{min-height:56px;padding-left:22px}
.tr.lai .tr-pais h2{font-size:34px;flex:0 1 auto;margin-right:auto}
.tr.lai .tr-vahed{order:-1;padding:6px 22px 4px;gap:4px}
.tr.lai .tr-vahed button{flex-direction:row;gap:7px;min-height:44px;font-size:16px}
.tr.lai .tr-vahed kbd{font:500 14px/1 var(--f-sans);opacity:.7}
.tr.madal .tr-paneel.vahtidega{padding-left:62px}
.tr.madal .tr-vahed{position:absolute;left:0;top:2px;bottom:2px;width:60px;flex-direction:column;padding:0;gap:1px}
.tr.madal .tr-vahed button{min-height:44px;font-size:14px}
.tr.madal .tr-vahed .tr-i{width:20px;height:20px}
.tr.madal .tr-pais{min-height:46px;padding-bottom:5px}
.tr.madal .tr-pais::after{height:5px;background-size:auto 5px}
.tr.madal .tr-pais h2{font-size:24px}
.tr.madal .tr-sisu{padding:8px 10px}
.tr.madal .tr-paneel{border-width:8px;border-image-width:22px}
.tr-pealk{font:600 22px/1.05 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr-tekst{font:400 1.06em/1.42 var(--f-tekst)}
.tr-vaike{font:500 .94em/1.25 var(--f-sans);color:var(--linane2)}
.tr-lohk{background:linear-gradient(rgba(9,6,5,.72),rgba(9,6,5,.6)),var(--p-riie);box-shadow:inset 0 2px 9px #000,inset 0 0 0 1px #000,0 1px 0 rgba(255,235,200,.09)}
.tr-nupud{display:flex;flex-wrap:wrap;gap:8px}
.tr-nupud .tr-nupp{flex:1 1 auto}

/* ---------- Kott ---------- */
.tr-kottvaade{display:flex;flex-direction:column;align-items:center;gap:10px;height:100%}
.tr-ylaosa{position:relative;flex:none;width:calc(var(--u)*10)}
.tr-nukk{position:relative;margin:0 auto;width:calc(var(--n)*6 + 40px);height:calc(var(--n)*6 + 16px)}
.tr-nukk .tr-kuju{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%);opacity:.5;pointer-events:none}
.tr-pesa{position:absolute;background:var(--p-pesa) center/100% 100%;border:4px solid transparent;border-image:var(--p-pesa) 9 fill/5px stretch;background:none;display:grid;place-items:center}
.tr-pesa>.tr-i{width:46%;height:46%;max-width:44px;max-height:44px;color:#57493a;opacity:.85}
.tr-pesa.sobib{box-shadow:0 0 0 2px var(--roh),0 0 16px rgba(143,206,126,.5)}
.tr-pesa.eisobi{box-shadow:0 0 0 2px #c0452f}
.tr-pesa.taidetud>.tr-i{display:none}
.tr-ruudud{position:relative;flex:none;width:calc(var(--u)*var(--cx,10));height:calc(var(--u)*var(--cy,6));background:var(--p-pesa) 0 0/var(--u) var(--u);box-shadow:0 0 0 2px #0a0705,0 0 0 4px #4b4640,0 3px 12px 4px #000;touch-action:none}
.tr-ese{position:absolute;left:0;top:0;display:grid;place-items:center;pointer-events:none;background:radial-gradient(ellipse at 50% 62%,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--c) 9%,transparent) 72%);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 45%,transparent)}
.tr-ese.h0{background:rgba(120,110,95,.13);box-shadow:inset 0 0 0 1px rgba(150,140,120,.22)}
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
.tr-kottriba{display:flex;align-items:center;gap:8px;width:calc(var(--u)*10);justify-content:space-between}
.tr-kottriba .tr-nupp{flex:0 1 auto}
.tr-nukuarvud{display:flex;justify-content:space-between;width:min(100%,calc(var(--u)*10));margin:0 auto;padding:0 6px;font-size:15px;line-height:26px;white-space:nowrap}
.tr-nukuarvud i{font-style:normal;color:var(--linane2)}
.tr-nukuarvud.kaks{padding:0;background:rgba(12,8,6,.5);box-shadow:inset 0 0 0 1px rgba(150,130,100,.22)}
.tr-nukuarvud.kaks span{flex:1 1 0;padding:4px 2px;text-align:center;line-height:19px}
.tr-nukuarvud.kaks span+span{border-left:1px solid rgba(150,130,100,.18)}
.tr-nukuarvud.kaks i,.tr-nukuarvud.kaks b{display:block}
.tr-nukuarvud.kaks b{font-size:18px}
.tr-tous,.tr-langus{animation:tr-arvtous 1.3s ease-out}
.tr-langus{animation-name:tr-arvlangus}
@keyframes tr-arvtous{0%,45%{color:#9be58a;text-shadow:0 0 10px rgba(120,220,100,.8)}}
@keyframes tr-arvlangus{0%,45%{color:#ff9078;text-shadow:0 0 10px rgba(230,80,50,.8)}}

/* ---------- Esemekaart ---------- */
.tr-kaart{position:relative;display:flex;flex-direction:column;width:100%;color:var(--linane);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 17%,rgba(17,12,10,.97)) 0,rgba(17,12,10,.97) 118px),var(--p-riie);border:7px solid transparent;border-image:var(--p-aaris) 14/8px round;background-clip:padding-box;box-shadow:0 0 0 1px #000,0 0 26px -4px var(--c),0 12px 34px #000}
.tr-kaart.h5{border-image:var(--p-raam-taevas) 62/20px round}
.tr-kaart .tr-kaardisisu{padding:10px 12px 12px;display:flex;flex-direction:column;gap:5px}
.tr-kaart .tr-kaardisisu>*{flex:none}
.tr-kaart .tr-kaardisisu.pikk{-webkit-mask:linear-gradient(#000 calc(100% - 34px),transparent);mask:linear-gradient(#000 calc(100% - 34px),transparent);padding-bottom:30px}
.tr-kaart .r.erivagi,.tr-kaart .r.needus,.tr-kaart .tr-vordlus,.tr-kaart .tr-vooriba,.tr-kaart .tr-pesad{margin-block:3px}
.tr-kaardipea{display:flex;gap:12px;align-items:center;min-height:72px}
.tr-kaardipea .tr-nisk{position:relative;flex:none;width:72px;height:88px;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--c) 40%,transparent),transparent 72%)}
.tr-kaardipea .tr-nisk canvas{width:72px;height:88px;object-fit:contain}
.tr-kaardipea h3{font:600 24px/1.02 var(--f-pealk);color:var(--c);text-shadow:0 1px 2px #000,0 0 14px color-mix(in srgb,var(--c) 45%,transparent);text-wrap:balance;overflow-wrap:break-word;hyphens:auto}
.tr-kaardipea p{font:500 15px/1.25 var(--f-sans);color:var(--linane2);margin-top:3px}
.tr-kaart .tr-vooriba{height:7px;margin:0 -12px;background:var(--b,var(--p-voo-must)) 50% 0/auto 7px}
.tr-kaart .r{font:500 16px/1.28 var(--f-sans)}
.tr-kaart .r.arv{color:#fff}
.tr-kaart .tr-suurarv{display:flex;align-items:baseline;gap:7px;font:500 15px/1.1 var(--f-sans);color:var(--linane2)}
.tr-kaart .tr-suurarv b{font:800 27px/1 var(--f-sans);color:#fff;font-variant-numeric:lining-nums}
.tr-kaart .r.kiri{position:relative;padding-left:18px;color:#a9c9ff}
.tr-kaart .r.kiri::before{content:'';position:absolute;left:3px;top:.42em;width:7px;height:7px;transform:rotate(45deg);background:currentColor;box-shadow:inset 0 0 0 2px rgba(0,0,0,.35)}
.tr-kaart .r.erivagi{padding:8px 10px;color:#ffd9a8;background:linear-gradient(90deg,rgba(255,150,70,.2),rgba(255,150,70,.05));border-left:3px solid var(--huum2);font-weight:500}
.tr-kaart .r.needus{padding:7px 10px;color:#ffa494;background:rgba(150,30,20,.24);border-left:3px solid #c0452f}
.tr-kaart .r.side{color:#e6c5ff}
.tr-kaart .r.komplekt{color:#8fe0b0}
.tr-kaart .r.lugu{font:italic 400 16.5px/1.36 var(--f-tekst);color:#d9c7a2}
.tr-kaart .r.hind{color:#ffe0a0}
.tr-kaart .r.hall{color:#988c79}
.tr-malu{display:flex;flex-direction:column;gap:7px}
.tr-malu .osa{position:relative;padding-left:27px}
.tr-malu .osa::before{content:'';position:absolute;left:5px;top:4px;width:12px;height:12px;transform:rotate(45deg);border:2px solid #8a7a5c;background:#1c1510}
.tr-malu .osa.lahti::before{background:var(--huum2);border-color:#ffe0b0;box-shadow:0 0 9px var(--huum)}
.tr-malu .osa+.osa::after{content:'';position:absolute;left:12px;top:-11px;height:10px;width:2px;background:#6b5b44}
.tr-malu .osa q{display:block;quotes:none;font:italic 400 16.5px/1.34 var(--f-tekst);color:#ecd9b2}
.tr-malu .osa small{display:block;font:500 15px/1.25 var(--f-sans);color:#ffc98c}
.tr-malu .osa.kinni small{color:var(--linane2)}
.tr-kude{position:relative;height:9px;background:#0b0806 var(--p-voo-must) 0 0/auto 9px;box-shadow:0 0 0 1px #000,0 0 0 2px #4b4030;overflow:hidden}
.tr-kude i{position:absolute;left:0;top:0;bottom:0;background:var(--p-voo-huum) 0 0/auto 9px}
.tr-kude.kuld i{background-image:var(--p-voo-kuld)}
.tr-vordlus{display:flex;flex-direction:column;gap:2px;padding:8px 10px;background:rgba(0,0,0,.34);box-shadow:inset 0 0 0 1px rgba(255,235,200,.09)}
.tr-vordlus h4{font:500 14.5px/1.2 var(--f-sans);color:var(--linane2)}
.tr-vordlus div{display:flex;justify-content:space-between;gap:10px;font:500 16px/1.25 var(--f-sans)}
.tr-vordlus b{font-weight:800;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}
.tr-pesad{display:flex;gap:8px;flex-wrap:wrap}
.tr-pesad>span{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:var(--p-margipesa,none) 50%/100% 100% no-repeat,radial-gradient(circle at 40% 34%,#2c231b,#0f0b08);box-shadow:inset 0 2px 5px #000,0 0 0 2px #6b6660;color:#5d5243}
.tr-pesad>span.on{background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a);color:#2a1608}
.tr-pesad .tr-mark{width:21px;height:21px}
.tr-pesad{align-items:center}
.tr-pesad small{font:500 15px/1.2 var(--f-sans);color:#8d8574}
.tr-kaardikiht{z-index:40;display:flex;align-items:flex-end;justify-content:center;padding:8px;background:rgba(6,4,3,.6);animation:tr-ilmu .15s}
.tr-kaardikiht .tr-leht2{display:flex;flex-direction:column;gap:8px;width:min(100%,430px);max-height:100%;animation:tr-tous .22s cubic-bezier(.2,.9,.3,1)}
.tr-kaardikiht .tr-kaart{min-height:0;flex:0 1 auto}
.tr-kaardikiht .tr-kaardisisu{overflow:hidden auto;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-kaardikiht .tr-nupud{flex:none}
@keyframes tr-tous{from{transform:translateY(40px);opacity:0}}
.tr.madal .tr-kaardikiht .tr-leht2{flex-direction:row;width:min(100%,640px);align-items:stretch}
.tr.madal .tr-kaardikiht .tr-nupud{flex:0 0 190px;flex-direction:column;flex-wrap:nowrap;justify-content:flex-end}
.tr.madal .tr-kaardikiht .tr-nupud .tr-nupp{flex:0 1 auto}
/* telefoni klaviatuur katab alumise poole: kirjutamise ajaks läheb kaart üles */
.tr.puude .tr-kaardikiht:has(input:focus){align-items:flex-start}
.tr-vihik{position:absolute;z-index:45;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
.tr-vihik .tr-kaart{width:328px}
.tr-vihik .tr-kaart.lai{width:432px}
.tr-vihik .tr-kaart .tr-silt2{position:absolute;left:8px;top:-9px;padding:2px 9px;font:700 14px/1.1 var(--f-sans);background:#1c1510;border:1px solid #6b5b44;color:var(--linane2)}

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

/* ---------- Leht ja oskused ---------- */
.tr-leht-pea{display:flex;gap:12px;align-items:center}
.tr-leht-pea canvas{flex:none;width:92px;height:92px;image-rendering:auto;box-shadow:0 0 0 2px #0a0705,0 0 0 4px #4b4640,0 3px 10px #000}
.tr-leht-pea h3{font:600 30px/1 var(--f-pealk);color:#fbeed6;overflow-wrap:anywhere}
.tr-leht-pea p{color:var(--linane2);font-size:16px;margin:3px 0 6px}
.tr-om{display:grid;grid-template-columns:1fr auto 46px;align-items:center;gap:4px 10px;padding:4px 4px 4px 12px;min-height:54px}
.tr-om b{font:800 24px/1 var(--f-sans);min-width:2ch;text-align:right;font-variant-numeric:lining-nums tabular-nums}
.tr-om span{font:700 17px/1.1 var(--f-sans)}
.tr-om small{display:block;font:500 14.5px/1.2 var(--f-sans);color:var(--linane2)}
.tr-naitaja{display:grid;grid-template-columns:1fr auto;gap:0 12px;width:100%;min-height:44px;align-items:center;padding:5px 12px;border-bottom:1px solid rgba(255,235,200,.09)!important}
.tr-naitaja b{font:800 17px/1.15 var(--f-sans);text-align:right;font-variant-numeric:lining-nums}
.tr-naitaja small{grid-column:1/-1;font:500 15px/1.3 var(--f-sans);color:var(--linane2);padding:2px 0 5px}
.tr-ryhmad{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.tr.lai .tr-ryhmad{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
.tr-ryhm h4{margin:0 0 5px}
.tr-punkte{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;font:700 16px/1.1 var(--f-sans);color:#ffe2b0;background:rgba(255,106,53,.16);box-shadow:inset 0 0 0 1px rgba(255,140,80,.5)}
.tr-harud{display:flex;gap:6px;margin-bottom:8px}
.tr-harud button{flex:1 1 0;min-width:0;min-height:46px;border:6px solid transparent;border-image:var(--p-vaht) 22 fill/8px stretch;background:#3d2a1c padding-box;font:600 19px/1 var(--f-pealk);text-align:center;color:#dcc7a4}
.tr-harud button[aria-selected=true]{border-image-source:var(--p-vaht-sees);background-color:#6c4829;color:#1d0f05}
.tr-puu{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 6px;padding:14px 8px;justify-items:center}
.tr-puu svg.jooned{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.tr-oskus{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;max-width:112px;min-height:86px;text-align:center}
.tr-oskus .pilt{position:relative;width:60px;height:60px}
.tr-oskus .pilt .in{position:absolute;inset:7%;border-radius:50%;overflow:hidden;background:#17110d;box-shadow:inset 0 0 8px #000}
.tr-oskus .pilt .in canvas{width:100%;height:100%}
.tr-oskus .pilt::after{content:'';position:absolute;inset:0;background:var(--p-oskusrong) center/100% 100%}
.tr-oskus.passiivne .pilt .in{border-radius:0;transform:rotate(45deg) scale(.76)}
.tr-oskus.passiivne .pilt .in canvas{transform:rotate(-45deg) scale(1.42)}
.tr-oskus.passiivne .pilt::after{background:none;inset:12%;transform:rotate(45deg);border:4px solid #55565c;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #000}
.tr-oskus .aste{position:absolute;right:-7px;bottom:-5px;z-index:2;min-width:25px;height:22px;padding:0 4px;display:grid;place-items:center;font:800 15px/1 var(--f-sans);background:#1a130e;border:1.5px solid #8c8a86;color:#fff}
.tr-oskus span{font:500 14.5px/1.08 var(--f-sans);color:var(--linane)}
.tr-oskus>span{background:rgba(20,13,9,.78);border-radius:3px;padding:1px 3px;margin:-1px -3px}
.tr-oskus.lukus .in{filter:grayscale(1) brightness(.42)}
.tr-oskus.lukus span{color:var(--linane3)}
.tr-oskus.saab .pilt{filter:drop-shadow(0 0 7px rgba(255,180,90,.85))}
.tr-oskus[aria-pressed=true] .pilt{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 10px var(--kask))}
.tr-oskus[aria-pressed=true] span{color:#fff;font-weight:700}
.tr-oskuseinfo{padding:12px 14px}
.tr-oskuseinfo h3{font:600 25px/1.02 var(--f-pealk);color:#fbeed6}
.tr-oskuseinfo p{margin-top:5px}
.tr-oskuseinfo .jargmine{padding:7px 10px;margin-top:8px;background:rgba(143,206,126,.1);border-left:3px solid #6d9c5e;color:#cfe9c2}
.tr-pesad6{display:flex;gap:7px}
.tr-pesad6 button{position:relative;width:48px;height:48px;flex:none}
@media(max-width:349px){.tr-pesad6{gap:0;justify-content:space-between;padding-right:6px}.tr-pesad6 button{width:44px;height:44px}}
.tr-pesad6 button .in{position:absolute;inset:3px;border-radius:50%;overflow:hidden;background:#17110d}
.tr-pesad6 button .in canvas{width:100%;height:100%}
.tr-pesad6 button::after{content:'';position:absolute;inset:0;background:var(--p-oskusrong) center/100% 100%}
.tr-pesad6 button i{position:absolute;z-index:2;right:-2px;bottom:-2px;font:700 14px/1 var(--f-sans);font-style:normal;padding:2px 4px;background:#17120e;border:1px solid #6b5b44;color:var(--linane2)}
.tr-pesad6 button.on::before{content:'';position:absolute;inset:-4px;border-radius:50%;box-shadow:0 0 0 2px var(--kask),0 0 14px var(--kask)}

/* ---------- Raamat ---------- */
.tr-raamat{--pl:22px;position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;animation:tr-ava .22s}
.tr-raamat .tr-kaaned{position:absolute;inset:0;background:linear-gradient(rgba(20,8,4,.4),rgba(20,8,4,.55)),var(--p-nahk) 0 0/170px;border:9px solid transparent;border-image:var(--p-aaris) 14/8px round;background-clip:padding-box;box-shadow:0 12px 60px #000}
.tr-raamat .tr-lehed{position:relative;flex:1;min-height:0;margin:10px 12px 0;color:var(--tint);background:linear-gradient(90deg,rgba(80,45,15,.42),transparent 5%,transparent 95%,rgba(80,45,15,.42)),var(--p-parg) 0 0/340px;box-shadow:inset 0 0 40px rgba(110,66,22,.55),0 0 0 1px #3a2412,0 4px 14px #000;display:flex;flex-direction:column}
.tr-raamat .tr-lehepea{flex:none;display:flex;align-items:center;gap:6px;padding:8px 6px 4px var(--pl)}
.tr-raamat .tr-lehepea h2{flex:1;min-width:0;font:600 27px/1 var(--f-pealk);color:var(--madart)}
.tr-raamat .tr-voog{flex:1;min-height:0;position:relative;overflow:hidden;margin:2px var(--pl) 0;touch-action:pan-y}
.tr-raamat .tr-tykk{height:100%;column-gap:calc(var(--pl)*2);column-fill:auto;font:400 calc(17.5px*var(--ts))/1.42 var(--f-tekst);transition:transform .32s cubic-bezier(.3,.7,.2,1);user-select:text;-webkit-user-select:text}
.tr-raamat .tr-jalus{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 8px 6px;color:var(--tint2);font:500 15px/1 var(--f-tekst)}
.tr .tr-raamat .tr-keera{width:52px;height:44px;display:grid;place-items:center;color:var(--madart)}
.tr .tr-raamat .tr-keera[aria-disabled=true]{opacity:.25}
.tr-raamat .tr-jarj{flex:none;display:flex;gap:3px;padding:0 10px 8px;position:relative}
.tr-raamat .tr-jarj button{position:relative;flex:1 1 0;min-width:0;min-height:46px;margin-top:-1px;padding:0 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:500 14px/1 var(--f-sans);color:#f3e2c2;background:linear-gradient(#6d2b1f,#4b1a12);box-shadow:inset 0 0 0 1px rgba(255,220,170,.22),0 3px 5px rgba(0,0,0,.6);text-shadow:0 1px 1px #000}
.tr-raamat .tr-jarj button:nth-child(even){background:linear-gradient(#3b4f6d,#26364d)}
.tr-raamat .tr-jarj button[aria-selected=true]{background:var(--p-parg) 0 0/340px;color:var(--tint);text-shadow:none;font-weight:800;box-shadow:inset 0 -3px 0 var(--madar),0 3px 5px rgba(0,0,0,.6)}
.tr-raamat .tr-jarj .tr-i{width:20px;height:20px}
.tr-tykk h3{font:600 1.42em/1.08 var(--f-pealk);color:var(--madart);margin:0 0 .3em;break-after:avoid;break-inside:avoid}
.tr-tykk h4{font:700 1.02em/1.2 var(--f-tekst);margin:.7em 0 .15em;break-after:avoid}
.tr-tykk h4 small{display:block;font:italic 500 .92em/1.2 var(--f-tekst);color:#7a4a2a}
.tr-raamat .tr-lknr{flex:1;display:flex;justify-content:center}
.tr-raamat .tr-lknr i{flex:1;font-style:normal;text-align:center}
.tr-tykk p{margin:0 0 .6em;orphans:2;widows:2;hyphens:auto}
.tr-tykk p.algus::first-letter{font:700 3.1em/.74 var(--f-pealk);float:left;color:var(--madart);padding:.09em .1em 0 0}
.tr-tykk .kiri{font-style:italic}
.tr-tykk .raiutud{letter-spacing:.045em;font-size:.93em;font-weight:500;color:#3d2411;padding-left:.9em;border-left:3px solid rgba(138,42,28,.42)}
.tr-tykk .nimekiri{display:flex;gap:5px;flex-wrap:wrap;margin:.2em 0 .7em}
.tr-tykk .nimekiri span{width:1.5em;height:1.75em;display:grid;place-items:center;font:700 1.35em/1 var(--f-pealk);color:var(--madart);border-bottom:3px solid var(--madart);background:rgba(255,250,235,.3)}
.tr-tykk .nimekiri .puudu{border-bottom-style:dotted;border-bottom-color:rgba(138,42,28,.5);background:none}
.tr-tykk .margisuur{float:right;margin:2px 0 6px 14px;width:92px;height:92px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 32%,#c9a26b,#8d6438);box-shadow:inset 0 0 0 3px #6a4624,0 2px 6px rgba(60,30,8,.5);color:#2a1608}
.tr-tykk .margisuur .tr-mark{width:58px;height:58px}
.tr-kirjaleht{position:absolute;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 24px));max-height:calc(100% - 28px);display:flex;flex-direction:column;padding:22px 24px 14px;color:var(--tint);background:radial-gradient(ellipse at center,transparent 55%,rgba(96,56,18,.55)),var(--p-parg) 0 0/340px;box-shadow:0 14px 60px #000,0 0 0 1px #3a2412;animation:tr-kirialla .28s cubic-bezier(.2,.9,.3,1)}
.tr.rebitud .tr-kirjaleht{padding:30px 28px 20px;background:none;box-shadow:none}
.tr.rebitud .tr-kirjaleht::before{content:'';position:absolute;z-index:-1;inset:-6px -9px -8px;background:var(--p-pargament) center/100% 100%;filter:drop-shadow(0 10px 20px #000)}
.tr-kirjaleht h2{font:600 30px/1.02 var(--f-pealk);color:var(--madart);margin-bottom:10px;padding-bottom:12px;background:var(--p-voo-madar) 0 100%/auto 8px repeat-x}
.tr-kirjaleht .tr-tykk{font:400 calc(18.5px*var(--ts))/1.42 var(--f-tekst)}
@keyframes tr-kirialla{from{opacity:0;transform:translate(-50%,-46%) rotate(-1.2deg)}}
.tr-tykk .hall{color:#7a5c3c}
.tr-tykk .murtud{break-before:column}
.tr-tykk hr{border:0;height:9px;margin:.7em 0;background:var(--p-voo-madar) 50% 0/auto 9px;opacity:.82;break-inside:avoid}
.tr-tykk .kaust{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:4px 6px 4px 2px;border-bottom:1px solid rgba(90,50,20,.28);break-inside:avoid;font:500 1em/1.18 var(--f-tekst);color:var(--tint);text-align:left}
.tr-tykk .kaust .tr-i,.tr-tykk .kaust .tr-mark{color:var(--madart);width:26px;height:26px}
.tr-tykk .kaust small{display:block;font:500 .86em/1.2 var(--f-sans);color:#6d5033}
.tr-tykk .kaust b{font-weight:700}
.tr-tykk .kaust.tundmatu{color:#8b6c49}
.tr-tykk .kaust canvas{width:38px;height:44px;object-fit:contain;flex:none}
.tr-tykk .kaust>span{flex:1;min-width:0}
.tr-tykk .linnuke{color:#4c6b2a;font-weight:700}
.tr-tykk .portree{float:right;margin:0 0 6px 12px;width:104px;height:104px;border:1px solid #6d4a28;background:radial-gradient(circle at 50% 42%,rgba(120,80,40,.12),rgba(80,45,15,.45));break-inside:avoid}
.tr-tykk .portree canvas{width:100%;height:100%;filter:sepia(.5) saturate(.8) brightness(1.18) contrast(1.08);mix-blend-mode:multiply}
.tr-tykk .margid{display:flex;flex-wrap:wrap;gap:6px 14px;margin:.4em 0 .7em}
.tr-tykk .tr-kude{margin:.25em 0 .5em}
.tr.lai .tr-raamat{--pl:38px;inset:auto;left:50%;top:50%;width:min(1080px,calc(100% - 32px));height:min(720px,calc(100% - 24px));transform:translate(-50%,-50%);animation-name:tr-ilmu}
.tr.lai .tr-raamat .tr-lehed{margin:14px 18px 0;background:linear-gradient(90deg,rgba(80,45,15,.4),transparent 4%,transparent 43%,rgba(60,32,10,.38) 49.6%,rgba(30,14,4,.72) 50%,rgba(60,32,10,.38) 50.4%,transparent 57%,transparent 96%,rgba(80,45,15,.4)),var(--p-parg) 0 0/340px}
.tr.lai .tr-raamat .tr-jarj button{flex-direction:row;gap:7px;font-size:16px}
.tr.madal .tr-raamat{--pl:24px;padding-left:62px}
.tr.madal .tr-raamat .tr-lehed{margin:8px 10px 8px 2px;background:linear-gradient(90deg,rgba(80,45,15,.4),transparent 4%,transparent 44%,rgba(60,32,10,.34) 49.6%,rgba(30,14,4,.6) 50%,rgba(60,32,10,.34) 50.4%,transparent 56%,transparent 96%,rgba(80,45,15,.4)),var(--p-parg) 0 0/340px}
.tr.madal .tr-raamat .tr-lehepea{padding-top:3px;padding-bottom:0}
.tr.madal .tr-raamat .tr-jalus{padding:0 8px}
.tr.madal .tr-raamat .tr-jalus .tr-keera{height:44px;margin-top:-4px}
.tr.madal .tr-raamat .tr-jarj{position:absolute;left:8px;top:8px;bottom:8px;width:56px;flex-direction:column;padding:0}
.tr.madal .tr-raamat .tr-jarj button{min-height:44px;margin:0}

/* ---------- Kaart ---------- */
.tr-kaardid{position:relative;height:100%;overflow:hidden;background:#0d0a08;box-shadow:inset 0 0 0 2px #0a0705,inset 0 0 0 4px #4b4640}
.tr-saar{position:absolute;inset:0;touch-action:none}
.tr-ilmakaart{overflow:hidden;background:#22323f;cursor:grab}
.tr-ilmakaart:active{cursor:grabbing}
.tr-ilm{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.tr-ilm .pilt,.tr-ilm .udu,.tr-ilm .ilmajoon{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;-webkit-user-select:none;user-select:none}
.tr-ilm .pilt{-webkit-mask:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 5%,#000 95%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 5%,#000 95%,transparent);mask-composite:intersect}
.tr-ilm .ilmajoon svg{display:block;overflow:visible}
.tr-ilm path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}
.tr-ilm .teed .all{stroke:rgba(16,10,6,.62);stroke-width:5.5px}
.tr-ilm .teed .kaidud{stroke:#f3e2b8;stroke-width:2.4px;stroke-dasharray:9 6}
.tr-ilm .teed .teada{stroke:#cbd3d8;stroke-width:2.2px;stroke-dasharray:1 7}
.tr-ilm .teed .kuld{stroke:#ffce45;stroke-width:3.4px;stroke-dasharray:10 8;animation:trtee 1.1s linear infinite}
@keyframes trtee{to{stroke-dashoffset:-18}}
.tr-ilm .roos circle{fill:none;stroke:#d9c79a;stroke-width:3;opacity:.55}
.tr-ilm .roos path{stroke:#1b1209;stroke-width:1px}
.tr-ilm .roos .t{fill:#33291c}
.tr-ilm .roos .h{fill:#e8d6a8}
.tr-ilm .roos text{font:600 46px var(--f-pealk);fill:#e8d6a8;text-anchor:middle}
.tr-ilm text.nimi{font:700 118px var(--f-pealk);fill:#f0dfb4;text-anchor:end;paint-order:stroke;stroke:rgba(10,14,18,.55);stroke-width:10px}
.tr-ilm text.aasta{font:italic 400 44px var(--f-tekst);fill:#cfc09a;text-anchor:end}
.tr-kohad{position:absolute;inset:0;pointer-events:none}
.tr-koht{position:absolute;left:0;top:0;will-change:transform}
.tr-kmark{display:inline-block;line-height:0}
.tr-kmark svg{width:18px;height:18px;overflow:visible;filter:drop-shadow(0 1px 2px rgba(0,0,0,.75))}
.tr-kmark.teekivi svg,.tr-kmark.kustunud svg{width:17px;height:20px}
.tr-kmark.siin svg{width:26px;height:34px}
.tr-kmark.pea svg,.tr-kmark.korval svg{width:26px;height:26px}
.tr-kmark.kaidud svg,.tr-kmark.teada svg{width:15px;height:15px}
.tr-koht>.tr-kmark{position:absolute;left:0;top:0;transform:translate(-50%,-50%)}
.tr-koht .ots{position:absolute;left:0;top:0;display:flex;align-items:flex-end;gap:1px}
.tr-koht .ots .siin,.tr-koht .ots .pea,.tr-koht .ots .korval{animation:trhyppa 1.5s ease-in-out infinite}
@keyframes trhyppa{50%{transform:translateY(-4px)}}
.tr-koht .silt{position:absolute;left:0;top:0;display:flex;align-items:baseline;gap:6px;white-space:nowrap;padding:2px 8px 3px;background:linear-gradient(#f3e3ba,#dfc78f);color:#241304;border:1px solid #6b4a22;border-radius:3px;box-shadow:0 1px 0 #fff4d4 inset,0 2px 5px rgba(0,0,0,.55);font:600 18px/1.15 var(--f-pealk)}
.tr-koht .silt b{font-weight:600}
.tr-koht .silt small{font:700 14px/1 var(--f-sans);color:#6d4d23}
.tr-koht .silt small.raske{color:#ff9d84}
.tr-koht.lisa .silt{font-size:16px;padding:1px 7px 2px}
.tr-koht.s1 .silt{background:rgba(24,31,38,.9);color:#dfe5ea;border-color:#7b8791;box-shadow:0 2px 5px rgba(0,0,0,.5)}
.tr-koht.s1 .silt small{color:#b4c0ca}
.tr-koht.siin .silt{background:linear-gradient(#c8452c,#9c2c1a);color:#fff3da;border-color:#4b0f06;box-shadow:0 1px 0 rgba(255,220,190,.45) inset,0 2px 6px rgba(0,0,0,.6)}
.tr-koht.siin .silt small{color:#ffd8b8}
.tr-koht.valitud .silt{outline:2px solid #ffce45;outline-offset:1px}
.tr-koht.valitud{z-index:3}
.tr-koht.siin{z-index:2}
.tr-koht.vait .silt{visibility:hidden}
.tr-kaardiaar{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 2px #0a0705,inset 0 0 0 4px #4b4640,inset 0 0 60px 10px rgba(4,8,12,.6)}
.tr-kaardioote{position:absolute;inset:0;display:grid;place-items:center;font:600 22px var(--f-pealk);color:#cbbd97;background:#16222c}
.tr-kaardinupud{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:7px;z-index:4}
.tr-kaardinupud button{width:44px;height:44px;display:grid;place-items:center;background:rgba(24,18,13,.9);border:1px solid #8a7550;border-radius:5px;color:#f0dfb4;box-shadow:0 2px 6px rgba(0,0,0,.5);font:700 21px/1 var(--f-sans);cursor:pointer}
.tr-kaardinupud button:active{background:#5a3c20}
.tr-kaardinupud svg{width:22px;height:22px}
.tr-ilmakaart.laeb .tr-kohad,.tr-ilmakaart.laeb .tr-kaardinupud{visibility:hidden}
.tr-kaidudarv{position:absolute;left:12px;top:12px;z-index:4;padding:4px 10px 5px;background:rgba(24,18,13,.86);border:1px solid #6b5b3c;border-radius:4px;font:500 15px/1.2 var(--f-sans);color:#d9c9a2;pointer-events:none}
.tr-kaidudarv b{color:#fff0c8;font-weight:800;font-variant-numeric:lining-nums}
.tr-kseletus{position:absolute;left:12px;bottom:12px;z-index:4;display:grid;gap:5px;padding:9px 13px 10px;background:rgba(20,15,11,.9);border:1px solid #6b5b3c;border-radius:4px;font:500 15px/1.2 var(--f-sans);color:#e6d8b6;pointer-events:none}
.tr-kseletus>div{display:flex;align-items:center;gap:9px}
.tr-kseletus .tr-kmark{width:24px;text-align:center;flex:none}
.tr-kseletus .tr-kmark.siin svg{width:16px;height:21px}
.tr-kseletus .tr-kmark.pea svg,.tr-kseletus .tr-kmark.korval svg{width:19px;height:19px}
.tr-kseletus i.tee{width:24px;height:0;border-top:3px dashed #ffce45;flex:none}
.tr-kohakirjeldus h3{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-bottom:3px}
.tr-kmarge{padding:2px 8px 3px;border-radius:3px;font:700 14px/1.15 var(--f-sans);background:#3a3127;color:#e3d3ab}
.tr-kmarge.siin{background:#a8331e;color:#fff0d8}
.tr-kmarge.rahu{background:#33482a;color:#cfe8b6}
.tr-kmarge.raske{background:#5c1c12;color:#ffc2ae}
.tr-koharida p.tr-kohasiht{display:flex;gap:7px;align-items:flex-start;margin-top:3px;color:#f0dfb4}
.tr-kohasiht .tr-kmark svg{width:17px;height:17px}
.tr-koharida p.tr-kohavihje{flex:0 1 190px;font-size:15px;text-align:right;color:#c9b88f}
.tr.pysti .tr-koharida{flex-wrap:wrap}
.tr.pysti .tr-koharida .tr-kohakirjeldus{flex:1 1 100%}
.tr.pysti .tr-koharida p.tr-kohavihje{flex:1 1 100%;text-align:left}
.tr.madal .tr-koharida p.tr-kohavihje{text-align:left;flex:none}
.tr-harud.paises{flex:none;gap:4px;margin-right:4px}
.tr-harud.paises button{flex:none;min-height:44px;padding:0 13px;font-size:18px}
.tr-pais.kitsas h2{display:none}
.tr.pysti .tr-harud.paises button{padding:0 7px;font-size:17px}
.tr-kaartkeha{display:flex;flex-direction:column;height:100%;gap:8px}
.tr-kaartkeha .tr-kaardid{flex:1;min-height:0}
.tr-koharida{display:flex;align-items:center;gap:10px;min-height:56px}
.tr-koharida div{flex:1;min-width:0}
.tr-koharida h3{font:600 22px/1.05 var(--f-pealk);color:#fbeed6}
.tr-koharida p{font:500 15px/1.22 var(--f-sans);color:var(--linane2)}

/* ---------- Dialoog ---------- */
.tr-dialoog{position:absolute;z-index:20;left:0;right:0;bottom:0;display:flex;flex-direction:column;justify-content:flex-end;top:0;padding:8px;background:linear-gradient(transparent 26%,rgba(6,4,3,.82) 78%)}
.tr-dialoog .tr-kast{position:relative;width:min(100%,760px);max-height:100%;margin:0 auto;display:flex;flex-direction:column;background:linear-gradient(rgba(10,7,5,.55),rgba(10,7,5,.75)),var(--p-puit) 0 0/192px;border:10px solid transparent;border-image:var(--p-raam) 62/27px round;background-clip:padding-box;box-shadow:0 8px 40px #000}
.tr-dialoog .tr-raagib{display:flex;gap:14px;align-items:flex-start;padding:12px 14px 6px}
.tr-portree{position:relative;flex:none;width:112px;height:126px;border:7px solid transparent;border-image:var(--p-aaris) 14/8px round;background:radial-gradient(circle at 50% 36%,#4c4034,#17110d 78%);background-clip:padding-box;overflow:hidden}
.tr-portree canvas{position:absolute;left:50%;bottom:0;transform:translateX(-50%);max-width:none}
.tr.lai .tr-portree{width:158px;height:172px}
.tr.kitsas .tr-portree{width:92px;height:106px}
.tr-dialoog h3{font:600 24px/1 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr-dialoog h3 small{font:500 15px/1 var(--f-sans);color:var(--linane2);margin-left:.4em}
.tr-dialoog .tr-jutt{font:400 calc(18.5px*var(--ts))/1.38 var(--f-tekst);margin-top:6px;min-height:4.14em}
.tr-dialoog .tr-jutt i{color:#ffd9a8}
.tr-valikud{display:flex;flex-direction:column;gap:6px;padding:4px 10px 10px;overflow:hidden auto;touch-action:pan-y}
.tr-valikud button.valik{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:7px 12px;font:500 17px/1.2 var(--f-tekst);color:#ffe9c8;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1px rgba(200,170,110,.34)}
.tr-valikud button.valik::before{content:'';flex:none;width:9px;height:9px;transform:rotate(45deg);background:var(--madar);box-shadow:0 0 0 2px rgba(0,0,0,.5)}
.tr-valikud button.valik.eri::before{background:var(--kask)}
.tr-valikud button.valik:active,.tr-valikud button.valik:hover{background:rgba(168,54,42,.32);color:#fff}
.tr-valikud .jargmine{align-self:flex-end}

/* ---------- Sepp, pood, Ell ---------- */
.tr-kaks{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;justify-items:center;align-content:start;height:100%}
.tr.lai .tr-kaks,.tr.madal .tr-kaks{grid-template-columns:minmax(0,1fr) auto}
.tr-lava{position:relative;display:block;flex:none;width:100%;padding:0;overflow:hidden;cursor:pointer;background:radial-gradient(ellipse 46% 60% at 50% 82%,rgba(226,156,84,.36),rgba(92,56,28,.22) 55%,transparent),rgba(8,6,5,.46);box-shadow:inset 0 0 0 1px rgba(200,170,110,.24)}
.tr-lava::before{content:'';position:absolute;left:50%;bottom:4%;width:42%;height:17%;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(0,0,0,.62),transparent)}
.tr-lava canvas{position:absolute;inset:0;width:100%;height:100%;filter:brightness(1.2) contrast(1.03)}
.tr-lava.tyhi canvas{opacity:0}
.tr-lava[hidden]{display:none}
.tr-toolaud{width:100%;min-width:0;display:flex;flex-direction:column;gap:9px}
.tr-ribapais{height:20px;font:600 16px/20px var(--f-pealk);color:var(--linane2);letter-spacing:.02em}
.tr-nukk.riba{margin:0}
.tr-nukk.riba .tr-pesa{border-width:3px}
.tr-nukk .tr-ese{overflow:hidden}
.tr-nukk .tr-ese canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.tr-pesa.esile{box-shadow:0 0 0 2px #ffce45,0 0 14px rgba(255,206,69,.55);z-index:1}
.tr-seppese{position:relative;flex:none;display:flex;gap:12px;align-items:center;padding:8px 12px}
.tr-seppese .koht{flex:none;width:66px;height:76px;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 80%,rgba(255,110,50,.38),transparent 70%);box-shadow:inset 0 0 0 1px rgba(255,190,130,.28)}
.tr-seppese .koht canvas{width:62px;height:72px;object-fit:contain}
.tr-seppese .jutt{flex:1;min-width:0;padding-right:42px}
.tr-seppese h3{font:600 21px/1.08 var(--f-pealk);color:#fbeed6}
.tr-seppese p{font:500 15.5px/1.25 var(--f-sans);color:#e0d0ae;margin-top:1px}
.tr-seppese .varu{margin-top:6px}
.tr-seppese .tr-toor{gap:3px 13px}
.tr-toor.nimedega i.nimi{font-style:normal}
.tr-seppese.napp{gap:9px;padding:6px 9px 7px;align-items:flex-start}
.tr-seppese.napp .koht{width:46px;height:54px}
.tr-seppese.napp .koht canvas{width:44px;height:52px}
.tr-seppese.napp h3{font-size:19px}
.tr-seppese.napp p{font-size:15px;line-height:1.2}
.tr-seppese.napp .varu{margin-top:4px}
.tr-seppese.napp .tr-toor.nimedega{gap:1px 12px}
.tr-seppese.napp .tr-toor.nimedega i.nimi{display:none}
.tr-abi{position:absolute;right:6px;top:6px;width:44px;height:44px;border-radius:50%;background:rgba(10,7,5,.6);border:1px solid #8a7550;color:#f0dfb4;font:800 18px/1 var(--f-sans);cursor:pointer;display:grid;place-items:center;padding:0}
.tr-abi[aria-pressed=true]{background:#8a5a2a}
.tr-seppood{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:6px;padding-right:2px}
.tr-seppood h4{flex:none;font:600 17px/1.1 var(--f-pealk);color:var(--linane2);margin:5px 2px 0}
.tr-seppood h4:first-child{margin-top:0}
.tr-sepptoo{flex:none;background:rgba(0,0,0,.36);box-shadow:inset 0 0 0 1px rgba(200,170,110,.24);border-left:3px solid #b98a45}
.tr-sepptoo.oht{border-left-color:#a8432f}
.tr-sepptoo.kinni{border-left-color:#4d463c;box-shadow:inset 0 0 0 1px rgba(140,128,108,.16)}
.tr-sepptoo.selgitus{border-left-color:#6b5b3c}
.tr-sepptoo.avatud{background:linear-gradient(180deg,rgba(120,78,36,.42),rgba(20,13,9,.5));box-shadow:inset 0 0 0 1px rgba(255,206,69,.55)}
.tr-sepptoo .paa{display:flex;align-items:center;gap:11px;width:100%;min-height:56px;padding:6px 11px 7px 9px;text-align:left;color:inherit}
.tr-sepptoo button.paa{cursor:pointer}
.tr-sepptoo button.paa:hover{background:rgba(255,220,160,.06)}
.tr-sepptoo .ik{flex:none;width:32px;height:32px;display:grid;place-items:center;color:#e8c98a}
.tr-sepptoo .ik .tr-i{width:25px;height:25px}
.tr-sepptoo.oht .ik{color:#ff9a7c}
.tr-sepptoo .tx{flex:1;min-width:0}
.tr-sepptoo .tx b{display:block;font:700 17.5px/1.15 var(--f-sans);color:#fff3da}
.tr-sepptoo .tx small{display:block;font:500 15px/1.22 var(--f-sans);color:#d3c29d;margin-top:1px}
.tr-sepptoo.kinni .ik{opacity:.45}
.tr-sepptoo.kinni .tx b{color:#a99c85}
.tr-sepptoo.kinni .tx small{color:#b7a183}
.tr-hinnad{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;font:700 15.5px/1.15 var(--f-sans);color:#fbeed6}
.tr-hinnad>span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.tr-hinnad .tr-i{width:17px;height:17px}
.tr-hinnad .puudu b{color:#ff8f78}
.tr-hinnad .saad b{color:#a9e08f}
.tr-hinnad .tasuta{color:#a9e08f}
.tr-sepptoo .sisu{display:flex;flex-direction:column;gap:9px;padding:2px 12px 12px 12px}
.tr-seppjutt{font:500 15.5px/1.3 var(--f-sans);color:#e6d6b4}
.tr-seppjutt.vaike{color:#c3b38f;font-size:15px}
.tr-seppjutt.puudu{color:#ff9f8a;font-weight:700}
.tr-muutub{display:flex;flex-direction:column;gap:3px;padding:7px 10px 8px;background:rgba(0,0,0,.34)}
.tr-muutub>div{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 8px;font:500 16px/1.28 var(--f-sans)}
.tr-muutub .mis{color:#c3b38f;min-width:84px}
.tr-muutub .vana{color:#a99c85}
.tr-muutub i{font-style:normal;color:#8fce7e;font-weight:700}
.tr-muutub .uus{color:#a9e08f;font-weight:700}
.tr-omadused,.tr-margid{display:flex;flex-direction:column;gap:5px}
.tr-omadused button{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:7px 12px;text-align:left;font:500 16.5px/1.22 var(--f-sans);color:#b9d3ff;background:rgba(0,0,0,.42);box-shadow:inset 0 0 0 1px rgba(143,180,230,.32);cursor:pointer}
.tr-omadused button i{flex:none;width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 2px #7f9cc6}
.tr-omadused button.all{color:#fff;background:rgba(58,90,134,.45);box-shadow:inset 0 0 0 2px #ffce45}
.tr-omadused button.all i{background:#ffce45;box-shadow:inset 0 0 0 4px #2b3f5e}
.tr-omadused button.kinni{opacity:.5}
.tr-omadused button.vana{color:var(--linane2);box-shadow:inset 0 0 0 1px rgba(200,180,140,.3)}
.tr-omadused button:hover{background:rgba(58,90,134,.35)}
.tr-sepptegu{display:flex;align-items:center;gap:12px}
.tr-sepptegu .tr-nupp{flex:1 1 auto}
.tr-karast{display:flex;flex-direction:column;gap:5px}
.tr-karast>div{display:flex;align-items:center;gap:11px;padding:6px 10px 7px;background:rgba(0,0,0,.34);border-left:4px solid #a9a08c;font:500 15.5px/1.25 var(--f-sans);color:#e0d0ae}
.tr-karast b{flex:none;width:50px;font:800 21px/1 var(--f-sans);color:#d8cfba;font-variant-numeric:lining-nums}
.tr-karast strong{color:#fff3da}
.tr-karast .taevaraud{border-left-color:#ff7354}
.tr-karast .taevaraud b{color:#ff8a6a}
.tr-karast .needus{border-left-color:#b078d8}
.tr-karast .needus b{color:#cf9df0}
.tr-saak{display:flex;flex-wrap:wrap;gap:4px 16px;font:600 16.5px/1.3 var(--f-sans);color:#e6d6b4}
.tr-saak>span{display:inline-flex;align-items:center;gap:5px}
.tr-saak .tr-i{width:19px;height:19px}
.tr-pesad>span.uuspesa{box-shadow:0 0 0 2px #e2b44c;color:#e2b44c}
.tr-pesad.suur{gap:12px}
.tr-pesad.suur button{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 34%,#2c231b,#0f0b08);box-shadow:0 0 0 2px #6b6660;color:#2a1608;cursor:pointer}
.tr-pesad.suur button.on{background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a)}
.tr-pesad.suur button.valitud{box-shadow:0 0 0 3px #ffce45}
.tr-pesad.suur small{flex:1 1 150px}
.tr-margid button{display:flex;align-items:center;gap:11px;width:100%;min-height:48px;padding:6px 12px;text-align:left;font:500 16px/1.25 var(--f-sans);color:#e9d8b4;background:rgba(0,0,0,.42);box-shadow:inset 0 0 0 1px rgba(200,170,110,.3);cursor:pointer}
.tr-margid button:hover{background:rgba(120,84,40,.4)}
.tr-margid .mk{flex:none;color:#c29a63}
.tr-margid .tx{flex:1;min-width:0}
.tr-toor{display:flex;flex-wrap:wrap;gap:4px 14px;font:700 16px/1.2 var(--f-sans)}
.tr-toor span{display:inline-flex;align-items:center;gap:5px}
.tr-toor .tr-i{width:19px;height:19px}
.tr-toor .puudu{color:#ff8f78}
.tr-toor.nimedega{gap:1px 13px;font:500 14.5px/1.3 var(--f-sans);color:#cbb992}
.tr-toor.nimedega b{font-size:16px;color:#fbeed6}
.tr-toor.nimedega .tr-i{width:17px;height:17px}
.tr-kaubad{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:7px;width:100%}
.tr-kaup{display:flex;align-items:center;gap:10px;min-height:64px;width:100%;padding:5px 10px 5px 6px;background:rgba(0,0,0,.36);box-shadow:inset 0 0 0 1px rgba(200,170,110,.22);text-align:left}
.tr-kaup:hover{box-shadow:inset 0 0 0 1px rgba(230,200,140,.6)}
.tr-kaup canvas{width:44px;height:54px;object-fit:contain;flex:none}
.tr-kaup span{flex:1;min-width:0;font:500 16px/1.15 var(--f-sans);color:var(--c,var(--linane));overflow-wrap:break-word}
.tr-kaup small{display:block;font:500 14.5px/1.2 var(--f-sans);color:var(--linane2)}
.tr-kaup em{font:700 16px/1 var(--f-sans);font-style:normal;color:#ffe0a0;white-space:nowrap}
.tr-kaup em.vaene{color:#ff8f78}
.tr-needused{display:grid;gap:9px}
.tr.madal .tr-needused{grid-template-columns:repeat(3,minmax(0,1fr))}
.tr-needus{display:grid;gap:3px;align-content:start;width:100%;padding:12px 16px;text-align:left;background:radial-gradient(120% 140% at 0 0,rgba(92,66,150,.34),rgba(0,0,0,.46) 62%);box-shadow:inset 0 0 0 1px rgba(170,140,240,.36)}
.tr-needus b{font:600 23px/1.05 var(--f-pealk);color:#e6d9ff}
.tr-needus i{font:italic 400 16.5px/1.3 var(--f-tekst);color:var(--linane2)}
.tr-needus span{font:500 16px/1.28 var(--f-sans);margin-top:2px}
.tr-needus .halb{color:#ff8f78}
.tr-needus .hea{color:var(--roh);margin-top:0}
.tr-needus:hover,.tr-needus:active{background:radial-gradient(120% 140% at 0 0,rgba(130,96,210,.5),rgba(20,12,34,.6) 70%);box-shadow:inset 0 0 0 2px rgba(200,176,255,.7)}
.tr-valik3{display:flex;flex-direction:column;gap:7px}
.tr-valik3 button{width:100%;min-height:50px;padding:8px 14px;font:500 17px/1.22 var(--f-sans);color:#b9d3ff;background:rgba(0,0,0,.42);box-shadow:inset 0 0 0 1px rgba(143,180,230,.35)}
.tr-valik3 button:hover,.tr-valik3 button:active{background:rgba(58,90,134,.4);color:#fff}

@keyframes tr-sidev{from{transform:translateX(-90px) rotate(-120deg);opacity:0}}
@keyframes tr-sidep{from{transform:translateX(90px) rotate(120deg);opacity:0}}
/* ---------- Seaded ---------- */
.tr-seaded{display:grid;gap:6px;grid-template-columns:minmax(0,1fr)}
.tr.lai .tr-seaded,.tr.madal .tr-seaded{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 16px}
.tr-seade{display:flex;align-items:center;gap:12px;min-height:54px;width:100%;padding:5px 12px;background:rgba(0,0,0,.3);box-shadow:inset 0 0 0 1px rgba(200,170,110,.16)}
.tr-seade>span{flex:1;min-width:0;font:500 17px/1.18 var(--f-sans)}
.tr-seade small{display:block;font:500 14.5px/1.22 var(--f-sans);color:var(--linane2)}
.tr-lyliti{position:relative;flex:none;width:58px;height:30px;background:#0d0907;box-shadow:inset 0 2px 6px #000,0 0 0 2px #4b4640}
.tr-lyliti::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;background:linear-gradient(135deg,#8c8a86,#3a3a3e);box-shadow:0 1px 3px #000,inset 0 1px 0 rgba(255,255,255,.4);transition:transform .14s}
[aria-checked=true] .tr-lyliti{background:var(--p-voo-kuld) 0 50%/auto 30px,#5c4526}
[aria-checked=true] .tr-lyliti::after{transform:translateX(28px)}
.tr-lyli{flex:none;display:flex;gap:2px}
.tr-lyli button{min-width:52px;min-height:44px;padding:0 9px;text-align:center;font:500 16px/1 var(--f-sans);background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 1px #54462f;color:var(--linane2)}
.tr-lyli button[aria-pressed=true]{background:#7a2a1e;color:#fff;box-shadow:inset 0 0 0 1px #c9694f;font-weight:700}

/* ---------- Täisekraanid ---------- */
.tr-ekraan{z-index:18;display:flex;flex-direction:column;align-items:center;background:#0c0908;overflow:hidden}
.tr-ekraan>.tr-taustpilt{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tr-ekraan .tr-sees{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;min-height:0}
.tr-logo{position:relative;font:700 clamp(62px,min(19vw,24vh),150px)/.95 var(--f-pealk);text-align:center;color:transparent;white-space:nowrap}
.tr-logo canvas{display:block;margin:0 auto}
.tr-motto{font:italic 400 clamp(17px,2.6vmin,22px)/1.3 var(--f-tekst);color:#f0dfc0;text-align:center;text-shadow:0 1px 3px #000,0 0 12px #000;text-wrap:balance}
.tr-kangelased{width:min(100%,460px);display:flex;flex-direction:column;gap:8px}
.tr-kangelane{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:78px;padding:6px 10px 6px 6px;background:linear-gradient(rgba(14,10,7,.66),rgba(14,10,7,.8)),var(--p-puit) 0 0/192px;border:6px solid transparent;border-image:var(--p-aaris) 14/7px round;background-clip:padding-box;text-align:left}
.tr-kangelane:hover{filter:brightness(1.15)}
.tr-kangelane .tr-kirik{flex:none;width:58px;height:58px}
.tr-kangelane .tr-kirik canvas{width:58px;height:58px}
.tr-kangelane h3{font:600 25px/1 var(--f-pealk);color:#fbeed6;overflow-wrap:anywhere}
.tr-kangelane p{font:500 15px/1.22 var(--f-sans);color:var(--linane2);margin-top:3px}
.tr-kangelane>div{flex:1;min-width:0}
.tr-kangelane .karm{color:#ff9d8a}
.tr-reake{display:flex;gap:6px;align-items:stretch}
.tr-reake .tr-nupp{align-self:center}
.tr-konto{display:flex;align-items:center;justify-content:center;gap:9px;margin:1px 0 0;font:500 15px/1.25 var(--f-sans);color:#e6d8ba;text-align:center;text-shadow:0 1px 3px #000,0 0 10px #000}
.tr-helita{min-height:44px;align-self:center;padding:4px 14px;background:none;border:0;cursor:pointer;font:500 15px/1.25 var(--f-sans);color:#e6d8ba;text-shadow:0 1px 3px #000,0 0 10px #000}
.tr-versioon{margin:0;text-align:center;font:400 14px/1.3 var(--f-sans);color:#b8ab8e;text-shadow:0 1px 2px #000,0 0 8px #000}
.tr-helita u{color:#ffd58a;text-underline-offset:3px}
.tr-konto i{flex:none;width:9px;height:9px;border-radius:50%;background:#8c7f68;box-shadow:0 0 0 2px rgba(0,0,0,.55)}
.tr-konto[data-olek=korras] i{background:var(--roh)}
.tr-konto[data-olek=otsin] i{background:var(--kask);animation:tr-konto 1s ease-in-out infinite alternate}
.tr-konto[data-olek=viga] i,.tr-konto[data-olek=tais] i,.tr-konto[data-olek=uuem] i,.tr-konto[data-olek=lahku] i{background:var(--madar2)}
.tr-konto.pikk{justify-content:flex-start;align-items:flex-start;margin:0 0 12px;text-align:left}
.tr-konto.pikk i{margin-top:5px}
.tr-konto small{display:block;margin-top:2px;font:500 14px/1.35 var(--f-sans);color:var(--linane2)}
.tr-konto small:empty{display:none}
@keyframes tr-konto{to{opacity:.3}}
.tr-seisud{display:flex;flex-direction:column;gap:8px;min-width:0}
.tr-seis{min-height:86px;padding:8px 14px}
.tr-kontokaart .tr-tekst{font-size:18px}
.tr.madal .tr-kontokaart>*{flex:1 1 0;min-width:0}
.tr.madal .tr-kontokaart .tr-nupud{align-content:center}
.tr-klassid{display:flex;gap:8px;width:100%}
.tr-klass{position:relative;flex:1 1 0;min-width:0;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:hidden;background:linear-gradient(rgba(14,10,7,.3),rgba(14,10,7,.75)),var(--p-puit) 0 0/192px;border:7px solid transparent;border-image:var(--p-aaris) 14/8px round;background-clip:padding-box;filter:brightness(.62) saturate(.7)}
.tr-klass[aria-pressed=true]{filter:none;box-shadow:0 0 26px -4px var(--huum2)}
.tr-klass>canvas,.tr-klass>.tr-klassipilt{position:absolute!important;left:0;top:0;max-width:none}
.tr-klass span{position:relative;width:100%;padding:16px 0 4px;text-align:center;font:600 24px/1 var(--f-pealk);color:#fbeed6;text-shadow:0 2px 3px #000,0 0 9px #000;background:linear-gradient(transparent,rgba(10,7,5,.85) 60%)}
.tr .tr-sisend{width:100%;min-height:54px;padding:6px 14px;font:600 28px/1.1 var(--f-pealk);color:#fff1d8;text-align:center;background:rgba(0,0,0,.5);border:0;border-bottom:2px solid var(--kask);box-shadow:inset 0 3px 12px #000;user-select:text;-webkit-user-select:text;touch-action:auto;caret-color:var(--huum)}
.tr .tr-sisend::placeholder{color:#8d7c5e}
.tr-laadur{height:26px;width:min(100%,420px);position:relative;overflow:hidden;box-shadow:0 0 0 2px #0a0705,0 0 0 4px #4b4640,0 6px 20px #000;background:#0b0806}
.tr-laadur canvas{position:absolute;left:0;top:0}
.tr-lugu{font:400 clamp(19px,2.9vmin,25px)/1.5 var(--f-tekst);color:#f0e2c8;text-shadow:0 1px 4px #000,0 0 14px #000;text-align:center;text-wrap:pretty;max-width:30em}
.tr-lugu p+p{margin-top:.8em}
.tr-ilmub{animation:tr-ilmub 1.4s both}
@keyframes tr-ilmub{from{opacity:0;filter:blur(6px)}}

@media (prefers-reduced-motion:reduce){.tr *,.tr *::before,.tr *::after{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}}
`;
U.stiil = () => {                                                        // paneb stiili ja fondid lehele ühe korra
  if (document.getElementById('tr-stiil')) return; const s = document.createElement('style'); s.id = 'tr-stiil'; s.textContent = U.CSS; document.head.appendChild(s);
  U.fondid = new Promise(ok => {                                         // lõuendile joonistav kood ootab, kuni fondid on käes (või neid ei tule)
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = U.FONDID; l.onerror = () => ok(false);
    l.onload = () => { try { Promise.all(['600 20px "Grenze Gotisch"', '700 20px "Grenze Gotisch"', '700 16px "Alegreya Sans"', '800 16px "Alegreya Sans"', '500 16px "Alegreya Sans"', '400 18px "Alegreya"'].map(f => document.fonts.load(f, 'Aaõäöü0123!'))).then(() => ok(true), () => ok(false)); } catch (e) { ok(false); } }; document.head.appendChild(l);
  });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
