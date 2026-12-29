'use strict';
/* Taevaraud, liides: avalehe taust on saare kaart (omaniku valitud kavand D, vt rpg/avaleht-kavandid/). Sama pilt mis mängu kaardil (pakk kaardipilt); esimene saar on värviline, teine ärkab siis, kui mõni kangelane on seal.
   Iga kangelane on kaardil seal, kus ta parasjagu on; valitud kangelase juurde sõidab vaade sujuvalt ja koduteelt temani viib helendav rada. Avanemisel laskub vaade kogu saare pealt valitud kangelase juurde.
   Kihid alt üles: kaart (lõuend), sama kaart elavana (U.avaelu, KOHAD.kaart: meri läigib, kraater hõõgub, tuled värelevad, pilvede varjud), rada, tumendus, kangelaste märgid.
     L.avakaart(O, kes, valik) → { el, mote(W, H, vaba), uuenda(), olek() }
       kes() kangelane, kes on valitud, või null · valik(K) märgile vajutati · vaba [x0, y0, x1, y1]: ekraani osa, mille keskele valitud koht tuleb · uuenda() pärast teise kangelase valimist
   Märgid on loendi täiendus: hiirega või sõrmega saab nendelt valida, klaviatuur ja ekraanilugeja kasutavad loendit. Nõrga graafikaga ja rahuliku liikumise seadega ei liigu midagi ise: vaade vahetub kohe. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v), sujuv = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), SAAR = [600, 540, 1500, 1300], KRAATER = [1322, 612];      // SAAR: esimese saare piirid plaadil
const rahulik = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };

/* Värviline maa plaadi peal. teine: ka Päevasaar on värviline. Jääb meelde, sest avaleht joonistatakse iga muudatusega uuesti */
let valmis = null; const koosta = (A, teine) => {
  if (valmis && valmis.A === A && valmis.teine === teine) return valmis; const p = A.p, c = U.pildid.louend(p.w, p.h), x = c.getContext('2d'), [a, b, w, h] = p.pesa, vee = U.pildid.louend(672, 360), y = vee.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high'; x.drawImage(A.plaat, 0, 0, p.w, p.h); x.save(); if (!teine) { const [x0, y0, x1, y1] = p.vahe; x.beginPath(); x.moveTo(0, y0); x.lineTo(x0, y0); x.lineTo(x1, y1); x.lineTo(p.w, y1); x.lineTo(p.w, p.h); x.lineTo(0, p.h); x.clip(); } x.drawImage(A.pilt, a, b, w, h); x.restore();
  /* plaadi serv läheb sujuvalt taustaks üle (sama värv mis .tr-avakaart): servaaladel ulatub vaade sellest üle */
  for (const [x0, y0, x1, y1] of [[0, 0, 70, 0], [p.w, 0, p.w - 70, 0], [0, 0, 0, 70], [0, p.h, 0, p.h - 70]]) { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(13,20,32,1)'); g.addColorStop(.12, 'rgba(13,20,32,1)'); g.addColorStop(1, 'rgba(13,20,32,0)'); x.fillStyle = g; x.fillRect(0, 0, p.w, p.h); }
  /* mask elavale kaardile: punane = maa (meri läigib ainult mujal), roheline = hõõguv kivi, sinine = tuled akendes */
  y.fillStyle = '#000'; y.fillRect(0, 0, 672, 360); y.drawImage(A.pilt, a / 4, b / 4, w / 4, h / 4); const M = y.getImageData(0, 0, 672, 360), D = M.data, L = U.pildid.louend(672, 360), l = L.getContext('2d', { willReadFrequently: true }); l.drawImage(A.pilt, a / 4, b / 4, w / 4, h / 4); const E = l.getImageData(0, 0, 672, 360).data;
  for (let i = 0; i < D.length; i += 4) { const r = E[i], g = E[i + 1], s = E[i + 2], t = E[i + 3] / 255; D[i] = t * 255; D[i + 1] = t * piira((r - 1.25 * g - 40) * 4, 0, 255); D[i + 2] = t * piira((r + g - 2.2 * s - 150) * 2, 0, 255); D[i + 3] = 255; } y.putImageData(M, 0, 0); return (valmis = { A, teine, c, mask: vee });
};

if (U.avaelu) U.avaelu.KOHAD.kaart = {
  punkte: 1.7e6, pildid: () => Promise.resolve([valmis.mask]), nimed: ['E'], u: ['vaade', 'koht', 'saar'], vaade: q => q.o.vaade(),
  F: `precision highp float;varying vec2 v;uniform sampler2D P,E;uniform vec2 px,koht,saar;uniform float t,sahv;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 p){return n(p)*.55+n(p*2.1+7.3)*.3+n(p*4.3+1.7)*.15;}
void main(){
  vec2 w=v*px; vec3 e=texture2D(E,v).rgb, o=texture2D(P,v).rgb;
  /* meri: raudplaadil on vesi sinakam kui kivi. Kaks teineteisele vastu liikuvat lainetust, läige ainult seal, kus nad kohtuvad */
  float me=(1.-smoothstep(.02,.5,e.r))*smoothstep(-.02,.06,o.b-o.r), a=n(vec2(w.x*.055+t*.35,w.y*.17-t*.22)), b=n(vec2(w.x*.048-t*.28,w.y*.19+t*.26)), la=smoothstep(.52,.95,a*b*2.1), suur=m(w*.0042+vec2(t*.018,-t*.012));
  o*=1.+me*(suur-.48)*.75; o+=me*vec3(.20,.29,.36)*la*(.22+.5*suur);
  /* kraater ja hõõguv kivi: kuumus voolab, kuma hingab ümbrusel */
  float vo=m(w*.030+vec2(t*.10,-t*.16)), hi=.5+.5*sin(t*.9); o*=1.+e.g*((vo-.42)*1.9+.16*hi); o.g+=o.r*e.g*max(0.,vo-.55)*.6;
  vec2 k=(w-saar)*vec2(1.,1.35); float kk=dot(k,k); o+=vec3(1.,.34,.10)*(exp(-kk/5200.)*.16+exp(-kk/42000.)*.085)*(.72+.38*hi+.3*(n(vec2(t*1.7,2.))-.5));
  /* sädemed kraatrist */
  for(int i=0;i<9;i++){float f=float(i),s=fract(t*(.07+.021*mod(f,4.))+f*.37),c=floor(t*(.07+.021*mod(f,4.))+f*.37);vec2 z=saar+vec2((h(vec2(f,c))-.5)*64.+sin(s*7.+f)*9.+s*26.,-s*(80.+60.*h(vec2(c,f))));vec2 r=w-z;o+=vec3(1.,.52,.18)*exp(-dot(r,r)*.42)*sin(s*3.1416);}
  /* tuled akendes ja tõrvikutel */
  o*=1.+e.b*(1.-e.g)*(n(vec2(t*3.1+floor(w.x*.06)*3.7,floor(w.y*.06)*5.1))-.45)*.85;
  /* pilvede varjud ja õhuke udu mere kohal */
  float pi=m(w*.0021+vec2(-t*.016,t*.006)); o*=1.-.42*smoothstep(.46,.74,pi); float ud=m(vec2(w.x*.0032-t*.022,w.y*.0075+t*.008)); o=mix(o,vec3(.17,.20,.25),smoothstep(.52,.86,ud)*(.10+.26*me));
  /* valgus valitud kangelase ümber */
  vec2 d=w-koht; o*=1.+.55*exp(-dot(d,d)/9000.); o+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)/170.; gl_FragColor=vec4(o*sahv,sahv);
}`,
  sea(gl, u, q) { const k = q.o.koht(); gl.uniform2f(u.koht, k[0], k[1]); gl.uniform2f(u.saar, KRAATER[0], KRAATER[1]); }
};

let avatud = 0;      // vaade laskub kogu saare pealt ainult esimesel korral
U.osad.avakaart = L => {
  const h = U.h, m = L.m; let vana = null;      // viimane vaade: lehte uuesti joonistades ei hüppa kaart algusse
  L.avakaart = (O, kes, valik) => {
    const kaardikiht = h('div.kaart'), rada = h('div.rada'), margid = h('div.margid'), el = h('div.tr-avakaart', { 'aria-hidden': 'true' }, kaardikiht, rada, h('div.vari'), margid);
    let A = null, W = 0, H = 0, vaba = [0, 0, 1, 1], V = vana ? Object.assign({}, vana) : null, algus = null, siht = null, t0 = 0, kestab = 0, raf = 0, elus = true, muutus = true, M = [], tee = '', rahu = rahulik() || !!(m.M && m.M.lihtne && m.M.lihtne());
    const HK = () => m.profiil.kangelased, omal = K => { const id = K.edu && K.edu.ala; return id && A.p.kohad[id] ? id : 'kyla'; }, koht = K => A.p.kohad[omal(K)], all = () => (H > W ? Math.min(H * .66, vaba[3] + 40) : H), vahim = () => Math.max(W / A.p.w, all() / A.p.h);      // all: telefonis on alumine kolmandik loendi all tume, seal ei pea kaarti olema
    /* vaade: s = ekraani pikslit plaadi piksli kohta, (x, y) = plaadi punkt, mis on vaba osa keskel */
    const piirid = v => { const s = Math.max(v.s, vahim()), cx = (vaba[0] + vaba[2]) / 2, cy = (vaba[1] + vaba[3]) / 2; return { s, x: piira(v.x, cx / s, A.p.w - (W - cx) / s), y: piira(v.y, cy / s, A.p.h - (all() - cy) / s) }; }, nihe = v => [(vaba[0] + vaba[2]) / 2 - v.x * v.s, (vaba[1] + vaba[3]) / 2 - v.y * v.s];
    const kogu = () => { const [a, b, c, d] = SAAR; return piirid({ s: Math.min((vaba[2] - vaba[0]) / (c - a), (vaba[3] - vaba[1]) / (d - b)), x: (a + c) / 2, y: (b + d) / 2 }); };
    /* kaardi serva lähedal olija jääb ikka vabasse osasse: siis ulatub vaade üle plaadi serva, kus meri läheb taustaks üle */
    const lahedalt = K => { const k = koht(K), s = piira(Math.min(W, H * 1.6) / 1220, .62, 1.6); const v = piirid({ s, x: k[0] + (vaba[2] - vaba[0] < 280 ? 30 / s : 0), y: k[1] + (H > W ? 0 : 26) }), [nx, ny] = nihe(v), a = nx + k[0] * v.s, b = ny + k[1] * v.s; v.x += (a - piira(a, vaba[0] + 46, Math.max(vaba[0] + 46, vaba[2] - 160))) / v.s; v.y += (b - piira(b, vaba[1] + 37, Math.max(vaba[1] + 37, vaba[3] - 37))) / v.s; return v; };
    const pane = () => {
      const [x, y] = nihe(V), T = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + V.s.toFixed(5) + ')'; kaardikiht.style.transform = rada.style.transform = T;
      for (const q of M) q.e.style.transform = 'translate(' + (x + q.x * V.s + q.dx).toFixed(1) + 'px,' + (y + q.y * V.s + q.dy).toFixed(1) + 'px)';
    };
    const samm = nyyd => { raf = 0; if (!elus || !el.isConnected || !siht) return; const t = kestab ? piira((nyyd - t0) / kestab, 0, 1) : 1, k = sujuv(t); V = { s: algus.s * Math.pow(siht.s / algus.s, k), x: algus.x + (siht.x - algus.x) * k, y: algus.y + (siht.y - algus.y) * k }; if (t >= 1) { V = siht; siht = null; } vana = V; pane(); if (siht) raf = requestAnimationFrame(samm); };
    const soida = (v, ms) => { algus = V || v; if (!V || rahu || !ms) { V = vana = v; siht = null; pane(); return; } siht = v; t0 = performance.now(); kestab = ms; if (!raf) raf = requestAnimationFrame(samm); };
    /* rada kodust valitud kangelaseni, mööda kaardi teid */
    const joonistaRada = K => {
      const id = K && omal(K), T = id && R.yl && R.yl.teekond && R.maailm ? R.yl.teekond(R.maailm.kodu(id).id, id) : [], d = []; for (let i = 1; i < T.length; i++) { const a = A.p.teed[T[i - 1] + '-' + T[i]], b = A.p.teed[T[i] + '-' + T[i - 1]], q = a || (b && b.slice().reverse()); if (q) d.push('M' + q.map(z => z[0] + ' ' + z[1]).join('L')); }
      const v = d.join(''); if (v === tee) return; tee = v; rada.innerHTML = v ? '<svg viewBox="0 0 ' + A.p.w + ' ' + A.p.h + '" width="' + A.p.w + '" height="' + A.p.h + '"><path class="kuma" d="' + v + '"/><path class="joon" d="' + v + '"/></svg>' : '';
    };
    /* märgid: samas paigas olijad seisavad lehvikuna kõrvuti, valitu on keskel ja teiste ees */
    const joonistaMargid = K0 => {
      const nimed = {}; for (const K of HK()) (nimed[omal(K)] = nimed[omal(K)] || []).push(K); M = [];
      for (const id in nimed) { const R1 = nimed[id].slice().sort((a, b) => (b === K0) - (a === K0)); R1.forEach((K, i) => { const on = K === K0, k = A.p.kohad[id], n = i ? Math.ceil(i / 2) * (i % 2 ? 1 : -1) : 0, e = h('div.mark', { klass: (on ? 'valitud' : '') , onclick: () => valik(K) }, U.pildid.nimePilt(K.nimi || '', 4, K.nimi ? null : { v: 'must' }), h('span', h('b', K.nimi || '———'), h('small', (R.maailm && R.maailm.alad && R.maailm.alad[K.edu && K.edu.ala] || {}).nimi || ''))); e.dataset.id = K.id; M.push({ e, on, vait: R1.length > 1 && !on, x: k[0], y: k[1], dx: n * 50, dy: i ? 56 : 0 }); }); }
      margid.replaceChildren(...M.map(q => q.e));
    };
    /* nimed ei lähe teise märgi alla ega veeru taha: siis on nimi vasakul või jääb ainult märk; loendi alla jääv märk on peidus. Arvutatakse vaate lõppseisu järgi, et sõidu ajal midagi ei vilguks */
    const sea = v => {
      const [x, y] = nihe(v), P = M.map(q => ({ q, x: x + q.x * v.s + q.dx, y: y + q.y * v.s + q.dy })), vana2 = [];
      for (const a of P.sort((a, b) => b.q.on - a.q.on)) {
        const e = a.q.e, r = a.q.on ? 34 : 26, l = e.querySelector('span').offsetWidth || 90, peidus = !a.q.on && (a.x < vaba[0] + r || a.x > vaba[2] || a.y - r < vaba[1] - 6 || a.y + r > vaba[3] + 6), kast = s => (s > 0 ? [a.x + r, a.y - 20, a.x + r + 12 + l, a.y + 20] : [a.x - r - 12 - l, a.y - 20, a.x - r, a.y + 20]);
        const vabaks = b => (a.q.on || (b[0] > vaba[0] && b[2] < vaba[2])) && !vana2.some(z => b[0] < z[2] && z[0] < b[2] && b[1] < z[3] && z[1] < b[3]) && !P.some(o => o !== a && b[0] < o.x + 32 && b[2] > o.x - 32 && b[1] < o.y + 32 && b[3] > o.y - 32), k = a.q.vait || peidus ? 0 : vabaks(kast(1)) ? 1 : vabaks(kast(-1)) ? -1 : a.q.on ? 1 : 0;
        e.classList.toggle('peidus', peidus); e.classList.toggle('vait', !k); e.classList.toggle('vasak', k < 0); if (k) vana2.push(kast(k));
      }
    };
    const uuenda = ms => { if (!A || !W) return; const K = kes(); joonistaRada(K); joonistaMargid(K); el.classList.toggle('tyhi', !K); if (V && muutus) V = piirid(V); const v = K ? lahedalt(K) : kogu(); sea(v); soida(v, ms === undefined ? 1100 : ms); if (V) pane(); };
    const elama = () => { const c = kaardikiht.querySelector('canvas'); if (U.avaelu && c && !rahu) U.avaelu.alusta(el, kaardikiht, valmis.c, 'kaart', { W, H, M: m.M, vaade: () => { const [x, y] = nihe(V); return [-x / V.s / A.p.w, -y / V.s / A.p.h, W / V.s / A.p.w, H / V.s / A.p.h]; }, koht: () => { const K = kes(); return K ? koht(K) : [-999, -999]; } }); };
    const alusta = q => {
      if (!elus || !q) return !!q; A = q; const K = kes(), c = koosta(A, HK().some(k => R.maailm.saar(k.edu && k.edu.ala) > 1)).c; if (c.parentNode !== kaardikiht) kaardikiht.replaceChildren(c); kaardikiht.style.width = rada.style.width = A.p.w + 'px'; kaardikiht.style.height = rada.style.height = A.p.h + 'px'; el.classList.add('valmis');
      if (!avatud && !rahu && K) V = kogu(); const esimene = !avatud; avatud = 1; uuenda(esimene ? 2600 : muutus ? 0 : 1100); elama(); return true;
    };
    O.tyhista.push(() => { elus = false; if (raf) cancelAnimationFrame(raf); });
    return {
      el, uuenda, olek: () => ({ V: V && Object.assign({}, V), soidab: !!siht, valmis: !!A, koht: A && kes() ? koht(kes()) : null, vaba: vaba.slice() }),
      /* tagastab lubaduse: false = kaarti ei ole (leht paneb maalitud tausta) */
      mote(w, hh, v) { muutus = W !== w || H !== hh; W = w; H = hh; vaba = v; el.style.setProperty('--vx', Math.round((v[0] + v[2]) / 2) + 'px'); if (A) return Promise.resolve(alusta(A)); return L.kaardiPildid ? L.kaardiPildid().then(alusta, () => false) : Promise.resolve(false); }
    };
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
