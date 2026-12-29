'use strict';
/* Taevaraud: mootori šeiderid (GLSL ES 3.00). Ainult tekst; kasutavad mootor.js ja mootor-fx.js.
   Ruumid: „iso" = CSS-pikslid suumil 1 (x paremale, y alla), s = x + y, d = x − y (suurem = lähemal),
   „kaamera ruum" = x paremale, y üles, z vaataja poole. Kõik normaalid ja valguse suunad on kaamera ruumis.
   Värvid on lineaarsed ja alfaga läbi korrutatud.
   NB! Windowsi brauserid tõlgivad šeiderid Microsofti kompilaatoriga (d3dcompiler_47), mis võib õigestki GLSL-ist kokku joosta ja kogu brauseri graafika kaasa võtta.
   Pärast iga šeideri muutmist käivita demo/test/suur/f6-windows.py.
   Päevasaar (rpg/MAAILM2.md): samad šeiderid koos reaga #define PAEV on tabelites nimega p_<nimi>. Mootor tõlgib need alles siis, kui avatakse esimene päevane ala; ilma selle reata on tekst täpselt sama mis enne, seega Loojasaare pilt ega hind ei muutu. */
(function (G) {
const R = G.RPG = G.RPG || {};
const PEA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp usampler2D;
const float PX = 32., PY = 16., PZ = 39.1918;
layout(std140) uniform Yld {
  vec4 uVaade;   // iso → klipp: xy korrutaja, zw nihe
  vec4 uSyg;     // x kaamera d, y 1 / ulatus, z aeg, w seadme piksleid CSS-piksli kohta (koos suumiga)
  vec4 uLraam;   // (s, d) → valguskaardi uv: xy korrutaja, zw nihe
  vec4 uTaust;   // ümbritsev valgus; w: 1 = siseruum
  vec4 uKuuV;    // taevavalguse värv × tugevus
  vec4 uKuuS;    // taevavalguse suund (kaamera ruum); w: 1 = varjukaart olemas
  vec4 uKuuM;    // xy: maailm → varjukaardi uv, zw: valguse poole nihe maas
  vec4 uUdu;     // udu värv, w tihedus
  vec4 uUdu2;    // xy triiv, z kihi kõrgus m, w laigulisus
  vec4 uKang;    // kangelase iso x, y, raadius, d
  vec4 uMuu;     // x märgus, y tuul, z avastamata ala heledus, w vihm
  vec4 uEkr;     // xy 1 / kaadri mõõt pikslites, zw puhvri kasutatav osa
  vec4 uTalv;    // x lumi maas ja asjade peal 0…1 (ala.ilm.talv)
  vec4 uAla;     // xy 1 / ala mõõt, z maapinna alfa tähendus (0 vesi, 1 kuma), w vee liik (0 meri, 1 raba)
};
const vec3 LUM = vec3(.2126, .7152, .0722);
#ifdef PAEV
layout(std140) uniform Paev {
  vec4 uPa;      // x leitse: 0 öö … 1 täis päev; y mitu kangelase varju; z varju suurim pikkus m; w varjupildi veeru laius m
  vec4 uPb;      // rgb taevavalgus kangelase varjus (sinine); w mitu meetrit varju annab üks meeter kõrgust
  vec4 uPc;      // rgb taevavalgus suures varjus (jahe); w kui palju peegeldab hele maa valgust kujudele tagasi
  vec4 uPd;      // rgb leitse (avastamata maa ja kaugus); w kui tugevalt kaugus hajub
  vec4 uPe;      // päeva serv: xy suund päeva poole, z kaugus nullpunktist m, w 1 = serv on olemas
  vec4 uPk[6];   // varjud: x, y, tugevus 0…1 (+ täisosa: kui palju suurem, 5% kaupa), veerg varjupildil (+ 8 × valguse suund 1…4096, kui see ei ole päikese oma: Koidu latern)
  vec4 uPf;      // xy: kui kaugele on vesi voolanud (m, ülesõit)
};
#endif
`;
/* Tipušeideri abilised */
const VS = `
vec4 klipp(vec2 iso, float d) { return vec4(iso * uVaade.xy + uVaade.zw, clamp((uSyg.x - d) * uSyg.y, -1., 1.), 1.); }
vec2 isoks(vec3 p) { return vec2((p.x + p.y) * PX, (p.x - p.y) * PY - p.z * PZ); }
vec2 nurk() { return vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); }
`;
/* Valgus: valguskaart hoiab iga värvikanali kohta summat ja suunda (r = summa, yzw = suund × summa), nii jääb punane valgus vasakult ja sinine paremalt eraldi. */
const VALGUS = `
#ifdef PAEV
vec3 TAEV = vec3(0.);                    // ümbritsev valgus selles punktis (paevas): lagedal uTaust, suures varjus jahe, kangelase varjus sinine
#define TAUST TAEV
float VABA = 1.;                        // kui palju päikest on siinses õhus
#define PAIKE * VABA
#else
#define TAUST uTaust.rgb
#define PAIKE
#endif
struct Kiht { vec4 r, g, b; };
vec3 summa(Kiht k) { return vec3(k.r.x, k.g.x, k.b.x); }
float kyrgus(float z) { float q = max(z - 1.5, 0.); return 1. / (1. + q * q * .30); }          // koht üleval saab maas olevat valgust vähem
vec3 hajus(Kiht k, vec3 n) { vec3 l1 = vec3(dot(k.r.yzw, n), dot(k.g.yzw, n), dot(k.b.yzw, n)), s = vec3(length(k.r.yzw), length(k.g.yzw), length(k.b.yzw)); return max(l1 + s * .22, 0.) / 1.22 + max(summa(k) - s, 0.) * .46; }   // suunatud osa + igast küljest tulev osa
/* Kõrgemal oleva koha jaoks tuleb madal valgus küljelt või alt: valguskaart hoiab suunda maapinna suhtes, siin pöörame selle piksli kõrgusele. */
Kiht kallak(Kiht k, float z) { const vec3 U = vec3(0., .866, .5); float q = clamp(z * .8, 0., 1.55) * .92; vec3 s = k.r.yzw + k.g.yzw + k.b.yzw; float a = dot(s, s); s -= U * dot(s, U) * q; float m = sqrt(a / max(dot(s, s), a * .12 + 1e-6)); k.r.yzw = (k.r.yzw - U * dot(k.r.yzw, U) * q) * m; k.g.yzw = (k.g.yzw - U * dot(k.g.yzw, U) * q) * m; k.b.yzw = (k.b.yzw - U * dot(k.b.yzw, U) * q) * m; return k; }
float kuuN(vec3 n) { return max((dot(n, uKuuS.xyz) + .22) / 1.22, 0.); }
vec3 varvi(vec3 alb, vec3 n, float laik, float ao, Kiht k, float kuu, float kf) {
  float yles = dot(n, vec3(0., .866, .5));
  vec3 v = TAUST * (.72 + .28 * yles) * ao + uKuuV.rgb * kuuN(n) * kuu + hajus(k, n) * kf * mix(ao, 1., .45);
#ifdef PAEV
  v += (uKuuV.rgb * (.25 + .75 * kuu) + TAUST) * vec3(1., .84, .62) * max(.5 - .5 * yles, 0.) * uPc.w * ao;      // hele maa valgustab kujusid altpoolt: vastu valgust seisja nägu on hämar, mitte must
#endif
  vec3 c = alb * v;
  if (laik > .05) {
    vec3 L = k.r.yzw * .4 + k.g.yzw * .45 + k.b.yzw * .15; float m = length(L); L /= max(m, 1e-4);
    float p = 10. + 110. * laik * laik;
    float a = pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), p), b = pow(max(dot(n, normalize(uKuuS.xyz + vec3(0., 0., 1.))), 0.), p);
    vec3 s0 = summa(k); float sm = max(dot(s0, vec3(.4, .45, .15)), 1e-4);
    vec3 sp = (s0 * (m / sm) * kf * a + uKuuV.rgb * kuu * b * .55) * laik * (.30 + p * .0072) * mix(vec3(1.), clamp(alb * 3., 0., 1.6), .5); c += sp / (1. + dot(sp, LUM) * 1.3);      // läige ei tohi valgeks põletada
  }
  return c;
}
/* Udu: kiht maapinnal, tihedus kahaneb kõrgusega; valgusallikad panevad udu hõõguma. */
float uduhulk(float z, float laik) { return 1. - exp(-uUdu.w * mix(1., laik * 2., uUdu2.w) * exp(-max(z, 0.) / uUdu2.z)); }
vec3 uduvarv(vec3 l0) { return uUdu.rgb * (TAUST * .95 + uKuuV.rgb * .24 PAIKE + l0 * .20); }      // päeval on udu varjus sama jahe kui maa: päikest seal ei ole
/* Udusõda: x = näen praegu, y = avastatud */
vec3 sodi(vec3 c, float a, vec2 nh) {
#ifdef PAEV
  { float n = smoothstep(.0, 1., nh.x), l = dot(c, LUM); vec3 oo = mix(l * vec3(.92, 1., 1.2), c, .30) * .52, pv = mix(mix(l * vec3(1.03, 1., .93), c, .50), uPd.rgb * a * min(.08 + l * 2.3, 1.), .28); return mix(mix(oo, pv, uPa.x), c, n) * nh.y; }      // päeval on see, mida praegu ei näe, heleda leitse taga; varjus on ka leitse hämar, muidu näeks kivi tagune välja nagu valgusvihk
#endif
  float n = smoothstep(.0, 1., nh.x); vec3 m = mix(dot(c, LUM) * vec3(.92, 1., 1.2), c, .30) * mix(.52, .32, uTaust.w);
  return mix(m, c, n) * nh.y;
}
`;
/* Päevasaar: kui palju otsest valgust jõuab punkti (w maapinnal, z kõrgus m), ja selle punkti ümbritsev valgus (TAEV).
   k0: varjukaart (r kõik paigal varjud, g suur vari). Kangelase vari on varjupildil uHV: iga kangelane on omaette veerg, laiuses meetrid risti varjuga, kõrguses ruutjuur kaugusest jalgadest (jalgade juures on pilt teravam);
   r = siluett, g = kas vari sinnani üldse jõuab (0 = sein on vahel). Kõrgem punkt on varjus siis, kui valguse poolt tulev kiir temast mööda maha langeb: nii ronib vari üle kivide ja kehade. */
const PAEVV = `
#ifdef PAEV
uniform sampler2D uHV; float SINI = 0., KUU0 = 1.; vec3 TAEV0 = vec3(0.);      // SINI: kui palju siin kangelase varju on; KUU0 ja TAEV0: otsene ja ümbritsev valgus ilma tema varjuta
float serval(vec2 w) { return uPe.w > .5 ? smoothstep(-.22, .22, dot(w, uPe.xy) - uPe.z) : 1.; }      // päeva serv (ülesõit): 0 öö pool, 1 päeva pool
float paevas(vec2 w, float z, vec2 k0, float ise) {
  float v = 0.; int n = int(uPa.y + .5);
  for (int i = 0; i < 6; i++) {
    if (i >= n || ise > .5) break; vec4 h = uPk[i]; vec2 p = w - h.xy, kk = uKuuM.zw; float nr = floor(h.w / 8. + .01), sk = 1. + floor(h.z + 1e-4) * .05; if (nr > .5) kk = vec2(cos(nr * .00153398), sin(nr * .00153398)); h.w -= nr * 8.; h.z = fract(h.z); p /= sk; float l = -dot(p, kk), u = p.x * kk.y - p.y * kk.x, L = l + z * uPb.w / sk; if (kk.y - kk.x < 0.) u = -u;
    if (h.z > .004 && l > -.25 && L > 0. && L < uPa.z && abs(u) < uPa.w * .5) { float x = (h.w + .5 + u / uPa.w) / 6.; v = max(v, textureLod(uHV, vec2(x, sqrt(L / uPa.z)), 0.).r * textureLod(uHV, vec2(x, sqrt(max(l - min(z, .35), 0.) / uPa.z)), 0.).g * h.z * mix(1., .66, smoothstep(.06, .95, L / uPa.z))); }      // jalgade juures on vari sügav ja kaugemal õrnem
  }
  float s = max(k0.g, 1. - serval(w)); SINI = v * (1. - s); TAEV0 = mix(uTaust.rgb, uPc.rgb, s); TAEV = mix(TAEV0, uPb.rgb, SINI); VABA = 1. - .88 * s - .45 * SINI; KUU0 = 1. - max(k0.r, s); return KUU0 * (1. - v);
}
#define VW (w - uPf.xy)
// avastamata maa: hele leitse, milles on kihte ja mis aeglaselt liigub; suures varjus jahedam ja hämaram. Sama valem maas ja seinal, muidu oleks nende vahel joon
#define LEITSE(w) (uPd.rgb * (.18 + .46 * textureLod(uMyra, (w) * .017 + uSyg.z * vec2(.0030, .0016), 0.).r + .34 * textureLod(uMyra, (w) * .061 - uSyg.z * vec2(.0042, .0021), 0.).g + .15 * textureLod(uMyra, (w) * .17 + uSyg.z * vec2(-.0061, .0037), 0.).r) * mix(vec3(1.), vec3(.58, .68, .80), textureLod(uKuuvari, (w) * uKuuM.xy, 0.).g))
#else
#define VW w
#endif
`;
/* Kaldajoon: kaugus veepiirist meetrites (vees +, kuival −). Müra m1 ja m2 on samad, mis maapinnal, nii langevad jäljed ja vesi kokku. */
const KALLAS = `uniform sampler2D uVesiS; uniform float uVNihe;
vec2 kaldal(vec2 p, vec4 m1, vec4 m2) { return vec2(textureLod(uVesiS, (p + ((m1.rg - .5) * 1.05 + (m2.rg - .5) * .34) * uVNihe) * uAla.xy, 0.).r, textureLod(uVesiS, p * uAla.xy, 0.).g); }      // y: 1 = laudtee vee kohal
float kallas(vec2 p, vec4 m1, vec4 m2) { return kaldal(p, m1, m2).x; }
`;
const V = {}, F = {};
const TAIS = PEA + `out vec2 vUv; void main() { vec2 q = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = q; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;

/* ---------- Kunstilehe ettevalmistus: värv lineaarseks ja alfaga läbi, kuma läheb normaali alfasse ---------- */
V.leht = TAIS;
F.leht = PEA + `in vec2 vUv; uniform sampler2D uV, uN, uK; uniform vec4 uSee; uniform float uEel; layout(location = 0) out vec4 o;   // uSee: x 0 värv / 1 normaal, y 1 kuma, 2 osade numbrid, zw poole sammu nihe; uEel 1: brauser korrutas alfa juba läbi
vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec4 varv(vec2 u) { vec4 c = texture(uV, u); if (uEel > .5) c.rgb = min(c.rgb / max(c.a, 1e-3), 1.); c.rgb = lin(c.rgb); if (uSee.y > .5 && uSee.y < 1.5) { vec3 k = lin(texture(uK, u).rgb); float g = max(k.r, max(k.g, k.b)); c.rgb = mix(c.rgb, k / max(g, 1e-3), smoothstep(.02, .45, g)); } return vec4(c.rgb * c.a, c.a); }
void main() {
  vec2 u = vec2(vUv.x, vUv.y), e = uSee.zw;
  if (uSee.x < .5) { o = (varv(u + e) + varv(u - e) + varv(u + vec2(e.x, -e.y)) + varv(u + vec2(-e.x, e.y))) * .25; return; }
  vec3 n = (texture(uN, u + e).rgb + texture(uN, u - e).rgb + texture(uN, u + vec2(e.x, -e.y)).rgb + texture(uN, u + vec2(-e.x, e.y)).rgb) * .25; float g = 0.;
  if (uSee.y > 1.5) { ivec2 s = textureSize(uK, 0); o = vec4(n, texelFetch(uK, clamp(ivec2(u * vec2(s)), ivec2(0), s - 1), 0).r); return; }      // kangelase pakk: alfas on kantava eseme osa number
  if (uSee.y > .5) { vec3 k = lin(texture(uK, u).rgb); g = max(k.r, max(k.g, k.b)); }
  o = vec4(n, sqrt(g));
}`;

/* ---------- Maapind: tükk (256 × 256 CSS-pikslit) pannakse kokku üks kord ja jääb vahemällu ---------- */
V.maakoost = TAIS;
F.maakoost = PEA + `in vec2 vUv; layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oB;
uniform vec4 uTykk;                       // iso x0, y0, CSS-piksleid piksli kohta, äär pikslites
uniform ivec2 uMoot; uniform usampler2D uPind; uniform sampler2DArray uPV, uPN; uniform sampler2D uMyra, uSdf;
uniform vec4 uOmad[8];                    // x: 1 = sirge serv (inimese tehtud), y: läike lisa, z: 1 = vesi, w: 1 = lauad (pööra risti teega)
uniform vec4 uOmad2[8];                   // x: rohu tihedus, y: kõrguse eelis üleminekul, z: värvi vaheldus, w: 1 = vaod (muster on ühes suunas)
uniform vec4 uToad[8]; uniform int uToaN;      // majad, kuhu saab sisse (x0, y0, x1, y1): toas lund ei ole
uniform float uLumi[8];                   // kui kergesti lumi pinnale jääb (mootor.js, LUMEL)
uniform vec4 uServ;                       // w: 1 = talv: maa jätkub kaardi serva taga; x: üle ujutatud põranda number või −1, y: vee pinna number või −1, z: 1 = siseruum (pehme kiht lebab põrandal)
const float PILU[20] = float[20](0., .0581, .1166, .1748, .2215, .2645, .3243, .3782, .4206, .4795, .5402, .5878, .6455, .6892, .7392, .7962, .8466, .8983, .9417, 1.);      // laudade vahed laudtee tekstuuris
` + KALLAS + `
const float PEHME = 1.9;                  // kõva pinna normaal pehmemalt: muidu vilguvad laudade ja plaatide vahed punktiirina
vec2 gx, gy;
int OMA; int liik(ivec2 t) { t = clamp(t, ivec2(0), uMoot - 1); int v = int(texelFetch(uPind, t, 0).r); return v == 255 ? OMA : v & 7; }   // 255 = tühjus: loeme samaks pinnaks
bool pooratud(ivec2 t) { t = clamp(t, ivec2(0), uMoot - 1); int v = int(texelFetch(uPind, t, 0).r); return v != 255 && (v & 8) != 0; }
vec4 myra(vec2 p) { return textureLod(uMyra, p, 0.); }
float jupp(float x) { return fract(sin(x * 12.9898 + 1.7) * 43758.547); }
vec2 nihe(float x) { return fract(sin(vec2(x * 12.9898, x * 78.233) + vec2(1.7, 4.1)) * 437.585); }
/* Laud, mis katab risti lugedes koha a (m): x = laua keskjoon (m), y = laua oma juhuslik arv, z = kaugus laua servast (m) */
vec3 laud(float a) { float j = floor(a * .25), f = a * .25 - j; int i = clamp(int(f * 19.), 0, 18); if (f < PILU[i]) i = max(i - 1, 0); else if (f >= PILU[i + 1]) i = min(i + 1, 18); float x0 = PILU[i], x1 = PILU[i + 1]; return vec3((j + (x0 + x1) * .5) * 4., jupp(float(i) * 3.17 + j * 7.31), min(f - x0, x1 - f) * 4.); }
void proov(int i, vec2 p, ivec2 ruut, out vec3 c, out vec3 n, out float g, out float k) {
  vec4 om = uOmad[i]; vec2 u = p * .25; vec2 dx = gx * .25, dy = gy * .25; bool risti = om.w > .5 && pooratud(ruut);
  if (risti) { u = u.yx; dx = dx.yx; dy = dy.yx; }
  vec4 a = textureGrad(uPV, vec3(u.x, -u.y, float(i)), vec2(dx.x, -dx.y), vec2(dy.x, -dy.y)), b = textureGrad(uPN, vec3(u.x, -u.y, float(i)), vec2(dx.x, -dx.y) * PEHME, vec2(dy.x, -dy.y) * PEHME);
  c = a.rgb; n = vec3(b.xy * 2. - 1., 0.); g = b.b; k = a.a; if (risti) n.xy = n.yx;
  if (om.x < .5) {                        // looduslik pind: müra järgi valitud juhuslikud nihked, kahe naabri vahel sisu järgi segatud, et kordus ei paistaks
    float v = myra(p * .057 + float(i) * .37).r * 11., j = floor(v), f = v - j; vec2 oa = nihe(j + float(i) * 13.), ob = nihe(j + 1. + float(i) * 13.);
    if (uOmad2[i].w > .5) { oa.y = floor(oa.y * 8.) * .125; ob.y = floor(ob.y * 8.) * .125; }      // vagudega põld: risti ainult terve vao kaupa
    a = textureGrad(uPV, vec3(u.x + oa.x, -u.y - oa.y, float(i)), vec2(dx.x, -dx.y), vec2(dy.x, -dy.y)); b = textureGrad(uPN, vec3(u.x + oa.x, -u.y - oa.y, float(i)), vec2(dx.x, -dx.y), vec2(dy.x, -dy.y));
    vec4 a2 = textureGrad(uPV, vec3(u.x + ob.x, -u.y - ob.y, float(i)), vec2(dx.x, -dx.y), vec2(dy.x, -dy.y)), b2 = textureGrad(uPN, vec3(u.x + ob.x, -u.y - ob.y, float(i)), vec2(dx.x, -dx.y), vec2(dy.x, -dy.y));
    float s = smoothstep(.22, .78, f + clamp(dot(a2.rgb - a.rgb, vec3(1.)) * .9, -.22, .22)); a = mix(a, a2, s); b = mix(b, b2, s);
    c = a.rgb; n = vec3(b.xy * 2. - 1., 0.); g = b.b; k = a.a;
  }
  n.z = sqrt(max(.02, 1. - dot(n.xy, n.xy))); g = clamp(g + om.y, 0., 1.);
}
float korgus(vec3 c, vec3 n) { return clamp(dot(c, LUM) * 1.6 + (n.z - .8) * .8, 0., 1.); }
/* Kui kaugele ulatub laua ots üle laudtee serva (m); kylg 1 = serv jookseb y sihis, 2 = x sihis */
float uleulatus(ivec2 t, int kylg, float piki) { return pooratud(t) == (kylg == 1) ? .015 + .075 * laud(piki).y : .012; }
float SERV;                               // kaugus lähimast järsust servast (m): seal arvutame piksli neli korda, et serv ei oleks hambuline
void pind(vec2 iso, out vec4 qA, out vec4 qB) {
  float e = uTykk.z;
  float s = iso.x / PX, d = iso.y / PY; vec2 p = vec2(s + d, s - d) * .5; gx = vec2(.5, .5) / PX * e; gy = vec2(.5, -.5) / PY * e;
  bool vali = p.x < 0. || p.y < 0. || p.x >= float(uMoot.x) || p.y >= float(uMoot.y);
  vec4 m1 = myra(p * .21), m2 = myra(p * .83 + .31); vec2 w = (m1.rg - .5) * 1.05 + (m2.rg - .5) * .34;
  ivec2 t0 = clamp(ivec2(floor(p)), ivec2(0), uMoot - 1); OMA = 0; int i0 = int(texelFetch(uPind, t0, 0).r); if (i0 == 255 || (vali && uOmad[i0 & 7].z < .5 && uServ.w < .5)) { qA = vec4(0.); qB = vec4(.5, .93, 0., vali ? 1. : 0.); return; } i0 &= 7; OMA = i0;      // vesi jätkub ka kaardi serva taga
  vec3 c, n; float g, k, D = uServ.y < -.5 ? -9. : vali ? 9. : kallas(p, m1, m2), vari = 1.; bool kova = uOmad[i0].x > .5, vees = uOmad[i0].z > .5, kuiv = false;
#ifndef LIHTNE
  if (uServ.x > -.5 && (kova || vees) && D > -.9) {      // vesi on tulnud põrandale: lauad jätkuvad vee all ja murduvad igaüks eri kohas
    int pr = kova ? i0 : int(uServ.x + .5); proov(pr, p, t0, c, n, g, k); float h = korgus(c, n);
    vec3 l = laud(p.x); vec2 q = vec2(l.x, p.y); float Dl = kallas(q, myra(q * .21), myra(q * .83 + .31)), j2 = jupp(l.y * 91. + floor(p.y * .4 + l.y * 5.)), ots = mix(-.04, 1.15, l.y * .6 + j2 * j2 * .4), kild = (myra(vec2(p.x * 1.15, l.y * 7.)).g - .5) * .26 + (myra(vec2(p.x * .5, l.y * 3. + p.y * .1)).r - .5) * .20, x = ots + kild - Dl;
    vec3 cs, ns; float gs, ks; proov(int(uServ.y + .5), p, t0, cs, ns, gs, ks); float on = smoothstep(-.012, .012, x); SERV = min(SERV, abs(x)); float marg = smoothstep(-.75, -.05, D + (m2.g - .5) * .5);
    c *= mix(vec3(1.), vec3(.62, .70, .62), marg * .8); c = mix(c, vec3(.030, .042, .022), smoothstep(.50, .78, m2.r + marg * .22 - .1) * marg * .55);      // märg ja vetikane äär
    c *= mix(.42, 1., smoothstep(.0, .07, x)); c += vec3(.05, .042, .03) * smoothstep(.05, .015, x) * on * smoothstep(.02, .06, l.z);
    D = (abs(D) < .5 ? D * .42 : sign(D) * (abs(D) * 1.1 - .34)) - (h - .30) * .22 - (m2.a - .5) * .10; D = mix(max(D, 0.) + .85, D, on); c = mix(cs * .45, c, on); n = normalize(mix(ns, n, on)); g = mix(gs, g, on);
  } else
#endif
  if (uOmad[i0].x - uServ.z > .5) {      // kõva pind ja ei ole siseruum. NB! „kova && uServ.z < .5" ajab Windowsi kompilaatori (d3dcompiler_47) lõputusse kordusse ja brauseri graafika kokku
    proov(i0, p, t0, c, n, g, k); kuiv = true;
    // pehme pind hiilib kõva serva peale (muru üle laudade)
    vec2 f = p - vec2(t0) - .5; ivec2 o = abs(f.x) > abs(f.y) ? ivec2(f.x > 0. ? 1 : -1, 0) : ivec2(0, f.y > 0. ? 1 : -1); int j = liik(t0 + o); float serv = .5 - max(abs(f.x), abs(f.y));
    if (j != i0) { SERV = min(SERV, serv);
      float yle = (m2.b - .40) * .34;
      if (uOmad[j].x < .5 && uOmad[j].z < .5 && serv < yle) proov(j, p, t0 + o, c, n, g, k);
      else c *= mix(.62, 1., smoothstep(.0, .05, serv - max(yle, 0.) * (1. - uOmad[j].x) * (1. - uOmad[j].z)));
    }
  } else {
    vec2 q = p + w * .62, b = floor(q - .5), f = q - .5 - b; f = f * f * (3. - 2. * f);
    float W[4]; W[0] = (1. - f.x) * (1. - f.y); W[1] = f.x * (1. - f.y); W[2] = (1. - f.x) * f.y; W[3] = f.x * f.y; bool sees = uServ.z > .5;
    int I[4]; int pk = kova ? i0 : -1; float pw = -1.; for (int j = 0; j < 4; j++) { int q2 = liik(ivec2(b) + ivec2(j & 1, j >> 1)); if (uOmad[q2].x > .5) { if (!sees || vees) q2 = i0; else if (!kova && W[j] > pw) { pw = W[j]; pk = q2; } } else if (kova && uOmad[q2].z > .5) q2 = i0; I[j] = q2; }
    for (int j = 0; j < 4; j++) if (uOmad[I[j]].x > .5) I[j] = pk;      // toas: põrand on üks kiht, pehme pind lebab selle peal
    for (int j = 1; j < 4; j++) for (int l = 0; l < j; l++) if (I[l] == I[j] && W[l] >= 0.) { W[l] += W[j]; W[j] = -1.; break; }
    vec3 C[4], N[4]; float Gg[4], Kk[4], H[4]; float mx = -9.;
    for (int j = 0; j < 4; j++) {
      if (W[j] <= .002) { H[j] = -9.; continue; }
      proov(I[j], p, t0, C[j], N[j], Gg[j], Kk[j]); H[j] = W[j] * 1.35 + korgus(C[j], N[j]) * .55 + (m2.a - .5) * .12 + uOmad2[I[j]].y;
      if (uOmad[I[j]].z > .5) H[j] -= smoothstep(.80, .10, D + (m2.a - .5) * .3) * 1.3;      // madalas vees jätkub kalda pind
      mx = max(mx, H[j]);
    }
    float su = 0.; c = vec3(0.); n = vec3(0.); g = 0.; k = 0.;
    for (int j = 0; j < 4; j++) { if (H[j] < -8.) continue; float a = max(H[j] - mx + .16, 0.); su += a; c += C[j] * a; n += N[j] * a; g += Gg[j] * a; k += Kk[j] * a; }
    su = 1. / max(su, 1e-4); c *= su; n *= su; g *= su; k *= su;
    if (sees && kova) { vec2 f2 = p - vec2(t0) - .5; ivec2 o = abs(f2.x) > abs(f2.y) ? ivec2(f2.x > 0. ? 1 : -1, 0) : ivec2(0, f2.y > 0. ? 1 : -1); int j = liik(t0 + o); if (j != i0 && uOmad[j].x > .5) { float sv = .5 - max(abs(f2.x), abs(f2.y)); SERV = min(SERV, sv); c *= mix(.45, 1., smoothstep(.0, .05, sv)); } }
    if (D > -1.2) D -= (korgus(c, n) - .32) * .42 * smoothstep(1.4, .0, abs(D));      // veepiir järgib kive ja liivavirvet
  }
  { // suur vaheldus: heledus ja toon
    float v1 = myra(p * .047 + .13).g, v2 = myra(p * .021 + .57).r; float vm = uOmad2[i0].z;
    c *= mix(1., mix(.62, 1.30, smoothstep(.25, .75, v1)), vm); c = mix(c, c * vec3(1.16, 1.0, .76), smoothstep(.45, .75, v2) * vm * .8); c = mix(c, c * vec3(.80, .98, 1.04), smoothstep(.55, .25, v2) * vm * .6);
  }
  if (uTalv.x > 0. && !vees) {            // talv (ala.ilm.talv): lumi katab maa seal, kus uLumi lubab; teel ja laudadel õhem, kivid ja kõrred paistavad läbi. Arvutatakse tükki kokku pannes, mängu ajal ei maksa midagi
    vec2 lq = p + w * .5, lb = floor(lq - .5), lf = lq - .5 - lb; lf = lf * lf * (3. - 2. * lf); float kt = mix(mix(uLumi[liik(ivec2(lb))], uLumi[liik(ivec2(lb) + ivec2(1, 0))], lf.x), mix(uLumi[liik(ivec2(lb) + ivec2(0, 1))], uLumi[liik(ivec2(lb) + ivec2(1, 1))], lf.x), lf.y) * uTalv.x;
    for (int i = 0; i < uToaN; i++) { vec2 o = max(uToad[i].xy - p, p - uToad[i].zw); kt *= smoothstep(-.12, .22, max(o.x, o.y)); }
    float mm = mix(myra(p * .13 + .7).g * .6 + m1.r * .4, korgus(c, normalize(n)), .34) + (m2.b - .5) * .16, s = smoothstep(mm - .13, mm + .13, kt * 1.5 - .25);
    vec3 hh = vec3(0.); for (int i = 0; i < 3; i++) { vec2 r = p + (i == 1 ? vec2(.09, 0.) : i == 2 ? vec2(0., .09) : vec2(0.)); hh[i] = myra(r * .083 + .19).g * 1.25 + myra(r * .31 + .43).r * .30 + myra(r * 1.7).b * .035; }
    vec3 ln = normalize(vec3((hh.x - hh.yz) / .09 * .55, 1.)); float tera = myra(p * 5.3).a, org = smoothstep(.35, .75, hh.x / 1.45);
    c = mix(c, mix(vec3(.300, .350, .440), vec3(.470, .500, .545), org) * (.93 + .14 * tera), s); n = normalize(mix(normalize(n), ln, s)); g = mix(g, .10 + .30 * smoothstep(.80, .95, tera), s); k *= 1. - s;
  }
  n = normalize(n);
  float sd = textureLod(uSdf, p * uAla.xy, 0.).r, ao = mix(.34, 1., smoothstep(-.25, .95, sd + (m2.r - .5) * .18));
  // maapinna normaal kaamera ruumi: X = (.7071, −.3536, .6124), Y = (.7071, .3536, −.6124), Z = (0, .8660, .5)
  vec2 nk = vec2(.7071 * (n.x + n.y), -.35355 * (n.x - n.y) + .86603 * n.z);
#ifndef LIHTNE
  if (!vali && !kova && uServ.x < -.5 && (vees || uServ.z < .5)) {      // laudtee kõrval: laua otsad ulatuvad üle serva, vaataja poole paistab paksus, vee kohal ka postid
    ivec2 tv = t0 + ivec2(-1, 0), ty = t0 + ivec2(0, 1), tx = t0 + ivec2(1, 0), ta = t0 + ivec2(0, -1), td = t0 + ivec2(-1, 1); vec2 f = p - vec2(t0);
    bool bv = uOmad[liik(tv)].w > .5, by = uOmad[liik(ty)].w > .5, bx = uOmad[liik(tx)].w > .5, ba = uOmad[liik(ta)].w > .5, bd = uOmad[liik(td)].w > .5;
    if (bv || by || bx || ba || bd) {
      float a = f.x, b = 1. - f.y, u = 9., KM = 1.2247, H = mix(.055, .26, smoothstep(-.35, .35, D)); int kylg = 0; ivec2 tk = t0;
      if (a < b) { if (bv) { u = a; kylg = 1; tk = tv; } else if (bd) { u = b; kylg = 2; tk = td; } } else { if (by) { u = b; kylg = 2; tk = ty; } else if (bd) { u = a; kylg = 1; tk = td; } }
      float ulx = bx ? uleulatus(tx, 1, p.y) - (1. - f.x) : -1., ula = ba ? uleulatus(ta, 2, p.x) - f.y : -1., piki = kylg == 1 ? p.y + u : p.x - u, ule = kylg > 0 ? uleulatus(tk, kylg, piki) : 0., z = (u - ule) / KM;
      bool peal = ulx > 0. || ula > 0. || (kylg > 0 && z < 0.); if (bx) SERV = min(SERV, abs(ulx)); if (ba) SERV = min(SERV, abs(ula)); if (kylg > 0) SERV = min(SERV, min(abs(z), abs(z - H)));
      if (peal) { ivec2 tp = ulx > 0. ? tx : ula > 0. ? ta : tk; vec3 np; proov(liik(tp), p, tp, c, np, g, k); nk = vec2(.7071 * (np.x + np.y), -.35355 * (np.x - np.y) + .86603 * np.z); kuiv = true; c *= .92; }
      else if (kylg > 0 && z < H * 2.1) {
        float pv = 1.9, pk = (piki - (floor(piki / pv) + .5) * pv) / .085; bool post = abs(pk) < 1. && H > .15; vec3 l = laud(piki);
        vec3 puit = textureGrad(uPV, vec3(piki * .31, z * .9 + .13, float(liik(tk))), vec2(gx.x * .3, 0.), vec2(gy.x * .3, 0.)).rgb;
        if (z < H) {      // külg: lauaotsad, nende all tala, all märg ja vetikane
          float paks = .048; bool ots = z < paks; c = ots ? puit * (.62 + .5 * l.y) * mix(.35, 1., smoothstep(.0, .018, l.z)) : puit * mix(.42, .20, smoothstep(paks, H, z)); if (!ots) c *= smoothstep(paks - .004, paks + .03, z) * .75 + .25; nk = kylg == 1 ? vec2(.7071, -.3536) : vec2(-.7071, -.3536); g = .10;
          if (post) { nk = vec2(pk, -.5 * sqrt(1. - pk * pk)); c = puit * .85; }
          c = mix(c, c * vec3(.55, .75, .50), smoothstep(H * .35, H, z)); ao *= mix(1., .62, smoothstep(paks, H, z)); kuiv = true;
        } else { float vh = (z - H) / (H * 1.1); vari *= mix(post ? .16 : .24, 1., smoothstep(.15, 1., vh)); }      // tume peegeldus ja vari vee peal
      }
      if (!kuiv) { float ko = min(bx ? 1. - f.x : 9., ba ? f.y : 9.); vari *= mix(.45, 1., smoothstep(.0, .30, ko)); if (kylg > 0) vari *= mix(.55, 1., smoothstep(H, H + .55, z)); }
    }
  }
#endif
  if (uAla.z < .5) k = kuiv ? 0. : clamp(.25 + D * .25, 0., 1.); else if (kuiv) k = 0.;
  if (D < 0.) c *= mix(.55, 1., vari); ao *= vari;
  qA = vec4(c, k); qB = vec4(nk * .5 + .5, g, ao);
}
void main() {
  vec2 iso = uTykk.xy + (gl_FragCoord.xy - uTykk.w) * uTykk.z; vec4 a = vec4(0.), b = vec4(0.); SERV = 9.;
  for (int i = 0; i < 5; i++) {           // 0 = piksli keskkoht; järsu serva juures neli punkti selle asemel. pind() on ainult ühes kohas: iga väljakutse kahekordistab Windowsis tõlkimise aja
    vec2 q = i == 0 ? vec2(0.) : i == 1 ? vec2(-.375, -.125) : i == 2 ? vec2(.125, -.375) : i == 3 ? vec2(.375, .125) : vec2(-.125, .375); vec4 a2, b2; pind(iso + q * uTykk.z, a2, b2);
    if (i == 0) {
      a = a2; b = b2;
#ifdef LIHTNE
      break;
#endif
      if (SERV >= .05 * uTykk.z) break; a = vec4(0.); b = vec4(0.);
    } else { a += a2 * .25; b += b2 * .25; }
  }
  oA = a; oB = b;
}`;
/* Maas lebavad liikumatud asjad (m: 1) samasse tükki */
V.maaasi = PEA + `uniform vec4 uTykk, uR, uU; uniform float uTykkPx; out vec2 vUv; void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); vec2 iso = uR.xy + uR.zw * q; vUv = mix(uU.xy, uU.zw, q); vec2 px = (iso - uTykk.xy) / uTykk.z + uTykk.w; gl_Position = vec4(px / uTykkPx * 2. - 1., 0., 1.); }`;
F.maaasi = PEA + `in vec2 vUv; uniform sampler2D uV0, uN0; uniform float uNx; layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oB; void main() { vec4 v = textureLod(uV0, vUv, 0.); if (v.a < .004) discard; vec4 n = textureLod(uN0, vUv, 0.); oA = v; oB = vec4(vec3(.5 + (n.x - .5) * uNx, n.yz) * v.a, v.a); }`;
/* Rohukõrred: joonistatakse tükki sisse, seega mängu ajal ei maksa midagi */
V.rohi = PEA + `uniform vec4 uTykk; uniform float uTykkPx; uniform sampler2DArray uPV; layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; out vec3 vC; out vec2 vS; flat out vec3 vNk;   // a0: iso x, y, kõrgus, pool laiust; a1: rgb, kalle; a2: maailma x, y, kiht, segu
void main() { int r = gl_VertexID >> 1; float t = float(r) / 3., k = float(gl_VertexID & 1) * 2. - 1., px = uTykk.z, w = max(a0.w * (1. - t * t * .8), px * .62), kat = clamp(a0.w * (1. - t * t * .7) / w, 0., 1.);
  vec2 iso = a0.xy + vec2(a1.w * t * t * a0.z * .8 + k * w, -a0.z * t * (1. - .28 * abs(a1.w) * t)); vec3 maa = textureLod(uPV, vec3(a2.x * .25, -a2.y * .25, a2.z), 4.).rgb; vC = mix(maa * 1.25, a1.rgb, a2.w) * mix(.42, 1.35, t * (1.2 - .2 * t)); vS = vec2(k, kat); vNk = vec3(clamp(a1.w * .30, -.35, .35), .82, 0.);
  vec2 q = (iso - uTykk.xy) / px + uTykk.w; gl_Position = vec4(q / uTykkPx * 2. - 1., 0., 1.); }`;
F.rohi = PEA + `in vec3 vC; in vec2 vS; flat in vec3 vNk; layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oB; void main() { float a = smoothstep(1., .35, abs(vS.x)) * vS.y; oA = vec4(vC * a, a); oB = vec4(vec3(vNk.xy * .5 + .5, .04) * a, a); }`;

/* ---------- Maapinna joonistamine ----------
   Vihmas (uMuu.w): uLomp on lompide kaart (üle ,5 on vesi, alla selle niiske maa). Lomp peegeldab taevast, laternaid ja asju; piiskade ringid on ainult vee kalle, mitte joonistatud ringid. */
const RINGID = `vec4 jaos(float n) { vec4 p = fract(vec4(n) * vec4(.1031, .1030, .0973, .1099) + vec4(.11, .37, .61, .83)); p += dot(p, p.wzxy + 33.33); return fract((p.xxyz + p.yzzw) * p.zywx); }
vec2 ring(vec2 q, float t, float s) { vec2 c = floor(q), f = q - c; float n = c.x + c.y * 157. + s * 41.; vec4 h = jaos(n); float a = t * (.75 + h.y * .35) + h.x, k = mod(floor(a), 61.), z = a - floor(a); vec4 g = jaos(n + k * 7.3 + 3.); vec2 v = f - (.36 + .28 * g.xy); float d = length(v) + 1e-4, u = (d - z * .33) * 30.; return v / d * sin(u * 1.5) * exp(-u * u * .30) * (1. - z) * (1. - z) * smoothstep(0., .08, z) * step(.35, g.z); }
vec2 ringid(vec2 p, float t) { return ring(p * 2.3, t, 0.) + ring(p * 2.9 + vec2(3.7, 9.1), t, 1.) + ring(p * 1.8 + vec2(7.3, 2.9), t, 2.); }
`;
V.maa = PEA + VS + `layout(location = 0) in vec4 a0; uniform vec2 uMot; out vec2 vIso; out vec3 vT;   // a0: iso x, y, külg, kiht; uMot: ääre osa ja sisu osa tekstuuris
void main() { vec2 q = nurk(); vIso = a0.xy + a0.z * q; vT = vec3(uMot.x + uMot.y * q, a0.w); gl_Position = klipp(vIso, uSyg.x - .98 / uSyg.y); }`;
F.maa = PEA + VALGUS + PAEVV + RINGID + `in vec2 vIso; in vec3 vT; out vec4 o; uniform sampler2DArray uMA, uMB; uniform sampler2D uL0, uL1, uL2, uNah, uKuuvari, uMyra, uPeegel, uVesiN, uLomp; uniform float uPeeg;
uniform int uKeebN; uniform vec4 uKeeb[6], uKeebT[6];      // kohad, kus vesi keeb (M.keeb, mootor-fx.js): x, y, raadius, tugevus; vanus s, saba (kui palju veab vool vahtu −y poole), seeme, pritsme jõud
#ifdef PAEV
uniform sampler2D uDV;      // teiste olendite varjud (ekraani ruum, pool mõõtu)
#endif
void main() {
  float s = vIso.x / PX, d = vIso.y / PY; vec2 w = vec2(s + d, s - d) * .5, lu = vec2(s, d) * uLraam.xy + uLraam.zw; vec2 nh = texture(uNah, lu).rg; vec4 A = texture(uMA, vT);
  float D = uAla.z < .5 ? (A.a - .25) * 4. : -1., jarsk = fwidth(D);      // D: kaugus veepiirist meetrites (vees +); jarsk: laudtee serv, kus kaugus hüppab
  vec3 tume = nh.y < .996 ? uUdu.rgb * uMuu.z * (.5 + texture(uMyra, w * .05 + uSyg.z * .006).r) : vec3(0.);
#ifdef PAEV
  if (nh.y < .996) tume = mix(tume, LEITSE(w), uPa.x);
#endif
  if (nh.y < .004) { o = vec4(tume, 1.); return; }
  vec4 B = texture(uMB, vT), v1 = vec4(.5), v2 = v1, v3 = v1; vec3 n; n.xy = B.xy * 2. - 1.; n.z = sqrt(max(.0, 1. - dot(n.xy, n.xy)));
  Kiht k = Kiht(texture(uL0, lu), texture(uL1, lu), texture(uL2, lu));
#ifdef PAEV
  vec2 k0 = texture(uKuuvari, w * uKuuM.xy).rg, dv = texture(uDV, gl_FragCoord.xy * uEkr.xy).rg; k0.r = max(k0.r, dv.r); float kuu = paevas(w, 0., k0, 0.); TAEV *= 1. - .62 * dv.g;
#else
  float kuu = uKuuS.w > .5 ? 1. - texture(uKuuvari, w * uKuuM.xy).r : 1.;
#endif
  vec3 l0 = summa(k), c; float kuma = 0., vesi = 0., marg = 0., t = uSyg.z, raba = uAla.w, rahu = max(raba, uTaust.w * .85);      // rahu: rabas ja siseruumis vesi ei laineta
  if (D > -.7) {
    vec2 p = VW * .19; v1 = texture(uVesiN, p * .62 + vec2(.010, .007) * t * mix(1.5, .5, rahu)); v2 = texture(uVesiN, p.yx * 1.45 - vec2(.014, -.010) * t * mix(1.6, .5, rahu)); v3 = texture(uVesiN, p * 3.3 + vec2(-.02, .03) * t * mix(1., .5, rahu));
    D += ((v1.b - .5) * .20 + sin(t * .75 + VW.x * .9 - VW.y * .7 + v2.b * 3.) * .045) * (1. - rahu * .78) * smoothstep(1.2, .2, abs(D)); vesi = mix(smoothstep(-.012, .024, D), clamp(A.a * 1.15, 0., 1.), smoothstep(.25, .6, jarsk)); marg = smoothstep(-.55, -.02, D) * (1. - smoothstep(.25, .6, jarsk));
  }
  float lomp = 0., niiske = 0.; vec2 rp = vec2(0.);
  if (uMuu.w > .5) { float q = textureLod(uLomp, w * uAla.xy, 0.).r + (texture(uMyra, w * .83 + .27).g - .5) * .16; lomp = smoothstep(.485, .59, q) * (1. - vesi); niiske = smoothstep(.12, .50, q) * (1. - vesi); if (lomp + vesi > .01) rp = ringid(w, t); }
  float mg = uMuu.x * (1. - vesi); float laik = clamp(B.b + mg * smoothstep(.62, .35, dot(A.rgb, LUM) * 3.) * .55 + marg * marg * .30, 0., 1.); if (uMuu.w > .5) laik = min(laik, .16 + marg * .3);      // vihmas läigivad lombid; kui ka maa ise läigiks, teeks kangelase latern tema ette heleda liivalaigu n.xy = mix(n.xy, vec2(0., .866), marg * .62); n.z = sqrt(max(.0, 1. - dot(n.xy, n.xy)));      // veekile silub märja pinna
  c = D < .32 || vesi < 1. ? varvi(A.rgb * (1. - .35 * mg) * (1. - .22 * niiske) * mix(1., .56, marg), n, laik, B.a, k, kuu, 1.) : vec3(0.);
  if (uAla.z > .5) { float y = .82 + .18 * sin(uSyg.z * 1.3 + w.x * .7 - w.y * .9); kuma = A.a * A.a * y; c += A.rgb * kuma * 5.5; }
  if (lomp > .0) {
    vec3 vn = normalize(vec3(rp * .62, 1.)), nk = vec3(.7071 * (vn.x + vn.y), -.35355 * (vn.x - vn.y) + .86603 * vn.z, .61237 * (vn.x - vn.y) + .5 * vn.z);
    vec3 va = A.rgb * vec3(.40, .42, .47) * (uTaust.rgb + uKuuV.rgb * kuuN(nk) * kuu * .5 + hajus(k, nk) * .8);
    float fr = .05 + .72 * pow(1. - clamp(nk.z, 0., 1.), 2.6); vec2 su = gl_FragCoord.xy * uEkr.xy; vec4 pg = uPeeg > .5 ? texture(uPeegel, vec2(su.x + rp.x * .010, su.y + rp.y * .014 - .002)) : vec4(0.);
    vec3 taevas = uUdu.rgb * (uTaust.rgb * 2.2 + uKuuV.rgb * .34 + l0 * .10); va += mix(taevas, pg.rgb, pg.a) * fr * 1.7 + pg.rgb * .10;
    vec3 L = k.r.yzw * .4 + k.g.yzw * .45 + k.b.yzw * .15; float lm = length(L); vec3 sl = l0 * (lm / max(dot(l0, vec3(.4, .45, .15)), 1e-4)) * pow(max(dot(nk, normalize(L / max(lm, 1e-4) + vec3(0., 0., 1.))), 0.), 240.) * .42; va += sl / (1. + dot(sl, LUM) * 3.);      // lambi läige on väike laik, muidu näeb lomp välja nagu liiv
    c = mix(c, va * mix(1., B.a, .5), lomp);
  }
  if (vesi > .0) {
#ifdef PAEV
    { float q = .74 * vesi; TAEV = mix(TAEV, TAEV0, q); kuu = mix(kuu, KUU0, q); SINI *= 1. - q; }      // vesi peegeldab taevast: vari on seal vaevu näha
#endif
    float kile = smoothstep(.0, .55, D), sygav = 1. - exp(-max(D - .04, 0.) * mix(1.25, 1.7, raba));      // kile: õhuke vesi peegeldab vähe, põhi paistab läbi
    float w1 = VW.x * .9 + VW.y * .55 + v1.b * 2.2 - t * 1.15, w2 = VW.x * .45 - VW.y * 1.25 + v2.b * 1.8 - t * 1.5; vec2 laine = (cos(w1) * vec2(.9, .55) + cos(w2) * .7 * vec2(.45, -1.25)) * .10 * (1. - rahu);
    vec2 r = (((v1.xy - .5) * 1.0 + (v2.xy - .5) * .75 + (v3.xy - .5) * .30) * mix(.52, .20, rahu) + laine) * mix(.30, 1., kile) + (uMuu.w > 0. ? (v3.zw - .5) * .22 * uMuu.w + rp * .5 : vec2(0.));
    float keev = 0., kobe = 0., syvik = 0.;      // vesi keeb: keev = vahu hulk, kobe = vahu kõrgus (vari vahumullide vahel), syvik = tume vesi keskel
    for (int i = 0; i < 6; i++) {
      if (i >= uKeebN) break; vec4 h = uKeeb[i], b = uKeebT[i]; vec2 p = w - h.xy; p.y /= p.y < 0. ? 1. + b.y : 1.; float l = length(p), q = l / h.z; if (q > 2.1) continue;
      vec2 u = p / max(l, .03); float f0 = fract(b.x * .62 + b.z), f1 = fract(f0 + .5), k0 = 1. - abs(2. * f0 - 1.);      // vesi tõuseb keskelt üles ja valgub laiali: kaks mustrit kasvavad kordamööda
      vec4 n0 = textureLod(uMyra, p * (.62 - .30 * f0) + b.z * 7. + floor(b.x * .62 + b.z) * .37, 0.), n1 = textureLod(uMyra, p * (.62 - .30 * f1) + b.z * 3. + floor(b.x * .62 + b.z + .5) * .53, 0.), n = mix(n1, n0, k0);
      vec4 pm = textureLod(uMyra, p * 1.7 + n.xy * .22 + vec2(b.z * 5., b.z * 9. + b.x * b.y * 2.4), 0.); float aar = q + (n.r - .5) * .75, m = n.g * .55 + n.b * .45, th = mix(.36, .74, smoothstep(.10, 1.10, aar)) + (1. - h.w) * .32, tihe = smoothstep(th, th + .26, m) * smoothstep(1.35, .80, aar), pits = (1. - smoothstep(.015, .11, abs(pm.g - .5))) * (.55 + .45 * pm.r);      // tihe: kui palju vahtu; äärtes jääb sellest alles ainult pits
      keev = max(keev, tihe * mix(pits, .62 + .38 * pm.b, smoothstep(.40, 1.05, tihe + (pm.b - .5) * .9)) * min(h.w * 1.4, 1.)); kobe = max(kobe, tihe * (.5 + .5 * pm.r)); syvik = max(syvik, smoothstep(1., .1, aar) * h.w);
      float rg = l - b.x * .95, ln = sin(rg * 8.5) * smoothstep(2.1, .9, q) * smoothstep(.25, .75, q) * h.w; r += u * ln * .26 + (n.xy - .5) * .9 * smoothstep(1.2, .3, q) * h.w;
    }
    vec3 vn = normalize(vec3(r.x, r.y, 1.)); vec3 nk = vec3(.7071 * (vn.x + vn.y), -.35355 * (vn.x - vn.y) + .86603 * vn.z, .61237 * (vn.x - vn.y) + .5 * vn.z);
    vec3 pohi = texture(uMA, vT + vec3(r * .014 * kile, 0.)).rgb; vec3 neel = mix(vec3(.035, .12, .15), vec3(.20, .085, .022), raba); float kaust = clamp(1. - abs(v1.b + v2.b - 1.) * 3.4, 0., 1.);
    pohi *= mix(vec3(.74), mix(vec3(.42, .60, .62), vec3(.56, .33, .15), raba), smoothstep(.0, .55, D)) * (1. + kaust * kaust * 1.1 * smoothstep(.03, .25, D) * (1. - raba * .6));
    vec3 al = mix(pohi, neel * mix(.16, .10, raba), sygav);
    vec3 va = al * (TAUST * 1.0 + uKuuV.rgb * kuuN(nk) * kuu * .5 + hajus(k, nk) * .8); va = mix(c, va, smoothstep(.0, .30, D));      // õhuke kile vett on veel märja põranda värvi, serva ei teki
    float fr = .03 + .62 * pow(1. - clamp(nk.z, 0., 1.), 2.6); vec3 taevas = (uTaust.rgb * .85 + uKuuV.rgb * .06) * mix(vec3(.85, .95, 1.03), vec3(.62, .60, .62), raba) * mix(1., .62, uTaust.w);
#ifdef PAEV
    taevas = mix(taevas, uPd.rgb * vec3(.74, .92, 1.06) * (.62 + .5 * v1.b), uPa.x); va *= mix(vec3(1.), vec3(.62, .80, .92), uPa.x);      // päeval peegeldab vesi heledat leitset ja on ise külmem kui maa
#endif
    vec2 su = gl_FragCoord.xy * uEkr.xy; vec4 pg = uPeeg > .5 ? texture(uPeegel, vec2(su.x + r.x * .018, su.y + (r.y - .1) * .03)) : vec4(0.);
    vec3 pe = mix(taevas, pg.rgb, pg.a); va += (pe * fr * 1.5 + pg.rgb * .16 * (1. - fr)) * mix(.12, 1., kile);
    float kk = pow(max(dot(nk, normalize(uKuuS.xyz + vec3(0., 0., 1.))), 0.), 240.); va += uKuuV.rgb * kuu * kk * 1.4 * kile;
    vec3 L = k.r.yzw * .4 + k.g.yzw * .45 + k.b.yzw * .15; float lm = length(L); vec3 sl = l0 * (lm / max(dot(l0, vec3(.4, .45, .15)), 1e-4)) * pow(max(dot(nk, normalize(L / max(lm, 1e-4) + vec3(0., 0., 1.))), 0.), 90.) * .6; va += sl / (1. + dot(sl, LUM) * 2.4);
    float lohe = v1.b * .55 + v3.b * .45, serv = smoothstep(.0, .05, D) * smoothstep(.36, .03, D + (v2.b - .5) * .40), hari = smoothstep(.72, .98, sin((D * 1.05 + t * .075 + v1.b * .55) * 6.2832)) * smoothstep(2.3, 1., D) * smoothstep(.15, .55, D);      // vaht: pehme äär kaldal ja aeglaselt lähenevad harjad
    float vaht = (serv * smoothstep(.30, .70, lohe) + hari * smoothstep(.42, .74, lohe) * .42) * (.45 + .55 * smoothstep(.35, .65, v3.b)) * smoothstep(.55, .12, jarsk); va += vaht * .19 * (1. - uTaust.w) * (1. - raba) * (uTaust.rgb * 2. + uKuuV.rgb + l0);
    if (syvik > .003) { va *= 1. - .42 * syvik; va = mix(va, mix(vec3(.56, .66, .74), vec3(.42, .36, .27), raba) * mix(.60, 1.05, kobe) * (TAUST * 1.25 + uKuuV.rgb * (.25 + .45 * kuu) + hajus(k, vec3(0., .866, .5)) * .45), keev * .90); }
    va *= mix(1., B.a, .85); c = mix(c, va, vesi);
  }
#ifdef PAEV
  c += uPb.rgb * (SINI * .020 * (.7 + .6 * v2.g));      // õhtune taevas kumab varjus vastu ka tumedalt ja pruunilt maalt, muidu oleks vari seal hall
#endif
  if (uUdu.w > .002) { vec2 um = texture(uMyra, w * .045 + uUdu2.xy).rg; c = mix(c, uduvarv(l0), uduhulk(0., um.r * .65 + um.g * .35)); } o = vec4(sodi(c, 1., nh) + tume * (1. - nh.y), 1.);
}`;

/* ---------- Seinad: üks kast ruudu kohta (kaks külge ja pealt) ---------- */
V.sein = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1;   // a0: x, y, kõrgus, kiht; a1: naabri kõrgus −y pool, naabri kõrgus +x pool, serva bitid, seeme
uniform float uPeegelda; out vec3 vP; out vec3 vT; flat out int vF; flat out ivec2 vB; out vec2 vR; flat out float vH; flat out vec3 vVal;
void main() {
  int f = gl_VertexID / 6, i = gl_VertexID % 6; vec2 q = vec2(i == 1 || i == 2 || i == 4 ? 1. : 0., i == 2 || i == 4 || i == 5 ? 1. : 0.); vec3 p; float h = a0.z; vF = f; vB = ivec2(int(a1.z), 0); vR = q; vH = h;
  if (f == 0) { p = vec3(a0.x + q.x, a0.y, mix(min(a1.x, h), h, q.y)); vT = vec3(p.x * .25, -p.z / 2.6, a0.w); vVal = vec3(0., -1., 0.); }
  else if (f == 1) { p = vec3(a0.x + 1., a0.y + q.x, mix(min(a1.y, h), h, q.y)); vT = vec3(p.y * .25, -p.z / 2.6, a0.w); vVal = vec3(1., 0., 0.); }
  else { p = vec3(a0.xy + q, h); vT = vec3(p.x * .25, -p.y / 2.6 * .65, a0.w); vVal = vec3(0.); }
  vP = p; vec2 iso = isoks(uPeegelda > .5 ? vec3(p.xy, -p.z) : p); gl_Position = klipp(iso, p.x - p.y);
}`;
/* TAGA: maapinna koht, mis on ekraanil selle seinapunkti taga. Leitse loetakse sealt, siis läheb ta üle maa ja seina ühtlaselt: seina enda koha järgi võttes oli avastamata müür nagu valge triibuline ekraan */
F.sein = PEA + VALGUS + PAEVV + `
#define TAGA(p) ((p).xy + vec2(-.5, .5) * (p).z * PZ / PY)
in vec3 vP, vT; flat in int vF; flat in ivec2 vB; in vec2 vR; flat in float vH; flat in vec3 vVal; out vec4 o; uniform sampler2DArray uSV, uSN; uniform sampler2D uL0, uL1, uL2, uNah, uKuuvari, uMyra, uSdf;
void main() {
  vec2 w = vP.xy + vVal.xy * .30; vec2 nh = texture(uNah, vec2(w.x + w.y, w.x - w.y) * uLraam.xy + uLraam.zw).rg;
  if (vF == 2) {
    // pealt: kõrge sein on tume lõige, mille vaatajapoolne serv püüab valgust; madala seina peal on näha müüritis, mida valgustab põranda pool. Päeval jääb ka madal müür hele paas: tume lõige paistis seal nagu tühi kast ja suures varjus nagu must riba
    float eX = vR.x, eY = 1. - vR.y, e0 = (vB.x & 1) != 0 ? vR.y : 9., e1 = (vB.x & 2) != 0 ? 1. - vR.x : 9., e2 = (vB.x & 4) != 0 ? eY : 9., e3 = (vB.x & 8) != 0 ? eX : 9.; float e = min(e0, e1), et = min(e2, e3), madal = smoothstep(1.3, .6, vH); bool piki = e2 < e3, nurk = et > 8. && (vB.x & 16) != 0;
    if (nurk) { et = max(eX, eY); piki = eY > eX; }          // põrand on ainult nurga taga: kaks müüri saavad kaldlõikega kokku
    vec2 wo = vP.xy + (e0 < e1 ? vec2(0., -1.) : vec2(1., 0.)) * .55, wt = nurk ? vP.xy + vec2(-eX - .3 * min(1., eX * 4.), eY + .3 * min(1., eY * 4.)) : vP.xy + (piki ? vec2(0., eY + .3) : vec2(-eX - .3, 0.)), lu = vec2(wo.x + wo.y, wo.x - wo.y) * uLraam.xy + uLraam.zw, lt = vec2(wt.x + wt.y, wt.x - wt.y) * uLraam.xy + uLraam.zw;
    if (e < 8.) nh = max(nh, texture(uNah, lu).rg); if (et < 8.) nh = max(nh, texture(uNah, lt).rg); vec3 a = textureLod(uSV, vT, 4.).rgb; float my = texture(uMyra, vP.xy * .7).g; a = mix(a, vec3(.46, .50, .56), uTalv.x * .85);
#ifdef PAEV
    madal *= 1. - .86 * uPa.x; float lage = 1. - texture(uKuuvari, vP.xy * uKuuM.xy).g; TAEV = uTaust.rgb; a = mix(a, textureLod(uSV, vT, 1.).rgb, uPa.x);
    vec3 c = a * mix(.10, .74 - .12 * lage, uPa.x) * (mix(uPc.rgb, uTaust.rgb, lage) + uKuuV.rgb * .5 * lage) * (.6 + my * .8);
#else
    vec3 c = a * .10 * (uTaust.rgb + uKuuV.rgb * .5) * (.6 + my * .8);
#endif
    vec3 l0 = summa(Kiht(texture(uL0, lu), texture(uL1, lu), texture(uL2, lu)));
    if (madal > 0. && et < 8.) {
      float lod = max(0., log2(float(textureSize(uSV, 0).x) * .25 / (45. * uSyg.w))); vec3 uv = vec3((piki ? vP.x : vP.y) * .25, -(et + .04) / 2.6, vT.z); vec4 A = textureLod(uSV, uv, lod), B = textureLod(uSN, uv, lod); vec3 m = vec3((B.xy * 2. - 1.) * .8, 0.); m.z = sqrt(max(.02, 1. - dot(m.xy, m.xy)));
      vec3 n = m.z * vec3(0., .86603, .5) + (piki ? m.x * vec3(.7071, -.35355, .61237) + m.y * vec3(-.7071, -.35355, .61237) : m.x * vec3(.7071, .35355, -.61237) + m.y * vec3(.7071, -.35355, .61237)); Kiht k = kallak(Kiht(texture(uL0, lt), texture(uL1, lt), texture(uL2, lt)), .3);
#ifdef PAEV
      float kuu = paevas(wt, .45, texture(uKuuvari, (wt + uKuuM.zw * .4) * uKuuM.xy).rg, 0.),
#else
      float kuu = 1. - texture(uKuuvari, (wt + uKuuM.zw * .4) * uKuuM.xy).r * uKuuS.w,
#endif
      kustub = mix(1., .05, smoothstep(.0, .95, et)); vec3 q = varvi(A.rgb * (.55 + my * .5), n, B.b * .6, .85, k, kuu, 1.); q += A.rgb * smoothstep(.07, .015, et) * (uTaust.rgb * .6 + summa(k) * .35); c = mix(c, q * kustub, madal);
    }
    float serv = smoothstep(.085 + my * .05, .02, e); c += a * serv * (uTaust.rgb * .9 + uKuuV.rgb * .5 + l0 * .42) * mix(1., .6, madal); c += a * smoothstep(.06, .015, et) * (1. - madal) * (uTaust.rgb * .35 + uKuuV.rgb * .25);
    o = vec4(sodi(c, 1., vec2(nh.x, nh.y)), 1.);
#ifdef PAEV
    o.rgb += LEITSE(TAGA(vP)) * uPa.x * (1. - nh.y);
#endif
    return;
  }
  if (nh.y < .004) { o = vec4(0., 0., 0., 1.);
#ifdef PAEV
    o.rgb = LEITSE(TAGA(vP)) * uPa.x;
#endif
    return; }
  vec2 lu = vec2(w.x + w.y, w.x - w.y) * uLraam.xy + uLraam.zw; Kiht k = kallak(Kiht(texture(uL0, lu), texture(uL1, lu), texture(uL2, lu)), vP.z * .8); vec3 l0 = summa(k);
  vec4 A = texture(uSV, vT), B = texture(uSN, vT); vec3 m = vec3(B.xy * 2. - 1., 0.); m.z = sqrt(max(.02, 1. - dot(m.xy, m.xy)));
  // −y tahk: T = X, B = Z, N = −Y;  +x tahk: T = Y, B = Z, N = X
  vec3 n = vF == 0 ? m.x * vec3(.7071, -.35355, .61237) + m.y * vec3(0., .86603, .5) + m.z * vec3(-.7071, -.35355, .61237) : m.x * vec3(.7071, .35355, -.61237) + m.y * vec3(0., .86603, .5) + m.z * vec3(.7071, -.35355, .61237);
  float z = vP.z, nu = texture(uSdf, (vP.xy + vVal.xy * .42) * uAla.xy).r; float ao = mix(.35, 1., smoothstep(0., .75, z)) * mix(.45, 1., smoothstep(.06, .40, nu)); float tase = textureLod(uMyra, vP.xy * .31 + z * .17, 0.).g; A.rgb *= mix(.72, 1.12, tase) * mix(vec3(.62, .60, .58), vec3(1.), smoothstep(.0, .55, z + (tase - .5) * .5));
#ifdef PAEV
  float kuu = paevas(w, z, texture(uKuuvari, (w + uKuuM.zw * (.4 + z * .35)) * uKuuM.xy).rg, 0.);
#else
  float kuu = 1. - texture(uKuuvari, (w + uKuuM.zw * (.4 + z * .35)) * uKuuM.xy).r * uKuuS.w;
#endif
  float ylal = smoothstep(.07, .0, vH - z);
  vec3 c = varvi(A.rgb, n, B.b, ao, k, kuu, 1. / (1. + max(z - 1.7, 0.) * max(z - 1.7, 0.) * .5)); c += A.rgb * ylal * (uTaust.rgb * .8 + uKuuV.rgb * .6 + l0 * .35);
  c += A.rgb * A.a * A.a * 3.4;
  if (uUdu.w > .002) { vec2 um = texture(uMyra, w * .045 + uUdu2.xy).rg; c = mix(c, uduvarv(l0), uduhulk(z, um.r * .65 + um.g * .35)); } o = vec4(sodi(c, 1., nh), 1.);
#ifdef PAEV
  o.rgb += LEITSE(TAGA(vP)) * uPa.x * (1. - nh.y);
#endif
}`;

/* ---------- Sprite'id. Valgus, varjukaart ja udusõda loetakse tipus (hind ei sõltu katvusest) ---------- */
V.spr = PEA + VS + VALGUS + `
layout(location = 0) in vec4 aR;   // iso x0, y0, laius, kõrgus
layout(location = 1) in vec4 aU;   // u0, v0, u1, v1
layout(location = 2) in vec4 aD;   // d vasakul, d paremal, pesa + 8 × peegel + 16 × osadega leht, tuul (> 0) või roomava keha pööre (nurk - 8)
layout(location = 3) in vec4 aV;   // toon, labip
layout(location = 4) in vec4 aE;   // välge, hajumine (> 0 põlev serv, < 0 kuldne udu), läbipaistvus kangelase ümber, esiletõst
layout(location = 5) in vec4 aK;   // kuma, seeme
layout(location = 6) in vec4 aL;   // valguse nihe d-s, sügavuse nihe, valguse laius (0 punkt … 1 veerg, < 0 ankru koht), kuma tugevus
layout(location = 7) in vec4 aX;   // nähtavuse alampiir, täitevalgus eest, kaadri ümber lisatud äär (tekstuuri piksleid), kalle (nihe kõrguse kohta)
uniform sampler2D uL0, uL1, uL2, uNah, uKuuvari, uMyra; uniform float uPeegelda; uniform vec2 uTx[4];      // uTx: piksli mõõt iga pesa lehel
uniform vec4 uIil; flat out vec2 vIi;      // teejuhi tuuleiil: koht maailmas ja tõuge ekraanil (px); taim kummardub, kui iil temast üle käib
out vec4 vUi; flat out vec4 vA; flat out vec4 vTt; flat out vec4 vRaam; flat out vec4 vE; flat out vec4 vK; out vec4 vV; out vec4 vR, vG, vB; out vec4 vN; out vec4 vM;
#ifdef PAEV
out vec2 vSu;      // suur vari; 1 = kangelane ise (oma vari teda ei kata), 2 = suure asja veeruriba (kõrval on sama pildi järgmine riba)
#endif
// vUi: uv ja iso; vA: pesa, peegel, kuma tugevus, täitevalgus; vTt: piksli mõõt, tuul, d
void main() {
  vec2 q = nurk(); vec2 iso = aR.xy + aR.zw * q; float dg = mix(aD.x, aD.y, q.x), d = dg + aL.y; iso.x += aX.w * (dg * PY - iso.y); int p = int(aD.z + .5);
  int ps = p & 7; vec2 tx = uTx[ps & 3]; vA = vec4(float(ps & 3) + ((p & 16) != 0 ? 8. : 0.), (p & 8) != 0 ? -1. : 1., aL.w, aX.y); vRaam = vec4(min(aU.xy, aU.zw) + tx * aX.z, max(aU.xy, aU.zw) - tx * aX.z); vUi = vec4(mix(aU.xy, aU.zw, q), iso); vE = aE; vK = aK; vV = aV; vTt = vec4(tx, aD.w, dg);
  if (aD.w < -4.) { float b = aD.w + 8., C = cos(b), S = sin(b); vec2 r = aR.zw * q; iso = aR.xy + vec2(r.x * C + r.y * S * PX / PY, r.y * C - r.x * S * PY / PX); vUi.zw = iso; }   // maas roomav keha: ruut pöördub maapinna tasandis (nurga koha arvutab mootor: lamab)
  float z = (dg * PY - iso.y) / PZ;
  if (uPeegelda > .5) { iso.y = 2. * (dg * PY + ((p & 64) != 0 ? .5 * PZ : 0.)) - iso.y; }      // 64: veepind on asja jalast pool meetrit madalamal (paat)
  gl_Position = klipp(iso, d);
  float sv = mix(aR.x + aR.z * .5, iso.x, aL.z) / PX; if (aL.z < 0.) sv = (aR.x - aL.z) / PX;   // aL.z < 0: valgus loetakse ankru kohast (iso nihe vasakust servast)
  float dv = dg + aL.x; vec2 lu = vec2(sv, dv) * uLraam.xy + uLraam.zw;
  vR = textureLod(uL0, lu, 0.); vG = textureLod(uL1, lu, 0.); vB = textureLod(uL2, lu, 0.); vec2 nh = max(textureLod(uNah, lu, 0.).rg, vec2(aX.x * .7, aX.x));
  vec2 w = vec2(sv + dv, sv - dv) * .5;
#ifdef PAEV
  vec2 kv = textureLod(uKuuvari, (w + uKuuM.zw * .9) * uKuuM.xy, 0.).rg; float kuu = 1. - kv.r; vSu = vec2(kv.g, (p & 32) != 0 ? 1. : aL.z > .99 ? 2. : 0.);
#else
  float kuu = 1. - textureLod(uKuuvari, (w + uKuuM.zw * .9) * uKuuM.xy, 0.).r * uKuuS.w;
#endif
  vec2 um = textureLod(uMyra, w * .045 + uUdu2.xy, 0.).rg; float un = um.r * .65 + um.g * .35;
  vN = vec4(nh, un, (p & 128) != 0 ? uTalv.x : 0.); vM = vec4(z, kuu, w);
  vec2 iv = w - uIil.xy; vIi = uIil.zw * exp(-dot(iv, iv) * .28) * min(aD.w, 1.5);
}`;
const PESADV = `uniform sampler2D uV0, uV1, uV2, uV3;
vec4 votaV(int p, vec2 u, float l) { if (p == 0) return textureLod(uV0, u, l); if (p == 1) return textureLod(uV1, u, l); if (p == 2) return textureLod(uV2, u, l); return textureLod(uV3, u, l); }
`;
const PESADN = `uniform sampler2D uN0, uN1, uN2, uN3;
vec4 votaN(int p, vec2 u, float l) { if (p == 0) return textureLod(uN0, u, l); if (p == 1) return textureLod(uN1, u, l); if (p == 2) return textureLod(uN2, u, l); return textureLod(uN3, u, l); }
`;
/* Kangelase riided: iga piksli osa number (0…15) on normaali lehe alfas; siit saab osa kantava eseme värvi, läike ja kuma.
   uRa: sihtvärv, kui palju; uRb: 1 / osa keskmine heledus, kirja toonide osa, läige, kui palju läiget muudame; uRc: kuma, praod; uRm: osa keskmine toon. */
const RIIE = `uniform vec4 uRa[16], uRb[16], uRc[16], uRm[16];
float osaAlfa(int p, ivec2 q) { if (p == 0) return texelFetch(uN0, q, 0).a; if (p == 1) return texelFetch(uN1, q, 0).a; if (p == 2) return texelFetch(uN2, q, 0).a; return texelFetch(uN3, q, 0).a; }
ivec2 osaMoot(int p) { if (p == 0) return textureSize(uN0, 0); if (p == 1) return textureSize(uN1, 0); if (p == 2) return textureSize(uN2, 0); return textureSize(uN3, 0); }
vec3 riie(int p, vec2 u, vec3 v, inout float laik, out vec3 ek) {
  ivec2 S = osaMoot(p); vec2 q = u * vec2(S) - .5, f = smoothstep(.15, .85, fract(q)); ivec2 i = ivec2(floor(q)); float L = dot(v, LUM), g = 0.; vec3 toon = v / max(L, 1e-4), c = vec3(0.); ek = vec3(0.);
  for (int j = 0; j < 4; j++) {
    ivec2 o = ivec2(j & 1, j >> 1); float w = (o.x == 1 ? f.x : 1. - f.x) * (o.y == 1 ? f.y : 1. - f.y); if (w < .01) continue;
    int n = min(int(osaAlfa(p, clamp(i + o, ivec2(0), S - 1)) * 15. + .5), 15); vec4 A = uRa[n], B = uRb[n], C = uRc[n]; float l = L * B.x, h = dot(A.rgb, LUM);
    vec3 r = max(A.rgb * l + (toon - uRm[n].rgb) * (h * l * B.y), 0.); c += w * mix(v, r, A.a); g += w * mix(laik, B.z, B.w); ek += w * C.rgb * mix(.20 + .80 * min(l, 2.2), 3.4 * pow(clamp(1.02 - l, 0., 1.), 2.6), C.a);
  }
  laik = g; return c;
}
`;
const SPR = def => PEA + def + VALGUS + PAEVV + `uniform float uLod;` + PESADV + PESADN + (def ? RIIE : '') + `uniform sampler2D uMyra;
flat in vec2 vIi;
in vec4 vUi; flat in vec4 vA; flat in vec4 vTt; flat in vec4 vRaam; flat in vec4 vE; flat in vec4 vK; in vec4 vV; in vec4 vR, vG, vB; in vec4 vN; in vec4 vM; out vec4 o;
#ifdef PAEV
in vec2 vSu;
#endif
void main() {
  int pq = int(vA.x + .5), pesa = pq & 3; vec2 tx = vTt.xy, isoP = vUi.zw;
  if (vN.y < .004) discard;
  vec2 u = vUi.xy; float z = vM.x;
  if (vTt.z > 0.) {                     // tuul: kogu puu õõtsub, oksad ja lehed värelevad omas taktis
    float t = uSyg.z * uMuu.y, k = clamp(z * .16, 0., 1.4), f = vTt.w * 1.7; vec2 q = isoP * .035;
    vec2 d = vec2(sin(t * .9 + f) * 1.5 + sin(t * 1.7 + f * 2. + q.y * .7) * .9 + sin(t * 3.1 + q.x + q.y * 1.3) * .45, sin(t * 2.3 + q.x * 1.4 - q.y + f) * .5 + sin(t * 3.7 + q.x * 2.1 + q.y * .8) * .25); u += d * k * vTt.z * tx * 1.5; u -= vec2(vIi.x * vA.y, vIi.y) * (min(max(z, 0.) * .7, 1.) * (1. + .3 * sin(uSyg.z * 13. + q.x * 3. + q.y * 2.))) * tx; if (u.x < vRaam.x || u.y < vRaam.y || u.x > vRaam.z || u.y > vRaam.w) discard; }
  vec4 v = votaV(pesa, u, uLod); float serv = 0.;
  if (vE.w > 0.) {                        // esiletõst: heledam äär väljaspool kuju
    bvec4 b = bvec4(u.x < vRaam.x, u.y < vRaam.y, u.x > vRaam.z, u.y > vRaam.w); if (any(b)) v = vec4(0.);
    float m = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; vec2 q = u + vec2(cos(a), sin(a)) * tx * 3.2; if (q.x > vRaam.x && q.y > vRaam.y && q.x < vRaam.z && q.y < vRaam.w) m = max(m, votaV(pesa, q, uLod).a); }
    serv = smoothstep(.35, .8, m) * (1. - v.a);
  }
  float a = v.a; if (max(a, serv) < .05) discard;
  vec4 n4 = votaN(pesa, u, max(uLod - 1., 0.)); vec3 n; n.xy = n4.xy * 2. - 1.; n.x *= vA.y; float l2 = dot(n.xy, n.xy); n.z = sqrt(max(0., 1. - l2)); if (l2 > 1.) n.xy /= sqrt(l2);
  Kiht k = kallak(Kiht(vR, vG, vB), z); vec3 l0 = summa(k); float g = n4.a * n4.a, lg = n4.b; vec3 vr = v.rgb;
#ifdef RYY
  vec3 ek = vec3(0.); if (pq > 7) { g = 0.; vr = riie(pesa, u, v.rgb / max(a, .05), lg, ek) * a; }
#endif
  vec3 alb = vr * vV.rgb;
  if (vN.w > 0.) {                        // lumi asja peal: ülespoole vaatavad kohad ja jalg; nii on talvel iga katus, kivi ja kuusk lumine ilma eraldi pildita
    float lm = textureLod(uMyra, isoP * .0125 + .3, 0.).g, lp = textureLod(uMyra, isoP * .061, 0.).b, up = dot(n, vec3(0., .866, .5)) + (lm - .5) * .42 + (lp - .5) * .22, ls = max(smoothstep(.44, .72, up), smoothstep(.20, .02, z + (lm - .5) * .30) * .85) * vN.w; alb = mix(alb, vec3(.44, .48, .54) * (.86 + .28 * lp) * a, ls); lg = mix(lg, .12, ls); g *= 1. - ls;
  }
#ifdef PAEV
  float kuu = paevas(vM.zw, max(z, 0.), vec2(1. - vM.y, vSu.x), abs(vSu.y - 1.) < .5 ? 1. : 0.);
  TAEV = mix(mix(TAEV0, TAEV, .30), TAEV, smoothstep(-.05, .30, dot(n, uKuuS.xyz)));      // külg, mis on nagunii päikesest ära pööratud, ei lähe varjus siniseks
#else
  float kuu = vM.y;
#endif
  vec3 c = varvi(alb, n, lg * a, 1., k, kuu, kyrgus(z)); c += vr * g * 4.2 * vA.z + alb * vA.w * (.35 + .65 * n.z);
#ifdef PAEV
  if (uPa.x * kuu > .02) {              // vastu valgust: serv, mis on valguse poole, lööb kuldseks. Serva leiab alfa järgi: kaks tekslit valguse poole on juba tühi
    vec2 v2 = normalize(uKuuS.xy + 1e-4), u2 = u + vec2(v2.x * vA.y, -v2.y) * tx * 2.2; float a2 = vSu.y > 1.5 || (u2.x > vRaam.x && u2.y > vRaam.y && u2.x < vRaam.z && u2.y < vRaam.w) ? votaV(pesa, u2, uLod).a : 0., r = 1. - n.z, s = max(dot(n.xy, v2), 0.);
    c += uKuuV.rgb * vec3(1.08, .92, .66) * kuu * uPa.x * ((alb + a * .030) * r * r * s * 2.2 + (alb * 1.1 + a * .085) * max(a - a2, 0.) * (vTt.z > 0. ? .45 : 1.) * smoothstep(-.1, .5, z)); }
#endif
#ifdef RYY
  { float r = 1. - n.z; c += ek * a * (.55 + r * r * r * 1.9) * (.86 + .14 * sin(uSyg.z * 2.6 + isoP.y * .06)); }
#endif
  if (vK.x + vK.y + vK.z > 0.) { float r = 1. - n.z; c += vK.rgb * a * (.045 + r * r * r * 2.1) * (.85 + .15 * sin(uSyg.z * 3. + vK.w * 6.)); }
#ifdef PAEV
  if (vV.r + vV.g + vV.b < .21) {       // peremeheta vari on püsti tõusnud: must siluett, mille servad hajuvad nagu suits ja jalad kaovad maasse
    float m = textureLod(uMyra, isoP * .0105 + vec2(vK.w, uSyg.z * .045), 0.).g, m2 = textureLod(uMyra, isoP * .031 + vec2(uSyg.z * .020 - vK.w, uSyg.z * .10), 0.).r, s = smoothstep(.02, .60, n.z * .92 + (m - .5) * 1.15 + (m2 - .5) * .60 - .06), jalg = smoothstep(-.06, .34, z + (m2 - .5) * .3);
    c = (mix(vec3(.050, .056, .092), vec3(.010, .010, .016), s) * (.7 + .6 * m) + vK.rgb * pow(1. - n.z, 2.) * .5) * a; float k = mix(.22, .97, s) * jalg; c *= k; a *= k; }
#endif
  c = mix(c, uduvarv(l0) * a, uduhulk(z, vN.z)); c = sodi(c, a, vN.xy); a *= vN.y;      // avastamata kohal seisev asi hajub, muidu jääks must siluett
  if (vE.y < 0.) {                        // kuldsest udust tõusmine ja sinna vajumine (krooni rästik): enne süttib kuldne muster ja serv, siis tuleb keha ise, altpoolt üles; muster seisab ekraanil paigal ega hüppa kaadri vahetudes
    float h = -vE.y, r = 1. - n.z, m = textureLod(uMyra, isoP * .017 + vK.w, 0.).g * .62 + textureLod(uMyra, isoP * .053 - vK.w, 0.).b * .38, q = m * .8 + .42 - clamp(z, 0., 1.1) * .30 - h * 1.45, l = smoothstep(-.42, -.02, q) * (1. - smoothstep(.02, .40, q)), k = smoothstep(-.10, .22, q);
    c = c * k + (vr * 2.1 + vec3(.55, .31, .085) * a * (.04 + r * r * 1.0)) * l * (.5 + .9 * m); a *= max(k, l * .22);
  }
  if (vE.y > 0.) {                        // hajumine: keha laguneb ühelt küljelt nagu tuhk tuules, õhukese hõõguva äärega; ääre värv tuleb surnu liigist (vK, mootor.js hajuvarv). Müra on pildi, mitte lehe mõõdus, siis on tükid sujuvad ja igal pakil ühesuurused
    vec2 w = isoP * .0039; float m = textureLod(uMyra, w * vec2(1.3, 2.) + vK.w, 0.).g * .60 + textureLod(uMyra, w * vec2(3.1, 4.4) - vK.w, 0.).b * .40, kylg = (u.x - vRaam.x) / max(vRaam.z - vRaam.x, 1e-5), q = clamp((m - .2) * 1.67, 0., 1.) * .62 + kylg * .38 + .16 - vE.y * 1.2;
    if (q < 0.) discard; float alg = smoothstep(0., .14, vE.y), jaab = smoothstep(0., .11, q), aar = smoothstep(.21, .03, q) * alg; c *= jaab * (1. - smoothstep(.42, .10, q) * alg * .55); a *= jaab; c += (vK.x + vK.y + vK.z > .01 ? vK.rgb * 1.35 : vec3(1., .36, .10)) * a * aar * aar;
  }
  if (vE.x != 0.) c += ((vE.x < 0. ? vec3(1.15, .15, .07) : vec3(1.5, 1.38, 1.2)) * a * (.18 + .82 * n.z * n.z) + c * 1.1) * abs(vE.x);      // tabamuse välge: vastasel valge, kangelasel punane
  if (serv > 0.) { c += vK.rgb * serv * 1.6 * (1. - a); a = max(a, serv); }
  float al = vV.a; if (vE.z > 0.) { vec2 q = (isoP - uKang.xy) / vec2(1., 1.25); al *= mix(1., mix(.16, 1., smoothstep(uKang.z * .45, uKang.z, length(q))), vE.z); }
  o = vec4(c, a) * al; if (o.a < .008) discard;
}`;
F.spr = SPR('');
V.sprK = V.spr; F.sprK = SPR('#define RYY 1\n');

/* ---------- Jäljed lumes ----------
   Pilti ei värvita üle, vaid korrutatakse (segu DST_COLOR, SRC_COLOR: ,5 ei muuda midagi): nii jääb jälg laterna valguses soojaks ja pimedas pimedaks. uTykkPx > 0: jälg läheb jäädavalt maapinna tükki (ala.jaljed) */
V.jalg = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; uniform vec4 uTykk; uniform float uTykkPx; out vec2 vU; flat out vec4 vL;   // a0: x, y, suund, tugevus; a1: kummal pool, suurus, jäätunud (0–1)
void main() {
  vec2 q = nurk() * 2. - 1., e = vec2(cos(a0.z), sin(a0.z)), r = vec2(-e.y, e.x), w = a0.xy + (r * a1.x * .115 + e * q.x * .20 + r * q.y * .115) * a1.y; vU = q; vL = vec4(dot(uKuuM.zw, e), dot(uKuuM.zw, r), a0.w, a1.z); vec2 iso = isoks(vec3(w, 0.));
  if (uTykkPx > 0.) gl_Position = vec4(((iso - uTykk.xy) / uTykk.z + uTykk.w) / uTykkPx * 2. - 1., 0., 1.); else gl_Position = klipp(iso, uSyg.x - .98 / uSyg.y);
}`;
F.jalg = PEA + `in vec2 vU; flat in vec4 vL; layout(location = 0) out vec4 o;
float tald(vec2 u) { float a = 1. - length((u - vec2(.30, .04)) / vec2(.58, .66)), b = 1. - length((u + vec2(.56, 0.)) / vec2(.36, .50)); return smoothstep(-.10, .42, max(a, b)); }
void main() {
  float t = tald(vU), k = (tald(vU + vec2(vL.x, vL.y) * .24) - tald(vU - vec2(vL.x, vL.y) * .24)); if (t < .004 && abs(k) < .004) discard;
  vec3 m = mix(vec3(1.), mix(vec3(.50, .58, .72), vec3(.62, 1.22, 1.75), vL.w), t) * (1. + .55 * k); o = vec4(mix(vec3(1.), m, vL.z) * .5, .5);
}`;

