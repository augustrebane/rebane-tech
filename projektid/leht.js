'use strict';
/* Projektide töölaud. Kõik andmed tulevad Firestore'ist pärast omaniku sisselogimist, siin failis neid ei ole.
   laud/projektid {seis, p: {id: {nimi, v, l|t, s, eur, tok, vest, algus, viimati, repo, haru, link, o, oa, e: [[nimi, kuupäev]]}}}   kogusummad kuni kuupäevani `seis`
   kulu/<aasta-kuu> {päev: {id: {e, t, v}}}      eurod, miljonid tokenid ja uued vestlused pärast seda
   laud/github {voti}      ainult lugemise õigusega võti, millega leht küsib viimased muudatused
   taotlused/<leht>_<uid>      kes tahab lukus lehele      votmed/<leht>      lukus lehe võti */
const $ = i => document.getElementById(i), NB = '\u00a0', SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', S = window.TOOLAUA_SEADED;
const KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], NP = ['P', 'E', 'T', 'K', 'N', 'R', 'L'];
const SEIS = { ootab: ['Ootab sind', '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 .8a7.200 7.200 0 1 0 0 14.400A7.200 7.200 0 0 0 8 .8zM7 4h2v5H7zm0 6.200h2v2H7z"/></svg>'], toos: ['Töös', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="#7df0c3"/></svg>'], paus: ['Pausil', '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>'], valmis: ['Valmis', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500 6.500 12 13 4.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'] };
const TEHTUD = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill="var(--roh)"/><path d="M6.500 11.500 9.800 14.600 15.500 7.900" fill="none" stroke="light-dark(#fff,#10163a)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAEV = 864e5, D = s => Date.parse(s + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), tana = () => D(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })); let TANA = tana();
const dd = t => { const d = new Date(t); return d.getUTCDate() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); }, pikk = t => { const d = new Date(t); return d.getUTCDate() + '.' + NB + KUUD[d.getUTCMonth()] + (d.getUTCFullYear() !== new Date(TANA).getUTCFullYear() ? NB + d.getUTCFullYear() : ''); };
const arv = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, NB), eur = n => (n > 0 && n < 1 ? 'alla 1' : arv(n)) + NB + '€', tok = m => m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + NB + 'mld' : (m > 0 && m < 1 ? 'alla 1' : arv(m)) + NB + 'mln';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), millal = t => t === TANA ? 'täna' : t === TANA - PAEV ? 'eile' : dd(t), suurelt = s => s[0].toUpperCase() + s.slice(1), mitu = (n, uks, palju) => `${arv(n)} ${n === 1 ? uks : palju}`;
const varv = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '#4a5488', aadress = u => /^https:\/\//.test(u || '') ? u : '';

/* ---------- Andmed ---------- */
let P = [], KOKKU = 0, TOKKU = 0, VEST = 0, BAAS = 0, laud = null, kulu = {}, taotlused = [], lukud = [], muudatused = {}, nadalad = [], ALGUS = 0;
function arvuta() {
  TANA = tana(); BAAS = laud?.seis ? D(laud.seis) : 0;
  P = Object.entries(laud?.p || {}).map(([id, q]) => ({ e: [], ...q, id, v: varv(q.v), eur: +q.eur || 0, tok: +q.tok || 0, vest: +q.vest || 0, algus: D(q.algus) || TANA, viimati: D(q.viimati) || D(q.algus) || TANA, paevad: new Map(), tpaevad: new Map() }));
  for (const p of P) { const n = Math.round((p.viimati - p.algus) / PAEV) + 1; for (let i = 0; i < n; i++) { p.paevad.set(p.algus + i * PAEV, p.eur / n); p.tpaevad.set(p.algus + i * PAEV, p.tok / n); } } // enne `seis` on teada ainult kogusumma: jaotame selle ühtlaselt ja ütleme seda ka lehel
  const S2 = new Map(P.map(p => [p.id, p])); for (const [kuu, K] of Object.entries(kulu)) for (const [pv, R] of Object.entries(K)) { const t = D(`${kuu}-${pv.padStart(2, '0')}`); if (!t || t <= BAAS) continue; for (const [id, r] of Object.entries(R)) { const p = S2.get(id); if (!p) continue; const e = +r.e || 0, k = +r.t || 0; p.eur += e; p.tok += k; p.vest += +r.v || 0; p.paevad.set(t, (p.paevad.get(t) || 0) + e); p.tpaevad.set(t, (p.tpaevad.get(t) || 0) + k); if (e || k) p.viimati = Math.max(p.viimati, t); } }
  for (const p of P) { p.m = muudatused[p.id]?.m || []; if (p.o) p.s = 'ootab'; else if (p.s === 'ootab') p.s = 'toos'; }
  KOKKU = P.reduce((s, p) => s + p.eur, 0); TOKKU = P.reduce((s, p) => s + p.tok, 0); VEST = P.reduce((s, p) => s + p.vest, 0); ALGUS = Math.min(TANA, ...P.map(p => p.algus)); ALGUS -= (new Date(ALGUS).getUTCDay() + 6) % 7 * PAEV; nadalad = []; for (let d = ALGUS; d <= TANA; d += 7 * PAEV) nadalad.push(vahe(d, Math.min(d + 6 * PAEV, TANA)));
}
const vahe = (a, b) => { let e = 0, t = 0; const o = []; for (const p of P) { let s = 0; for (let d = a; d <= b; d += PAEV) { s += p.paevad.get(d) || 0; t += p.tpaevad.get(d) || 0; } if (s) { e += s; o.push([p.nimi, s]); } } return { a, b, e, t, o: o.sort((x, y) => y[1] - x[1]) }; };
const paevad = n => Array.from({ length: n }, (_, i) => vahe(TANA - (n - 1 - i) * PAEV, TANA - (n - 1 - i) * PAEV)), vali = b => { for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); };

