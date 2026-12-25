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
.tr-sihik .noel path{transition:fill .3s,stroke .3s}
.tr-sihik .h{fill:#fff0b8}
.tr-sihik .v{fill:#f3b43e}
.tr-sihik .j{fill:none;stroke:#7a3f0c;stroke-width:1.1;stroke-linejoin:round}
.tr-yl.korval .tr-sihik .h{fill:#f2f8ff}
.tr-yl.korval .tr-sihik .v{fill:#86b6ee}
.tr-yl.korval .tr-sihik .j{stroke:#1f4678}
.tr-sihik .linnuke path{fill:none;stroke:#ffe9a8;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:32}
.tr-sihik .linnuke .t{stroke:#1a0d04;stroke-width:7.5}
.tr .tr-yl.tehtud .tr-sihik>.noel,.tr .tr-yl.tehtud .tr-sihik>.leek{opacity:0}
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

/* teated */
.tr-teated{z-index:12;pointer-events:none}
.tr-teated>*{position:absolute}
.tr-rida{display:flex;flex-direction:column;align-items:flex-start;gap:5px;transition:top .3s cubic-bezier(.3,.75,.25,1)}
/* sama raam mis ülesande jälgijal */
.tr-teade{position:relative;z-index:0;display:flex;align-items:center;gap:9px;max-width:304px;padding:7px 14px 8px 12px;font:500 15.5px/1.2 var(--f-sans);text-shadow:0 1px 2px #000;animation:tr-sisse .22s}
.tr-teade::before{content:'';position:absolute;inset:0;z-index:-1;border:14px solid transparent;border-image:var(--jr-muukuld) 56 fill/14px stretch;border-radius:9px;box-shadow:0 3px 9px rgba(0,0,0,.45)}
.tr-teade.ei::before{border-image-source:var(--jr-puna)}
.tr-teade span,.tr-teade i{text-wrap:pretty}
.tr-teade .leek{flex:none;width:18px;height:23px}
.tr-teade .leek svg{display:block;width:18px;height:23px}
.tr-teade.lahkub{opacity:0;transform:translateX(-14px);transition:.3s}
.tr-teade canvas{width:30px;height:30px;object-fit:contain}
.tr-teade b{color:var(--c,var(--linane));font-weight:700}
.tr-teade.koht{display:block;max-width:min(290px,calc(100vw - 84px));padding:8px 16px 9px 14px}
.tr-teade.koht b{display:block;font:600 19px/1.1 var(--f-pealk);color:#f3dfb4}
.tr-teade.koht i{display:block;font:italic 400 16.5px/1.3 var(--f-tekst);color:#d9caa8;margin-top:2px}
@keyframes tr-sisse{from{opacity:0;transform:translateX(-18px)}}
.tr-loosung{left:0;right:0;top:24%;text-align:center;padding:0 16px;text-shadow:0 2px 5px #000,0 0 22px #000;animation:tr-loosung 3.6s both}
.ekraanil .tr-loosung{visibility:hidden}
.tr-loosung h2{font:600 clamp(38px,11vmin,64px)/1 var(--f-pealk);color:#fbeed6}
.tr-loosung p{font:500 17px/1.25 var(--f-tekst);font-style:italic;color:var(--linane2);margin-top:8px}
.tr-loosung .tr-riba2{height:11px;width:min(250px,64%);margin:10px auto 0;background:var(--p-voo-tume) center/auto 11px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.tr-loosung.huum h2{color:#ffd0a6;text-shadow:0 0 18px var(--huum),0 0 46px var(--huum),0 2px 4px #000}
.tr-loosung.lyhike{animation-duration:2.4s}
.tr.pysti .tr-loosung{top:var(--ty,24%)}
.tr.pysti .tr-loosung.lyhike{top:43%}
@keyframes tr-loosung{0%{opacity:0;transform:translateY(12px) scale(.97)}12%,78%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-8px)}}
.tr-utlus{position:absolute;left:0;top:0;z-index:10;width:max-content;max-width:min(330px,calc(100vw - 24px));padding:12px 22px 14px;text-align:center;pointer-events:none;opacity:0;font:italic 500 calc(18px*var(--ts))/1.28 var(--f-tekst);color:#ffe2c0;text-shadow:0 1px 2px #000,0 0 6px #000,0 0 12px #000;background:radial-gradient(closest-side,rgba(9,5,4,.8),rgba(9,5,4,.5) 60%,rgba(9,5,4,0));text-wrap:balance}
.tr-utlus b{display:block;font:600 22px/1.05 var(--f-pealk);font-style:normal;color:#ff9a6a;margin-bottom:3px}
.tr.pysti .tr-utlus{max-width:calc(100vw - 76px)}
.tr-utlus.l-nimega b{color:#ffdc6b}
.tr-utlus.all{max-width:min(620px,calc(100vw - 420px))}
.tr.puude .tr-utlus.l-jutt{padding:6px 16px 9px;font-size:calc(16px*var(--ts));line-height:1.22}
.tr.puude .tr-utlus.l-jutt b{font-size:18px;margin-bottom:1px}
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
@keyframes tr-vihje{from{opacity:0;translate:0 10px}}
.tr-sorm{position:absolute;z-index:11;width:52px;height:52px;margin:-26px;border-radius:50%;border:3px solid #ffe9c2;background:rgba(255,233,194,.22);pointer-events:none;animation:tr-sorm 1.7s infinite}
.tr-sorm.paremale{animation-name:tr-sormp}
@keyframes tr-sorm{0%{transform:scale(1.4);opacity:0}25%,60%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes tr-sormp{0%{transform:translate(0,0) scale(1.3);opacity:0}20%{transform:none;opacity:1}75%{transform:translate(38px,-26px);opacity:1}100%{transform:translate(38px,-26px) scale(1.3);opacity:0}}

/* ---------- Paneelid ---------- */
.tr-varjuta{z-index:19;background:radial-gradient(ellipse at 50% 40%,rgba(9,6,4,.62),rgba(5,3,2,.9));animation:tr-ilmu .18s}
@keyframes tr-ilmu{from{opacity:0}}
@keyframes tr-surmnupp{from{opacity:.6}}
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
.tr-kaardikiht .tr-nupud:empty{display:none}
/* rist esemelehe kohal; telefonis külili on see nuppude tulba ülaosas */
.tr-leherist{flex:none;display:flex;justify-content:flex-end;min-height:48px}
@keyframes tr-tous{from{transform:translateY(40px);opacity:0}}
.tr.madal .tr-kaardikiht .tr-leht2{flex-direction:row;width:min(100%,640px);align-items:stretch}
.tr.madal .tr-kaardikiht .tr-nupud{flex:0 0 190px;flex-direction:column;flex-wrap:nowrap;justify-content:flex-end}
.tr.madal .tr-kaardikiht .tr-leht2:has(.tr-leherist){position:relative}
.tr.madal .tr-kaardikiht .tr-leherist~.tr-nupud:empty{display:flex;flex-basis:56px}
.tr.madal .tr-leherist{position:absolute;right:0;top:0;z-index:1;min-height:0}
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

/* raamat ei kata kogu ekraani: ülesannete jälgija ei tohi sakkide vahelt paista */
.tr.avatud .tr-jalgija,.tr.avatud .tr-jalgija *{visibility:hidden}

/* ---------- Raamat: nahkkaaned messingnurkadega, lehtede virn, kaks lehepoolt, vöökirjaga järjehoidja ja sakid ---------- */
.tr-raamat{--pl:24px;--tw:0px;--paber:radial-gradient(ellipse 75% 60% at 50% 38%,rgba(255,247,224,.62),rgba(255,244,214,.18) 70%,transparent),linear-gradient(rgba(232,214,176,.5),rgba(226,206,164,.5)),var(--p-parg) 0 0/430px;position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;animation:tr-ava .22s}
.tr-raamat .tr-kaaned{position:absolute;inset:0 var(--tw) 0 0;background:linear-gradient(90deg,transparent calc(50% - 30px),rgba(0,0,0,.5) calc(50% - 24px),rgba(150,84,50,.38) 50%,rgba(0,0,0,.5) calc(50% + 24px),transparent calc(50% + 30px)),linear-gradient(rgba(74,24,13,.5),rgba(30,9,5,.74)),var(--p-nahk) 0 0/190px;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 4px rgba(18,6,3,.55),inset 0 0 0 5px rgba(214,158,84,.5),inset 0 0 0 6px rgba(18,6,3,.7),inset 0 3px 12px rgba(255,210,150,.16),inset 0 -8px 20px rgba(0,0,0,.5),0 18px 70px #000,0 0 120px rgba(255,170,80,.09)}
.tr-raamat .tr-kaaned i{position:absolute;width:44px;height:44px;filter:drop-shadow(0 1px 2px #000)}
.tr-raamat .tr-kaaned svg{display:block;width:100%;height:100%}
.tr-raamat .tr-kaaned i:nth-child(1){left:-2px;top:-2px}
.tr-raamat .tr-kaaned i:nth-child(2){right:-2px;top:-2px;transform:scaleX(-1)}
.tr-raamat .tr-kaaned i:nth-child(3){left:-2px;bottom:-2px;transform:scaleY(-1)}
.tr-raamat .tr-kaaned i:nth-child(4){right:-2px;bottom:-2px;transform:scale(-1)}
.tr-raamat .tr-plokk{position:absolute;inset:8px 6px 62px;border-radius:3px;background:repeating-linear-gradient(0deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px);box-shadow:0 0 0 1px #2a1508,0 5px 14px #000}
.tr-raamat .tr-lehed{position:relative;z-index:2;flex:1;min-height:0;margin:9px 10px 0;color:var(--tint);display:flex;flex-direction:column}
.tr-raamat .tr-lehepind{position:absolute;inset:0;border-radius:3px;background:linear-gradient(90deg,rgba(96,54,18,.34),transparent 7%,transparent 93%,rgba(96,54,18,.34)),linear-gradient(rgba(96,54,18,.2),transparent 5%,transparent 95%,rgba(96,54,18,.26)),var(--paber);box-shadow:0 0 0 1px rgba(58,32,12,.8),inset 0 0 46px rgba(128,80,30,.34)}
.tr-raamat .tr-lehepind.parem{display:none}
.tr-raamat .tr-lehepind::after{content:'';position:absolute;inset:7px 7px 8px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Cg transform='rotate(0 17 17)' fill='none' stroke='%237d3b22'%3E%3Cpath d='M.6 34V13C.6 13 5 13 9 9S13 .6 13 .6H34' stroke-width='1.200'/%3E%3Cpath d='M4.600 34V17.500C10 16.500 16.500 10 17.500 4.600H34' stroke-opacity='.5'/%3E%3Cpath d='M3 3l5 1.600L4.600 8z' fill='%238a2a1c' stroke='none'/%3E%3C/g%3E%3C/svg%3E") 0 0/22px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Cg transform='rotate(90 17 17)' fill='none' stroke='%237d3b22'%3E%3Cpath d='M.6 34V13C.6 13 5 13 9 9S13 .6 13 .6H34' stroke-width='1.200'/%3E%3Cpath d='M4.600 34V17.500C10 16.500 16.500 10 17.500 4.600H34' stroke-opacity='.5'/%3E%3Cpath d='M3 3l5 1.600L4.600 8z' fill='%238a2a1c' stroke='none'/%3E%3C/g%3E%3C/svg%3E") 100% 0/22px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Cg transform='rotate(270 17 17)' fill='none' stroke='%237d3b22'%3E%3Cpath d='M.6 34V13C.6 13 5 13 9 9S13 .6 13 .6H34' stroke-width='1.200'/%3E%3Cpath d='M4.600 34V17.500C10 16.500 16.500 10 17.500 4.600H34' stroke-opacity='.5'/%3E%3Cpath d='M3 3l5 1.600L4.600 8z' fill='%238a2a1c' stroke='none'/%3E%3C/g%3E%3C/svg%3E") 0 100%/22px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'%3E%3Cg transform='rotate(180 17 17)' fill='none' stroke='%237d3b22'%3E%3Cpath d='M.6 34V13C.6 13 5 13 9 9S13 .6 13 .6H34' stroke-width='1.200'/%3E%3Cpath d='M4.600 34V17.500C10 16.500 16.500 10 17.500 4.600H34' stroke-opacity='.5'/%3E%3Cpath d='M3 3l5 1.600L4.600 8z' fill='%238a2a1c' stroke='none'/%3E%3C/g%3E%3C/svg%3E") 100% 100%/22px no-repeat,linear-gradient(#7d3b22,#7d3b22) 50% 0/calc(100% - 42px) 1px no-repeat,linear-gradient(#7d3b22,#7d3b22) 50% 100%/calc(100% - 42px) 1px no-repeat,linear-gradient(#7d3b22,#7d3b22) 0 50%/1px calc(100% - 42px) no-repeat,linear-gradient(#7d3b22,#7d3b22) 100% 50%/1px calc(100% - 42px) no-repeat;opacity:.62}
.tr-raamat .tr-lehepea,.tr-raamat .tr-voog,.tr-raamat .tr-jalus{position:relative;z-index:1}
.tr-raamat .tr-lehepea{flex:none;display:flex;justify-content:center;padding:15px 56px 5px}
.tr-raamat .tr-lehepea h2{display:flex;align-items:center;gap:10px;height:30px;min-width:0;font:600 30px/1 var(--f-pealk);color:var(--madart)}
.tr.tr .tr-raamat .tr-lehed.sees h2{font:italic 500 17px/1 var(--f-tekst);color:#7a4a2a}
.tr-raamat .tr-lehed.sees h2::before,.tr-raamat .tr-lehed.sees h2::after{opacity:.5}
.tr-raamat .tr-lehepea h2::before,.tr-raamat .tr-lehepea h2::after{content:'';flex:none;width:34px;height:7px;background:linear-gradient(90deg,transparent,#8a2a1c 85%) 0 50%/26px 1px no-repeat,linear-gradient(#8a2a1c,#8a2a1c) 100% 50%/5px 5px no-repeat}
.tr-raamat .tr-lehepea h2::after{transform:scaleX(-1)}
.tr-raamat .tr-raamatunimi{display:none;font:italic 500 17px/1 var(--f-tekst);color:#7a4a2a}
.tr .tr-raamat .tr-raamatukinni{position:absolute;z-index:3;right:11px;top:9px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:var(--madart);background:radial-gradient(circle,rgba(255,246,220,.75) 45%,rgba(255,246,220,0) 72%)}
.tr-raamat .tr-raamatukinni::before{content:'';position:absolute;inset:7px;border-radius:50%;border:1.500px solid currentColor;opacity:.65}
.tr-raamat .tr-raamatukinni .tr-i{position:relative;width:19px;height:19px}
.tr.hiir .tr-raamat .tr-raamatukinni:hover{color:#c43a22}
.tr-raamat .tr-voog{flex:1;min-height:0;overflow:hidden;margin:4px var(--pl) 0;touch-action:none}
.tr-raamat .tr-tykk{height:100%;column-gap:calc(var(--pl)*2);column-fill:auto;font:400 calc(17.5px*var(--ts))/1.43 var(--f-tekst);transition:transform .32s cubic-bezier(.3,.7,.2,1);user-select:text;-webkit-user-select:text}
.tr-raamat .tr-jalus{flex:none;display:flex;align-items:center;gap:4px;min-height:44px;padding:0 9px 5px;color:var(--tint2);font:500 16px/1 var(--f-tekst)}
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
/* sakid: värvilised kangaribad lehtede vahelt; valitud sakk on sama paber mis leht */
.tr-raamat .tr-jarj{order:2;flex:none;display:flex;gap:4px;padding:0 13px 9px;position:relative;z-index:1}
.tr-raamat .tr-jarj button{position:relative;flex:1 1 0;min-width:0;min-height:50px;margin-top:-3px;padding:5px 1px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:0 0 7px 7px;font:600 14px/1 var(--f-sans);color:#f6e7c8;text-shadow:0 1px 1px rgba(0,0,0,.8);background:linear-gradient(rgba(0,0,0,.42),transparent 34%,rgba(0,0,0,.2)),repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px),linear-gradient(var(--v),var(--v));box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,226,170,.17),0 3px 6px rgba(0,0,0,.65)}
.tr-raamat .tr-jarj button[aria-selected=true]{color:var(--madart);text-shadow:none;font-weight:800;background:linear-gradient(rgba(96,54,18,.30),transparent 40%),linear-gradient(#ead9b1,#ead9b1);box-shadow:0 0 0 1px rgba(58,32,12,.8),0 3px 7px rgba(0,0,0,.6)}
.tr-raamat .tr-jarj .tr-i{width:20px;height:20px}
.tr.hiir .tr-raamat .tr-jarj button:not([aria-selected=true]):hover{filter:brightness(1.22)}
/* arvutis ja tahvlis: kaks lehte kõrvuti, sakid paremal küljel, järjehoidja selja kohal */
.tr.lai .tr-raamat{--pl:42px;--tw:128px;inset:auto;left:50%;top:50%;width:min(1230px,calc(100% - 32px));height:min(730px,calc(100% - 34px));padding-right:var(--tw);transform:translate(-50%,-50%);animation-name:tr-ilmu}
.tr.lai .tr-raamat .tr-kaaned{border-radius:9px}
.tr.lai .tr-raamat .tr-kaaned i{width:66px;height:66px}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(odd){left:-4px}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(even){right:-4px}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(-n+2){top:-4px}
.tr.lai .tr-raamat .tr-kaaned i:nth-child(n+3){bottom:-4px}
.tr.lai .tr-raamat .tr-plokk{inset:17px calc(var(--tw) + 13px) 15px 13px;background:linear-gradient(#0000,#0000),repeating-linear-gradient(90deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px) 0 0/9px 100% no-repeat,repeating-linear-gradient(90deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px) 100% 0/9px 100% no-repeat,repeating-linear-gradient(0deg,#8d6f42 0 1px,#dcc697 1px 2px,#c3a672 2px 3px)}
.tr.lai .tr-raamat .tr-lehed{margin:15px 21px 23px}
.tr.lai .tr-raamat .tr-lehepind,.tr.madal .tr-raamat .tr-lehepind{display:block;right:50%;border-radius:5px 0 0 5px;background:linear-gradient(90deg,rgba(96,54,18,.30),transparent 8%,transparent 76%,rgba(255,246,216,.34) 88%,rgba(92,52,18,.26) 96%,rgba(44,20,6,.72) 100%),linear-gradient(rgba(96,54,18,.18),transparent 5%,transparent 95%,rgba(96,54,18,.24)),var(--paber)}
.tr.lai .tr-raamat .tr-lehepind.parem,.tr.madal .tr-raamat .tr-lehepind.parem{left:50%;right:0;border-radius:0 5px 5px 0;background:linear-gradient(270deg,rgba(96,54,18,.30),transparent 8%,transparent 76%,rgba(255,246,216,.34) 88%,rgba(92,52,18,.26) 96%,rgba(44,20,6,.72) 100%),linear-gradient(rgba(96,54,18,.18),transparent 5%,transparent 95%,rgba(96,54,18,.24)),var(--paber)}
.tr.lai .tr-raamat .tr-lehepind::after{inset:13px 15px 14px;background-size:32px,32px,32px,32px,calc(100% - 62px) 1px,calc(100% - 62px) 1px,1px calc(100% - 62px),1px calc(100% - 62px)}
.tr.lai .tr-raamat .tr-lehepea,.tr.madal .tr-raamat .tr-lehepea{display:grid;grid-template-columns:1fr 1fr;align-items:center;justify-items:center;padding:24px 0 8px}
.tr.lai .tr-raamat .tr-lehepea h2{font-size:34px}
.tr.lai .tr-raamat .tr-raamatunimi,.tr.madal .tr-raamat .tr-raamatunimi{display:block}
.tr.lai .tr-raamat .tr-raamatukinni{right:20px;top:17px}
.tr.lai .tr-raamat .tr-jalus{padding:0 22px 12px;min-height:46px}
.tr.lai .tr-raamat .tr-lknr{position:absolute;inset:0 0 10px;align-items:center;pointer-events:none}
.tr.lai .tr-raamat .tr-keera.jargmine{margin-left:auto}
.tr.lai .tr-raamat .tr-paelake{position:absolute;z-index:3;display:block;left:calc((100% - var(--tw))/2 + 4px);top:7px;bottom:-15px;width:15px;background:linear-gradient(90deg,rgba(0,0,0,.42),transparent 22%,transparent 74%,rgba(0,0,0,.34)),linear-gradient(rgba(0,0,0,.6),transparent 26px,transparent calc(100% - 60px),rgba(0,0,0,.18)),var(--p-pael) 0 0/15px;box-shadow:2px 1px 4px rgba(40,18,4,.55);pointer-events:none;clip-path:polygon(-6px 0,21px 0,21px 100%,15px 100%,12.500px calc(100% - 7px),10px 100%,7.500px calc(100% - 7px),5px 100%,2.500px calc(100% - 7px),0 100%,-6px 100%)}
.tr.lai .tr-raamat .tr-jarj{position:absolute;right:0;top:74px;width:calc(var(--tw) + 20px);flex-direction:column;gap:9px;padding:0}
.tr.lai .tr-raamat .tr-jarj button{flex:none;flex-direction:row;justify-content:flex-start;gap:9px;min-height:50px;margin:0 8px 0 0;padding:0 8px 0 29px;border-radius:0 9px 9px 0;font-size:17px;background:linear-gradient(90deg,rgba(0,0,0,.62) 12px,transparent 40px,transparent 80%,rgba(0,0,0,.22)),repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px),linear-gradient(var(--v),var(--v));box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),inset -2px 0 0 1px rgba(255,226,170,.16),0 4px 9px rgba(0,0,0,.7);transition:margin .16s}
.tr.lai .tr-raamat .tr-jarj button[aria-selected=true]{margin-right:0;background:linear-gradient(90deg,rgba(80,44,14,.6) 14px,rgba(96,54,18,.1) 34px,transparent 50px),linear-gradient(#ead9b1,#ddc896);box-shadow:0 0 0 1px rgba(58,32,12,.8),0 4px 9px rgba(0,0,0,.7)}
.tr.lai.hiir .tr-raamat .tr-jarj button:not([aria-selected=true]):hover{margin-right:3px}
.tr.lai .tr-raamat .tr-jarj .tr-i{width:22px;height:22px}
@media(max-width:1159px){.tr.lai .tr-raamat{--pl:32px;--tw:58px}.tr.lai .tr-raamat .tr-jarj button{flex-direction:column;justify-content:center;gap:3px;min-height:58px;padding:0 0 0 18px;font-size:14px}.tr.lai .tr-raamat .tr-lehepea h2{font-size:29px}}
/* telefon rõhtsalt: kaks lehte, sakid vasakul */
.tr.madal .tr-raamat{--pl:26px;padding-left:70px}
.tr.madal .tr-raamat .tr-kaaned{left:56px}
.tr.madal .tr-raamat .tr-plokk{inset:6px 5px 6px 65px}
.tr.madal .tr-raamat .tr-lehed{margin:8px 9px 9px 0}
.tr.madal .tr-raamat .tr-lehepind::after{inset:5px 6px}
.tr.madal .tr-raamat .tr-lehepea{padding:9px 0 1px}
.tr.madal .tr-raamat .tr-lehepea h2{font-size:23px}
.tr.madal .tr-raamat .tr-raamatunimi{font-size:15px}
.tr.madal .tr-raamat .tr-raamatukinni{right:7px;top:4px}
.tr.madal .tr-raamat .tr-voog{margin-top:2px}
.tr.madal .tr-raamat .tr-jalus{position:absolute;left:0;right:0;bottom:0;min-height:0;height:44px;padding:0 4px;pointer-events:none}
.tr.madal .tr-raamat .tr-jalus button{pointer-events:auto}
.tr.madal .tr-raamat .tr-keera.jargmine{margin-left:auto}
.tr.madal .tr-raamat .tr-voog{margin-bottom:36px}
.tr.madal .tr-raamat .tr-lknr{position:absolute;inset:0;align-items:center}
.tr.madal .tr-raamat .tr-jarj{position:absolute;left:3px;top:9px;bottom:9px;width:74px;flex-direction:column;gap:4px;padding:0}
.tr.madal .tr-raamat .tr-jarj button{min-height:44px;margin:0;padding:0 7px 0 0;border-radius:7px 0 0 7px}

/* lehe sisu */
.tr-tykk h3{font:600 1.42em/1.08 var(--f-pealk);color:var(--madart);margin:0 0 .3em;break-after:avoid;break-inside:avoid}
.tr-raamat .tr-tykk h3{font-size:1.72em;line-height:1.04;text-align:center;text-wrap:balance;padding-bottom:20px;margin-bottom:.3em;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='14' viewBox='0 0 180 14'%3E%3Cg fill='none' stroke='%238a2a1c'%3E%3Cpath d='M4 7H66M114 7H176' stroke-opacity='.7'/%3E%3Cpath d='M66 7C72 7 73 1.500 78 1.500S83 7 90 7 97 1.500 102 1.500 108 7 114 7' stroke-width='1.200'/%3E%3Cpath d='M66 7C72 7 73 12.500 78 12.500S83 7 90 7 97 12.500 102 12.500 108 7 114 7' stroke-width='1.200'/%3E%3C/g%3E%3Cpath d='M90 2.500L94.500 7 90 11.500 85.500 7zM4 7L1.500 5v4zM176 7l2.500-2v4z' fill='%238a2a1c'/%3E%3C/svg%3E") 50% 100%/auto 14px no-repeat}
.tr-tykk h4{font:700 1.06em/1.2 var(--f-tekst);margin:.8em 0 .2em;color:#4a1f12;break-after:avoid}
.tr-tykk h4 small{display:block;font:italic 500 .92em/1.2 var(--f-tekst);color:#7a4a2a}
.tr-tykk p{margin:0 0 .6em;orphans:2;widows:2;hyphens:auto}
.tr-tykk p.algus::first-letter{font:700 2.55em/.98 var(--f-pealk);float:left;color:#f8e9c6;margin:.07em .17em 0 0;padding:.03em .2em .13em;border:1px solid #5a160c;border-radius:2px;background:repeating-linear-gradient(45deg,rgba(255,224,160,.17) 0 1px,transparent 1px 5px),repeating-linear-gradient(-45deg,rgba(255,224,160,.17) 0 1px,transparent 1px 5px),linear-gradient(135deg,#a53a26,#74190e)}
.tr-tykk .kiri{font-style:italic}
.tr-tykk .raiutud{letter-spacing:.045em;font-size:.93em;font-weight:500;color:#3d2411;padding-left:.9em;border-left:3px solid rgba(138,42,28,.42)}
.tr-tykk .nimekiri{display:flex;gap:5px;flex-wrap:wrap;margin:.2em 0 .7em}
.tr-tykk .nimekiri span{width:1.5em;height:1.75em;display:grid;place-items:center;font:700 1.35em/1 var(--f-pealk);color:var(--madart);border-bottom:3px solid var(--madart);background:rgba(255,250,235,.45)}
.tr-tykk .nimekiri .puudu{border-bottom-style:dotted;border-bottom-color:rgba(138,42,28,.5);background:none}
.tr-tykk .margisuur{float:right;margin:2px 0 6px 14px;width:92px;height:92px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 32%,#c9a26b,#8d6438);box-shadow:inset 0 0 0 3px #6a4624,0 2px 6px rgba(60,30,8,.5);color:#2a1608}
.tr-tykk .margisuur .tr-mark{width:58px;height:58px}
.tr-tykk .hall{color:#745535}
.tr-tykk .liik{text-align:center;font-style:italic}
.tr-tykk .murtud{break-before:column}
.tr-tykk hr{border:0;height:9px;margin:.7em 0;background:var(--p-voo-madar) 50% 0/auto 9px;opacity:.82;break-inside:avoid}
.tr-tykk .margid{display:flex;flex-wrap:wrap;gap:6px 14px;margin:.4em 0 .7em}
.tr-tykk .tr-kude{margin:.25em 0 .5em}
.tr-tykk .linnuke{color:#4c6b2a;font-weight:700}
/* sisukorra rida: märk, nimi, täpid ja leheküljenumber */
.tr .tr-tykk .kaust{display:flex;align-items:center;gap:11px;width:100%;min-height:46px;padding:4px 4px 5px 3px;break-inside:avoid;font:600 1.03em/1.18 var(--f-tekst);color:var(--tint);text-align:left;border-radius:3px}
.tr.hiir .tr-tykk button.kaust:hover{background:rgba(158,90,34,.13)}
.tr-tykk .kaust .tr-i,.tr-tykk .kaust .tr-mark{display:block;color:var(--madart);width:26px;height:26px}
.tr-tykk .kaust small{display:block;font:500 .86em/1.2 var(--f-sans);color:#6d5033}
.tr-tykk .kaust b{font-weight:700}
.tr-tykk .kaust canvas{width:38px;height:44px;object-fit:contain;flex:none}
.tr-tykk .kaust>span{min-width:0}
.tr-tykk .kaust .punktid{flex:1;min-width:18px;height:5px;margin-top:3px;background:radial-gradient(circle,rgba(90,50,20,.62) 1px,transparent 1.500px) 0 50%/7px 5px repeat-x}
.tr-tykk .kaust .lk{flex:none;min-width:1.1em;text-align:right;color:var(--tint2)}
/* joonised */
.tr-joonis{position:relative;margin:0 0 .5em;break-inside:avoid;text-align:center}
.tr-joonis[hidden]{display:none}
.tr-joonis .pilt{display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.tr-joonis canvas{display:block;flex:none;max-width:100%}
.tr-joonis figcaption{font:italic 500 .98em/1.2 var(--f-tekst);color:#5f3a1e;margin-top:3px}
.tr-joonis.paik canvas{-webkit-mask:radial-gradient(ellipse closest-side,#000 62%,transparent);mask:radial-gradient(ellipse closest-side,#000 62%,transparent)}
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
.tr-regleht.kirje{display:flex;flex-direction:column}
.tr-regkeha{flex:1;min-height:0;padding-bottom:15px;-webkit-mask:linear-gradient(#000 calc(100% - 17px),transparent);mask:linear-gradient(#000 calc(100% - 17px),transparent)}
.tr-regleht .tr-kerib,.tr-regleht.tr-kerib{scrollbar-color:rgba(138,72,36,.55) transparent}
.tr-regleht.sisse>*{animation:tr-regsisse .26s ease-out}
@keyframes tr-regsisse{from{opacity:0;transform:translateX(7px)}}
.tr .tr-tykk .tr-regosa{display:flex;align-items:center;gap:10px;width:100%;margin:.7em 0 .15em;font:600 1.22em/1.1 var(--f-pealk);color:var(--madart)}
.tr .tr-tykk .tr-regosa:first-child{margin-top:0}
.tr-regosa::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(138,42,28,.6),rgba(138,42,28,.08))}
.tr .tr-tykk button.tr-regosa{min-height:44px;margin-top:.3em}
.tr-regosa b{font:700 16px/1 var(--f-sans);color:#7a4a2a}
.tr-regosa .tr-avanool{order:2;width:9px;height:9px;margin:-4px 5px 0 0;border:solid var(--madart);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s}
.tr-regosa[aria-expanded=true] .tr-avanool{transform:rotate(-135deg);margin-top:5px}
.tr-ptkrida{display:inline-flex;gap:5px;order:2;padding-right:4px}
.tr-ptkrida i{width:9px;height:9px;transform:rotate(45deg);border:1.500px solid #8a2a1c;opacity:.6}
.tr-ptkrida .labi{background:#8a2a1c;opacity:1}
.tr-ptkrida .kasil{background:linear-gradient(135deg,#8a2a1c 50%,transparent 50%);opacity:1}
.tr .tr-tykk .tr-ylrida{position:relative;display:flex;align-items:center;gap:11px;width:100%;min-height:48px;padding:5px 8px 6px 9px;text-align:left;font:500 1em/1.16 var(--f-tekst);color:var(--tint);border-radius:3px}
.tr-ylrida .leek{flex:none;width:18px;height:23px}
.tr-ylrida .leek svg,.tr-praegu .leek svg{animation:none;filter:drop-shadow(0 1px 1px rgba(60,28,6,.55))}
.tr-ylrida .nimi{flex:1;min-width:0}
.tr-ylrida b{display:block;font-weight:700}
.tr-ylrida small{display:block;font:500 .87em/1.2 var(--f-sans);color:#6d5033}
.tr-ylrida .arv{flex:none;font:700 15px/1 var(--f-sans);color:#5a402a}
.tr-ylrida.valmis{color:#6d5033;min-height:44px}
.tr-ylrida.valmis b{font-weight:500}
.tr-ylrida.valmis .linnuke{flex:none;width:18px;text-align:center;font-style:normal}
.tr.hiir .tr-tykk .tr-ylrida:hover{background:rgba(158,90,34,.12)}
.tr .tr-tykk .tr-ylrida.valitud{background:linear-gradient(90deg,rgba(176,98,34,.30),rgba(176,98,34,.10));box-shadow:inset 3px 0 0 #a8431f}
.tr-ylrida .lint{flex:none;align-self:flex-start;width:16px;height:30px;margin-top:-5px;visibility:hidden;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='30' viewBox='0 0 16 30'%3E%3Cpath d='M1 0H15V29L8 22 1 29Z' fill='%232f5487' stroke='%23122440'/%3E%3Cpath d='M4 0V22M12 0V22' stroke='%23bcd4f4' stroke-opacity='.55'/%3E%3C/svg%3E") 50% 0/16px 30px no-repeat}
.tr-ylrida.pea .lint{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='30' viewBox='0 0 16 30'%3E%3Cpath d='M1 0H15V29L8 22 1 29Z' fill='%239c2f1e' stroke='%234a130a'/%3E%3Cpath d='M4 0V22M12 0V22' stroke='%23e9b973' stroke-opacity='.55'/%3E%3C/svg%3E")}
.tr-ylrida.jalgitav .lint{visibility:visible}
.tr-tykk .tr-ylliik{margin:0 0 .1em;text-align:center;font:600 .98em/1.2 var(--f-sans);color:#7a4a2a;letter-spacing:.02em}
.tr-ylandja{display:flow-root;margin:.1em 0 .55em}
.tr-ylandja .tr-joonis{margin:0 11px 0 0}
.tr-ylandja p{display:flex;flex-direction:column;justify-content:center;min-height:60px;margin:0;line-height:1.2}
.tr-ylandja small{font:italic 500 .95em/1.2 var(--f-tekst);color:#7a4a2a}
.tr-praegu{display:flex;gap:11px;margin:.2em 0 .6em;padding:9px 12px 9px 10px;border:1px solid rgba(150,82,26,.5);border-left:4px solid #c9801f;border-radius:2px;background:linear-gradient(90deg,rgba(255,226,150,.62),rgba(255,240,200,.35))}
.tr-praegu.korval{border-color:rgba(60,96,150,.42);border-left-color:#3f72b4;background:linear-gradient(90deg,rgba(196,216,244,.62),rgba(232,238,240,.35))}
.tr-praegu>div{flex:1;min-width:0}
.tr-praegu .leek{flex:none;width:20px;height:26px}
.tr-praegu .leek svg{display:block;width:20px;height:26px}
.tr-tykk .tr-praegu p{margin:0;font-weight:700;font-size:1.04em;line-height:1.3}
.tr-praegu small{display:block;margin-top:3px;font:italic 500 .95em/1.2 var(--f-tekst);color:#6d4526}
.tr-praegu .tr-ylriba{margin:6px 0 2px;background:rgba(70,38,14,.8)}
.tr-sammud{list-style:none;margin:0 0 .6em;padding:0;color:#6b4c2e}
.tr-sammud li{position:relative;padding:0 0 .28em 23px;line-height:1.3;font-size:.97em}
.tr-sammud li::before{content:'✓';position:absolute;left:3px;color:#4c6b2a;font-weight:700}
.tr-tykk .tr-yltasu{margin:.1em 0 .3em}
.tr-yltasu b{margin-right:.5em;font:600 1.1em/1 var(--f-pealk);color:var(--madart)}
.tr-regjalg{flex:none;display:flex;gap:10px;padding:7px 0 3px}
.tr .tr-raamat .tr-raamatunupp{flex:1 1 0;min-width:0;min-height:46px;display:flex;align-items:center;justify-content:center;gap:9px;padding:4px 8px;font:700 1em/1.1 var(--f-tekst);color:#5a1f12;border:1.500px solid #8a4a26;border-radius:3px;background:linear-gradient(rgba(255,250,232,.75),rgba(240,222,180,.6));box-shadow:inset 0 0 0 2px rgba(255,250,232,.6),inset 0 0 0 3px rgba(138,74,38,.32),0 2px 4px rgba(70,36,10,.32)}
.tr.hiir .tr-raamat .tr-raamatunupp:not(.on):hover{background:linear-gradient(rgba(255,252,240,.95),rgba(248,232,194,.85));color:#8a2a1c}
.tr .tr-raamat .tr-raamatunupp:active{transform:translateY(1px)}
.tr-raamatunupp .tr-i{width:21px;height:21px;color:#8a2a1c}
.tr-raamatunupp .leek{flex:none;width:16px;height:21px}
.tr-raamatunupp .leek svg{animation:none}
.tr .tr-raamat .tr-raamatunupp.on{color:#f8e9c6;border-color:#4a130a;background:linear-gradient(#a03a25,#74190e);box-shadow:inset 0 0 0 2px rgba(255,224,170,.16),inset 0 0 0 3px rgba(60,12,4,.5),inset 0 2px 5px rgba(0,0,0,.35)}
.tr.pysti .tr-tykk .tr-raamatunupp{font-size:.98em;padding:4px}
.tr.madal .tr-regjalg{padding:4px 0 0}
.tr.madal .tr-raamat .tr-tykk h3{padding-bottom:16px}

/* üks kiri */
.tr-kirjaleht{position:absolute;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 24px));max-height:calc(100% - 28px);display:flex;flex-direction:column;padding:22px 24px 14px;color:var(--tint);background:radial-gradient(ellipse at center,transparent 55%,rgba(96,56,18,.55)),var(--p-parg) 0 0/340px;box-shadow:0 14px 60px #000,0 0 0 1px #3a2412;animation:tr-kirialla .28s cubic-bezier(.2,.9,.3,1)}
.tr.rebitud .tr-kirjaleht{padding:30px 28px 20px;background:none;box-shadow:none}
.tr.rebitud .tr-kirjaleht::before{content:'';position:absolute;z-index:-1;inset:-6px -9px -8px;background:var(--p-pargament) center/100% 100%;filter:drop-shadow(0 10px 20px #000)}
.tr-kirjaleht h2{font:600 30px/1.02 var(--f-pealk);color:var(--madart);margin-bottom:10px;padding-bottom:12px;background:var(--p-voo-madar) 0 100%/auto 8px repeat-x}
.tr-kirjaleht .tr-tykk{font:400 calc(18.5px*var(--ts))/1.42 var(--f-tekst)}
@keyframes tr-kirialla{from{opacity:0;transform:translate(-50%,-46%) rotate(-1.2deg)}}

/* ---------- Kaart: täidab kogu paneeli, päis ja kõik muu hõljub selle peal ---------- */
.kaardipaneel .tr-pais{z-index:6;margin-bottom:-56px;padding-bottom:12px;background:linear-gradient(rgba(7,8,9,.90),rgba(7,8,9,.66) 52%,transparent);pointer-events:none}
.kaardipaneel .tr-pais>*{pointer-events:auto}
.kaardipaneel .tr-pais::after{display:none}
.tr.lai .kaardipaneel .tr-pais{margin-bottom:-66px;padding:7px 10px 15px 22px}
.tr.lai .kaardipaneel .tr-pais h2{margin-right:0;color:#f3dcaa}
.tr.madal .kaardipaneel .tr-pais{margin-bottom:-54px;padding-bottom:10px}
.tr.madal .kaardipaneel .tr-pais h2{flex:0 1 auto;margin-right:0;color:#f3dcaa}
.tr .kaardipaneel .tr-sisu{padding:0}
.tr-kaardid{position:relative;height:100%;overflow:hidden;background:#0d1319}
.tr-saar{position:absolute;inset:0;touch-action:none}
.tr-ilmakaart{overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#1b2733,#0c1218 78%);cursor:grab}
.tr-ilmakaart:active{cursor:grabbing}
.tr-ilm{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.tr-ilm .pilt,.tr-ilm .ilmajoon{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;-webkit-user-select:none;user-select:none}
.tr-ilm .arkab{animation:trarkab 2.2s .35s cubic-bezier(.3,.1,.3,1) both}
@keyframes trarkab{0%{opacity:0;filter:brightness(2.4) saturate(1.7) sepia(.5)}45%{opacity:1;filter:brightness(1.7) saturate(1.4) sepia(.25)}100%{opacity:1;filter:none}}
.tr-ilm .ilmajoon svg{display:block;overflow:visible}
.tr-ilm path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}
.tr-ilm .teed .all{stroke:rgba(9,6,4,.62);stroke-width:5.6px}
.tr-ilm .teed .kaidud{stroke:#d8bd8c;stroke-width:2.2px;opacity:.9}
.tr-ilm .teed .teada{stroke:#aeb8bf;stroke-width:2.4px;stroke-dasharray:.1 7.5}
.tr-ilm .teed .kuldall{stroke:rgba(255,150,30,.34);stroke-width:9px}.tr-ilm .teed .kuldall.sini{stroke:rgba(70,140,255,.34)}
.tr-ilm .teed .kuld{stroke:#ffd257;stroke-width:3.2px;stroke-dasharray:11 8;animation:trtee 1.3s linear infinite}.tr-ilm .teed .kuld.sini{stroke:#a9d0ff}
@keyframes trtee{to{stroke-dashoffset:-19}}
.tr-ilm text.pohi{font:600 46px var(--f-pealk);fill:#d2a552;text-anchor:middle}
.tr-kohad{position:absolute;inset:0;pointer-events:none}
.tr-ilmakaart .tr-koht{position:absolute;left:0;top:0;background:none;box-shadow:none;will-change:transform;--mm:40px}
.tr-ilmakaart .tr-koht.lisa{--mm:30px}
.tr-koht .med{position:absolute;left:0;top:0;width:var(--mm);height:var(--mm);transform:translate(-50%,-50%) scale(var(--zf,1));transition:filter .15s}
.tr-koht .med>*{position:absolute;pointer-events:none}
.tr-koht .med .plaat{inset:0}
.tr-med{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px rgba(0,0,0,.85));--g:#eadfc4}
.tr-med .aar{fill:#0b0908}.tr-med .kant{fill:none;stroke:#0c0a08;stroke-width:1}.tr-med .neet{fill:#f3dfae;stroke:#1a0f06;stroke-width:.7}.tr-med .katkend{fill:none;stroke:#a7a295;stroke-width:1.7;stroke-dasharray:3.2 2.6}
.tr-med .f{fill:var(--g)}.tr-med .j{fill:none;stroke:var(--g);stroke-linecap:round;stroke-linejoin:round}.tr-med .t{fill:#1a1512}.tr-med .tj{fill:none;stroke:#1a1512;stroke-linecap:round}
.tr-med.polev{--g:#ffe7ae}.tr-med.kaimata{--g:#b7b1a2}.tr-med.siin{--g:#fff1d6}
.tr-koht .kuma{left:50%;top:50%;width:250%;height:250%;margin:-125% 0 0 -125%;border-radius:50%;background:radial-gradient(circle,rgba(255,170,60,.50),rgba(255,130,30,.18) 42%,transparent 68%);animation:trkuma 3.2s ease-in-out infinite}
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
.tr-koht .kilp{left:50%;bottom:calc(100% - 3px);width:32px;height:38px;margin-left:-16px;animation:trhyppa 1.6s ease-in-out infinite}
.tr-kilp{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px #000)}
.tr-kilp .v{fill:#f3dfae;stroke:#1c0d05;stroke-width:1.4}.tr-kilp .s{fill:url(#kmSiin)}.tr-kilp .f{fill:#fff1d6}.tr-kilp .j{fill:none;stroke:#fff1d6;stroke-linecap:round;stroke-linejoin:round}
@keyframes trhyppa{50%{transform:translateY(-5px)}}
.tr-koht .silt{position:absolute;left:0;top:0;white-space:nowrap;text-align:center;font:600 calc(19px*var(--sk,1))/1.04 var(--f-pealk);color:#f6e8c6;text-shadow:0 0 2px #000,0 0 4px #000,0 1px 3px #000,0 0 12px rgba(0,0,0,.95)}
.tr-koht .silt::before{content:'';position:absolute;z-index:-1;inset:-5px -16px;background:radial-gradient(ellipse closest-side,rgba(5,5,5,.60),rgba(5,5,5,.34) 58%,transparent)}
.tr-koht .silt b{display:block;font-weight:600}
.tr-koht .silt small{display:block;font:600 14px/1.05 var(--f-sans);letter-spacing:.2px;color:#cbb98f}
.tr-koht .silt small.raske{color:#ff9478}
.tr-koht.lisa .silt{font:italic 500 calc(16.5px*var(--sk,1))/1.04 var(--f-tekst);color:#eadcbc}
.tr-koht.s1 .silt{color:#c3c9cd}.tr-koht.s1 .silt small{color:#a3abb1}.tr-koht.s1 .silt small.raske{color:#e98d76}
.tr-koht.siin .silt b{color:#ffcf9c}
.tr-koht.hov .med{filter:brightness(1.28)}.tr-koht.hov .silt{color:#fff}
.tr-koht.valitud{z-index:3}.tr-koht.valitud .silt{color:#fff6dc}
.tr-koht.valitud .med::after{content:'';position:absolute;inset:-7px;border-radius:50%;border:2px solid #ffd257;box-shadow:0 0 10px rgba(255,190,70,.75),inset 0 0 8px rgba(255,190,70,.5);animation:trvalik 1.8s ease-in-out infinite}
@keyframes trvalik{50%{transform:scale(1.07);opacity:.7}}
.tr-koht.siin{z-index:2}
.tr-koht.vait:not(.hov) .silt{visibility:hidden}
.tr-koht.uus .med{animation:truuskoht 1.5s 1s cubic-bezier(.2,1.4,.4,1) both}
@keyframes truuskoht{0%{transform:translate(-50%,-50%) scale(.2);filter:brightness(4)}60%{filter:brightness(2.2)}100%{transform:translate(-50%,-50%) scale(var(--zf,1));filter:none}}
.tr-kaardiaar{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px rgba(196,156,86,.38),inset 0 0 90px 24px rgba(3,5,7,.72)}
.tr-kaardioote{position:absolute;inset:0;display:grid;place-items:center;font:600 22px var(--f-pealk);color:#d7a061;background:#11171d;animation:trkuma 1.6s ease-in-out infinite}
.tr-kaardiarvud{display:flex;align-items:center;gap:8px;margin:0 auto 0 14px;font:600 15px/1 var(--f-sans);color:#b9ac8d;white-space:nowrap;font-variant-numeric:lining-nums}
.tr-kaardiarvud:empty{display:none}
.tr-kaardiarvud>span{display:inline-flex;align-items:center;gap:4px;padding:5px 9px 6px;background:rgba(10,9,8,.62);border:1px solid rgba(160,130,80,.42);border-radius:3px}
.tr-kaardiarvud b{font-weight:800;color:#ffe9b8}
.tr-kaardiarvud .tr-i{width:16px;height:16px;color:#cdb680;margin-right:2px}
.tr-kaardiarvud .romb{width:9px;height:9px;margin:0 5px 0 3px;transform:rotate(45deg);background:linear-gradient(135deg,#ffe9ae,#c9832c);border:1px solid #1a0f06;box-shadow:0 0 6px rgba(255,170,60,.9)}
.tr-kaardiarvud .kolju{width:15px;height:16px;margin-right:2px}
.tr.pysti .tr-kaardiarvud{position:absolute;left:8px;top:calc(100% - 4px);margin:0;gap:5px;font-size:14px}
.tr.pysti .tr-kaardiarvud>span{padding:4px 7px 5px}
.tr-kaardinupud{position:absolute;right:8px;top:62px;display:flex;flex-direction:column;gap:7px;z-index:4}
.tr.lai .tr-kaardinupud{right:auto;top:auto;left:14px;bottom:14px;flex-direction:row}
.tr.madal .tr-kaardinupud{right:auto;top:auto;left:8px;bottom:8px;flex-direction:row}
.tr-kaardinupud button{width:44px;height:44px;display:grid;place-items:center;padding:0;background:linear-gradient(rgba(46,42,38,.94),rgba(22,20,18,.94));border:1px solid #8a7347;border-radius:4px;color:#f0dfb4;box-shadow:0 0 0 1px #000,0 2px 7px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,235,190,.18);font:700 21px/1 var(--f-sans);cursor:pointer}
.tr-kaardinupud button:hover{border-color:#d9b25e;color:#fff}
.tr-kaardinupud button:active{background:#5a3c20}
.tr-kaardinupud svg{width:22px;height:22px}
.tr-kaardinupud .tr-leek{width:22px;height:28px;animation:none}
.tr-ilmakaart.laeb .tr-kohad,.tr-ilmakaart.laeb .tr-kaardinupud{visibility:hidden}
.tr-kseletus{position:absolute;right:60px;top:62px;z-index:5;display:grid;gap:6px;padding:10px 14px 11px;background:rgba(14,12,11,.95);border:1px solid #8a7347;border-radius:4px;box-shadow:0 0 0 1px #000,0 6px 20px rgba(0,0,0,.7);font:500 15px/1.2 var(--f-sans);color:#e6d8b6;pointer-events:none}
.tr.lai .tr-kseletus,.tr.madal .tr-kseletus{right:auto;top:auto;left:14px;bottom:68px}
.tr.madal .tr-kseletus{left:8px;bottom:58px;grid-template-columns:auto auto;gap:4px 16px;padding:8px 12px}
.tr-kseletus>div{display:flex;align-items:center;gap:10px}
.tr-kseletus .mini{width:24px;height:24px;flex:none;display:grid;place-items:center}
.tr-kseletus .mini.kilp{height:27px}.tr-kseletus .mini.leek svg{width:18px;height:24px;animation:none}.tr-kseletus .mini.kolju svg{width:18px;height:19px}
.tr-kseletus i.tee{width:24px;height:0;border-top:3px dashed #ffd257;flex:none}
/* ülesannete loend: klõps teeb ülesande jälgitavaks ja viib kaardil õigesse kohta. Teksti näitab ainult jälgitav, teistel on nimi ja paik */
.tr-kteekond{position:absolute;left:14px;top:72px;z-index:4;width:276px;max-height:calc(100% - 146px);display:flex;flex-direction:column}
.tr-kteekond h4{flex:none;font:600 20px/1 var(--f-pealk);color:#dcc08a;margin:0 0 6px 4px;text-shadow:0 1px 3px #000}
.tr-kteekond .tr-kerib{flex:0 1 auto;min-height:0;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-kteekond button{position:relative;z-index:0;display:flex;align-items:flex-start;gap:10px;width:100%;min-height:44px;padding:8px 13px 10px 12px;margin-bottom:5px;text-align:left;color:#d8c9a6;cursor:pointer}
.tr-kteekond button::before,.tr .tr-koharida button.tr-kohasiht::before{content:'';position:absolute;inset:0;z-index:-1;border:14px solid transparent;border-image:var(--jr-muu) 56 fill/14px stretch}
.tr-kteekond button.pea::before{border-image-source:var(--jr-muukuld)}
.tr-kteekond button.jalgitav::before{border-image-source:var(--jr-sini)}
.tr-kteekond button.jalgitav.pea::before{border-image-source:var(--jr-pea)}
.tr-kteekond button.siin::before{filter:brightness(1.4)}
.tr-kteekond button:hover::before{filter:brightness(1.6)}
.tr-kteekond button>span:not(.leek){flex:1;min-width:0}
.tr-kteekond button:not(.jalgitav) small{display:none}
.tr-kteekond button .jalgib{display:none}
.tr-kteekond button.jalgitav .jalgib{position:absolute;right:13px;top:10px;display:block;font:700 14px/1.1 var(--f-sans);color:#ffd98c}
.tr-kteekond button.jalgitav:not(.pea) .jalgib{color:#cfe2ff}
.tr-kteekond button.jalgitav b{padding-right:52px}
.tr-kteekond .leek{flex:none;width:17px;height:22px}.tr-kteekond .leek .tr-leek{animation:none}
.tr-kteekond b{display:block;font:600 18px/1.1 var(--f-pealk);color:#cfe2ff}
.tr-kteekond .pea b{color:#ffd98c}
.tr-kteekond small{display:block;font:500 14px/1.22 var(--f-sans);color:#c9bb9b;margin-top:2px}
.tr-kteekond em{display:block;font:500 14px/1.2 var(--f-sans);color:#c9b486;margin-top:2px}
/* valitud koha kaart */
.tr-koharida{position:absolute;z-index:5;left:7px;right:7px;bottom:7px;display:flex;flex-direction:column;gap:7px;padding:9px;background:linear-gradient(rgba(24,20,17,.95),rgba(13,11,10,.97));border:1px solid #8a7347;border-radius:4px;box-shadow:0 0 0 1px #000,0 8px 26px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,235,190,.12)}
.tr.lai .tr-koharida{left:auto;right:14px;bottom:14px;width:332px;padding:0 0 12px;gap:9px;max-height:calc(100% - 84px);overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr.madal .tr-koharida{left:auto;right:8px;bottom:8px;width:238px;padding:0 0 8px;gap:6px;max-height:calc(100% - 62px);overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#6b5b44 transparent}
.tr-koharida h3{font:600 23px/1.04 var(--f-pealk);color:#fbeed6;text-shadow:0 1px 3px #000}
.tr-koharida p{font:500 15px/1.24 var(--f-sans);color:var(--linane2)}
.tr-koharida .tr-nupp{width:100%}
.tr-kohaylal{display:flex;gap:11px;align-items:flex-start}
.tr-kohaylal .tr-kohakirjeldus{flex:1;min-width:0}
.tr-kohapilt{flex:none;width:92px;height:92px;border:1px solid #6d5a38;box-shadow:0 0 0 1px #000,inset 0 0 20px #000;border-radius:2px;background:#12181e}
.tr.lai .tr-kohaylal,.tr.madal .tr-kohaylal{flex-direction:column;gap:0}
.tr.lai .tr-kohapilt{width:100%;height:128px;border:0;border-bottom:1px solid #6d5a38;border-radius:3px 3px 0 0;box-shadow:none;-webkit-mask:linear-gradient(#000 62%,rgba(0,0,0,.28));mask:linear-gradient(#000 62%,rgba(0,0,0,.28))}
.tr.madal .tr-kohapilt{width:100%;height:74px;border:0;border-radius:3px 3px 0 0;box-shadow:none;-webkit-mask:linear-gradient(#000 55%,rgba(0,0,0,.2));mask:linear-gradient(#000 55%,rgba(0,0,0,.2))}
.tr.lai .tr-kohakirjeldus{width:100%;padding:0 14px;position:relative}
.tr.lai .saarel .tr-kohakirjeldus{margin-top:-27px}
.tr.lai .tr-koharida.siin,.tr.madal .tr-koharida.siin{padding-top:11px}
.tr.madal .tr-kohakirjeldus{width:100%;padding:0 10px;position:relative}
.tr.madal .saarel .tr-kohakirjeldus{margin-top:-20px}
.tr.lai .tr-koharida>p,.tr.lai .tr-koharida>button{margin:0 14px;width:auto}
.tr.madal .tr-koharida>p,.tr.madal .tr-koharida>button{margin:0 10px;width:auto}
.tr.lai .tr-koharida h3{font-size:27px}
.tr-kmarged{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 6px}
.tr-kmarge{padding:3px 8px 4px;border-radius:2px;font:700 14px/1.1 var(--f-sans);background:#352d24;color:#e3d3ab;box-shadow:inset 0 0 0 1px rgba(227,211,171,.22)}
.tr-kmarge.siin{background:#8e2a17;color:#fff0d8}
.tr-kmarge.rahu{background:#2c4024;color:#cfe8b6}
.tr-kmarge.raske{background:#5c1c12;color:#ffc2ae}
.tr-koharida .tr-kohasiht{display:flex;gap:8px;align-items:flex-start;color:#eadcb8;font:500 15px/1.24 var(--f-sans)}
.tr .tr-koharida button.tr-kohasiht{position:relative;z-index:0;min-height:44px;padding:7px 12px 9px;text-align:left}
.tr .tr-koharida button.tr-kohasiht.pea::before{border-image-source:var(--jr-muukuld)}
.tr .tr-koharida button.tr-kohasiht.jalgib::before{border-image-source:var(--jr-sini)}
.tr .tr-koharida button.tr-kohasiht.jalgib.pea::before{border-image-source:var(--jr-pea)}
.tr-kohasiht>span:not(.leek){flex:1;min-width:0}
.tr-kohasiht em{flex:none;align-self:center;font:700 14px/1.1 var(--f-sans);color:#ffd98c}
.tr-kohasiht:not(.jalgib) em{color:#b9ac8d}
.tr-kohasiht b{color:#ffe4a6}
.tr-kohasiht .leek{flex:none;width:15px;height:20px}.tr-kohasiht .leek .tr-leek{animation:none}
.tr-koharida p.tr-kohaboss{display:flex;gap:8px;align-items:center;margin-top:5px;color:#f0b9a4}
.tr-koharida p.tr-kohaboss.voidetud{color:#b9c79a}
.tr-kohaboss .kolju{flex:none;width:16px;height:17px}.tr-kohaboss.voidetud .tr-koljuke .v{fill:#b9c79a}.tr-kohaboss.voidetud .tr-koljuke .s{fill:#26301b}
.tr-koharida p.tr-kohavihje{color:#c9b88f;font-style:italic}
.tr-harud.paises{flex:none;gap:4px;margin-right:4px}
.tr-harud.paises button{flex:none;min-height:44px;padding:0 13px;font-size:18px}
.tr-pais.kitsas h2{display:none}
.tr.pysti .tr-harud.paises button{padding:0 7px;font-size:17px}

/* ---------- Vestlus: madal aken all, rääkija vasakul, jooksev jutt keskel, vastused paremal ---------- */
.tr-dialoog{position:absolute;z-index:20;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;background:linear-gradient(transparent 50%,rgba(6,4,3,.6) 88%);cursor:pointer;animation:tr-jutt-sisse .22s ease-out}
@keyframes tr-jutt-sisse{from{opacity:0;transform:translateY(16px)}}
.tr-hud,.tr-sildid{transition:opacity .18s}
.tr.jutuaeg .tr-hud,.tr.jutuaeg .tr-sildid{opacity:0;pointer-events:none}
.tr.jutuaeg .tr-hud *{pointer-events:none}
.tr-dialoog .tr-kast{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(112px,1fr) auto;width:min(100%,560px);min-height:min(304px,54%);max-height:calc(100% - 60px);margin:0 auto;padding:10px 14px 12px;border-radius:4px;background:radial-gradient(ellipse 60% 90% at 14% 100%,rgba(150,92,44,.20),transparent 70%),linear-gradient(rgba(24,17,12,.98),rgba(11,8,6,.99));box-shadow:inset 0 0 0 1px rgba(0,0,0,.9),inset 0 0 0 2px rgba(214,170,96,.55),inset 0 0 0 3px rgba(0,0,0,.6),0 10px 40px rgba(0,0,0,.75)}
.tr-dialoog .tr-kast::before{content:'';position:absolute;left:10px;right:10px;top:-4px;height:7px;background:var(--p-voo-tume) 50% 50%/auto 7px;box-shadow:0 0 0 1px #000,0 1px 4px #000}
.tr-byst{position:absolute;left:8px;top:-46px;width:104px;height:104px;overflow:hidden;pointer-events:none;-webkit-mask:linear-gradient(transparent,#000 9%,#000 82%,transparent),linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(transparent,#000 9%,#000 82%,transparent) intersect,linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.tr-byst canvas{position:absolute;left:50%;bottom:0;transform:translateX(-50%);max-width:none;filter:drop-shadow(0 0 1px #000) drop-shadow(0 3px 8px rgba(0,0,0,.8));animation:tr-ilmub .25s}
.tr-jutuosa{display:contents}
.tr-dialoog h3{min-height:38px;padding:7px 44px 0 106px;font:600 24px/1.1 var(--f-pealk);color:var(--kask);text-shadow:0 1px 2px #000}
.tr-dialoog .pildita h3{display:none}
.tr-dialoog .pildita .tr-jutt{margin-right:34px}
.tr.lai .pildita .tr-jutt,.tr.madal .pildita .tr-jutt{margin-right:0}
.tr.jutuaeg .tr-loosung{top:9%}
.tr.jutuaeg .tr-rida{top:10px!important;bottom:auto!important}
.tr.jutuaeg .tr-teade.koht{display:none}
.tr-dialoog .tr-kast.kogu{min-height:min(500px,66%)}
.tr-dialoog .tr-jutt{grid-row:2;position:relative;height:0;min-height:100%;margin-top:4px;padding-right:6px;overflow:hidden auto;touch-action:pan-y;overscroll-behavior:contain;font:400 calc(18.5px*var(--ts))/1.4 var(--f-tekst);color:#f6eddb}
.tr-jutt.keritud{-webkit-mask:linear-gradient(transparent,#000 22px);mask:linear-gradient(transparent,#000 22px)}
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
.tr-valikud.loeb{flex-direction:row-reverse;align-items:center;justify-content:flex-start;gap:12px}
.tr-valikud button.valik{display:flex;align-items:center;gap:10px;flex:none;width:100%;min-height:44px;padding:6px 12px;font:500 17px/1.2 var(--f-tekst);text-align:left;color:#f3e4c6;background:linear-gradient(90deg,rgba(255,222,160,.09),rgba(255,222,160,.03));box-shadow:inset 0 0 0 1px rgba(200,165,100,.30);border-radius:3px;transition:background .12s,box-shadow .12s}
.tr-valikud button.valik::before{content:attr(data-nr);flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:3px;font:700 14px/1 var(--f-sans);color:#d9b56c;background:#120d09;box-shadow:inset 0 0 0 1px rgba(214,170,96,.5)}
.tr-valikud button.valik.eri{color:#ffeec4;background:linear-gradient(90deg,rgba(226,180,76,.24),rgba(226,180,76,.07));box-shadow:inset 0 0 0 1px rgba(226,180,76,.6)}
.tr-valikud button.valik.eri::before{color:#1a1208;background:var(--kask)}
.tr-valikud button.valik.lahku{color:#c9bb9d}
.tr-valikud button.valik:active,.tr.hiir .tr-valikud button.valik:hover,.tr-valikud button.valik:focus-visible{color:#fff;background:linear-gradient(90deg,rgba(190,74,48,.5),rgba(190,74,48,.2));box-shadow:inset 0 0 0 1.5px #f0c878;outline:0}
.tr.puude .tr-valikud button.valik::before{display:none}
.tr-valikud .jargmine{flex:none}
.tr .tr-kogujutt{min-height:44px;padding:0 8px;font:500 15.5px/1 var(--f-sans);color:#cbb88f;text-decoration:underline;text-decoration-color:rgba(203,184,143,.4);text-underline-offset:4px}
.tr.hiir .tr-kogujutt:hover{color:#fff0cf}
.tr .tr-jutukinni{position:absolute;right:3px;top:5px;width:44px;height:44px;display:grid;place-items:center;color:#b7a581;opacity:.8}
.tr .tr-jutukinni:hover{color:#fff;opacity:1}
.tr-jutukinni .tr-i{width:18px;height:18px}
/* arvutis ja rõhtsas telefonis kõrvuti */
.tr.lai .tr-dialoog{padding-bottom:16px}
.tr.lai .tr-dialoog .tr-kast,.tr.madal .tr-dialoog .tr-kast{grid-template-rows:auto minmax(0,1fr);width:min(100%,1080px)}
.tr.lai .tr-dialoog .tr-kast{grid-template-columns:216px minmax(0,1fr) clamp(210px,25vw,272px);column-gap:20px;height:auto;min-height:252px;max-height:min(420px,70%);padding:14px 20px 16px}
.tr.madal .tr-dialoog .tr-kast{grid-template-columns:118px minmax(0,1fr) 208px;column-gap:12px;min-height:174px;max-height:min(250px,72%);padding:10px 14px 12px}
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
.tr.lai .tr-valikud,.tr.madal .tr-valikud{grid-column:3;grid-row:1/3;margin:0;padding-left:18px;align-self:stretch;justify-content:flex-end;border-left:1px solid rgba(214,170,96,.22)}
.tr.madal .tr-valikud{padding-left:12px;gap:4px}
.tr.lai .tr-valikud.loeb,.tr.madal .tr-valikud.loeb{flex-direction:column-reverse;align-items:stretch;justify-content:flex-start;gap:2px}
.tr.lai .tr-valikud button.valik{min-height:38px;padding:5px 10px}
.tr.madal .tr-valikud button.valik{min-height:44px;padding:4px 9px;font-size:16px}
.tr.lai .tr-kast.pildita,.tr.madal .tr-kast.pildita{width:min(100%,880px)}
.tr.lai .tr-kast.pildita{grid-template-columns:0 minmax(0,1fr) clamp(200px,24vw,250px);column-gap:14px}
.tr.madal .tr-kast.pildita{grid-template-columns:0 minmax(0,1fr) 200px;column-gap:8px}
.tr-kast.pildita .tr-byst{display:none}
.tr.lai .tr-jutukinni{right:-6px;top:-44px;background:rgba(14,10,7,.82);border-radius:50%;width:36px;height:36px;box-shadow:0 0 0 1px rgba(214,170,96,.4)}
.tr.madal .tr-jutukinni{right:0;top:-48px;background:rgba(14,10,7,.82);border-radius:50%;width:44px;height:44px;box-shadow:0 0 0 1px rgba(214,170,96,.4)}

/* ---------- Sepp, pood, Ell ---------- */
.tr-kaks{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;justify-items:center;align-content:start;height:100%}
.tr.lai .tr-kaks,.tr.madal .tr-kaks{grid-template-columns:minmax(0,1fr) auto}
.tr-lava{position:absolute;inset:0;overflow:hidden;cursor:grab;touch-action:pan-y;outline:none;--lk:400px;background:radial-gradient(ellipse 44% 52% at 41% 40%,rgba(214,140,70,.30),rgba(120,70,36,.12) 58%,transparent 78%),radial-gradient(ellipse 34% 48% at 66% 46%,rgba(96,128,168,.17),transparent 74%),radial-gradient(ellipse 62% 20% at 50% 94%,rgba(196,128,68,.34),transparent 76%),linear-gradient(rgba(7,5,4,.80),rgba(12,8,6,.62) 60%,rgba(6,4,3,.86));box-shadow:inset 0 0 0 1px rgba(0,0,0,.8),inset 0 0 46px 6px rgba(0,0,0,.72),0 1px 0 rgba(255,235,200,.08)}
.tr-lava.haaratud{cursor:grabbing}
.tr-lava:focus-visible{box-shadow:inset 0 0 0 2px rgba(255,206,69,.6),inset 0 0 46px 6px rgba(0,0,0,.72)}
.tr-lava canvas{position:absolute;left:50%;top:0;transform:translateX(-50%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));transition:opacity .22s}
.tr-lava[data-kuju=tyhi] canvas,.tr-lava:not([data-kuju]) canvas{opacity:0}
.tr-lava[data-kuju=vaike] canvas{opacity:.55;filter:blur(1.2px) brightness(.8)}
.tr-lava[hidden]{display:none}
/* pööratav alus: sepistatud ketas, mis pöörleb koos kangelasega */
.tr-lavaketas{position:absolute;left:50%;top:93.5%;width:calc(var(--lk)*.60);height:calc(var(--lk)*.60);transform:translate(-50%,-50%);pointer-events:none}
.tr-lavaketas::after{content:'';position:absolute;left:13%;right:13%;top:43.5%;height:13%;background:radial-gradient(closest-side,rgba(0,0,0,.88),rgba(0,0,0,.55) 50%,transparent)}
.tr-lavaketas i{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#241b15 0 30%,#33271d 52%,#1a1411 58%,#0c0a08 60%,#4a4038 61.5% 63%,#2b2622 66% 76%,#574b40 79% 80.5%,#231e1a 84% 93%,#6b5c49 96% 97.5%,#0a0807 99%)}
.tr-lavaketas i::before{content:'';position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(rgba(255,206,130,.85) 0 1.6deg,transparent 1.6deg 15deg);-webkit-mask:radial-gradient(circle closest-side,transparent 66%,#000 67% 76%,transparent 77%);mask:radial-gradient(circle closest-side,transparent 66%,#000 67% 76%,transparent 77%)}
.tr-lavavihje{position:absolute;left:50%;bottom:7px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:3px 11px 4px;border-radius:3px;font:500 14.5px/1.2 var(--f-sans);color:#e9d9b6;background:rgba(10,7,5,.72);box-shadow:0 0 0 1px rgba(200,170,110,.25);white-space:nowrap;pointer-events:none;transition:opacity .5s}
.tr-lavavihje .tr-i{width:18px;height:18px;color:var(--kask)}
.tr-lavavihje.kaob{opacity:0}
.tr-lavavihje[hidden]{display:none}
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
/* keelevaliku nupul on lipp */
.tr-lipp{flex:none;display:block;width:24px;height:15.3px;box-shadow:0 0 0 1px rgba(8,5,4,.9),0 0 0 2px rgba(255,240,210,.38)}
.tr-lyli button.lipuga{display:flex;align-items:center;justify-content:center;gap:9px;padding:0 12px}
.tr-lyli button[aria-pressed=false] .tr-lipp{filter:brightness(.82) saturate(.9)}
.tr.kitsas .tr-lyli button.lipuga{gap:7px;padding:0 8px}
.tr.kitsas .tr-lipp{width:20px;height:12.7px}
.tr-keel{justify-content:center;gap:8px}
.tr-keel button{flex:0 1 150px;color:#f0dfb8;background:rgba(12,9,8,.78);box-shadow:inset 0 0 0 1px rgba(214,170,96,.42)}
.tr.hiir .tr-keel button[aria-pressed=false]:hover{background:rgba(120,46,30,.7);color:#fff}
.tr.madal .tr-keel{margin-top:10px;align-self:stretch}
.tr.madal .tr-keel button{flex-basis:128px}
.tr-konto i{flex:none;width:9px;height:9px;border-radius:50%;background:#8c7f68;box-shadow:0 0 0 2px rgba(0,0,0,.55)}
.tr-konto[data-olek=korras] i{background:var(--roh)}
.tr-konto[data-olek=otsin] i{background:var(--kask);animation:tr-konto 1s ease-in-out infinite alternate}
.tr-konto[data-olek=katkes] i,.tr-konto[data-olek=viga] i,.tr-konto[data-olek=tais] i,.tr-konto[data-olek=uuem] i,.tr-konto[data-olek=lahku] i{background:var(--madar2)}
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
.tr.koosriba.koosvasak .tr-teated>.tr-rida{left:62px!important}
.tr.koosriba.koosvasak .tr-teade{max-width:calc(100vw - 72px)}
.tr.koosriba.koosvasak .tr-utlus{max-width:calc(100vw - 124px)}
.tr.koosriba.koosvasak .tr-leid{margin-left:54px;width:min(198px,calc(100vw - 166px))}
.tr.koosriba.koosparem .tr-leid{margin-right:54px;width:min(198px,calc(100vw - 166px))}
.tr.pysti.koosriba .tr-leid>canvas{width:44px;height:55px}
.tr.pysti.koosriba .tr-leid .tr-nupp{padding:0 4px}
.tr.pysti.kitsas.koosriba .tr-leid>canvas{display:none}
.tr.koosriba.koosvasak .tr-vihje{left:62px!important;max-width:calc(100vw - 124px)!important}
.tr.koosriba.koosparem .tr-teade{max-width:calc(100vw - 96px)}
.tr.koosriba.koosparem .tr-vihje{right:62px!important;max-width:calc(100vw - 124px)!important}
.tr-koossisu{display:flex;flex-direction:column;gap:14px}
.tr-koossisu>*{flex:none}
.tr-koossisu .tr-pealk{margin-bottom:-6px}
.tr-koossisu .tr-vaike{line-height:1.45}
.tr-kood{display:flex;justify-content:center;align-items:center;gap:5px;padding:4px 0;flex-wrap:nowrap}
.tr-kood b{width:clamp(28px,9vmin,44px);padding:9px 0 7px;text-align:center;font:700 clamp(26px,8.4vmin,40px)/1 var(--f-sans);color:#fff1d8;background:rgba(0,0,0,.52);border-bottom:2px solid var(--kask);box-shadow:inset 0 2px 9px #000;user-select:text;-webkit-user-select:text}
.tr-kood i{font:700 26px/1 var(--f-sans);color:var(--kask)}
.tr-koosootab{display:flex;align-items:center;gap:14px;padding:12px 14px;background:rgba(8,20,30,.5);border-left:3px solid #6fc4ea}
.tr-koosootab>i{flex:none;width:22px;height:22px;border-radius:50%;border:3px solid rgba(143,220,255,.25);border-top-color:#8fdcff;animation:tr-koosring 1s linear infinite}
.tr-koosootab b{display:block;font:600 21px/1.1 var(--f-pealk);color:#e9f6ff}
.tr-koosootab span{display:block;margin-top:3px;font:500 16px/1.35 var(--f-sans);color:var(--linane2)}
@keyframes tr-koosring{to{transform:rotate(1turn)}}
.tr-koosteade{padding:10px 14px;background:rgba(70,20,12,.5);border-left:3px solid #e0593f}
.tr-koosteade b{display:block;font:700 17px/1.3 var(--f-sans);color:#ffd9cc}
.tr-koosteade span{display:block;margin-top:2px;font:500 16px/1.35 var(--f-sans);color:var(--linane2)}
.tr-koosteade.palve{background:rgba(90,58,12,.5);border-left-color:#e2b44c}.tr-koosteade.palve b{color:#ffe7b5}
.tr-koosvoi{display:flex;align-items:center;gap:12px;color:var(--linane3);font:500 16px/1 var(--f-sans)}
.tr-koosvoi::before,.tr-koosvoi::after{content:'';flex:1;height:1px;background:#54462f}
.tr-kooskood{display:flex;gap:8px;align-items:stretch}
.tr-kooskood .tr-sisend{flex:1 1 auto;min-width:0;letter-spacing:.06em;text-transform:uppercase;font-size:24px}
.tr-kooskood .tr-sisend::placeholder{text-transform:none;letter-spacing:0}
.tr-koosvalik{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px}
.tr-koosvalik button{min-height:54px;padding:7px 12px;text-align:left;background:rgba(0,0,0,.36);box-shadow:inset 0 0 0 1px rgba(200,170,110,.26)}
.tr-koosvalik button[aria-checked=true]{background:rgba(120,80,24,.42);box-shadow:inset 0 0 0 2px #e2b44c}
.tr-koosvalik b{display:block;font:600 21px/1.05 var(--f-pealk);color:#fbeed6;overflow-wrap:anywhere}
.tr-koosvalik span{display:block;margin-top:3px;font:500 15px/1.2 var(--f-sans);color:var(--linane2)}
/* Loojasaare kaardil on sõbrad sinu kilbi kõrval (sama märk mis minikaardil) */
.tr-koht .sobrad{position:absolute;left:calc(50% + 17px);bottom:calc(100% + 8px);display:flex;gap:3px;pointer-events:none}
.tr-koht .sobrad i{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#fffaf0 2px,var(--c) 2.8px);box-shadow:0 0 0 1.5px #140b06,0 1px 4px #000}
.tr-koosloend{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:6px;margin:0;padding:0;list-style:none}
.tr-koosloend li{display:flex;align-items:center;gap:11px;min-width:0;padding:6px 12px 6px 7px;background:rgba(0,0,0,.36);box-shadow:inset 0 0 0 1px rgba(200,170,110,.22)}
.tr-koosloend li.mina{background:rgba(120,80,24,.26)}
.tr-koosloend li>div{flex:1;min-width:0}
.tr-koosloend b{display:block;font:600 21px/1.1 var(--f-pealk);color:var(--c);overflow-wrap:anywhere}
.tr-koosloend div>span{display:block;margin-top:1px;font:500 15px/1.2 var(--f-sans);color:var(--linane2)}
.tr-koosloend small{flex:none;max-width:92px;font:600 14px/1.15 var(--f-sans);color:#c9b486;text-align:right;text-wrap:balance}
.tr-koosloend .langes small,.tr-koosloend .katkes small{color:#ff9c86}
.tr-kooskutse{display:flex;flex-direction:column;gap:8px;padding:10px 14px 12px;background:rgba(8,20,30,.5);border-left:3px solid #6fc4ea}
.tr-kooskutse b{display:block;font:600 21px/1.1 var(--f-pealk);color:#e9f6ff}
.tr-kooskutse p>span{display:block;margin-top:3px;font:500 16px/1.35 var(--f-sans);color:var(--linane2)}
.tr-kooskutse .tr-kood{padding:0}
.tr-kooskutse .tr-kood b{width:clamp(26px,8vmin,34px);padding:6px 0 4px;font:700 clamp(23px,7vmin,30px)/1 var(--f-sans);color:#fff1d8}
.tr-surmkoos{font:500 17px/1.35 var(--f-sans);color:#cfe9f6;text-shadow:0 1px 3px #000;text-align:center}
.tr .tr-nupp.lukus{opacity:.6}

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