/* ---------- Tegelaste varjud: siluett maas valgusest eemale ---------- */
V.vari = PEA + VS + `layout(location = 0) in vec4 aP; layout(location = 1) in vec4 aQ; layout(location = 2) in vec4 aU; layout(location = 3) in vec4 aM;   // aP: maailma x, y ja risttelg; aQ: pikitelg, z0?; aU: uv; aM: pesa, tugevus, hägu
uniform sampler2D uNah; uniform vec2 uTx[4]; flat out vec2 vTx; out vec2 vUv; flat out vec4 vM; out float vT; flat out vec4 vRaam;
void main() { vec2 q = nurk(); vec2 w = aP.xy + aP.zw * mix(aQ.z, aQ.w, q.x) + aQ.xy * (1. - q.y); vUv = mix(aU.xy, aU.zw, q); vM = aM; vTx = uTx[int(aM.x + .5) & 3]; vT = 1. - q.y; vRaam = vec4(min(aU.xy, aU.zw), max(aU.xy, aU.zw)); vM.y *= textureLod(uNah, vec2(aP.x + aP.y, aP.x - aP.y) * uLraam.xy + uLraam.zw, 0.).r; gl_Position = klipp(isoks(vec3(w, 0.)), w.x - w.y - .4); }`;
F.vari = PEA + PESADV + `
flat in vec2 vTx; in vec2 vUv; flat in vec4 vM; in float vT; flat in vec4 vRaam; out vec4 o;
void main() { int p = int(vM.x + .5); vec2 r = vTx * (1. + vT * 9.) * vM.z; float a = 0.; const vec2 T[5] = vec2[5](vec2(0.), vec2(.9, .35), vec2(-.35, .9), vec2(-.9, -.35), vec2(.35, -.9));
  for (int i = 0; i < 5; i++) { vec2 u = vUv + T[i] * r; if (u.x > vRaam.x && u.y > vRaam.y && u.x < vRaam.z && u.y < vRaam.w) a += votaV(p, u, 0.).a; }
  a = a * .2 * vM.y * (1. - vT * .55); if (a < .004) discard; o = vec4(0., 0., 0., a); }`;