/* ---------- Taevas ---------- */
/* virmalised: kulu ajas, viimane punkt läheb rebase sabaotsa */
let andmed=[],vahemik=0,valitud=0,geo;
const ilus=m=>{const s=10**Math.floor(Math.log10(m));return [1,2,2.5,5,10].map(k=>k*s).find(k=>m/k<=3)};
function joonista(uus){
 const T=$('taevas').getBoundingClientRect(),J=$('joonis').getBoundingClientRect(),R=$('reb').getBoundingClientRect(),sv=$('virm');if(!T.width||!J.width||!andmed.length)return;
 const kits=T.width<620,W=T.width,H=T.height,x0=J.left-T.left+4,x1=J.right-T.left-(kits?10:6),yb=J.bottom-T.top-24,yt=J.top-T.top+26;
 const max=Math.max(1,...andmed.map(d=>d.e)),st=ilus(max),lagi=Math.max(max,1),X=i=>andmed.length<2?x1:x0+(x1-x0)*i/(andmed.length-1),Y=v=>yb-(yb-yt)*v/lagi;
 const pt=andmed.map((d,i)=>[X(i),Y(d.e)]);
 /* sujuv kõver, mis ei lähe punktidest üle ega alla */
 const m=pt.map((p,i)=>{if(!i||i===pt.length-1)return 0;const a=(p[1]-pt[i-1][1])/(p[0]-pt[i-1][0]),b=(pt[i+1][1]-p[1])/(pt[i+1][0]-p[0]);return a*b<=0?0:2*a*b/(a+b)});
 let joon='M'+pt[0];for(let i=1;i<pt.length;i++){const h=(pt[i][0]-pt[i-1][0])/3;joon+=`C${pt[i-1][0]+h},${pt[i-1][1]+m[i-1]*h} ${pt[i][0]-h},${pt[i][1]-m[i]*h} ${pt[i]}`}
 const Yx=x=>{let i=1;if(pt.length<2)return pt[0][1];while(i<pt.length-1&&pt[i][0]<x)i++;const h=pt[i][0]-pt[i-1][0],t=Math.min(1,Math.max(0,(x-pt[i-1][0])/h)),t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*pt[i-1][1]+(t3-2*t2+t)*h*m[i-1]+(3*t2-2*t3)*pt[i][1]+(t3-t2)*h*m[i]};
 let s='<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe6b4" stop-opacity="0"/><stop offset="1" stop-color="#6cf0bf"/></linearGradient><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a" stop-opacity="0"/><stop offset="1" stop-color="#ffc890"/></linearGradient><linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+yt+'" y2="'+yb+'"><stop offset="0" stop-color="#5fe6b4" stop-opacity=".62"/><stop offset=".55" stop-color="#4fb7c0" stop-opacity=".30"/><stop offset="1" stop-color="#8a6fd0" stop-opacity=".10"/></linearGradient><radialGradient id="g4"><stop offset="0" stop-color="#ffcf9a"/><stop offset=".25" stop-color="#ff9a4c" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a4c" stop-opacity="0"/></radialGradient></defs>';
 for(let v=0;v<=max;v+=st)s+=`<line x1="${x0-4}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="#fff" stroke-opacity="${v?.13:.34}"/>`;
 s+='<g class="ilmu">';
 const lai=kits?4:7,vai=(i,k)=>.5+.5*Math.sin(i*1.7+k)*Math.sin(i*.43+k*2);
 for(let x=x0,i=0;x<x1;x+=lai,i++){const y=Yx(x+lai/2),h=(kits?22:38)*(.5+vai(i,1));s+=`<rect x="${x.toFixed(1)}" y="${(y-h).toFixed(1)}" width="${lai+.4}" height="${h.toFixed(1)}" fill="url(#g1)" opacity="${(.16+.26*vai(i,3)).toFixed(2)}"/>`}
 s+=`<path d="${joon}L${x1},${yb}L${x0},${yb}Z" fill="url(#g2)"/>`;
 /* lint sabaotsa */
 const a=pt.at(-1),b=[R.right-T.left-R.width*.008,R.top-T.top+R.height*.292],c1=kits?[a[0]+4,a[1]+30]:[a[0]+(b[0]-a[0])*.42,a[1]-Math.min(64,a[1]-60)],c2=kits?[b[0]+6,b[1]-60]:[b[0]-10,b[1]-190],Q=t=>{const u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*b[k])};
 const nn=kits?46:96,lagiY=kits?0:$('nadal2').getBoundingClientRect().bottom-T.top+10;for(let i=0;i<nn;i++){const t=(i+.5)/nn,q=Q(t),q0=Q(i/nn),q1=Q((i+1)/nn),w=Math.max(2,Math.abs(q1[0]-q0[0])+1),h=(kits?30:92)*(1-t)**.8*(.55+vai(i,2))*Math.min(1,.45+t*4)+4,lg=q[1]-h<lagiY?Math.max(6,(q[1]-lagiY)*(.72+.28*vai(i,2))):h;s+=`<rect x="${(Math.min(q0[0],q1[0])).toFixed(1)}" y="${(q[1]-lg).toFixed(1)}" width="${w.toFixed(1)}" height="${lg.toFixed(1)}" fill="url(#g${t>.86?3:1})" opacity="${(.3+.36*vai(i,4)).toFixed(2)}"/>`}
 const lint=`M${a}C${c1} ${c2} ${b}`;s+=`<path d="${lint}" fill="none" stroke="#a5ffdc" stroke-opacity=".20" stroke-width="7" stroke-linecap="round"/><path d="${lint}" fill="none" stroke="#c9ffe9" stroke-opacity=".75" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="${b[0]}" cy="${b[1]}" r="${kits?20:34}" fill="url(#g4)"/>`;
 s+=`<path d="${joon}" fill="none" stroke="#7df0c3" stroke-opacity=".22" stroke-width="9" stroke-linejoin="round"/><path d="${joon}" fill="none" stroke="#a5ffdc" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></g>`;
 for(let v=st;v<=max;v+=st)s+=`<text x="${x0-4}" y="${Y(v)-5}" class="tl">${eur(v)}</text>`;
 /* aja sildid */
 let eel=-99;andmed.forEach((d,i)=>{const e=new Date(d.a);let t='';if(vahemik===0){const k=new Date(d.b);if(i&&k.getUTCMonth()!==new Date(andmed[i-1].b).getUTCMonth())t=kits?['jaan','veebr','märts','apr','mai','juuni','juuli','aug','sept','okt','nov','dets'][k.getUTCMonth()]:KUUD[k.getUTCMonth()]}else if(vahemik===7)t=NP[e.getUTCDay()]+' '+dd(d.a);else if((andmed.length-1-i)%7===0)t=dd(d.a);
  if(!t)return;const w=t.length*7.5,x=Math.min(Math.max(X(i),x0+w/2-4),x1-w/2+4);if(x-w/2<eel+8)return;eel=x+w/2;s+=`<text x="${x}" y="${yb+19}" text-anchor="middle" class="tl">${t}</text>`});
 s+='<g id="osuti"></g>';sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML='<style>.tl{font:600 13px Bricolage,system-ui,sans-serif;fill:#d6ddf4;font-variant-numeric:tabular-nums}</style>'+s;
 if(!uus)sv.querySelector('.ilmu').style.animation='none';geo={pt,x0,x1,yt,yb,off:J.left-T.left};naita(valitud)}
function naita(i){valitud=Math.max(0,Math.min(andmed.length-1,i));if(!geo?.pt[valitud])return;const d=andmed[valitud],[x,y]=geo.pt[valitud];
 $('osuti').innerHTML=`<line x1="${x}" x2="${x}" y1="${y}" y2="${geo.yb}" stroke="#fff" stroke-opacity=".55"/><circle cx="${x}" cy="${y}" r="7" fill="#1c1f4d"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`;
 const aeg=vahemik?(d.a===TANA?'Täna, ':NP[new Date(d.a).getUTCDay()]+' ')+dd(d.a):(d.b===TANA?'See nädal, ':'Nädal ')+dd(d.a)+'–'+dd(d.b);
 const l=$('loe');l.replaceChildren();const b=document.createElement('b');b.textContent=eur(d.e);l.append(aeg,b,d.o.length?'enim '+d.o[0][0]+', '+eur(d.o[0][1]):'tööd ei olnud');
 const j=$('joonis');j.setAttribute('aria-valuemax',andmed.length-1);j.setAttribute('aria-valuenow',valitud);j.setAttribute('aria-valuetext',aeg+': '+eur(d.e))}
const osuta=e=>{if(!geo||!andmed.length)return;const x=e.clientX-$('taevas').getBoundingClientRect().left;naita(Math.round((x-geo.x0)/(geo.x1-geo.x0)*(andmed.length-1)))};
$('joonis').addEventListener('pointermove',osuta);$('joonis').addEventListener('pointerdown',osuta);
$('joonis').addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(k){e.preventDefault();naita(valitud+k)}});
const maed=(p,h)=>{const n=24,v=[...p.paevad].sort((a,b)=>a[0]-b[0]).map(x=>x[1]),k=Array.from({length:n},(_,i)=>{const a=Math.floor(i*v.length/n),o=v.slice(a,Math.max(a+1,Math.floor((i+1)*v.length/n)));/* L/n */return o.reduce((x,y)=>x+y,0)/o.length||0});const z=k.map((x,i)=>((k[i-1]??x)+2*x+(k[i+1]??x))/4),mx=Math.max(...z)||1,q=(s,a)=>{let d=`M0,${h}`;z.forEach((x,i)=>{const X=i/(n-1)*300,Y=h-a-x/mx*h*s;d+=i?` S${X-6},${Y} ${X},${Y}`:`L0,${Y}`});return d+`L300,${h}Z`};return `<svg class="maed" viewBox="0 0 300 ${h}" preserveAspectRatio="none" aria-hidden="true"><rect width="300" height="${h}" fill="url(#mt)"/><path d="${q(.5,h*.34)}" fill="#fff" opacity=".13"/><path d="${q(.42,h*.12)}" fill="#0b0f2d" opacity=".26"/></svg>`};
$('vahemik').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vali(b); vahemik = +b.dataset.v; andmed = vahemik ? paevad(vahemik) : nadalad; valitud = andmed.length - 1; joonista(true); });