/* ---------- Valguskaart: üks nelinurk valguse kohta, kolm sihtmärki (R, G, B; igaühes summa ja suund) ---------- */
V.valgus = PEA + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; out vec2 vP; flat out vec4 l0, l1, l2;   // a0: x, y, h, r; a1: rgb, valguse suurus; a2: oma keha raadius, varjajate rida, varjajate arv, laine raadius (0 = tavaline valgus)
void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2. - 1.; vec2 sd = vec2(a0.x + a0.y, a0.x - a0.y) + q * a0.w * 1.41422; vP = vec2(sd.x + sd.y, sd.x - sd.y) * .5; l0 = a0; l1 = a1; l2 = a2; gl_Position = vec4((sd * uLraam.xy + uLraam.zw) * 2. - 1., 0., 1.); }`;
F.valgus = PEA + `in vec2 vP; flat in vec4 l0, l1, l2; uniform sampler2D uSdf, uRingid; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2;
float sdf(vec2 p) { return textureLod(uSdf, p * uAla.xy, 0.).r; }
void main() {
  vec2 v = l0.xy - vP; float D2 = dot(v, v), R2 = l0.w * l0.w; if (D2 >= R2) discard;
  float D = sqrt(D2); vec2 e = v / max(D, 1e-3); float nah = 1., laine = step(1e-4, l2.w), lopp = D - max(l2.x, .35 * laine), t = .10;      // laine on lai ja jookseb kaugele: tema sammud peavad ulatuma keskkohani ja sein (h < 0) peab ta päriselt kinni, muidu paistaks ta läbi seina. .35: plahvatus ise võib olla otse seina vastas
  for (int i = 0; i < SAMME; i++) { if (t >= lopp) break; float h = sdf(vP + e * t); nah = min(nah, min(.5 + .5 * h * D / (l1.w * t + .02), 1. + h * 6. * laine)); if (nah <= 0.) break; t += max(clamp(h * .9, .10, 1.6), (lopp - t) / float(SAMME - i) * laine); }
  nah = smoothstep(0., 1., nah);
  int n = int(l2.z + .5), rida = int(l2.y + .5);
  for (int i = 0; i < n; i++) {
    vec4 c = texelFetch(uRingid, ivec2(i, rida), 0); vec2 w = c.xy - vP; float w2 = dot(w, w); if (w2 < c.z * c.z) continue;   // enda sees varju ei ole
    float u = dot(w, e); if (u <= 0. || u >= D) continue; float x = abs(w.x * e.y - w.y * e.x), pm = .035 + (l1.w * .55 + .05) * u / D; float k = smoothstep(c.z - pm, c.z + pm, x);
    float hk = l0.z * u / D; nah *= mix(1., k, smoothstep(c.w + .30, c.w - .25, hk) * .88);
  }
  if (nah <= .003) discard;
  float q = D2 / R2, a = (1. - q) * (1. - q) / (1. + 5.5 * q) * nah; vec3 L = vec3(v, max(l0.z - .15, .12));
  if (l2.w > 0.) { float x = (D - l2.w) / l1.w; a = exp(-x * x * (x > 0. ? 2.6 : .75)) * smoothstep(1., .8, q) * nah; L.xy = e * (D - l2.w); }      // valguslaine: valgus on ringjoonel, mitte keskel, ja jookseb üle maa. Konarused, asjad ja seinad võtavad ta vastu nagu iga valguse
  L = normalize(L);
  vec3 K = vec3(.7071 * (L.x + L.y), -.35355 * (L.x - L.y) + .86603 * L.z, .61237 * (L.x - L.y) + .5 * L.z); vec3 c = l1.rgb * a;
  o0 = c.r * vec4(1., K); o1 = c.g * vec4(1., K); o2 = c.b * vec4(1., K);
}`;

/* ---------- Udusõda: R = näen praegu (vaatejoon kangelaseni), G = avastatud ---------- */
V.nah = PEA + `out vec2 vP; void main() { vec2 q = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vec2 sd = (q - uLraam.zw) / uLraam.xy; vP = vec2(sd.x + sd.y, sd.x - sd.y) * .5; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
F.nah = PEA + `in vec2 vP; uniform sampler2D uSdf, uTeada, uMyra; uniform vec4 uSilm; out vec4 o;   // uSilm: x, y, raadius, sees
void main() {
  vec2 w = (textureLod(uMyra, vP * .13, 0.).rg - .5) * .55; float g = textureLod(uTeada, (vP + w) * uAla.xy, 0.).r; g = smoothstep(.12, .85, g); if (uTaust.w < .5) { vec2 m = min(vP, 1. / uAla.xy - vP); g *= smoothstep(.2, 3.4, min(m.x, m.y) + w.x * 2.6); } vec2 v = uSilm.xy - vP; float D = length(v), n = 0.;
  if (uSilm.w < .5) { o = vec4(1., 1., 0., 1.); return; }
  if (g > .003 && D < uSilm.z) { vec2 e = v / max(D, 1e-3); float t = .06; n = 1.; for (int i = 0; i < SAMME; i++) { if (t >= D - .45) break; float h = textureLod(uSdf, (vP + e * t) * uAla.xy, 0.).r; n = min(n, .5 + .5 * (h + .06) * D / (.55 * t + .05)); if (n <= 0.) break; t += clamp(h * .95, .12, 2.2); } n = smoothstep(0., 1., n) * smoothstep(uSilm.z, uSilm.z - 4., D); }
  o = vec4(n, g, 0., 1.);
}`;

/* ---------- Liikumatu taevavalguse varjukaart (maailma ruum) ---------- */
V.kuukast = PEA + `layout(location = 0) in vec4 a0; uniform vec4 uNihe; void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); vec2 p = a0.xy + q * a0.zw + uNihe.xy; gl_Position = vec4(p * uAla.xy * 2. - 1., 0., 1.); }`;
F.kuukast = PEA + `uniform vec4 uNihe; out vec4 o; void main() { o = vec4(uNihe.z); }`;
V.kuuasi = PEA + `uniform vec4 uP, uQ, uU; out vec2 vUv; void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); vec2 w = uP.xy + uP.zw * mix(uQ.z, uQ.w, q.x) + uQ.xy * (1. - q.y); vUv = mix(uU.xy, uU.zw, q); gl_Position = vec4(w * uAla.xy * 2. - 1., 0., 1.); }`;
F.kuuasi = PEA + `in vec2 vUv; uniform sampler2D uV0; uniform float uTug; out vec4 o; void main() { o = vec4(smoothstep(.15, .8, textureLod(uV0, vUv, 0.).a) * uTug); }`;
V.hagu = TAIS;
F.hagu = PEA + `in vec2 vUv; uniform sampler2D uV; uniform vec2 uSamm; out vec4 o; void main() { o = texture(uV, vUv) * .30 + (texture(uV, vUv + uSamm) + texture(uV, vUv - uSamm)) * .24 + (texture(uV, vUv + uSamm * 2.) + texture(uV, vUv - uSamm * 2.)) * .11; }`;

/* ---------- Pinna kopeerimine massiivtekstuuri kihti (V alfas kuma) ja tegelase portree ---------- */
V.kopeeri = TAIS;
F.kopeeri = PEA + `in vec2 vUv; uniform sampler2D uV, uN; uniform float uSee; out vec4 o; vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
void main() { if (uSee < .5) o = vec4(texture(uV, vUv).rgb, texture(uN, vUv).a); else if (uSee < 1.5) o = vec4(texture(uN, vUv).rgb, 1.); else { vec4 v = texture(uV, vUv); o = vec4(lin(v.rgb), v.a); } }`;
V.portree = PEA + `uniform vec4 uR, uU; out vec2 vUv; void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); vUv = mix(uU.xy, uU.zw, q); gl_Position = vec4((uR.xy + uR.zw * q) * 2. - 1., 0., 1.); }`;
/* uSuur: suur pöördkuju, mille valgus on juba pildis (x: 1 = jah, y: hingamise nihe pikslites, z: jalgade y, w: kuju kõrgus pikslites). Osa värv korrutatakse pildi heledusega, äärevalguse toon jääb alles. */
const PORTREE = def => PEA + def + `in vec2 vUv; uniform sampler2D uV0, uN0; uniform float uNx; uniform vec4 uSuur; out vec4 o; ` + (def ? RIIE.replace(/if \(p == 0\) return ([^;]+);[^}]*\}/g, 'return $1; }').replace('B = uRb[n]', 'B = vec4(uRb[n].x, max(uRb[n].y, uSuur.x * .8), uRb[n].zw)') : '') + `void main() {
  vec2 uv = vUv; if (uSuur.x > .5) uv.y += dFdy(vUv.y) * uSuur.y * smoothstep(.30, .80, (uSuur.z - gl_FragCoord.y) / uSuur.w); vec4 v = textureLod(uV0, uv, 0.), m = textureLod(uN0, uv, 0.); vec3 ek = vec3(0.);
#ifdef RYY
  float lg = m.b; v.rgb = riie(0, uv, v.rgb / max(v.a, .05), lg, ek) * v.a; m.b = lg; m.a = 0.;
#endif
  if (uSuur.x > .5) { vec3 c = (v.rgb * 1.12 + ek * v.a * 1.1) / max(v.a, 1e-3); c = c / (1. + max(c - .55, 0.) * .55); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); o = vec4(clamp(c, 0., 1.) * v.a, v.a); return; }
  vec3 n; n.xy = m.xy * 2. - 1.; n.x *= uNx; n.z = sqrt(max(0., 1. - dot(n.xy, n.xy)));
  vec3 a = normalize(vec3(-.65, .35, .62)), b = normalize(vec3(.8, .35, .15)); vec3 c = v.rgb * (vec3(.16, .17, .21) + vec3(1.9, 1.35, .85) * max((dot(n, a) + .2) / 1.2, 0.) + vec3(.35, .5, .85) * max(dot(n, b), 0.)) + v.rgb * m.a * m.a * 3. + m.b * v.a * vec3(1.4, 1.1, .8) * pow(max(dot(n, normalize(a + vec3(0., 0., 1.))), 0.), 30.) + ek * v.a * (.60 + 1.6 * pow(1. - n.z, 3.));
  c = c / max(v.a, 1e-3); c = c / (1. + c * .35); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); o = vec4(clamp(c, 0., 1.) * v.a, v.a); }`;
F.portree = PORTREE(''); V.portreeK = V.portree; F.portreeK = PORTREE('#define RYY 1\n');

/* ---------- Järeltöötlus ---------- */
V.alla = TAIS;
F.alla = PEA + `in vec2 vUv; uniform sampler2D uV; uniform vec4 uSamm; uniform float uLavi; out vec4 o;   // uSamm: xy piksel, zw kasutatav osa
vec3 vt(vec2 d) { return min(texture(uV, clamp(vUv * uSamm.zw + d * uSamm.xy, uSamm.xy * .5, uSamm.zw - uSamm.xy * .5)).rgb, vec3(40.)); }
void main() {
  vec3 c = vt(vec2(0.)) * .125 + (vt(vec2(-1., -1.)) + vt(vec2(1., -1.)) + vt(vec2(-1., 1.)) + vt(vec2(1., 1.))) * .125 + (vt(vec2(-2., -2.)) + vt(vec2(2., -2.)) + vt(vec2(-2., 2.)) + vt(vec2(2., 2.))) * .03125 + (vt(vec2(0., -2.)) + vt(vec2(-2., 0.)) + vt(vec2(2., 0.)) + vt(vec2(0., 2.))) * .0625;
  if (uLavi > 0.) { float l = max(c.r, max(c.g, c.b)), k = clamp(l - uLavi * .5, 0., uLavi); k = k * k / (2. * uLavi); c *= max(k, l - uLavi) / max(l, 1e-4); }
  o = vec4(c, 1.);
}`;
V.yles = TAIS;
F.yles = PEA + `in vec2 vUv; uniform sampler2D uV; uniform vec4 uSamm; uniform float uTug; out vec4 o; vec3 vt(vec2 d) { return texture(uV, vUv + d * uSamm.xy).rgb; }
void main() { o = vec4((vt(vec2(0.)) * 4. + (vt(vec2(-1., 0.)) + vt(vec2(1., 0.)) + vt(vec2(0., -1.)) + vt(vec2(0., 1.))) * 2. + vt(vec2(-1., -1.)) + vt(vec2(1., -1.)) + vt(vec2(-1., 1.)) + vt(vec2(1., 1.))) / 16. * uTug, 1.); }`;
V.lopp = TAIS;
F.lopp = PEA + `in vec2 vUv; uniform sampler2D uV, uOits, uMyra; uniform vec4 uVarjud, uHeledad, uToon, uValge, uTera; out vec4 o;   // uVarjud: rgb, õitsengu tugevus; uHeledad: rgb, säritus; uToon: kontrast, küllastus, vinjett, teravus; uValge: rgb, välgatuse tugevus; uTera: seeme, tugevus, pimedus, servade silumine
float juh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 film(vec3 x) { x = max(x, 0.); return (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); }
vec3 vt(vec2 u) { return texture(uV, clamp(u, uEkr.xy * .5, uEkr.zw - uEkr.xy * .5)).rgb; }
void main() {
  vec2 u = vUv * uEkr.zw, e = uEkr.xy; vec3 c = vt(u);
  if (uTera.w > .5) {                     // servade silumine: ainult seal, kus on järsk heleduse hüpe
    vec3 a = vt(u + vec2(-e.x, -e.y) * .5), b = vt(u + vec2(e.x, -e.y) * .5), g = vt(u + vec2(-e.x, e.y) * .5), h = vt(u + e * .5); float la = sqrt(dot(a, LUM)), lb = sqrt(dot(b, LUM)), lg = sqrt(dot(g, LUM)), lh = sqrt(dot(h, LUM)), lc = sqrt(dot(c, LUM)), mn = min(lc, min(min(la, lb), min(lg, lh))), mx = max(lc, max(max(la, lb), max(lg, lh)));
    if (mx - mn > max(.035, mx * .16)) { vec2 d = vec2(-((la + lb) - (lg + lh)), (la + lg) - (lb + lh)); float r = max((la + lb + lg + lh) * .03, .008); d = clamp(d / (min(abs(d.x), abs(d.y)) + r), -5., 5.) * e; vec3 p = .5 * (vt(u - d * .1667) + vt(u + d * .1667)), q = p * .5 + .25 * (vt(u - d * .5) + vt(u + d * .5)); float lq = sqrt(dot(q, LUM)); c = (lq < mn || lq > mx) ? p : q; }
  }
  if (uToon.w > 0.) { vec3 m = (vt(u + vec2(e.x, 0.)) + vt(u - vec2(e.x, 0.)) + vt(u + vec2(0., e.y)) + vt(u - vec2(0., e.y))) * .25; c = max(c + clamp(c - m, -c * .35, c * .5 + .01) * uToon.w, 0.); }
  c += texture(uOits, vUv).rgb * uVarjud.w; vec2 q = vUv - .5;
#ifdef PAEV
  { // kaugus läheb heledaks: leitse tuleb valguse poolt (üleval paremal) ja pildi servadest, kangelase ümber on õhk selge
    vec2 p = q / uEkr.xy * min(uEkr.x, uEkr.y), v = normalize(vec2(uKuuS.x, uKuuS.y + .001)); float d = length(p * vec2(1., 1.12)), ees = dot(p, v), my = textureLod(uMyra, p * .55 + uSyg.z * vec2(.0050, .0022), 0.).g * .6 + textureLod(uMyra, p * 1.3 - uSyg.z * vec2(.0040, .0061), 0.).r * .4;
    float h = smoothstep(.26, .98, d * .72 + ees * .62 + (my - .5) * .34) * uPd.w; c = mix(c, uPd.rgb * (.92 + .22 * ees), h); }
#endif
  float vj = 1. - smoothstep(.22, .95, dot(q, q) * 2.1) * uToon.z; c *= vj * uHeledad.w * (1. - uTera.z * uTera.z * (3. - 2. * uTera.z)) * (1. + uValge.rgb * uValge.w * 5.);      // välgatus on valgus, mitte loor: valgustatud koht lööb heledaks, pimedus jääb pimedaks
  c *= .92; float mk = max(c.r, max(c.g, c.b)); vec3 hp = c / max(mk, 1e-4) * film(vec3(mk)).x; c = mix(film(c), hp, .55); float l = dot(c, LUM); c = mix(vec3(l), c, uToon.y);
#ifdef PAEV
  c = c * mix(mix(vec3(.84, .95, 1.17), 1. + (uVarjud.rgb * 3. / max(uVarjud.r + uVarjud.g + uVarjud.b, 1e-4) - 1.) * .12, uPa.x), uHeledad.rgb, smoothstep(.0, .50, l));      // päeval annab varjudele värvi piirkonna toon: lagedal pruun, sadamas hall; sinine on ainult kangelase oma
  { float mx = max(c.r, max(c.g, c.b)), kyll = (mx - min(c.r, min(c.g, c.b))) / max(mx, 1e-4); c = mix(c, l * vec3(1.07, 1.005, .86), smoothstep(.15, .70, l) * .62 * uPa.x * (1. - smoothstep(.70, .90, kyll))); }      // liiga valge: valguse käes värvid pleegivad (tuli ja leiud jäävad erksaks)
#else
  c = c * mix(vec3(.84, .95, 1.17), uHeledad.rgb, smoothstep(.0, .50, l));
#endif
  c += uVarjud.rgb * (1. - smoothstep(0., .42, l)) * smoothstep(-.02, .06, l + .02) * (1. - .9 * clamp((c.r - c.b) / (max(c.r, c.g) + .004), 0., 1.));      // soe tume pind jääb soojaks, muidu läheks punane leht lillaks
  c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), uToon.x);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float t = juh(gl_FragCoord.xy + uTera.x) + juh(gl_FragCoord.xy * 1.31 + uTera.x + 7.7) - 1.; c += t * (uTera.y * (1. - .6 * l) + .5 / 255.); o = vec4(c, 1.);
}`;
/* ================= Päevasaar =================
   p_<nimi> = sama šeider reaga #define PAEV; dvari, hvari ja suur on ainult päevasel saarel. */