/* ---------- Lehe osad ---------- */
const logo = p => `<span class="logo" style="--v:${p.v}" aria-hidden="true">${/^\/[\w\-./]+\.(svg|png|webp)$/.test(p.l || '') ? `<img src="${p.l}" alt="" class="${p.lt ? 'tais' : ''}">` : esc((p.t || p.nimi || '?').slice(0, 2))}</span>`;
const seis = p => `<span class="seis ${p.s === 'ootab' ? 'ootab-sind' : ''}">${(SEIS[p.s] || SEIS.toos)[1]}${(SEIS[p.s] || SEIS.toos)[0]}</span>`;
/** Senine tempo: päevi ühe tehtud etapi kohta. Ilma etappideta lõppu ei arvuta. */
const lopp = p => { const t = p.e.filter(e => e[1]), j = p.e.length - t.length; if (!j || !t.length || p.s === 'paus' || p.s === 'valmis') return null; const v = Math.max(...t.map(e => D(e[1]))), tempo = Math.max(1, (v - p.algus) / PAEV / t.length); return { j, tempo, aeg: Math.max(v + Math.round(j * tempo) * PAEV, TANA + PAEV) }; };
const kaart = p => { const l = lopp(p), t = p.e.filter(e => e[1]).length, m = p.m[0]; return `<li><button type="button" class="kaart" style="--v:${p.v}" data-p="${esc(p.id)}">${maed(p, 112)}<span class="ylal">${logo(p)}${seis(p)}</span><span class="paneel"><h3>${esc(p.nimi)}</h3><span class="muutus">${m ? `${suurelt(millal(m[0]))}: ${esc(m[1])}` : `Viimati ${millal(p.viimati)}`}</span><span class="etapid">${p.e.length ? `<span class="jupid">${p.e.map(e => `<i class="${e[1] ? 't' : ''}"></i>`).join('')}</span><p><b>${t} / ${p.e.length} etappi</b>${l ? `<span>lõpp umbes ${pikk(l.aeg)}</span>` : ''}</p>` : '<p>Etapid on kirja panemata</p>'}</span><span class="arvud"><b>${eur(p.eur)}</b><span class="num">${tok(p.tok)} tokenit</span></span></span></button></li>`; };
let jarg = 'viimati', koik = false;
function naitaKoik() {
  arvuta(); const on = P.length > 0, uus = Object.keys(kulu).length > 0; $('o-tyhi').hidden = on; for (const i of ['o-proj', 'o-kuhu']) $(i).hidden = !on;
  $('summa').textContent = eur(KOKKU); $('summa2').textContent = `arvestuslik väärtus · ${tok(TOKKU)} tokenit · ${mitu(VEST, 'vestlus', 'vestlust')}`; const t = vahe(TANA, TANA), n = nadalad.at(-1);
  $('tana').textContent = uus ? eur(t.e) : '–'; $('tana2').textContent = uus ? `${tok(t.t)} tokenit` : 'pole veel loetud'; $('nadal').textContent = uus ? eur(n.e) : '–'; $('nadal2').textContent = uus ? `${tok(n.t)} tokenit` : 'pole veel loetud';
  $('kust').innerHTML = `<b>Kust andmed tulevad.</b> ${BAAS ? `Kulu kuni ${dd(BAAS)} on kokkuvõttest. Sealt on teada ainult iga projekti kogusumma, seepärast on see graafikul jaotatud ühtlaselt projekti algusest lõpuni. ` : ''}${uus ? 'Uuem kulu lisandub iga vestluse käigu lõpus. ' : 'Uuemat kulu veel ei loeta. '}Muudatused küsib leht avamisel otse GitHubist.`;
  andmed = vahemik ? paevad(vahemik) : nadalad; valitud = andmed.length - 1; if (!$('laud').hidden) joonista(!geo);
  const oot = P.filter(p => p.o).sort((a, b) => (a.oa || '').localeCompare(b.oa || '')); $('o-ootab').hidden = !oot.length; $('h-ootab').textContent = `Sinu otsust ootab ${mitu(oot.length, 'asi', 'asja')}`;
  $('ootab').innerHTML = oot.map(p => { const k = p.oa ? Math.round((TANA - D(p.oa)) / PAEV) : 0; return `<li><button type="button" data-p="${esc(p.id)}">${logo(p)}<span><b>${esc(p.o)}</b><small>${esc(p.nimi)}, ootab ${k < 1 ? 'tänasest' : k === 1 ? 'eilsest' : k + ' päeva'}</small></span><svg class="nool" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>`; }).join('');
  const s = [...P].sort((a, b) => b[jarg] - a[jarg] || b.eur - a.eur), v = s.filter(p => p.s === 'paus' || p.s === 'valmis'); $('kaardid').innerHTML = s.filter(p => !v.includes(p)).map(kaart).join(''); $('h-vaiksed').hidden = !v.length;
  $('vaiksed').innerHTML = v.map(p => `<li><button type="button" data-p="${esc(p.id)}">${logo(p)}<span><b>${esc(p.nimi)}</b><small>${SEIS[p.s][0]} · viimati ${millal(p.viimati)}</small></span><span class="num">${eur(p.eur)}</span></button></li>`).join('');
  const r = [...P].sort((a, b) => b.eur - a.eur); if (on) { $('h-kuhu').textContent = r.length > 3 && KOKKU ? `Kolm projekti annavad ${Math.round(r.slice(0, 3).reduce((q, p) => q + p.eur, 0) / KOKKU * 100)}% väärtusest` : 'Kuhu kulu läheb'; $('vordlus').innerHTML = (koik ? r : r.slice(0, 8)).map(p => `<li><span><b>${esc(p.nimi)}</b><small>${tok(p.tok)} tokenit, ${mitu(p.vest, 'vestlus', 'vestlust')}</small></span><span class="r"><i style="width:${r[0].eur ? p.eur / r[0].eur * 100 : 0}%"></i></span><b class="num">${eur(p.eur)}</b></li>`).join(''); $('koik').hidden = r.length <= 8; $('koik').textContent = koik ? 'Näita vähem' : `Näita kõiki ${r.length} projekti`; $('koik').setAttribute('aria-expanded', koik); }
  $('tabel').innerHTML = [...nadalad].reverse().map(d => `<tr><td>${dd(d.a)}–${dd(d.b)}</td><td class="num">${eur(d.e)}</td><td class="num">${tok(d.t)}</td></tr>`).join('');
}
$('jarjestus').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vali(b); jarg = b.dataset.j; naitaKoik(); } }); $('koik').onclick = () => { koik = !koik; naitaKoik(); };

/* ---------- Ligipääs lukus lehtedele ---------- */
/* Lukus leht on krüptitud pakk (16 B vaba, iv 12 B, AES-256-GCM). Võtme toob omaniku link /projektid/#yhenda=<leht>.<võti>: kui võti pakki avab, läheb see andmebaasi. #-osa serverisse ei jõua. */
const LUKUS = { pootsman: { nimi: 'Pootsman', v: '#1f5f8b' } }; let yhenda = null;
{ const m = location.hash.match(/^#yhenda=([a-z]{3,20})\.([\w-]{43})$/); if (m && LUKUS[m[1]]) yhenda = { id: m[1], voti: m[2].replace(/-/g, '+').replace(/_/g, '/') + '=' }; if (/^#yhenda/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
addEventListener('hashchange', () => { if (/^#yhenda/.test(location.hash)) location.reload(); }); // link avati juba lahti oleval töölaual
async function yhendaLeht() {
  if (!yhenda) return; const { id, voti: k } = yhenda, U = LUKUS[id]; yhenda = null; teata(`Ühendan lehte „${U.nimi}“ …`);
  try {
    const r = await fetch(`/${id}/leht.bin`, { cache: 'no-cache' }); if (!r.ok) throw Error('vork'); const b = new Uint8Array(await r.arrayBuffer());
    try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(16, 28) }, await crypto.subtle.importKey('raw', Uint8Array.from(atob(k), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']), b.subarray(28)); } catch { return teata('See link ei sobi enam. Küsi uus.'); }
    await F.setDoc(F.doc(db, 'votmed', id), { ...U, voti: k }); teata(`Leht „${U.nimi}“ on ühendatud.`); $('h-lig').scrollIntoView({ block: 'center' });
  } catch (e) { e.code ? salvestusviga(e) : teata('Lehte ei saanud ühendada. Ava link uuesti.'); }
}
const LUKK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7 10V7.500a5 5 0 0 1 10 0V10h1a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 18 21H6a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 6 10zm2.200 0h5.600V7.500a2.800 2.800 0 0 0-5.600 0z"/></svg>';
function ligipaas() {
  const L = id => lukud.find(l => l.id === id) || { nimi: id, v: '#4a5488' }, T = [...taotlused].sort((a, b) => (a.seis !== 'ootab') - (b.seis !== 'ootab') || b.t - a.t), o = T.filter(t => t.seis === 'ootab').length; $('h-lig').textContent = o ? `${o === 1 ? 'Üks inimene küsib' : o + ' inimest küsivad'} ligipääsu` : 'Ligipääs lukus lehtedele'; $('taotlused').hidden = !T.length;
  $('taotlused').innerHTML = T.map(t => `<li><span class="logo" style="--v:${varv(L(t.leht).v)}" aria-hidden="true">${esc((t.nimi || t.epost || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><span><b>${esc(t.nimi || t.epost)}</b><small>${esc(t.epost)}</small><small>${esc(L(t.leht).nimi)}${t.t ? `, ${millal(D(new Date(t.t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })))}` : ''}</small></span><span class="teod">${t.seis === 'ootab' ? `<button type="button" class="nupp" data-t="${esc(t.id)}" data-o="keeldutud">Keeldu</button><button type="button" class="nupp pea-nupp" data-t="${esc(t.id)}" data-o="lubatud">Luba</button>` : `<span class="otsus">${t.seis === 'lubatud' ? TEHTUD + 'Lubatud' : 'Keeldusid'}</span><button type="button" class="nupp" data-t="${esc(t.id)}" data-o="">Võta tagasi</button>`}</span></li>`).join('');
  $('lukud').innerHTML = lukud.map(l => { const k = taotlused.filter(t => t.leht === l.id && t.seis === 'lubatud').length; return `<li><span class="logo" style="--v:${varv(l.v)}">${LUKK}</span><span><b>${esc(l.nimi || l.id)}</b><small>${k ? `ligipääs ${k === 1 ? 'ühel inimesel' : k + ' inimesel'}` : 'ligipääs ainult sinul'}</small></span>${LUKUS[l.id] ? `<a class="nupp" href="/${l.id}/" aria-label="Ava ${esc(l.nimi)}">Ava</a>` : ''}</li>`; }).join('') || '<li style="grid-template-columns:1fr"><small>Ühtegi lukus lehte ei ole veel ühendatud.</small></li>';
}
$('taotlused').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const r = F.doc(db, 'taotlused', b.dataset.t); b.disabled = true; (b.dataset.o ? F.updateDoc(r, { seis: b.dataset.o }) : F.deleteDoc(r)).catch(salvestusviga).finally(() => { b.disabled = false; }); });

/* ---------- Ühe projekti leht ---------- */
const L = $('leht'); let lahti = null, muudab = false;
function ava(p) {
  lahti = p.id; const l = lopp(p), n = nadalad.map(w => { let s = 0; for (let d = w.a; d <= w.b; d += PAEV) s += p.paevad.get(d) || 0; return [w, s]; }).filter(([w]) => w.b >= p.algus && w.a <= p.viimati), mx = Math.max(1e-9, ...n.map(x => x[1])), nyyd = p.e.findIndex(e => !e[1]);
  const tegemata = a => `<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9.600" fill="none" stroke="${a ? 'var(--reb)' : 'var(--mut)'}" stroke-width="2.4" ${a ? '' : 'opacity=".5"'}/>${a ? '<circle cx="11" cy="11" r="4.500" fill="var(--reb)"/>' : ''}</svg>`, link = aadress(p.link), nupp = t => link ? `<a class="nupp pea-nupp" style="text-decoration:none" href="${esc(link)}" target="_blank" rel="noopener">${t}</a>` : '';
  L.style.setProperty('--v', p.v); L.innerHTML = `<div class="dpea">${maed(p, 132)}<div>${logo(p)}<button type="button" class="sulge" aria-label="Sulge" data-sulge><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></button></div></div><div class="dsisu" tabindex="-1"><div><h2 id="dnimi">${esc(p.nimi)}</h2>${seis(p)}</div>${muudab ? vorm(p) : `
  ${p.o ? `<div class="kysimus"><p>${esc(p.o)}</p><div class="teod2">${nupp('Vasta vestluses')}<button type="button" class="nupp" data-otsustatud>Otsustatud</button></div></div>` : ''}
  <section><h3>Etapid</h3>${p.e.length ? `<ol class="joon">${p.e.map((e, i) => `<li>${e[1] ? TEHTUD : tegemata(i === nyyd)}<b>${esc(e[0])}</b><small>${e[1] ? 'valmis ' + pikk(D(e[1])) : i === nyyd ? p.s === 'paus' ? 'järgmine, praegu pausil' : 'praegu töös' : 'ees'}</small></li>`).join('')}</ol>${l ? `<div class="lopp"><b>Valmis umbes ${pikk(l.aeg)}</b><span>Üks etapp on võtnud keskmiselt ${mitu(l.tempo, 'päeva', 'päeva')}, ees on veel ${l.j}.</span></div>` : p.s === 'paus' ? '<div class="lopp"><span>Projekt on pausil, seega lõppu ei arvutata.</span></div>' : ''}` : '<p class="vaike">Etapid on kirja panemata, seega lõppu ei arvutata.</p>'}</section>
  ${p.m.length ? `<section><h3>Viimased muudatused</h3><ul class="muud">${p.m.slice(0, 6).map(m => `<li><span>${millal(m[0])}</span>${esc(m[1])}</li>`).join('')}</ul></section>` : muudatused[p.id]?.viga ? `<section><h3>Viimased muudatused</h3><p class="vaike">${esc(muudatused[p.id].viga)}</p></section>` : ''}
  <section><h3>Kulu</h3><dl class="nelik"><div><dt>Arvestuslik väärtus</dt><dd>${eur(p.eur)}</dd></div><div><dt>Tokeneid</dt><dd>${tok(p.tok)}</dd></div><div><dt>Vestlusi</dt><dd>${arv(p.vest)}</dd></div><div><dt>Osa kogu summast</dt><dd>${KOKKU && p.eur / KOKKU >= .01 ? arv(p.eur / KOKKU * 100) : 'alla 1'}%</dd></div></dl>
  ${n.length > 2 && p.viimati > BAAS ? `<div class="tulbad" role="img" aria-label="Kulu nädalate kaupa, suurim nädal ${eur(mx)}">${n.map(([w, s]) => `<i class="${s ? '' : 'o'}" style="height:${s / mx * 100}%" title="${dd(w.a)}–${dd(w.b)}: ${eur(s)}"></i>`).join('')}</div><p class="otsad"><span>${dd(p.algus)}</span><span>nädalate kaupa</span><span>${dd(p.viimati)}</span></p>` : `<p class="vaike" style="margin-top:12px">${p.algus === p.viimati ? `Töö käis ühel päeval, ${pikk(p.algus)}.` : `Töö käis ${pikk(p.algus)} kuni ${pikk(p.viimati)}.`}</p>`}</section>
  <div class="teod2">${p.o ? '' : nupp('Ava vestlus')}<button type="button" class="nupp" data-muuda>Muuda</button></div>`}</div>`;
  if (!L.open) { L.showModal(); L.querySelector('.dsisu').scrollTop = 0; document.documentElement.style.overflow = 'hidden'; }
}
const etapiRida = e => `<div class="etapp"><input type="checkbox" aria-label="Etapp on valmis" ${e[1] ? 'checked' : ''} data-kp="${esc(e[1] || '')}"><input type="text" value="${esc(e[0])}" aria-label="Etapi nimi" maxlength="80"><button type="button" class="ara" aria-label="Eemalda etapp" data-ara><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>`;
const vorm = p => `<form class="vorm" id="muuda"><label><span>Seis</span><select name="s">${['toos', 'paus', 'valmis'].map(k => `<option value="${k}" ${(p.s === 'ootab' ? 'toos' : p.s) === k ? 'selected' : ''}>${SEIS[k][0]}</option>`).join('')}</select></label><label><span>Mis ootab sinu otsust?</span><textarea name="o" maxlength="200">${esc(p.o || '')}</textarea></label><div class="vali"><span>Etapid (linnuke = valmis)</span><div id="etapiread" style="display:grid;gap:8px">${p.e.map(etapiRida).join('')}</div><div><button type="button" class="nupp" data-lisa>Lisa etapp</button></div></div><label><span>Vestluse link</span><input name="link" type="url" inputmode="url" placeholder="https://claude.ai/…" value="${esc(p.link || '')}"></label><label><span>GitHubi repo</span><input name="repo" type="text" autocapitalize="none" spellcheck="false" placeholder="omanik/repo" value="${esc(p.repo || '')}"></label><label><span>Haru (tühi = põhiharu)</span><input name="haru" type="text" autocapitalize="none" spellcheck="false" value="${esc(p.haru || '')}"></label><p class="viga" id="vormiviga" role="status" hidden></p><div class="teod2"><button class="nupp pea-nupp">Salvesta</button><button type="button" class="nupp" data-loobu>Loobu</button></div></form>`;
const salvesta = (id, M) => F.updateDoc(F.doc(db, 'laud', 'projektid'), Object.fromEntries(Object.entries(M).map(([k, v]) => [`p.${id}.${k}`, v ?? F.deleteField()])));
L.addEventListener('close', () => { document.documentElement.style.overflow = ''; lahti = null; muudab = false; });
L.addEventListener('click', e => {
  const t = q => e.target.closest(q), p = P.find(q => q.id === lahti); if (e.target === L && !muudab || t('[data-sulge]')) L.close(); else if (!p) return; else if (t('[data-muuda]')) { muudab = true; ava(p); L.querySelector('.dsisu').scrollTop = 0; } else if (t('[data-loobu]')) { muudab = false; ava(p); }
  else if (t('[data-lisa]')) { $('etapiread').insertAdjacentHTML('beforeend', etapiRida(['', ''])); $('etapiread').lastElementChild.querySelector('[type=text]').focus(); } else if (t('[data-ara]')) t('.etapp').remove(); else if (t('[data-otsustatud]')) salvesta(p.id, { o: null, oa: null }).then(() => teata('Otsus on tehtud.'), salvestusviga);
});
L.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, p = P.find(q => q.id === lahti), V = n => f.elements[n].value.trim(), viga = t => { $('vormiviga').textContent = t; $('vormiviga').hidden = false; $('vormiviga').scrollIntoView({ block: 'nearest' }); }; if (V('repo') && !/^[\w.-]+\/[\w.-]+$/.test(V('repo'))) return viga('Repo kirjuta kujul omanik/repo.'); if (V('link') && !aadress(V('link'))) return viga('Link peab algama https://');
  const E = [...f.querySelectorAll('.etapp')].map(r => { const [c, n] = r.querySelectorAll('input'); return { n: n.value.trim(), a: c.checked ? c.dataset.kp || iso(TANA) : '' }; }).filter(x => x.n), o = V('o'); // Firestore ei luba loendit loendi sees
  const b = f.querySelector('.pea-nupp'); b.disabled = true; salvesta(p.id, { s: V('s'), o: o || null, oa: o ? o === p.o && p.oa || iso(TANA) : null, et: E, link: V('link') || null, repo: V('repo') || null, haru: V('haru') || null }).then(() => { muudab = false; const q = P.find(z => z.id === lahti); if (q) ava(q); teata('Salvestatud.'); github(); }, x => { b.disabled = false; salvestusviga(x); });
});
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'), p = b && P.find(q => q.id === b.dataset.p); if (p) { muudab = false; ava(p); } });
const TEADE = $('teade'); let tk; function teata(t) { const e = TEADE; (L.open ? L : document.body).append(e); e.textContent = t; e.hidden = false; clearTimeout(tk); tk = setTimeout(() => { e.hidden = true; }, 3200); }
const salvestusviga = e => { console.warn(e); teata(e?.code === 'permission-denied' ? 'Andmebaas ei lubanud seda. Logi uuesti sisse.' : 'Salvestamine ei õnnestunud. Proovi uuesti.'); };

/* ---------- GitHub: viimased muudatused otse, ainult lugemise õigusega võtmega ---------- */
let voti = '', ghJrk = 0;
async function github() {
  const nr = ++ghJrk, R = Object.entries(laud?.p || {}).filter(([, p]) => /^[\w.-]+\/[\w.-]+$/.test(p.repo || '')); $('ghara').hidden = !voti; let vead = 0;
  $('ghseis').textContent = !voti ? 'Viimaste muudatuste nägemiseks tee GitHubis võti (fine-grained token), mis saab ainult sinu repode sisu lugeda, ja kleebi see siia. Võti läheb sinu andmebaasi, kust seda näed ainult sina.' : R.length ? 'Küsin muudatusi …' : 'Võti on olemas. Lisa igale projektile „Muuda“ alt repo, siis tulevad ka muudatused.'; if (!R.length) return;
  await Promise.all(R.map(async ([id, p]) => { try { const r = await fetch(`https://api.github.com/repos/${p.repo}/commits?per_page=6${p.haru ? '&sha=' + encodeURIComponent(p.haru) : ''}`, { headers: { Accept: 'application/vnd.github+json', ...(voti ? { Authorization: 'Bearer ' + voti } : {}) }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); muudatused[id] = { m: (await r.json()).map(c => [D(new Date(c.commit.committer.date).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' })), c.commit.message.split('\n')[0].slice(0, 140)]) }; } catch (e) { vead++; muudatused[id] = { m: [], viga: /401|403/.test(e.message) ? 'GitHub ei lubanud: kontrolli võtit.' : /404/.test(e.message) ? 'GitHub ei leidnud seda repot või harust. Kas võtmel on sellele õigus?' : 'GitHub praegu ei vasta.' }; } }));
  if (nr !== ghJrk) return; if (voti) $('ghseis').textContent = vead ? `${mitu(vead, 'repo', 'repo')} ei vastanud. Ava projekt, siis näed põhjust.` : `Muudatused on käes ${mitu(R.length, 'repost', 'repost')}.`; naitaKoik(); if (lahti && !muudab) ava(P.find(p => p.id === lahti));
}
$('ghvorm').addEventListener('submit', e => { e.preventDefault(); const v = $('ghvoti').value.trim(); if (!/^[\w]{20,255}$/.test(v)) return teata('See ei näe välja nagu GitHubi võti.'); F.setDoc(F.doc(db, 'laud', 'github'), { voti: v }).then(() => { $('ghvoti').value = ''; teata('Võti on salvestatud.'); }, salvestusviga); });
$('ghara').onclick = () => F.deleteDoc(F.doc(db, 'laud', 'github')).then(() => teata('Võti on eemaldatud.'), salvestusviga);

/* ---------- Esimesed andmed failist ---------- */
$('fail').addEventListener('change', async e => {
  const f = e.target.files[0], ei = t => { $('failiviga').textContent = t; $('failiviga').hidden = false; }; e.target.value = ''; if (!f) return; $('failiviga').hidden = true;
  try { const d = JSON.parse(await f.text()); if (!d || typeof d.p !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(d.seis) || !Object.keys(d.p).length || !Object.entries(d.p).every(([k, p]) => /^[a-z0-9]{1,30}$/.test(k) && p.nimi && p.eur >= 0)) return ei('See fail ei ole töölaua andmefail.'); const w = F.writeBatch(db); w.set(F.doc(db, 'laud', 'projektid'), { seis: d.seis, p: d.p }); await w.commit(); teata('Andmed on salvestatud.'); }
  catch (x) { if (x instanceof SyntaxError) ei('See fail ei ole töölaua andmefail.'); else { salvestusviga(x); ei('Andmeid ei saanud salvestada.'); } }
});

/* ---------- Sisselogimine ---------- */
let A, F, auth, db, lahkud = [];
const uks = (jutt, viga = '', nupp = true) => { $('laud').hidden = true; $('uks').hidden = false; $('uksejutt').textContent = jutt; $('sisse').hidden = !nupp; $('vale').hidden = !viga; $('vale').textContent = viga; };
const peata = () => { for (const f of lahkud) f(); lahkud = []; laud = null; kulu = {}; taotlused = []; lukud = []; muudatused = {}; voti = ''; P = []; if (L.open) L.close(); for (const i of ['ootab', 'taotlused', 'lukud', 'kaardid', 'vaiksed', 'vordlus', 'tabel', 'summa', 'summa2', 'tana', 'tana2', 'nadal', 'nadal2', 'loe', 'virm']) $(i).replaceChildren(); L.replaceChildren(); };
/** Kas see konto on omanik, ütleb andmebaas: võõras ei saa ühtegi rida lugeda. */
async function sees(u) {
  peata(); if (!u) return uks(yhenda ? `Logi sisse, siis ühendan lehe „${LUKUS[yhenda.id].nimi}“.` : 'See töölaud avaneb ainult omanikule.'); uks('Avan töölauda …', '', false); const minu = f => (...a) => { if (auth.currentUser?.uid === u.uid) f(...a); };
  try { const s = await F.getDocFromServer(F.doc(db, 'laud', 'projektid')); if (auth.currentUser?.uid !== u.uid) return; laud = s.data() || null; } catch (e) { if (auth.currentUser?.uid !== u.uid) return; if (e.code === 'permission-denied') { await A.signOut(auth); keelatud = true; return uks('See töölaud avaneb ainult omanikule.', 'Sellel kontol ei ole siia ligipääsu. Andmeid ei laaditud.'); } console.warn(e); return uks('See töölaud avaneb ainult omanikule.', 'Andmebaas praegu ei vasta. Proovi varsti uuesti.'); }
  lae(); $('uks').hidden = true; $('laud').hidden = false; scrollTo(0, 0); naitaKoik(); ligipaas(); joonista(true); yhendaLeht(); const ei = e => { console.warn(e); if (e.code !== 'permission-denied') teata('Ühendus andmebaasiga katkes.'); };
  let repod = null; lahkud = [
    F.onSnapshot(F.doc(db, 'laud', 'projektid'), minu(s => { laud = s.data() || null; lae(); naitaKoik(); if (lahti && !muudab) { const p = P.find(q => q.id === lahti); p ? ava(p) : L.close(); } const r = JSON.stringify(Object.entries(laud?.p || {}).map(([k, p]) => [k, p.repo, p.haru])); if (r !== repod) { repod = r; github(); } }), ei),
    F.onSnapshot(F.collection(db, 'kulu'), minu(s => { kulu = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); naitaKoik(); }), ei),
    F.onSnapshot(F.doc(db, 'laud', 'github'), minu(s => { voti = s.data()?.voti || ''; github(); }), ei),
    F.onSnapshot(F.collection(db, 'taotlused'), minu(s => { taotlused = s.docs.map(d => ({ id: d.id, ...d.data(), t: d.data().aeg?.toMillis?.() || 0 })); ligipaas(); }), ei),
    F.onSnapshot(F.collection(db, 'votmed'), minu(s => { lukud = s.docs.map(d => ({ id: d.id, nimi: d.data().nimi, v: d.data().v })); ligipaas(); }), ei)];
}
const lae = () => { for (const p of Object.values(laud?.p || {})) if (p.et) p.e = p.et.map(x => [x.n, x.a]); }; let keelatud = false;
$('sisse').onclick = () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); keelatud = false; $('vale').hidden = true; A.signInWithPopup(auth, p).catch(e => { if (/popup-closed|cancelled-popup/.test(e.code)) return; console.warn(e); $('vale').hidden = false; $('vale').textContent = /popup-blocked/.test(e.code) ? 'Brauser ei lubanud Google’i akent avada. Luba hüpikaknad ja proovi uuesti.' : 'Sisselogimine ei õnnestunud. Proovi uuesti.'; }); }; // aken peab avanema kohe vajutuse peale
$('valja').onclick = () => A.signOut(auth).catch(salvestusviga);
new ResizeObserver(() => { if (!$('laud').hidden) joonista(!geo); }).observe($('taevas')); $('reb').addEventListener('load', () => { if (!$('laud').hidden) joonista(); }); document.fonts?.ready.then(() => { if (!$('laud').hidden) joonista(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('laud').hidden && tana() !== TANA) naitaKoik(); });
(async () => {
  if (!S) return uks('Töölaud ei ole veel andmebaasiga ühendatud.', '', false);
  try { const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(SDK + n + '.js'))); A = a; F = f; const { emulaator, ...s } = S, r = app.initializeApp(s); auth = A.getAuth(r); auth.languageCode = 'et'; db = F.getFirestore(r); if (emulaator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:' + emulaator.auth, { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', emulaator.firestore); window.__t = { A, F, auth, db }; } }
  catch (e) { console.warn(e); return uks('See töölaud avaneb ainult omanikule.', 'Sisselogimine ei laadinud. Värskenda lehte.', false); }
  A.onAuthStateChanged(auth, u => { if (!u && keelatud) return; sees(u); });
})();