/* Teiste olendite varjud puhvrisse uDV (ekraani ruum, pool mõõtu), kattuvad varjud ei liitu (gl.MAX). Samad väljad mis V.vari; aM.z = hägu, üle 1 ka tumedam (peremeheta vari); aM.w = 1: vari on maa küljes (näha igal pool, kus on avastatud) */
V.p_dvari = PEA + VS + `layout(location = 0) in vec4 aP; layout(location = 1) in vec4 aQ; layout(location = 2) in vec4 aU; layout(location = 3) in vec4 aM; uniform sampler2D uNah; uniform vec2 uTx[4]; flat out vec2 vTx; out vec2 vUv; flat out vec4 vM; out float vT; flat out vec4 vRaam;
void main() { vec2 q = nurk(); vec2 w = aP.xy + aP.zw * mix(aQ.z, aQ.w, q.x) + aQ.xy * (1. - q.y); vUv = mix(aU.xy, aU.zw, q); vM = aM; vTx = uTx[int(aM.x + .5) & 3]; vT = 1. - q.y; vRaam = vec4(min(aU.xy, aU.zw), max(aU.xy, aU.zw)); vec2 nh = textureLod(uNah, vec2(aP.x + aP.y, aP.x - aP.y) * uLraam.xy + uLraam.zw, 0.).rg; vM.y *= mix(nh.r, nh.g, aM.w); gl_Position = klipp(isoks(vec3(w, 0.)), 0.); }`;
F.p_dvari = PEA + PESADV + `
flat in vec2 vTx; in vec2 vUv; flat in vec4 vM; in float vT; flat in vec4 vRaam; out vec4 o;
void main() { int p = int(vM.x + .5); vec2 r = vTx * (.8 + vT * 3.4) * vM.z; float a = 0.; const vec2 T[7] = vec2[7](vec2(0.), vec2(.95, .2), vec2(.35, .9), vec2(-.55, .8), vec2(-.95, -.2), vec2(-.35, -.9), vec2(.55, -.8));
  for (int i = 0; i < 7; i++) { vec2 u = vUv + T[i] * r; if (u.x > vRaam.x && u.y > vRaam.y && u.x < vRaam.z && u.y < vRaam.w) a += votaV(p, u, 0.).a; }
  a = a / 7. * vM.y * (1. - vT * vT * .30); if (a < .004) discard; o = vec4(a, a * clamp(vM.z - 1., 0., 1.), 0., 0.); }`;
/* Kangelase varjupilt: üks veerg kangelase kohta. uMis 0: üks kiht (keha, peakate, relv) siluetina, jalgade juures terav ja kaugemal pehmem; uMis 1: kanal g ütleb, kui kaugele vari enne seina ulatub (uLoik: pikkus m 25 kohas risti varjuga) */
V.p_hvari = PEA + `uniform vec4 uQ; out vec2 vQ; void main() { vec2 q = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)); vQ = q; gl_Position = vec4(mix(uQ.xy, uQ.zw, q) * 2. - 1., 0., 1.); }`;
F.p_hvari = PEA + `in vec2 vQ; uniform sampler2D uV; uniform vec4 uU, uS, uT; uniform float uLoik[25]; uniform float uMis; out vec4 o;   // uU: kaadri u0, v0, u1, v1; uS: kaadri vasak serv m, laius m, varju pikkus kaadri ülaservani m, tugevus; uT: laiendus jalgade juures ja lõpus, hägu m, hägu meetri kohta
void main() {
  float v = vQ.y * vQ.y * uPa.z, u = (vQ.x - .5) * uPa.w;
  if (uMis > .5) { float j = vQ.x * 24.; int i = int(min(j, 23.)); float c = mix(uLoik[i], uLoik[i + 1], j - float(i)); o = vec4(0., smoothstep(c + .05, c - .05, v), 0., 1.); return; }
  float lai = mix(uT.x, uT.y, smoothstep(0., 4.6, v)), r = uT.z + uT.w * v, a = 0.;
  for (int i = 0; i < 14; i++) { float f = float(i), k = sqrt((f + .5) / 14.) * r, b = f * 2.39996; vec2 p = vec2(((u + cos(b) * k) / lai - uS.x) / uS.y, (v + sin(b) * k * 1.7) / uS.z); if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) a += smoothstep(.15, .75, textureLod(uV, vec2(mix(uU.x, uU.z, p.x), mix(uU.w, uU.y, p.y)), 0.).a); }
  o = vec4(a / 14. * uS.w, 0., 0., 1.);      // kanal g jääb seina jaoks: kui siluett sinna läheks, paistaks vari läbi seina
}`;
/* Suur vari (ala.suurvari) varjukaardile: ruutude kaart on enne silutud, siin saab sellest sirge serv, mis on umbes pool meetrit pehme */
V.p_suur = TAIS;
F.p_suur = PEA + `in vec2 vUv; uniform sampler2D uV; out vec4 o; void main() { o = vec4(smoothstep(.36, .64, texture(uV, vUv).r)); }`;
const paevane = t => t.replace('\n', '\n#define PAEV 1\n');
for (const n of ['maa', 'sein', 'spr', 'sprK', 'lopp']) { V['p_' + n] = paevane(V[n]); F['p_' + n] = paevane(F[n]); }
for (const n of ['dvari', 'hvari', 'suur']) { V['p_' + n] = paevane(V['p_' + n]); F['p_' + n] = paevane(F['p_' + n]); }
/* Varugraafika: lihtsam maapind (ilma vee all jätkuvate laudade, laudtee külgede ja servade silumiseta). Mootor võtab selle siis, kui täis šeider brauseri graafika kokku jooksutas. */
const L = { maakoost: F.maakoost.replace('\n', '\n#define LIHTNE\n') };
R.mootorSheiderid = { PEA, VS, VALGUS, PAEVV, KALLAS, TAIS, PESADV, PESADN, V, F, L, paevane };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
