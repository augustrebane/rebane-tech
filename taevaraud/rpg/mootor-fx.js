'use strict';
/* Taevaraud: mootori efektid (leping, jaotis 8): GPU-osakesed, lindid (löögikaar, välk, kiir, saba, nool, juured), jäljed ja hoiatused maas, leegid, kumad, kilbid ja ilm.
   Kasutab mootor.js. Kõik efektid on varudes (pool), kaadri jooksul uusi objekte ei looda. Alfaga läbi korrutatud värv: alfa 0 = puhas valgus. */
(function (G) {
const R = G.RPG = G.RPG || {};
const TAU = Math.PI * 2, PX = 32, PY = 16, PZ = 39.1918, piira = (v, a, b) => (v < a ? a : v > b ? b : v), sega = (a, b, t) => a + (b - a) * t, juh = Math.random, vah = (a, b) => a + (b - a) * juh();

/* ================= Šeiderid ================= */
const SH = R.mootorSheiderid || { PEA: '', VS: '', VALGUS: '', KALLAS: '', PAEVV: '', paevane: t => t }, { PEA, VS, VALGUS, KALLAS, PAEVV } = SH, V = {}, F = {};
/* ---------- Maas: jäljed, alad, kontaktvarjud (ohu hoiatused ja leidude kuma on šeideris maavalgus) ---------- */
/* Ala maas (tuli, jää, mürk, needus …) ei ulatu läbi seina: 0, kui punkti ja ala keskkoha vahel on sein või tühjus (pinna väärtus 255). Sama arvutus on simulatsioonis (alaKatab, sim-lahing.js): kus ala ei põleta, seal teda ka ei näidata. Keskkoha ümber jääb 0,75 m vahele, sest ala võib tekkida otse seina vastas. */
const TOAS = `
float toas(vec2 k, vec2 w) { vec2 z = w - k; float a = min(.75 / max(length(z), .01), 1.); ivec2 mx = textureSize(uPind, 0) - 1; for (int i = 0; i < 12; i++) { if (texelFetch(uPind, clamp(ivec2(floor(k + z * mix(a, 1., (float(i) + .5) / 12.))), ivec2(0), mx), 0).r == 255u) return 0.; } return 1.; }
`;
V.maafx = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3; uniform sampler2D uNah;   // a0: x, y, pool pikkus, pool laius; a1: cos, sin, liik, kulg 0–1; a2: värv, tugevus; a3: lisa 1–3, seeme
out vec2 vL; out vec2 vW; flat out vec2 vR; flat out vec2 vK; flat out vec4 v1; flat out vec4 v2; flat out vec4 v3; out vec2 vLu;
void main() { vK = a0.xy; vec2 l = (nurk() * 2. - 1.) * a0.zw; vec2 w = a0.xy + vec2(l.x * a1.x - l.y * a1.y, l.x * a1.y + l.y * a1.x); vL = l; vW = w; vR = a0.zw; v1 = a1; v2 = a2; v3 = a3; vLu = vec2(w.x + w.y, w.x - w.y) * uLraam.xy + uLraam.zw; gl_Position = klipp(isoks(vec3(w, 0.)), uSyg.x - .97 / uSyg.y); }`;
F.maafx = PEA + VALGUS + PAEVV + `
#ifdef PAEV
uniform sampler2D uKuuvari; float KUU = 1.;
#else
#define KUU 1.
#endif
in vec2 vL; in vec2 vW; flat in vec2 vR; flat in vec2 vK; flat in vec4 v1; flat in vec4 v2; flat in vec4 v3; in vec2 vLu; uniform sampler2D uL0, uL1, uL2, uNah, uMyra, uSdf; uniform usampler2D uPind; out vec4 o;
` + KALLAS + TOAS + `
float joon(float d, float w) { return smoothstep(w, w * .25, abs(d)); }
float pritse(vec2 q, float r, float s, float e) {      // vereplekk: keskelt lahti löönud keeled ja nende otsas üksikud tilgad
  float an = atan(q.y, q.x + 1e-5) * .15915, n = textureLod(uMyra, vec2(an * 2. + s, s * 3.7), 0.).g - .5, n2 = textureLod(uMyra, vec2(an * 6. - s, s * 1.3), 0.).r - .5; e = mix(e, r, .30) * 1.42 - (n * .95 + n2 * .55) * smoothstep(.12, .70, r);
  vec2 z = q * 4.6 + s * 17., id = floor(z), h = fract(sin(vec2(dot(id, vec2(12.99, 78.23)), dot(id, vec2(39.35, 11.14)))) * 43758.5); float tilk = length(fract(z) - .5 - (h - .5) * .5) / (.07 + .17 * h.x * h.x); return h.y > .30 && r < .97 ? min(e, .62 + tilk * .36 + r * .10) : e;
}
void main() {
  int k = int(v1.z + .5); float t = v1.w, s = v3.w, T = uSyg.z; vec2 p = vL, q = p / vR; float r = length(q), d = length(p); vec3 C = v2.rgb; float A = v2.a; vec2 nh = texture(uNah, vLu).rg; o = vec4(0.);
#ifdef PAEV
  KUU = paevas(vW, 0., textureLod(uKuuvari, vW * uKuuM.xy, 0.).rg, 0.);
#endif
  if (k == 0) { float a = max(0., 1. - r * r); o = vec4(0., 0., 0., a * a * A * nh.x); if (o.a < .004) discard; return; }                    // kontaktvari
  vec4 m1 = texture(uMyra, vW * .37 + s), m2 = texture(uMyra, vW * 1.35 + s * 3.);
  if (k != 10 && k != 18 && max(vR.x, vR.y) > .9) { A *= toas(vK + (vec2(m1.g, m2.g) - .5) * .7, vW); if (A < .004) discard; }      // keskkoht kõigub müraga: ukseavas on lõige narmendav, mitte sirge joon
  if (k < 10) {                                                                                                                               // pinna muutus: veri, põlenud, jää, muda, tõrv, mürk
    if (nh.y < .01) discard; vec2 kv = kaldal(vW, textureLod(uMyra, vW * .21, 0.), textureLod(uMyra, vW * .83 + .31, 0.)); A *= kv.y > .5 ? 1. : smoothstep(.05, -.06, kv.x); if (A < .01) discard;      // vee peale jälge ei jää
    if (k == 2) {                                                                                                                             // põlenud: laiali löödud tahm, söestunud keskkoht ja hõõguvad praod, mis jahtuvad ebaühtlaselt
      r *= 1.35; float an = atan(q.y, q.x) * .15915, ser = smoothstep(1.33, .90, r), kuum = v3.z; float k1 = textureLod(uMyra, vec2(an * 3. + s, r * .16 + s * 2.), 0.).g - .5, k2 = textureLod(uMyra, vec2(an * 8. - s, r * .11 + s), 0.).r - .5, e = (r + ((m1.g - .5) * .55 + (k1 * .85 + k2 * .55) * smoothstep(.12, .8, r)) * ser) / max(t, .02);
      float tahm = smoothstep(1.22, .30, e), susi = smoothstep(.86, .46, e); if (tahm < .01) discard; vec4 m3 = texture(uMyra, vW * .62 + s * 5.), m4 = texture(uMyra, vW * 1.7 + s * 7.);
      float j1 = abs(m2.b - .5 + (m4.r - .5) * .30), j2 = abs(m3.g - .5 + (m4.g - .5) * .24), f1 = fwidth(j1), f2 = fwidth(j2), pragu = max(smoothstep(.070 + f1, .010, j1) * .07 / (.07 + f1), smoothstep(.046 + f2, .008, j2) * .85 * .05 / (.05 + f2)), sade = textureLod(uMyra, vW * .45 + vec2(T * .05, -T * .035), 0.).g;
      float h = clamp(kuum * 1.42 - (m1.r * .8 + m4.b * .3) * .85 - e * .60 + .20, 0., 1.) * (.82 + .16 * sin(T * 1.9 + m1.b * 12.) + (sade - .5) * 1.1), lai = smoothstep(.92, .34, e);
      vec3 hoog = mix(vec3(.60, .05, .004), vec3(2.1, .44, .045), smoothstep(.10, .48, h)); hoog = mix(hoog, vec3(3.6, 1.75, .50), smoothstep(.55, 1., h));
      float tuhk = smoothstep(.52, .70, m3.r * .75 + m4.r * .35) * susi * smoothstep(.35, .02, h); vec3 al = mix(vec3(.034, .023, .015), vec3(.0105, .0098, .0100), susi) * (.65 + .7 * m4.g); al = mix(al, vec3(.085, .080, .076), tuhk * .42); al *= 1. - pragu * .60 * susi;
      vec2 g = vec2(m4.g - texture(uMyra, vW * 1.7 + s * 7. + vec2(.02, 0.)).g, m4.g - texture(uMyra, vW * 1.7 + s * 7. + vec2(0., .02)).g) * 3.2 * susi; vec3 n = normalize(vec3(.7071 * (g.x + g.y), .866 - .35355 * (g.x - g.y), .5 + .6124 * (g.x - g.y)));
      Kiht K = Kiht(texture(uL0, vLu), texture(uL1, vLu), texture(uL2, vLu)); vec3 c = varvi(al, n, .16 * susi, 1., K, KUU, 1.); float a = max(pow(tahm, 1.35) * .80, susi * .96);
      c = sodi(c, 1., nh) * a + hoog * (pragu * smoothstep(.03, .30, h) * lai + smoothstep(.55, 1.05, h) * susi * (.04 + m4.r * .55)) * nh.y * mix(.25, 1., nh.x); o = vec4(c * A, a * A); return;
    }
    float e = r + (m1.g - .5) * v3.x + (m2.g - .5) * v3.x * .5 + (k == 3 ? smoothstep(.62, 1., r) * v3.x * .55 : 0.); if (k < 2) e = pritse(q, r, s, e);
    float ek = e / max(t, .02), a = smoothstep(1., 1. - v3.y, ek); if (k == 3) a = smoothstep(1.04, .80, ek); if (a < .01) discard;
    Kiht K = Kiht(texture(uL0, vLu), texture(uL1, vLu), texture(uL2, vLu)); vec4 m3 = texture(uMyra, vW * .62 + s * 5.); vec2 g = vec2(m3.r - texture(uMyra, vW * .62 + s * 5. + vec2(.02, 0.)).r, m3.r - texture(uMyra, vW * .62 + s * 5. + vec2(0., .02)).r) * 5. * v3.z; vec3 n = normalize(vec3(.7071 * (g.x + g.y), .866 - .35355 * (g.x - g.y), .5 + .6124 * (g.x - g.y))); vec3 al = C * (.72 + .28 * m1.g + .28 * m2.g); float laik = v3.z; if (k == 5) n = normalize(mix(n, vec3(0., .866, .5), .72));      // tõrv on vedel ja sile
    if (k == 3) {                                                                                                                             // jää: keskel läbipaistev klaas pragudega, äärtest hiilib härmatis mööda maad ja jääb hõredaks: maapind paistab läbi
      float x1 = m3.g - .5, x2 = m1.r - .47, w1 = fwidth(x1), w2 = fwidth(x2), j = max(joon(x1, .010 + w1) * .010 / (.010 + w1), joon(x2, .007 + w2) * .007 / (.007 + w2) * .8), D = smoothstep(1.02, .46, ek), N = m2.g * .46 + m3.b * .30 + m1.g * .24, th = mix(mix(.86, .47, D), .64, smoothstep(.66, .10, ek) * .9), harm = smoothstep(th - .13, th + .17, N);
      al = mix(vec3(.060, .125, .185), vec3(.40, .53, .64), harm); al = mix(al, vec3(.74, .89, .97), clamp(j * D * 1.5, 0., 1.)); a = max(max(smoothstep(1., .50, ek) * .50, harm * .70), j * .55 * D) * smoothstep(1.06, .92, ek); laik = mix(.95, .30, harm);
    }
    vec3 c = varvi(al, n, laik, 1., K, KUU, 1.); if (k == 3) c += al * al * vec3(.05, .09, .13) * (.6 + m1.g);
    if (k == 6) {                                                                                                                             // mürk: tume läikiv lomp, sügavuses liigub kahvatu valgus; äär on õhuke ja imbub maasse
      float syg = smoothstep(1., .30, ek), m = 0., v = 0.; for (int i = 0; i < 2; i++) { vec2 z = vW * (i == 0 ? 2.3 : 3.9) + s * 9., id = floor(z), rn = fract(sin(vec2(dot(id, vec2(12.99, 78.23)), dot(id, vec2(39.35, 11.14)))) * 43758.5); float ph = fract(T * (.20 + rn.x * .22) + rn.y * 7.), rr = .04 + ph * .22, dd = length(fract(z) - .5 - (rn - .5) * .42), on = step(.55, rn.y) * smoothstep(0., .15, ph) * smoothstep(1., .72, ph); m += joon(dd - rr, .040) * on; v += smoothstep(rr, rr - .06, dd) * on; }      // mullid: kerkivad, kasvavad ja lõhkevad
      n = normalize(mix(n, vec3(0., .866, .5), .62)); float b = texture(uMyra, vW * .30 + (m1.rg - .5) * .16 + vec2(T * .012, T * .007)).g * .7 + texture(uMyra, vW * .55 - vec2(T * .009, T * .012)).r * .3, soon = smoothstep(.36, .82, b); soon *= soon * syg; al = mix(vec3(.040, .062, .014), vec3(.010, .026, .007), syg) * (.7 + .6 * m2.g); c = varvi(al, n, mix(.20, .50, syg), 1., K, KUU, 1.);
      c += C * (soon * .62 + m * .48 * syg + v * .08 + joon(ek - .90, .07) * .14 + .035 * syg) * (.86 + .14 * sin(T * 1.2 + m1.b * 9.)); a *= .40 + .46 * syg;
    }
    if (k == 5) { c *= .45; float b = texture(uMyra, vW * .45 + vec2(T * .006, s)).r; c += (uTaust.rgb + uKuuV.rgb * .4 + summa(K) * .25) * (smoothstep(.56, .86, b) * .13 + smoothstep(.30, .34, b) * smoothstep(.40, .36, b) * .05); }
    c = sodi(c, 1., nh); a *= A; o = vec4(c * a, a); return;
  }
  float nah = nh.y * max(nh.x, .25); if (nah < .01) discard; float sis = smoothstep(.0, .06, t), serv = 0., taide = 0., ees = 0.;
  if (k == 10) {                                                                                                                              // löögilaine esiserv: madal tolm, mille lükkab välja lööja jõud; valguse teeb valguslaine, siin on ainult see, mida laine kannab. v3: x tugevus, y liik (0 tolm, 1 tuli, 2 härm, 3 pikne, 4 hing)
    float l = v3.y, e = 1. - pow(1. - min(t * 1.5, 1.), 2.6), R0 = vR.x * .93 * max(e, .02), w = .30 + .16 * R0; if (d < R0 - w - .24 || d > R0 + .34) discard;      // lainest eemal ei loe me ühtegi mürapilti
    float an = atan(p.y, p.x + 1e-4) * .15915, k1 = textureLod(uMyra, vec2(an * 3. + s, d * .07 - t * .12 + s), 0.).g - .5, k2 = textureLod(uMyra, vec2(an * 9. - s, d * .16 - t * .30), 0.).r - .5, x = d - R0 + (k1 * .62 + k2 * .22) * min(.30 + .10 * R0, .55);
    float taga = smoothstep(-w, 0., x) * smoothstep(.10, -.02, x), kaob = pow(1. - t, 1.25), pilv = smoothstep(.30, .72, m1.g * .6 + m2.r * .5 + taga * .16), serv2 = joon(x + .03, .055) * smoothstep(-.12, .22, k1 + k2 * .6); if (max(taga, serv2) * kaob < .004) discard;      // enamik suurest ruudust on tühi: seal ei loe me enam midagi
    float labi = 1., kt = 0., kl = d - .35; for (int i = 0; i < 20; i++) { if (kt >= kl) break; float h = textureLod(uSdf, (vW - p * (kt / max(d, 1e-3))) * uAla.xy, 0.).r; labi = min(labi, smoothstep(-.22, -.08, h)); if (labi < .01) break; kt += max(min(max(h, .12) + .10, 3.), min((kl - kt) / float(20 - i), .6)); } if (labi < .01) discard;      // sein peab ka tolmu ja leegi kinni: sammud punktist keskkoha poole, seina ligi alla .6 m, muidu hüppaks suur laine ühe ruudu paksusest seinast üle; keskkoha ümbrust ei loe, sest plahvatus on sageli otse seina vastas
    vec3 W = uTaust.rgb * 1.2 + uKuuV.rgb * .6 + vec3(textureLod(uL0, vLu, 0.).r, textureLod(uL1, vLu, 0.).r, textureLod(uL2, vLu, 0.).r) * .38;
#ifdef PAEV
    W *= mix(1., .40, uPa.x);      // tolm on heledast maast tumedam
#endif
    float tolm = taga * taga * pilv * kaob * min(v3.x, 1.2);
#ifdef PAEV
    if (l < .5 && uPa.x > .5) { float t2 = min(taga * pilv * kaob * min(v3.x, 1.2) * 1.5, .8); o = vec4(vec3(.36, .28, .19) * W * t2, t2); } else
#endif
    if (l < .5) o = vec4(vec3(.34, .29, .23) * W * tolm * .62 + C * serv2 * kaob * kaob * .26 * nah, tolm * .50);
    else if (l < 1.5) { float leek = taga * smoothstep(.40, .85, m2.g * .55 + m1.r * .30 + k2 * .50 + taga * .42) * kaob; o = vec4((C * C * (taga * taga * .42 * kaob + leek * .55) + C * leek * leek * .55) * nah, leek * .22); }
    else if (l < 2.5) { float hall = taga * (.35 + pilv * .65) * kaob, r2 = joon(m2.b - .5, .035) * taga * kaob; o = vec4(mix(C, vec3(1.), .35) * (W * hall * .42 + (r2 * .55 + serv2 * kaob * .55) * nah), hall * .30); }
    else if (l < 3.5) { float n3 = textureLod(uMyra, vec2(an * 5. + floor(uSyg.z * 22.) * .37, d * .21 + s), 0.).g - .5, sar = smoothstep(.075, .0, abs(n3)) * taga * pow(1. - t, 1.8); o = vec4((mix(C, vec3(1.), .55) * sar * 1.9 + C * taga * taga * .22 * kaob) * nah, 0.); }
    else { float loor = taga * smoothstep(.30, .85, m1.g * .5 + m2.g * .35 + taga * .30) * kaob; o = vec4((C * loor * .62 + mix(C, vec3(1.), .5) * serv2 * kaob * .40) * nah, loor * .08); }
    o *= A * smoothstep(0., .06, t) * nh.y * labi; if (max(o.a, max(o.r, max(o.g, o.b))) < .003) discard; return; }
  if (k == 16) {                                                                                                                              // põlev maa: söestunud pind, hõõguvad praod ja helendav söövitav äär; leegid ise on püsti (kuma 21)
    float an = atan(q.y, q.x + 1e-5) * .15915, k1 = textureLod(uMyra, vec2(an * 4. + s, r * .16 + s * 2.), 0.).g - .5, e = r + ((m1.g - .5) * .50 + k1 * .55) * smoothstep(1.05, .70, r) + (m2.g - .5) * .16, a = smoothstep(1.02, .58, e); if (a < .01) discard;
    vec4 m3 = texture(uMyra, vW * .62 + s * 5.), m4 = texture(uMyra, vW * 1.7 + s * 7.); float j1 = abs(m2.b - .5 + (m4.r - .5) * .30), j2 = abs(m3.g - .5 + (m4.g - .5) * .24), f1 = fwidth(j1), f2 = fwidth(j2), pragu = max(smoothstep(.052 + f1, .006, j1) * .055 / (.055 + f1), smoothstep(.034 + f2, .004, j2) * .038 / (.038 + f2));
    float v1a = texture(uMyra, vW * .50 + vec2(T * .055, -T * .085)).r, h = clamp(.50 + (v1a - .5) * 2.2 - e * .22, 0., 1.), susi = smoothstep(.60, .82, m4.r * .55 + m3.b * .35 + (v1a - .5) * .5), aar = exp(-pow(abs(e - .86) / .050, 2.)) * smoothstep(.42, .70, m2.r * .6 + m4.g * .3 + (v1a - .5) * .9 + .08);
    vec3 hoog = mix(vec3(.55, .045, .004), vec3(1.9, .40, .045), smoothstep(.12, .56, h)); hoog = mix(hoog, vec3(3.2, 1.45, .36), smoothstep(.66, 1., h));
    o = vec4((hoog * (pragu * .50 * smoothstep(1., .55, e) * smoothstep(.12, .50, h) + susi * susi * .16 * h + .004) * a + vec3(1.9, .48, .06) * aar * .20) * A * nah * mix(vec3(1.), C * 1.4, .35), a * .86 * A * nh.y); return; }
  if (k == 17) {                                                                                                                              // püha ring: otsekui läbi akna langenud päike. Peened jooned, 14 hammast ja 7 kriipsu käivad koos (kriips jääb alati hammaste vahele)
    float a = atan(q.y, q.x + 1e-5), w = fwidth(r) * .7, n = textureLod(uMyra, vec2(a * .31831 - T * .012, r * .30) + s, 0.).g, x = abs(fract(a / 6.2832 * 14. + T * .012) - .5) * 2., hm = smoothstep(.060 + w, .045, abs(r - .765)) * smoothstep(.70, .82, x) * smoothstep(1.02, .90, x), kr = pow(max(cos(a * 7. + T * .53), 0.), 14.) * smoothstep(.10, .40, r) * smoothstep(.70, .50, r);
    float g = joon(r - .92, .006 + w * .9) * .62 + joon(r - .62, .004 + w * .75) * .28 + exp(-pow(abs(r - .91) / .040, 2.)) * .12, ela = (.55 + .75 * smoothstep(.34, .64, n)) * (.92 + .08 * sin(T * 1.7 + r * 5.)); o = vec4(C * ((g + hm * .26 + kr * .09) * ela + exp(-r * r * 3.2) * .07) * A * nah * smoothstep(1., .985, r), g * .08 * A); return; }
  if (k == 18) {                                                                                                                              // hundiraud: sepistatud rõngas, vedrud ja päästiku plaat; hambad joonistab alad() püsti
    float rr = d / vR.x, w = fwidth(rr), hb = smoothstep(.085 + w, .060, abs(rr - .74)), hb2 = smoothstep(.022 + w, .0, abs(rr - .74)), pl = smoothstep(.27 + w, .25, rr), va = smoothstep(.055 + w, .035, abs(p.y) / vR.x) * smoothstep(1., .97, abs(p.x) / vR.x); if (v3.x > .5) { hb *= smoothstep(.0, .10, abs(p.y) / vR.x - .02); pl *= .5; }
    float m = clamp(max(hb, max(pl * .92, va * .85)), 0., 1.), vv = pow(max(0., 1. - r), 1.4) * .55; Kiht K = Kiht(texture(uL0, vLu), texture(uL1, vLu), texture(uL2, vLu)); vec3 n = normalize(vec3((rr > .5 ? q.x / max(r, .05) * (rr - .74) * 5. : 0.) + (m2.r - .5) * .5, .80, .55)), al = mix(vec3(.052, .050, .053), vec3(.085, .044, .024), smoothstep(.42, .72, m1.g)) * (.55 + m2.g * .9);
    vec3 c = varvi(al, n, .30, 1., K, KUU, 1.) * (.70 + .75 * hb2); o = vec4(sodi(c, 1., nh) * m, max(m, vv)) * A; return; }
  if (k == 19) {                                                                                                                              // lõhenenud maa (juured, löök): seitse eri pikkusega pragu, mis murduvad ja ahenevad, keskel üles keeratud muld
    float an = atan(q.y, q.x + 1e-4), w = textureLod(uMyra, vec2(an * .47747 + s, r * .55 + s), 0.).g - .5, w2 = textureLod(uMyra, vW * .9 + s, 0.).r - .5, x = 0.; for (int i = 0; i < 7; i++) { float h = fract(sin(float(i) * 78.233 + s * 311.7) * 43758.5), b = (float(i) + (h - .5) * .8) * .8976 + s * 6., L = .50 + .50 * fract(h * 7.31), da = abs(mod(an - b - w * 1.6 * r - sin(r * 11. + h * 20.) * .13 + 3.1416, 6.2832) - 3.1416) * r; x = max(x, smoothstep(.052 * max(1. - r / L, 0.) + .001, .0, da + abs(w2) * .025) * smoothstep(L, L * .7, r)); }
    float muld = smoothstep(.42, .05, r + w2 * .5) * (.55 + m2.g * .5), a = max(x, muld * .55) * smoothstep(t * 1.05, t * .8, r); o = vec4(C * a * (.10 + muld * .25) * nah, a * .82 * A * nh.y); return; }
  if (k == 21) {                                                                                                                              // kalavõrk: korrapärane sõlmitud silm, mis vajub maa järgi; nöör heidab varju
    vec4 m0 = textureLod(uMyra, vW * .085 + s, 0.); vec2 w2 = p + (m0.rg - .5) * 1.1, z = vec2(w2.x + w2.y, w2.x - w2.y) * 3.1, w = fwidth(z), h = .5 - abs(fract(z) - .5), h2 = .5 - abs(fract(z + vec2(.10, .16)) - .5), l = smoothstep(.036 + w * .9, vec2(.012), h); float e = r + (m0.b - .5) * .22 + .07, sees = smoothstep(.96, .93, e), wr = fwidth(e), aar = smoothstep(.022 + wr, .010, abs(e - .94)), solm = smoothstep(.13, .06, length(h));
    float a = max(clamp(max(max(l.x, l.y), solm), 0., 1.) * sees, aar), vari = max(max(smoothstep(.13, .03, h2.x), smoothstep(.13, .03, h2.y)) * sees, smoothstep(.055, .0, abs(e - .965))) * .42; if (max(a, vari) < .02) discard;
    Kiht K = Kiht(texture(uL0, vLu), texture(uL1, vLu), texture(uL2, vLu)); vec3 c = varvi(vec3(.165, .125, .075) * (.50 + m2.g * .7 + solm * .40 + aar * .10), vec3(0., .866, .5), .05, 1., K, KUU, 1.) + vec3(.004); o = vec4(sodi(c, 1., nh) * a, max(a, vari * (1. - a))) * A; return; }
  if (k == 24) {                                                                                                                              // okastara ja kinni hoitud jalgade all: peeneks lõhenenud ja kobestatud muld, saab mängu valgust
    float n1 = abs(m1.b - .5 + (m2.r - .5) * .30), n2 = abs(m2.b - .5 + (m2.g - .5) * .35), w1 = fwidth(n1), w2 = fwidth(n2), e = r + (m1.g - .5) * .45, ulat = smoothstep(t * 1.05 + .02, t * .45, e), pr = max(smoothstep(.055 + w1, .012, n1), smoothstep(.035 + w2, .008, n2) * .7) * ulat, muld = smoothstep(.36, .62, m2.g * .6 + m1.r * .4) * ulat;
    Kiht K = Kiht(texture(uL0, vLu), texture(uL1, vLu), texture(uL2, vLu)); vec3 c = varvi(vec3(.060, .042, .028) * (.6 + m2.r * .9), vec3(0., .866, .5), .03, 1., K, KUU, 1.); float am = muld * .50; o = vec4(sodi(c, 1., nh) * am * (1. - pr), max(am, pr * .88)) * A; return; }
  if (k == 22) {                                                                                                                              // needus: maa tõmbub varju, selle all rändab kahvatu valgus; serval hõõguvad peened riimud
    float an = atan(q.y, q.x + 1e-5), w = fwidth(r), n = textureLod(uMyra, vec2(an * .31831 + T * .012, r * .45 - T * .030) + s, 0.).g, n2 = texture(uMyra, vW * .30 + (m1.rg - .5) * .30 - vec2(T * .013, T * .019)).r, e = r + (m1.g - .5) * .20, soon = (pow(max(0., 1. - abs(n2 - .5) * 2.6), 5.) * .45 + pow(max(0., 1. - abs(n2 - .5) * 3.2), 14.) * .40) * smoothstep(1., .35, e) * smoothstep(.25, .75, m1.r);
    float z = an * 2.86479 + T * .035, id = floor(z), f = z - id - .5, hy = fract(sin(mod(id + 18., 18.) * 12.9898 + 3.1) * 43758.5453), y = (r - .845) / .052, lai = .030 + w * 3.4, mk = max(joon(f - (hy - .5) * .24, lai), joon(f + y * (hy > .5 ? .20 : -.20), lai) * step(.28, hy)) * smoothstep(1.05, .85, abs(y));
    float ela = .22 + 1.05 * smoothstep(.36, .66, n), g = (joon(r - .925, .005 + w * .62) + joon(r - .765, .004 + w * .55) * .5 + mk * .60) * ela + exp(-pow(abs(r - .845) / .11, 2.)) * .07;
    o = vec4(C * (g * .62 + soon * .30 * (.4 + n)) * A * nah * (.86 + .14 * sin(T * 1.6)), clamp(smoothstep(1.04, .46, e) * (.44 + n2 * .22), 0., 1.) * A * nh.y); return; }
  if (k == 23) {                                                                                                                              // tühjus: sööb valgust. Tume keeris hajuva servaga, mille äärt mööda voolab sisse hõõguv viirg
    float an = atan(q.y, q.x + 1e-5) * .15915 + r * .42, n = textureLod(uMyra, vec2(an * 2. - T * .030, r * .50 - T * .045) + s, 0.).g, n2 = textureLod(uMyra, vec2(an * 4. - T * .050, r * .95 - T * .08) - s, 0.).r, e = r + (n - .5) * .40 + (n2 - .5) * .16, a = smoothstep(1.02, .56, e), viirg = pow(max(0., 1. - abs(n2 - .5) * 4.2), 3.) * smoothstep(.44, .80, e) * smoothstep(1.08, .84, e);
    o = vec4(C * (viirg * .62 + smoothstep(.56, .80, e) * smoothstep(1.02, .80, e) * (.05 + n * .10)) * A * nah, a * mix(.90, .97, a) * A * nh.y); return; }
}`;

/* ---------- Valgus maas: ohu hoiatused, leidude ja alade kuma. Joonistatakse kaks korda: uKorda = 1 valgustab (korrutab maapinda, nii jääb selle pilt läbi näha), uKorda = 0 liidab helenduse ja selge serva.
   Hoiatuses (11 ring, 12 koonus, 13 riba) jookseb valguse laine löögi algusest servani ja jõuab kohale täpselt tabamuse hetkel; nelinurk ulatub kujust 0,5 m üle, et serv saaks hajuda. ---------- */
V.maavalgus = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3;   // samad väljad mis maafx-il; 14: a3 = kuju (0 lai, 1 kokku tõmmatud), kui palju valgustab, kui palju helendab; 15: pöörlemise suund, valgustab, helendab
out vec2 vL; out vec2 vW; flat out vec2 vR; flat out vec2 vK; flat out vec4 v1; flat out vec4 v2; flat out vec4 v3; out vec2 vLu;
void main() { vK = a0.xy; vec2 l = (nurk() * 2. - 1.) * a0.zw; vec2 w = a0.xy + vec2(l.x * a1.x - l.y * a1.y, l.x * a1.y + l.y * a1.x); vL = l; vW = w; vR = a0.zw; v1 = a1; v2 = a2; v3 = a3; vLu = vec2(w.x + w.y, w.x - w.y) * uLraam.xy + uLraam.zw; gl_Position = klipp(isoks(vec3(w, 0.)), uSyg.x - .97 / uSyg.y); }`;
F.maavalgus = PEA + `in vec2 vL; in vec2 vW; flat in vec2 vR; flat in vec2 vK; flat in vec4 v1; flat in vec4 v2; flat in vec4 v3; in vec2 vLu; uniform sampler2D uMyra, uNah; uniform usampler2D uPind; uniform float uKorda; out vec4 o;
` + TOAS + `
float ruut(float x) { return x * x; }
#ifdef PAEV
/* Päeval on maa ise nii hele, et valgus seal ei loe. Märk toonib siis maad (q) ja selle serv on tume joon (d). Esimene käik korrutab maad (mootor paneb seguks DST_COLOR, 1 − alfa), teine liidab nõrgema helenduse */
void paeval(vec3 C, float q, float d) {
  if (uKorda < .5) { o *= mix(1., .42, uPa.x); return; } vec3 K = C / max(max(C.r, max(C.g, C.b)), .02), M = mix(vec3(1.), (K * K * .92 + .05) * (1. - .42 * smoothstep(.45, .95, dot(K, LUM))), clamp(q, 0., .90)) * mix(vec3(1.), K * K * .17 + .025, clamp(d, 0., .93)); o = vec4(mix(1. + o.rgb, M, uPa.x), 1.);
}
#else
#define paeval(C, q, d)
#endif
void main() {
  int k = int(v1.z + .5); float t = clamp(v1.w, 0., 1.), T = uSyg.z, d = length(vL), x, u, pikk; vec2 p = vL; vec3 C = v2.rgb; vec2 nh = texture(uNah, vLu).rg; float A = v2.a * nh.y * mix(.35, 1., nh.x); if (texelFetch(uPind, clamp(ivec2(floor(vW)), ivec2(0), textureSize(uPind, 0) - 1), 0).r == 255u) A = 0.;      // nähtavus igas punktis eraldi: pika hoiatuse otsad võivad olla avastamata pimeduses. 255: sein või tühjus, seal ei ole maad, mida valgustada
  vec4 m1 = texture(uMyra, vW * .42 + vec2(T * .013, -T * .009)), m2 = texture(uMyra, vW * 1.55 + v3.w); float tera = m1.g * .62 + m2.r * .38, an = atan(p.y, p.x + 1e-5);      // tera: valgus jääb maa terade vahele, mitte ühtlaseks kihiks
  if ((k == 14 || k == 15) && vR.x > .9) { A *= toas(vK + (vec2(m1.g, m2.r) - .5) * .5, vW); if (A <= 0.) discard; }
  if (k == 14) {                                                                                                                              // kuma: hajuv valguslaik, serva ei ole
    float r = d / vR.x, g = ruut(max(0., 1. - r * r)); g = mix(g, ruut(g), v3.x) * (.70 + .60 * smoothstep(.32, .68, tera)); o = vec4(C * g * A * (uKorda > .5 ? v3.y : v3.z), 0.); paeval(C, g * A * v3.y * .52, 0.); return; }
  if (k == 15) {                                                                                                                              // ala ja võimsa olendi rõngas: õhuke katkendlik valgusjutt, mis hajub sissepoole
    x = d - vR.x + .30; float n = textureLod(uMyra, vec2(an * .31831 + T * .020 * v3.x, d * .22) + v3.w, 0.).g, l = .22 + 1.05 * smoothstep(.36, .64, n), s2 = exp(-ruut(x / max(.022, fwidth(d) * .85))), sees = exp(min(x, 0.) * 4.2) * step(x, 0.), v = exp(-max(x, 0.) * 9.) * step(0., x) * smoothstep(.30, .12, x);
    o = uKorda > .5 ? vec4(C * A * v3.y * ((sees + v) * (.55 + .7 * l * tera) + s2 * .8), 0.) : vec4(C * A * v3.z * (s2 * l + (sees + v) * .10 * l), s2 * l * .10 * A); paeval(C, A * v3.y * (sees + v) * (.45 + .5 * l), A * v3.z * s2 * l * 1.25); return; }
  if (k == 16) {                                                                                                                              // sihtkoha märk: pehme valgusring tõmbub kokku ja kustub
    x = d - (vR.x - .25) * mix(1., .30, 1. - ruut(1. - t)); float e = smoothstep(0., .14, t) * ruut(1. - t), g = exp(-ruut(x / .050)), h = exp(-ruut(x / .16)); o = uKorda > .5 ? vec4(C * A * e * (h * 1.6 + exp(-d * d * 9.) * .5), 0.) : vec4(C * A * e * (g * .55 + h * .07), 0.); paeval(C, A * e * h, A * e * g * 1.1); return; }
  if (k == 17) {                                                                                                                              // lävi: tee ots, kust vajutades edasi saab. p.x piki läve, p.y edasi. Pehme hõõg üle tee, millest triivivad heledamad jutid edasi (samas suunas, kuhu tee läheb); kriipsu ei ole
    float ots = smoothstep(1., .38, abs(p.x) / vR.x), n = textureLod(uMyra, vec2(p.x * .21, p.y * .10 - T * .050 + v3.w), 0.).g, n2 = textureLod(uMyra, vec2(p.x * .55 + 7., p.y * .17 - T * .085), 0.).r, l = smoothstep(.34, .70, n * .62 + n2 * .38), y = p.y + .10, kf = exp(-ruut(y / (y < 0. ? .34 : .62))) * smoothstep(vR.y, vR.y * .6, abs(p.y)); A *= ots;
    o = uKorda > .5 ? vec4(C * A * v3.y * kf * (.50 + .85 * l), 0.) : vec4(C * A * v3.z * kf * (.045 + .22 * l * l), 0.); paeval(C, A * v3.y * kf * (.34 + .42 * l), 0.); return; }
  if (k == 18) {                                                                                                                              // laternakrati valgusvihk: p.x piki vihku, v3.x nurk rad. Maa läheb selles heledamaks, serv on õhuke kuldne joon: seal sees varju ei ole
    float R0 = vR.x, y = (abs(an) - v3.x * .5) * max(d, .01), e = smoothstep(.10, -.16, y) * smoothstep(.35, .95, d) * smoothstep(R0, R0 * .82, d), s = exp(-ruut(y / max(.030, fwidth(y) * .9))) * smoothstep(.6, 1.3, d) * smoothstep(R0, R0 * .80, d), g = e * (.72 + .38 * smoothstep(.30, .70, tera)) * mix(1., .62, d / R0); A *= toas(vK, vW);
#ifdef PAEV
    if (uKorda > .5) { o = vec4(mix(1. + C * A * g * 1.5, (1. + C * A * g * .55) * mix(vec3(1.), C * C * .55 + .06, s * A * .62), uPa.x), 1.); return; }
    o = vec4(C * A * (g * mix(.10, .16, uPa.x) + s * mix(.45, .10, uPa.x)), 0.);
#else
    o = uKorda > .5 ? vec4(C * A * g * 1.5, 0.) : vec4(C * A * (g * .10 + s * .45), 0.);
#endif
    return; }
  if (k == 13) { vec2 b = vR - .5, q = abs(p) - b; x = length(max(q, 0.)) + min(max(q.x, q.y), 0.); u = p.x + b.x; pikk = b.x * 2.; }          // x: kaugus servast meetrites (sees miinus), u: teekond löögi algusest
  else { float R0 = vR.x - .5, r0 = v3.x; x = d - R0; if (r0 > 0.) x = max(x, r0 - d); u = d - r0; pikk = R0 - r0; if (k == 12) x = max(x, d * sin(clamp(abs(an) - v3.y * .5, -1.5708, 1.5708))); }
  C *= max(1., .165 / max(dot(C, LUM), .03));      // tume värv (bossi „valgus kaob“) valgustab maad vähe: suure ringi sees, kus serva ei näe, jäi hoiatus poole nõrgemaks kui enne
  float px = max(fwidth(x), 1e-4), sees = smoothstep(px, -px, x), q = u - t * pikk, lopp = smoothstep(.76, 1., t), taga = smoothstep(.10, -.18, q);
  float laine = exp(-ruut(q / (q > 0. ? .12 : .15 + pikk * .10))), serv = exp(-ruut(x / max(.034, px * .9))), kSees = exp(min(x, 0.) * 2.9) * sees, kVal = exp(-max(x, 0.) * 8.5) * (1. - sees), g = .66 + .60 * smoothstep(.28, .72, tera), h = min(1., .34 / max(dot(C, LUM), .05));      // h: hele värv (valge, kollane, roheline) ei tohi valgustada tugevamini kui punane
  if (uKorda > .5) { o = vec4(C * A * h * (sees * g * (.46 + .62 * taga + .62 * lopp) + kSees * 1.45 + kVal * .9 + laine * sees * 1.5), 0.); paeval(C, A * (sees * g * (.20 + .22 * taga + .26 * lopp) + kSees * .30 + laine * sees * .42), A * exp(-ruut((x + .012) / max(.050, px * 1.35))) * (.80 + .13 * lopp)); return; }
  vec3 c = C * h * (sees * g * (.026 + .050 * taga + .10 * lopp) + kSees * (.18 + .14 * lopp) + kVal * .15 + laine * sees * (.17 + .15 * g) + exp(-ruut(q / .05)) * sees * .30) + mix(C, vec3(1., .93, .86), .14) * mix(h, 1., .45) * serv * (1.15 + .8 * lopp);
  o = vec4(c * A, clamp(sees * (.10 + .10 * taga) + serv * .45, 0., .7) * A);
#ifdef PAEV
  o = mix(o, vec4(C * h * (sees * g * (.10 + .12 * taga + .16 * lopp) + kSees * .16 + laine * sees * .30) * A, 0.), uPa.x);      // tume serv jääb tumedaks: helendab ainult sisemus
#endif
}`;

/* ---------- Võrud maas (Päevasaar): langenu kuldne ring, pulmaliste tantsuring ja bossi viimase sõna ring. Üks käik: alfa tumendab maad joone ümber, värv helendab; nii on joon näha nii heledal maal kui ka pimedas rehes.
   Joon elab: tema paksus, heledus ja koht kõiguvad müraga, mis sulgub ringis. a1: cos, sin, liik, kulg; a3: raadius m, kustub 0…1, lahvatab 0…1, seeme. Seina taga ja tühjuses ringi ei ole (uPind, toas) ---------- */
V.voru = V.maavalgus;
F.voru = PEA + `in vec2 vL; in vec2 vW; flat in vec2 vR; flat in vec2 vK; flat in vec4 v1; flat in vec4 v2; flat in vec4 v3; in vec2 vLu; uniform sampler2D uMyra, uNah; uniform usampler2D uPind; out vec4 o;
` + TOAS + `
float ruut(float x) { return x * x; }
// käsk maas (sim-kask.js): SEISA on peopesa, KÄI jalajäljed ringiratast, ÄRA LÖÖ läbi kriipsutatud mõõk
float loik(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0., 1.)); }
float jalgS(vec2 p, float m) { p.x *= m; float d = length((p - vec2(0., -.17)) * vec2(1., .82)) - .085; d = min(d, loik(p, vec2(.012, -.14), vec2(.022, .10)) - .058); d = min(d, length((p - vec2(-.002, .12)) * vec2(.86, 1.)) - .092); for (int i = 0; i < 5; i++) { float g = float(i); d = min(d, length(p - vec2(-.085 + g * .043, .262 - g * g * .0072 - g * .004)) - (.034 - g * .0035)); } return d; }
float marks(vec2 p, int mis, float T) {
  if (mis == 0) { p.y += .06; float d = length(max(abs(p - vec2(0., -.17)) - vec2(.135, .125), 0.)) - .070; d = min(d, loik(p, vec2(-.150, .0), vec2(-.200, .33)) - .046); d = min(d, loik(p, vec2(-.055, .0), vec2(-.068, .43)) - .050); d = min(d, loik(p, vec2(.045, .0), vec2(.060, .41)) - .049); d = min(d, loik(p, vec2(.145, .0), vec2(.180, .30)) - .043); return min(d, loik(p, vec2(.15, -.20), vec2(.330, .06)) - .050); }      // peopesa
  if (mis == 1) { float d = 9.; for (int i = 0; i < 6; i++) { float g = float(i), a = -(g / 6. * 6.28318 + T * .32), s = mod(g, 2.) < .5 ? 1. : -1.; vec2 c = vec2(sin(a), cos(a)) * (.60 + .085 * s), q = p - c; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); q = vec2(-q.y, q.x); d = min(d, jalgS(q / .74, s) * .74); } return d; }
  vec2 q = vec2(p.x + p.y, p.y - p.x) * .7071; float w = .052 * smoothstep(.62, .40, q.y), d = max(abs(q.x) - w, max(-.26 - q.y, q.y - .62)); d = min(d, loik(q, vec2(-.17, -.27), vec2(.17, -.27)) - .034); d = min(d, loik(q, vec2(0., -.27), vec2(0., -.47)) - .030); return min(d, length(q - vec2(0., -.52)) - .054);
}
#ifdef PAEV
#define TUG mix(1.15, .72, uPa.x)
#else
#define TUG 1.15
#endif
void main() {
  int k = int(v1.z + .5); float T = uSyg.z, s = v3.w, p = v1.w, ku = v3.y, la = v3.z, d = length(vL); vec2 nh = texture(uNah, vLu).rg; float A = v2.a * nh.y * mix(.30, 1., nh.x); vec3 C = v2.rgb;
  if (A < .004 || texelFetch(uPind, clamp(ivec2(floor(vW)), ivec2(0), textureSize(uPind, 0) - 1), 0).r == 255u) discard; A *= toas(vK, vW); if (A < .004) discard;
  float px = max(fwidth(d), 1e-4), R = v3.x, hele = 0., tume = 0.; vec3 c = vec3(0.);
  if (k == 2) {                           // tantsuring: kolm lõime, mis põimuvad ja keerlevad tantsijatega kaasa; p = kui kaugele ring on pöördunud (0…1). Kohati katkeb üks, kohati teine, ühtlast joont ei ole
    float f = fract(atan(vL.y, vL.x) / 6.28318 + 1. - p), lai = .070 + .018 * R, m = textureLod(uMyra, vec2(f * 2. + s, T * .035), 0.).g - .5;
    for (int i = 0; i < 3; i++) {
      float g = float(i), n = 5. + 2. * g, a = f * 6.28318, e1 = textureLod(uMyra, vec2(f * (2. + g) + g * .37 + s, T * .06 + g * .21), 0.).g, e2 = textureLod(uMyra, vec2(f * (7. + g) - s, g * .43 + T * .05), 0.).r, z = sin(a * n + T * (1.3 - g * .5) + g * 2.1), y = d - R - lai * z - m * .22 - (g - 1.) * .012, w = (.013 + .030 * e2) * (.7 + .3 * R / 3.), on = smoothstep(.30, .52, e1), j = exp(-ruut(y / max(w, px * .85))) * on;
      vec3 K = i == 0 ? vec3(.86, .10, .045) : i == 1 ? vec3(1., .90, .74) : C; float ees = .72 + .28 * cos(a * n + T * (1.3 - g * .5) + g * 2.1); c += K * j * ees * (.50 + .55 * e2); hele += j; tume = max(tume, exp(-ruut((y + .030) / max(w * 2.2, px * 1.6))) * on);
    }
    float tee = exp(-ruut((d - R) / (.26 + .03 * R))); c += C * tee * .035; o = vec4(c, clamp(hele * .80 + tume * .55 + tee * .16, 0., .94)) * A; return;
  }
  if (k == 4) {                           // käsk maas. p: 0…1 sulg kirjutab ringi (tint on märg), üle 1 on liiv peal ja käsk kehtib; ku: kustub; la: praegu eksis keegi; v1.x = 1 alati, liik on kirjas seemne täisosas
    int mis = int(floor(s)); float sm = fract(s), kuiv = clamp(p - 1., 0., 1.), kiri = clamp(p, 0., 1.), f = fract(atan(vL.x + vL.y, vL.y - vL.x) / 6.28318 + 1.), n = textureLod(uMyra, vW * .33 + sm, 0.).g, n2 = textureLod(uMyra, vW * 1.35 - sm, 0.).r, x = d - R - (n - .5) * .10;
    float on = smoothstep(kiri + .012, kiri - .012, f), w = .040 + .034 * n2, j = smoothstep(w + px, w - px, abs(x)) * on, j2 = smoothstep(.014 + px, .014 - px, abs(x + .17)) * smoothstep(.30, .46, n2) * on, ots = exp(-ruut((f - kiri) * 6.28318 * R) / .02 - ruut(x) / .012) * step(kiri, .995);
    vec2 g = vec2(vL.x + vL.y, vL.y - vL.x) * .7071 / (min(R, 2.6) * (mis == 1 ? .98 : 1.16)); float ms = marks(g, mis, T * (la > 0. ? 0. : 1.) + sm * 9.) * min(R, 2.6) + (n2 - .5) * .035, pm = max(fwidth(ms), 1e-4), m = smoothstep(pm, -pm, ms) * smoothstep(.15, .80, kiri + (n - .5) * .3), kaja = exp(-max(ms, 0.) * 7.) * smoothstep(.15, .80, kiri);
    if (mis == 2) { float kd = (max(abs(g.y * .7071 + g.x * .7071) - .60, abs(g.x * .7071 - g.y * .7071) - .036)) * min(R, 2.6); m = max(m * smoothstep(.03, .08, kd), smoothstep(px, -px, kd) * smoothstep(.55, .95, kiri)); }
    vec3 tint = mix(C * .16, vec3(.018, .022, .045), .55), kuld = mix(C, vec3(1., .93, .74), .30); float hingab = .86 + .14 * sin(T * 2.1 + sm * 9.), sis2 = smoothstep(R, R - .9, d) * on, terad = smoothstep(.60, .78, textureLod(uMyra, vW * 5.1 + sm, 0.).r);
    float jm = max(max(j, j2 * .8), m); c = mix(tint * 1.2 + C * .10 * exp(-abs(x) * 5.) * on, kuld * (.62 + .62 * n2) * hingab * TUG, kuiv) * jm; c += C * (kuiv * (.050 * sis2 + .16 * kaja * (1. - m) + .30 * exp(-abs(x) * 6.) * on * (1. - j)) * hingab + ots * .9) * TUG; c += vec3(1., .86, .58) * terad * jm * kuiv * .35; c = mix(c, vec3(1., .97, .9) * jm * 1.3 + C * .3 * sis2, la * .65);
    float a = clamp(jm * mix(.90, .84, kuiv) + sis2 * (.16 + .10 * kuiv) + kaja * .22 + exp(-abs(x) * 4.) * on * .20 + ots * .4, 0., .94); o = vec4(c, a) * A * (1. - smoothstep(ku * 1.3 - .3, ku * 1.3, n) * step(.001, ku) * 0.) * (1. - ku) * smoothstep(ku * 1.25 - .25, ku * 1.25 + .001, n * .6 + n2 * .4 + step(ku, .0005)); return;
  }
  // langenu ring (1) täitub päripäeva ülevalt, sõna ring (3) kahelt poolt korraga: varju poolt valguse poole. Joon on kolmest peenest kiust punutud: kiud lähevad lahku ja kokku, kohati katkeb üks, täitumise otsas jooksevad nad kokku; lahvatades lähevad laiali ja kustuvad ise
  vec2 e = k == 3 ? vec2(abs(vL.y), vL.x) : vec2(vL.x + vL.y, vL.y - vL.x); float f = k == 3 ? atan(e.x, e.y) / 3.14159 : fract(atan(e.x, e.y) / 6.28318 + 1.), kaar = (k == 3 ? 3.14159 : 6.28318) * R, f0 = fract(atan(vL.y, vL.x) / 6.28318 + 1.);
  float n1 = textureLod(uMyra, vec2(f0 * 2. + s, T * .045 + s * 3.), 0.).g, n2 = textureLod(uMyra, vec2(f0 * 5. - s, T * .09 + s), 0.).r, laius = 1. + .42 * (1. - ruut(1. - la)) - .10 * ku, x = d - R * laius - (n1 - .5) * (.055 + .20 * la);
  float tais = smoothstep(p + .010, p - .006, f), vahe = (f - p) * kaar, saba = exp(-abs(vahe) * 2.2) * step(f, p), pea = exp(-ruut(vahe) / .011 - ruut(x) / .0010) * smoothstep(0., .03, p) * smoothstep(1., .97, p) * (1. - smoothstep(0., .3, ku)), hajub = smoothstep(ku * 1.30 - .30, ku * 1.30, n1 * .55 + n2 * .45);
  float lahku = (k == 3 ? .020 : .027) * (1. - .7 * saba) + .17 * la, sar = (la > 0. ? ruut(1. - la) * 2.1 : 1.) * TUG; vec3 K0 = mix(k == 3 ? C * C : C, vec3(.20, .36, .80), smoothstep(0., .40, ku));      // värv on küllane: heledal maal teeks valge valgus joonest kriidijoone
  for (int i = 0; i < 3; i++) {
    float g = float(i), a = f0 * 6.28318, e1 = textureLod(uMyra, vec2(f0 * (3. + g) + g * .37 + s, T * .05 + g * .21), 0.).g, e2 = textureLod(uMyra, vec2(f0 * (9. + 2. * g) - s, g * .43 - T * .035), 0.).r;
    float y = x - lahku * sin(a * (4. + 2. * g) + T * (.85 - .45 * g) + g * 2.1 + s * 6.28318) * (.5 + e1), w = (.0085 + .024 * e2 * e2 + .010 * saba) * (1. + 1.4 * la), on = smoothstep(.18 + .5 * la, .46 + .5 * la, e1), j = exp(-ruut(y / max(w, px * .80))) * min(1., .40 + .60 * w / (px * .80)) * mix(.16, 1., on) * hajub * tais;
    vec3 K = i == 0 ? K0 : i == 1 ? mix(K0, k == 3 ? vec3(1.) : vec3(1., .84, .46), .36) : K0 * vec3(.90, .52, k == 3 ? 1. : .30); c += mix(K, vec3(1., .96, .88), saba * .26) * j * (.62 + .60 * e2 + saba * .55) * sar; hele += j; tume = max(tume, exp(-ruut((y + .012) / max(w * 2.4, px * 1.5))) * mix(.2, 1., on) * hajub * tais);
  }
  float juus = exp(-ruut(x / max(.0055, px * .75))) * (1. - tais) * smoothstep(.40, .62, n2) * hajub * (1. - la), sis = exp(min(x, 0.) * (k == 3 ? 2.6 : 5.)) * step(x, 0.) * hajub * smoothstep(p + .09, p - .09, f), val = exp(-max(x, 0.) * 12.) * step(0., x) * hajub * tais, taide = (.25 + .75 * p) * (.45 + .95 * textureLod(uMyra, vW * .55 + vec2(T * .02, -T * .013), 0.).g);
  c += K0 * (juus * .26 + sis * taide * (k == 3 ? .11 : .16) * sar + val * .07 * sar) + mix(K0, vec3(1.), .55) * pea * 1.5 * TUG; float kustub = la > 0. ? 1. - la : 1.;
  o = vec4(c, clamp((hele * .80 + tume * .46 + juus * .28 + sis * (k == 3 ? .24 : .20) * taide) * kustub + pea * .5, 0., .93)) * A * (1. - smoothstep(.65, 1., ku)) * (la > 0. ? 1. - la * la : 1.);
}`;

/* ---------- Iil ja tuulevari (13. peatükk, sim-tuul.js): üks käik üle kogu nähtava maa. Lagedal jooksevad tuulejooned; kus tõke tuule kinni peab, on maa rahulik, soojalt valge ja selge servaga. Vari arvutatakse samast kaugusekaardist mis valgus (uSdf), seega langeb ta alati kokku sellega, mida sim-tuul.js arvestab.
   uTuul: suund cos, sin, hoiatus 0…1, iil 0…1; uTuul2: keskpunkt x, y, 1 = puhub keskelt välja, tee m; uSilm: vaikne koht x, y, r, varjusid; uVarjud: hakid ja kuhjad x, y, r ---------- */
V.tuul = PEA + VS + `uniform vec4 uKast; out vec2 vW; out vec2 vLu; void main() { vec2 w = uKast.xy + (nurk() * 2. - 1.) * uKast.z; vW = w; vLu = vec2(w.x + w.y, w.x - w.y) * uLraam.xy + uLraam.zw; gl_Position = klipp(isoks(vec3(w, 0.)), uSyg.x - .97 / uSyg.y); }`;
F.tuul = PEA + `in vec2 vW; in vec2 vLu; uniform sampler2D uSdf, uMyra, uNah; uniform usampler2D uPind; uniform vec4 uTuul, uTuul2, uSilm; uniform vec4 uVarjud[24]; uniform vec2 uKaug; out vec4 o;      // uKaug: varju pikkus m, päev 0…1
float sdf(vec2 p) { return textureLod(uSdf, p * uAla.xy, 0.).r; }
void main() {
  vec2 nh = texture(uNah, vLu).rg; float A = nh.y * mix(.20, 1., nh.x); if (A < .01 || texelFetch(uPind, clamp(ivec2(floor(vW)), ivec2(0), textureSize(uPind, 0) - 1), 0).r == 255u) discard; float h0 = sdf(vW); if (h0 < -.05) discard;
  vec2 v = vW - uTuul2.xy; float R = length(v), kese = uTuul2.z; vec2 e = kese > .5 ? v / max(R, .05) : uTuul.xy; float n0 = texture(uMyra, vW * .21).g - .5, L = uKaug.x + (texture(uMyra, vW * .55).r - .5) * .45;
  // vari: käime vastutuult ja vaatame, kas tõke jääb ette
  float vaba = 1., t = .10; for (int i = 0; i < 22; i++) { if (t > L) break; float h = sdf(vW - e * t); vaba = min(vaba, smoothstep(-.02, .16, h + t * .012)); if (vaba < .01) break; t += clamp(h * .85, .10, .60); }
  int m = int(uSilm.w); for (int i = 0; i < 24; i++) { if (i >= m) break; vec4 q = uVarjud[i]; vec2 d = vW - q.xy; float u = dot(d, e), w = abs(d.x * e.y - d.y * e.x); float s = smoothstep(q.z + .22, q.z + .02, w) * smoothstep(-.35, .05, u) * smoothstep(q.z + L + .15, q.z + L - .35, u); vaba = min(vaba, 1. - s); }
  if (uSilm.z > 0.) vaba = min(vaba, smoothstep(uSilm.z - .22, uSilm.z + .02, length(vW - uSilm.xy)));
  float x = kese > .5 ? atan(v.y, v.x) * 7. : dot(vW, vec2(-e.y, e.x)), p = kese > .5 ? R : dot(vW, e), tee = uTuul2.w, eel = uTuul.z, iil = uTuul.w;
  // jooned: kolm kihti eri kiirusega, pikad ja peened; hoiatuse ajal jookseb neist üks
  vec3 c = vec3(0.); float a = 0., lai = max(fwidth(x), .004);
  for (int i = 0; i < 3; i++) {
    float g = float(i), sam = .62 + .23 * g, y = x / sam + g * 3.7 + n0 * .10 + sin(p * (.32 + .1 * g) + g * 2.) * .10, r = floor(y), f = fract(y) - .5, s = fract(sin(r * 12.9898 + g * 78.23) * 43758.5453), k = p * .16 - tee * (.16 + .035 * g) * (.85 + .3 * s) + s * 9., lk = fract(k), pea = smoothstep(0., .72, lk) * smoothstep(1., .93, lk) * step(.42 - .22 * iil, fract(s * 7.3 + floor(k) * .37));
    float w = (.020 + .030 * s) / sam, j = exp(-pow((f - (s - .5) * .5) / max(w, lai / sam * .75), 2.)) * pea * min(1., w * sam / lai + .35); float tug = i == 0 ? max(eel * .42, iil) : iil * (.85 - .15 * g) + eel * .10; c += mix(vec3(.93, .95, .93), vec3(1., .86, .52), s * .55) * j * tug; a += j * tug;
  }
  float tolm = smoothstep(.38, .72, texture(uMyra, (kese > .5 ? vW * .06 : vec2(p * .045 - tee * .05, x * .11))).g) * (iil * .30 + eel * .05); c += vec3(.86, .76, .56) * tolm * .34; a = a * .62 + tolm * .30; c *= vaba; a *= vaba;
  // tuulevari: soe rahulik valgus ja peen serv
  float on = max(eel, iil), vari = 1. - vaba, serv = vari * (1. - vari) * 4., hing = .88 + .12 * sin(uSyg.z * 2.4); vec3 K = vec3(1., .80, .40); c += K * (vari * vari * (.165 + .07 * n0) + serv * .30) * on * hing * mix(1., .80, uKaug.y); a += (vari * vari * .10 + serv * .22) * on;
  if (uSilm.z > 0.) { float d = length(vW - uSilm.xy); c += K * exp(-pow((d - uSilm.z) / .06, 2.)) * .55 * hing; a += exp(-pow((d - uSilm.z) / .09, 2.)) * .35; }
  o = vec4(c, clamp(a, 0., .8)) * A;
}`;

/* ---------- Teejuht: tuuleiil jookseb mööda teed sihi poole (M.rada). rada = tema valgus valguskaardis: maapind, rohi ja kivid löövad vöötidena helendama ja nende pilt jääb näha (nagu valguslaine); iil = peened tuulejooned õhus. ---------- */
V.rada = PEA + `uniform vec4 uKast; out vec2 vP; void main() { vec2 sd = mix(uKast.xy, uKast.zw, vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1))); vP = vec2(sd.x + sd.y, sd.x - sd.y) * .5; gl_Position = vec4((sd * uLraam.xy + uLraam.zw) * 2. - 1., 0., 1.); }`;
F.rada = PEA + `in vec2 vP; uniform sampler2D uSdf, uMyra; uniform vec4 uTee[18]; uniform vec4 uIil; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2;   // uTee: x, y, mitu meetrit iili otsast taga, tugevus; uIil: värv × heledus, seeme
void main() {
  float D = 1e6, W = 0., b = 0., A = 0., s = uIil.w; vec2 e = vec2(0.), q = vP;      // lähim koht teel: kaugus arvutatakse igale punktile eraldi, seega ei saa vööt järsus kurvis katki minna
  for (int i = 0; i < 17; i++) { vec2 g = uTee[i + 1].xy - uTee[i].xy, p = vP - uTee[i].xy, r = p - g * clamp(dot(p, g) / max(dot(g, g), 1e-5), 0., 1.); float d = dot(r, r), k = step(d, D); D = mix(D, d, k); q = mix(q, vP - r, k); }
  for (int i = 0; i < 17; i++) { vec4 a = uTee[i], c = uTee[i + 1]; vec2 g = c.xy - a.xy, p = vP - a.xy; float l2 = max(dot(g, g), 1e-5), u = clamp(dot(p, g) / l2, 0., 1.); vec2 r = p - g * u; float w = exp((D - dot(r, r)) * 6.); W += w; b += mix(a.z, c.z, u) * w; A += mix(a.w, c.w, u) * w; e += g * inversesqrt(l2) * w; }      // kurvi siseküljel on kaks tee osa ühtviisi lähedal: kaalutud keskmine ei jäta sinna õmblust
  b /= max(W, 1e-4); A /= max(W, 1e-4); e /= max(length(e), 1e-3);
  vec2 w = vP - q; float x = e.x * w.y - e.y * w.x, c = b - x * x * .55, t = max(c, 0.);      // ees on iil kaarjas nagu laine
  float nah = 1.; for (int i = 1; i < 4; i++) nah = min(nah, smoothstep(-.12, .12, textureLod(uSdf, mix(q, vP, float(i) * .33) * uAla.xy, 0.).r));      // läbi seina ei paista
  float n = textureLod(uMyra, vec2(c * .042 + s, x * .25 + s * 3.7), 0.).g, m = textureLod(uMyra, vec2(c * .085 - s, x * .46 + s * 1.9), 0.).r, voot = smoothstep(.37, .65, n * .64 + m * .36);      // vöödid ei tohi olla valguskaardi ruudust (kuni 15 cm) peenemad
  float a = A * nah * exp(-D * 1.05) * smoothstep(-.55, .85, c) * (exp(-t * .46) * mix(.20, 1., voot) + exp(-t * .30) * .08) * smoothstep(5.4, 3.2, b) * smoothstep(3.6, 2.4, D);
  vec3 L = normalize(vec3(e * clamp(b * .9 + .1, -.8, 1.) - vec2(-e.y, e.x) * x * .5, .55)), K = vec3(.7071 * (L.x + L.y), -.35355 * (L.x - L.y) + .86603 * L.z, .61237 * (L.x - L.y) + .5 * L.z), C = uIil.rgb * a;
  o0 = C.r * vec4(1., K); o1 = C.g * vec4(1., K); o2 = C.b * vec4(1., K);
}`;
V.iil = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; uniform sampler2D uL0, uL1, uL2, uNah; out vec4 v1; out vec2 vH;   // a0: iso x, y, d, risti −1…1; a1: pikki (m), seeme, tugevus, pool laiust pikslites
void main() { vec2 lu = vec2(a0.x / PX, a0.z) * uLraam.xy + uLraam.zw, nh = textureLod(uNah, lu, 0.).rg; v1 = vec4(a1.x, a0.w, a1.y, a1.z * nh.g * mix(.25, 1., nh.r)); vH = vec2(dot(uTaust.rgb * 1.2 + uKuuV.rgb * .8 + vec3(textureLod(uL0, lu, 0.).r, textureLod(uL1, lu, 0.).r, textureLod(uL2, lu, 0.).r) * .35, LUM), a1.w); gl_Position = klipp(a0.xy, a0.z + .75); }`;
F.iil = PEA + `in vec4 v1; in vec2 vH; uniform sampler2D uMyra; uniform vec4 uIil; out vec4 o;      // õhujutt: lai ja hajuv, sees peened kiud, keskel õrn heledam niit; kiud on maa küljes, liigub ainult nähtav lõik
void main() {
  float x = v1.y, s = v1.z, q = x * vH.y, k = 1. - x * x, n = textureLod(uMyra, vec2(v1.x * .075 + s, s * 3.7 + x * .04), 0.).g, m = textureLod(uMyra, vec2(v1.x * .050 - s, s * 1.9 + x * .30), 0.).b, kiud = smoothstep(.42, .72, m);
  float a = v1.w * (mix(.52, 1.1, clamp(vH.x, 0., 1.)) + .40 * smoothstep(1.4, 2.2, vH.x)) * (1. + .45 * uTaust.w), niit = exp(-q * q * .85) * smoothstep(.30, .66, n), udu = k * k * (.10 + .34 * kiud);
  o = vec4((mix(uIil.rgb, vec3(1., .97, .92), .64) * niit * .48 + mix(uIil.rgb, vec3(1.), .34) * udu * .38) * a, (niit * .10 + udu * .05) * a); if (max(o.r, max(o.g, o.b)) < .002) discard;
}`;

/* ---------- Püstised kujundid: leek, kuma, valgussammas, kilp, tulekera, hing … ---------- */
V.kuma = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3; uniform float uPeegelda; uniform sampler2D uNah;   // a0: iso x, y (alumine serv), pool laiust, kõrgus; a1: d, liik, seeme, kulg; a2: värv, tugevus; a3: lisa, maapinna iso y
out vec2 vQ; out vec2 vIs; flat out vec4 v1; flat out vec4 v2; flat out vec4 v3; flat out float vNa;
void main() { vec2 q = nurk(); vQ = vec2(q.x * 2. - 1., q.y); vec2 iso = a0.xy + vec2(vQ.x * a0.z, -q.y * a0.w); v3 = a3; if (a1.y > 2.5 && a1.y < 3.5) { float b = a0.z * .24; iso.y = a0.y + b - q.y * (a0.w + b); v3.x = b / (a0.w + b); v3.w = a0.w / b; } vIs = iso; if (uPeegelda > .5) iso.y = 2. * a3.w - iso.y; v1 = a1; v2 = a2; vNa = 1.; if (a3.z < .5) { vec2 nh = textureLod(uNah, vec2(a0.x / PX, a1.x) * uLraam.xy + uLraam.zw, 0.).rg; vNa = nh.g * mix(.10, 1., nh.r); } gl_Position = klipp(iso, a1.x + a3.y); }`;
F.kuma = PEA + `in vec2 vQ; in vec2 vIs; flat in vec4 v1; flat in vec4 v2; flat in vec4 v3; flat in float vNa; uniform sampler2D uMyra, uNah, uSdf; out vec4 o;
float naen(vec2 p) { return textureLod(uNah, p * uLraam.xy + uLraam.zw, 0.).r; }
float toas(vec2 p) { return smoothstep(-.02, .28, textureLod(uSdf, vec2(p.x + p.y, p.x - p.y) * .5 * uAla.xy, 0.).r) * textureLod(uNah, p * uLraam.xy + uLraam.zw, 0.).g; }      // p = (s, d): 0 seinas ja avastamata tühjuses
/* Suur pilv on üks lame pilt: sein lõikaks ta sirge joonega läbi ja alumine serv paistaks seina all tühjuses. Seepärast hajub ta enne tagaseina (madala esiseina taga on põrand näha, seal ei haju) ja maa lähedal enne iga seina */
float ruumis() { float s = vIs.x / PX, d = v1.x + v3.y, ees = toas(vec2(s, d)), taga = max(max(naen(vec2(s, d - 1.2)), naen(vec2(s, d - 2.6))), naen(vec2(s, d - 4.))); return mix(max(ees, taga), max(ees, toas(vec2(s, max(v1.x, vIs.y / PY)))), smoothstep(v3.w - 26., v3.w, vIs.y)); }
vec4 tuli(vec2 q, float s, float w0, float kiir, vec3 C) {
  float t = uSyg.z * kiir, y = q.y, n1 = texture(uMyra, vec2(q.x * .16 + s * .37, y * .30 - t * .46)).g - .5, n2 = texture(uMyra, vec2(q.x * .42 - s * .71, y * .66 - t * .92)).r - .5, n3 = texture(uMyra, vec2(q.x * 1.0 + s, y * 1.35 - t * 1.6)).b - .5;
  float x = q.x + (n1 * 1.7 + n2 * .8) * y * 1.05, w = w0 * (.34 + .66 * smoothstep(-.02, .16, y)) * pow(max(1. - y, 0.), .60), k = 1. - abs(x) / max(w, .02) + n3 * .34 * y + n2 * .42, a = smoothstep(-.04, .52, k) * smoothstep(1., .62, y + n2 * .35) * smoothstep(-.01, .05, y), h = clamp(k * 1.20 + .26 - y * .90, 0., 1.);
  vec3 c = mix(vec3(1., .13, .015), vec3(1., .46, .08), smoothstep(.10, .50, h)); c = mix(c, vec3(1., .84, .46), smoothstep(.48, .92, h)); c = mix(c, dot(c, vec3(.4, .5, .1)) * C * 1.7, v3.x); return vec4(c * a * (.55 + 2.9 * h * h), a);
}
void main() {
  if (vNa < .01) discard; int k = int(v1.y + .5); float s = v1.z, t = v1.w, T = uSyg.z; vec2 q = vQ, c = vec2(q.x, q.y * 2. - 1.); vec3 C = v2.rgb; float A = v2.a * vNa, d = length(c); o = vec4(0.);
  if (k == 0) { vec4 f = tuli(q, s, .62, 1., C); o = vec4(f.rgb * 1.15, f.a * .30); }                                                          // tõrvik
  else if (k == 1) { vec4 f = tuli(vec2(q.x * 1.05, q.y), s, .60, .8, C), g = tuli(vec2(q.x * 1.7 + .72, q.y * 1.38), s + 3.1, .55, .95, C), h = tuli(vec2(q.x * 1.7 - .72, q.y * 1.52), s + 7.7, .55, 1.05, C); vec3 x = max(f.rgb, max(g.rgb, h.rgb)); o = vec4(x * 1.2, max(f.a, max(g.a, h.a)) * .30); }   // lõke
  else if (k == 2) { float g = max(0., 1. - d); o = vec4(C * (g * g * g * .55 + exp(-d * d * 26.) * v3.x), 0.); }                              // kuma
  else if (k == 13) {                                                                                                                         // küünlaleek
    float y = q.y, x = q.x + (texture(uMyra, vec2(s * .7, y * .12 - T * .35)).g - .5) * 1.5 * y * y, w = .34 * pow(smoothstep(-.05, .30, y), .7) * pow(max(1. - y, 0.), .75) + .01, a = smoothstep(1., .35, abs(x) / w) * smoothstep(-.02, .06, y) * smoothstep(1., .80, y), h = smoothstep(.95, .25, abs(x) / w + y * .35); vec3 c2 = mix(vec3(1., .42, .08), vec3(1., .82, .46), h); c2 = mix(vec3(.25, .35, .9), c2, smoothstep(.0, .22, y)); o = vec4(c2 * a * (.9 + 2.6 * h), a * .35); }
  else if (k == 24) {                                                                                                                         // valguskardina riba: jalast tihe, üles hajub; kõrgus kõigub aeglaselt, naabrid sulavad kokku
    float n = textureLod(uMyra, vec2(s * 3.1 + T * .017, q.y * .10 - T * .035), 0.).g, n2 = textureLod(uMyra, vec2(s * 5.7 - T * .028, .37), 0.).r, h = .42 + .58 * smoothstep(.32, .68, n2), y = q.y / h, a = pow(max(0., 1. - y), 1.6) * smoothstep(-.03, .16, q.y), w = exp(-q.x * q.x * 3.0) * smoothstep(1., .65, abs(q.x)); o = vec4(mix(C, vec3(1., .95, .84), .30 * a) * a * w * (.42 + .95 * smoothstep(.36, .66, n)), 0.); }
  else if (k == 3) {                                                                                                                          // valgussammas
    float y = (q.y - v3.x) / (1. - v3.x), al = q.x / .42, jalg = smoothstep(-.10, .75, y * v3.w + sqrt(max(0., 1. - al * al)) * .92); y = max(y, 0.);      // alus on maas ellips nagu silindril: eesmine serv ulatub jalgade ette ja hajub, samba ots ei lõika maad sirgelt läbi
    float w = mix(.34, .52, y) * (1. + .10 * sin(T * 3. + y * 4.)), x = abs(q.x + (texture(uMyra, vec2(s, y * .5 - T * .25)).g - .5) * .12) / w, n = texture(uMyra, vec2(q.x * .6 + s, y * .45 - T * .55)).g, n2 = texture(uMyra, vec2(q.x * 1.9 - s, y * .8 - T * .9)).r; float g = exp(-x * x * 2.6) * (.22 + 1.5 * n * n2 * 2.) + exp(-x * x * 26.) * .8; g *= smoothstep(1., .25, y) * jalg; float e = smoothstep(0., .12, t) * smoothstep(1., .55, t); o = vec4(C * g * e * 1.7, g * e * .10); }
  else if (k == 4) {                                                                                                                          // kilp: pehmed valguslindid voogavad aeglaselt ümber keha (ees heledad, taga tuhmid), kinnist mulli ei ole. t: tõusmine jalgadest pähe
    float r = min(d, .999), z = sqrt(1. - r * r), y = c.y, e = smoothstep(-.10, .45, t * 2.6 - (y + 1.)), l1 = atan(c.x, z + .03), l2 = atan(c.x, -z - .03), v = sin(y * 2.3 - T * .55 + s * 6.) * .8, n = textureLod(uMyra, vec2(l1 * .15915 + T * .03, y * .16 + s), 0.).g;
    vec4 g = max(.5 + .5 * cos(vec4(l1 * 2., l1 * 3., l2 * 2., l2 * 3.) + vec4(1., -1., 1., -1.) * vec4(T * .85 + y * 2., T * .60 + y * 2.7, T * .85 + y * 2., T * .60 + y * 2.7) + vec4(v, v * 1.4 + 2., v, v * 1.4 + 2.)), 0.), g4 = g * g * g * g, g8 = g4 * g4; float e1 = g8.x * g.x, e2 = g8.y * g8.y, t1 = g8.z * g.z, t2 = g8.w * g8.w, f = r * r * r * r, lint1 = (e1 * .60 + e2 * .42) * (.45 + 1.1 * n);
    float a = smoothstep(1., .86, r) * smoothstep(-1.02, -.30, y) * smoothstep(1.02, .62, y) * e; o = vec4((C * (lint1 * (.20 + .75 * f) + (t1 * .60 + t2 * .42) * (.05 + .16 * f) + f * .20 * smoothstep(.30, .66, n) + .012) + vec3(1.) * lint1 * lint1 * f * .30) * a, (lint1 * .07 + f * .04) * a); }
  else if (k == 5) {                                                                                                                          // tulekera
    vec2 w = vec2(textureLod(uMyra, c * .20 + vec2(T * .45, s), 0.).g, textureLod(uMyra, c * .20 + vec2(s, -T * .55), 0.).r) - .5; float r = length(c + w * .30), n = textureLod(uMyra, c * .26 - vec2(0., T * .55) + s, 0.).g - .5, n2 = textureLod(uMyra, c * .70 + vec2(s, -T * 1.0), 0.).r - .5, sv = smoothstep(1., .62, d), h = clamp(1.12 - r * 1.35 + n * .95 + n2 * .45, 0., 1.) * sv, a = smoothstep(.02, .30, h);
    vec3 x = mix(C * C * C * .8, C * C, smoothstep(.10, .38, h)); x = mix(x, C, smoothstep(.34, .64, h)); x = mix(x, mix(C, vec3(1., .92, .76), .68), smoothstep(.62, .98, h)); o = vec4(x * (h * .55 + h * h * 1.9) * a, a * .34); }
  else if (k == 6) {                                                                                                                          // pikse- või väekera: väike kuum tuum, millest käivad välja mõned peened säikmed
    float a = atan(c.y, c.x + 1e-4), z = floor(T * 18.), l = 0.; for (int i = 0; i < 5; i++) { float f = float(i), h = fract(sin(z * 12.99 + f * 78.23 + s * 37.7) * 43758.5), b = h * 6.2832 + sin(d * 7. + h * 40.) * .34 + sin(d * 17. + h * 90.) * .13, e = abs(mod(a - b + 3.1416, 6.2832) - 3.1416) * d; l += smoothstep(.040, .0, e) * smoothstep(.50 + .45 * fract(h * 7.), .10, d); }
    o = vec4(C * (exp(-d * d * 5.5) * .42 * smoothstep(1., .7, d) + l * .95) + mix(C, vec3(1.), .8) * (exp(-d * d * 60.) * 2.2 + l * l * .55), exp(-d * d * 9.) * .05); }
  else if (k == 7) {                                                                                                                          // hing: tõusev helendav hingus, mitte kuju. Neli peent kiudu põimuvad aeglaselt ja hajuvad mõlemas otsas
    float y = q.y, n = textureLod(uMyra, vec2(y * .17 - T * .085 + s, s * 3.1), 0.).g - .5, n2 = textureLod(uMyra, vec2(q.x * .17 + s, y * .36 - T * .15), 0.).r - .5, k = 0., x = q.x + n * 1.3 * (y - .25);
    for (int i = 0; i < 4; i++) { float f = float(i), w = .075 + .13 * abs(y - .30), xi = x - sin(y * (3.3 + f * .75) - T * (1.0 + f * .22) + f * 2.1 + s * 9.) * (.17 + .22 * y); k += exp(-xi * xi / (w * w)) * (1. - .16 * f); }
    float env = smoothstep(0., .46, y) * smoothstep(1., .44, y) * smoothstep(-.30, .24, n2 * 1.4 + .20) * smoothstep(1., .70, abs(q.x)), halo = exp(-(q.x * q.x * 3.2 + (y - .52) * (y - .52) * 10.)) * smoothstep(1., .5, abs(q.x)) * smoothstep(0., .2, y) * smoothstep(1., .8, y); vec3 C2 = C * C * 1.25;
    o = vec4(mix(C2, C, .35) * k * env * .72 + C2 * halo * .22 + mix(C, vec3(1.), .4) * k * k * env * env * .13, k * env * .06); }
  else if (k == 8) { vec2 p = c; p.x = abs(p.x); float g = pow(max(0., 1. - abs(c.x)), 3.) * exp(-abs(c.y) * 26.) + pow(max(0., 1. - abs(c.y)), 3.) * exp(-abs(c.x) * 26.) + exp(-d * 9.) * .8, e = sin(clamp(t, 0., 1.) * 3.1416); o = vec4(C * g * 2.2 * e, 0.); }   // sähvatus
  else if (k == 9) {                                                                                                                          // leiu kiir: peenike hele südamik, ümber hajuv kuma, milles valgus voogab aeglaselt üles; kasvab maast välja (t)
    float y = q.y, h = texture(uMyra, vec2(s, y * .26 - T * .045)).g - .5, x = q.x + h * .16 * y, n = texture(uMyra, vec2(q.x * .40 + s, y * .50 - T * .13)).g, m = texture(uMyra, vec2(q.x * 1.5 - s, y * .30 - T * .22)).r, xx = x * x, lai = 1. + 1.6 * exp(-y * 11.), sud = exp(-xx * 300.);
    float g = sud * (.75 + .55 * m) + exp(-xx * 24. / lai) * (.17 + .48 * smoothstep(.32, .74, n)) + exp(-xx * 5.5 / lai) * .13 * (.5 + n); g *= pow(max(0., 1. - y), 1.7) * smoothstep(1., .70, abs(q.x)) * smoothstep(-.004, .025 + .42 * abs(x), y) * smoothstep(0., .34, t * 1.36 - y) * (.92 + .08 * sin(T * 1.15 + s * 40.));
    o = vec4(mix(C, vec3(1., .97, .92), sud * .42) * g * 1.75, min(.30, g * .09)); }
  else if (k == 10) {                                                                                                                         // uimasus: kolm valgusviirgu tiirlevad pea kohal
    float an = atan(c.y * 1.55, c.x + 1e-5), rr = length(c * vec2(1.26, 1.95)), f = fract((an + T * 3.1) * .47746), sb = f * f * f * smoothstep(1., .93, f), pea = exp(-pow(abs(f - .93) / .045, 2.)); o = vec4(mix(C, vec3(1.), pea * .5) * (exp(-pow(abs(rr - 1.) / .13, 2.)) * (.07 + sb * .85) + exp(-pow(abs(rr - 1.) / .20, 2.)) * pea * .9) * (.78 - .34 * sin(an)) * 1.7, 0.); }
  else if (k == 20) {                                                                                                                         // haruldane leid saabub: valgus sööstab ülalt maha, lööb jalamil laiali ja hajub
    float y = q.y, a2 = smoothstep(0., .22, y - (1. - t * 8.)), h = pow(1. - t, 1.7), w = mix(.09, .24, sqrt(t)), n = texture(uMyra, vec2(q.x * .8 + s, y * .35 - T * .5)).g, m = texture(uMyra, vec2(q.x * 2.1 - s, y * .22 - T * .9)).r, xx = q.x * q.x; float g = (exp(-xx / (w * w)) * (.10 + .75 * n * n + .55 * smoothstep(.45, .8, m)) + exp(-xx * 300.) * 1.3 * h) * smoothstep(1., .30, y) * smoothstep(1., .72, abs(q.x)) * smoothstep(-.004, .02 + .40 * abs(q.x), y) + exp(-xx * 14. - y * y * 160.) * .7 * smoothstep(-.004, .05 * abs(q.x) + .01, y); o = vec4(mix(C, vec3(1.), .25 * h) * g * a2 * h * 1.8, g * a2 * h * .06); }
  else if (k == 21) {                                                                                                                         // maatuli: lai madal leek mitme keelega, mis kerkib ja vajub; servast hajub. Lisa 1 = koonus (lõke), keskelt kõrgem
    float t2 = T * .80, y = q.y - .16 * q.x * q.x, y1 = max(y, 0.), n1 = texture(uMyra, vec2(q.x * .22 + s * .37, y * .26 - t2 * .42)).g - .5, n2 = texture(uMyra, vec2(q.x * .55 - s * .71, y * .58 - t2 * .86)).r - .5, n3 = texture(uMyra, vec2(q.x * 1.3 + s, y * 1.10 - t2 * 1.45)).b - .5, x = q.x + (n1 * 2. + n2 * .9) * y1 * (1.15 - .4 * y1);
    float kb = textureLod(uMyra, vec2(x * .27 + s * 1.31, t2 * .10), 0.).g, H = pow(max(0., 1. - x * x), mix(.7, 2.4, v3.x)) * mix(.34 + 1.10 * smoothstep(.30, .72, kb), .72 + .50 * kb, v3.x), k1 = 1. - y1 / max(H, .05) + (n2 * 1.3 + n3 * .55) * (.30 + y1), a = smoothstep(.0, .85, k1) * smoothstep(.0, .36, y) * smoothstep(.96, .66, y) * smoothstep(1., .70, abs(q.x)), h = clamp(k1 * .95 - y1 * .62 + n2 * .45 + .02, 0., 1.) * (.45 + .55 * smoothstep(.02, .30, y));
    vec3 c2 = mix(vec3(1., .10, .010), vec3(1., .38, .055), smoothstep(.06, .42, h)); c2 = mix(c2, vec3(1., .76, .36), smoothstep(.46, .92, h)); o = vec4(c2 * a * (.34 + 2.3 * h * h), a * .20); }
  else if (k == 11) { float n = texture(uMyra, c * .30 + vec2(T * .06, s)).g, n2 = texture(uMyra, c * .55 - vec2(T * .04, s)).r, a = smoothstep(1., .15, d + (n - .5) * .7) * smoothstep(1., .75, d) * (.35 + n2 * .9); o = vec4(C * a * .55, a * .55); }   // udupilv
  else if (k == 12) { float r = length(c * vec2(1., 1.)), n = texture(uMyra, vec2(atan(c.y, c.x) * .3, r * .3 - T * .4) + s).g, z = smoothstep(.95, .2, abs(r - .55) * 2.4 + (n - .5) * .8); o = vec4(C * z * 1.2 * smoothstep(1., .7, r), z * .1); }
  else if (k == 14) {                                                                                                                         // leegipahvak: üks rulluv pilv. Alguses üleni kuum; siis jahtuvad pahvakute seljad tahmaks ja hõõguvad ainult lohud nende vahel; lõpuks jääb hõre suits. v3.x: suitsu hulk, + 10, kui sein on lähedal (siis hajub pilv enne seina)
    float e = 1. - pow(1. - t, 3.4), R0 = mix(.34, .74, e); vec2 p = vec2(c.x, c.y + .20 - .30 * t); p.y *= p.y < 0. ? 1.65 : mix(1.10, .88, t); float r = length(p) / R0;
    vec2 g = p / R0 * (.60 + .26 * min(r * r, 1.5)) * (1. - .16 * t), w = textureLod(uMyra, g * .16 + vec2(s * .7, s - t * .14), 0.).rg - .5; float n1 = textureLod(uMyra, g * .20 + w * .16 + vec2(s, s * .3 - t * .17), 0.).g - .5, n2 = textureLod(uMyra, g * .34 + w * .24 + vec2(-s, s * .6 - t * .30), 0.).b - .5, n3 = textureLod(uMyra, g * .95 + w * .5 + vec2(s * .2, -t * .7), 0.).r - .5;
    float b1 = min(abs(n1) * 4.6, 1.), b2 = min(abs(n2) * 4.2, 1.), selg = b1 * .62 + b2 * .38, lohk = (1. - b1) * (1. - b1) * .62 + (1. - b2) * (1. - b2) * .38, tihe = 1. - r + (selg - .42) * .50 + n3 * .22 - smoothstep(.42, 1., t) * (.55 + r * .55), a = smoothstep(0., .20, tihe);
    float h = clamp(1.16 - r * .50 - t * 2.35 + (lohk - .22) * (.30 + t * 1.10) + n3 * .42, 0., 1.), val = max(1. - t * 8., 0.); vec3 c3 = C * C * C, x = mix(c3 * .8, C * C, smoothstep(.08, .36, h)); x = mix(x, C, smoothstep(.34, .64, h)); x = mix(x, mix(C, vec3(1., .92, .76), .70), smoothstep(.64, .98, h));
    float hoog = h * .50 + h * h * 1.15, hele = (.45 + .75 * selg) * (1. - .30 * r), suits = smoothstep(.0, .62, tihe) * smoothstep(.52, .16, h) * mod(v3.x, 10.) * smoothstep(1., .50, t); vec3 S1 = (vec3(.075, .066, .060) * (uTaust.rgb * 1.3 + uKuuV.rgb * .5) + c3 * .16 * max(1. - t * 1.5, 0.)) * hele;
    o = vec4(x * hoog * a + S1 * suits + mix(C, vec3(1., .95, .85), .8) * exp(-r * r * 3.0) * val * val * .9, clamp(a * smoothstep(.06, .5, h) * .66 + suits * .58, 0., .82));
#ifdef PAEV
    { vec3 y1 = mix(c3 * 1.1, C * vec3(1.05, .80, .55) * 1.35, smoothstep(.06, .50, h)); y1 = mix(y1, mix(C, vec3(1., .80, .30), .75) * 2.4, smoothstep(.52, 1., h)); float k2 = a * smoothstep(-.02, .22, h); o = mix(o, vec4(y1 * hele * k2 + S1 * .30 * suits * (1. - k2) + vec3(2.6, 2.2, 1.4) * exp(-r * r * 3.4) * val * val, clamp(k2 * .96 + suits * .80 * (1. - k2) + exp(-r * r * 3.4) * val * val, 0., .97)), uPa.x); }      // päeval on plahvatusel keha: kollane tuum, oranžid pahvakud ja tume suits, mitte valge laik
#endif
    if (v3.x > 5.) o *= ruumis(); }
  else if (k == 22) {                                                                                                                         // hingeliblikas: neli tiiba avanevad ja sulguvad, keha on tume triip. t: tiivalöögi faas, v3.x: kui viltu ta parajasti lendab
    float S1 = sin(v3.x), C1 = cos(v3.x); vec2 p = vec2(c.x * C1 - c.y * S1, c.x * S1 + c.y * C1); float lk = .22 + .78 * abs(cos(t * 3.14159)), ax = abs(p.x) / lk; vec2 a1 = vec2(ax - .44, p.y - .24 - ax * .22), a2 = vec2(ax - .30, p.y + .30 + ax * .10); float y1 = length(a1 / vec2(.45, .34)), y2 = length(a2 / vec2(.31, .28)), y = min(y1, y2), m = smoothstep(1.02, .92, y), serv = smoothstep(.70, .98, y), keha = smoothstep(.075, .045, abs(p.x)) * smoothstep(.50, .40, abs(p.y + .02));
    vec3 V2 = mix(vec3(1.02, 1., .94), C, .25) * (.62 + .38 * lk) * (1.10 - .30 * smoothstep(.0, .5, abs(p.y - ax * .3))); V2 = mix(V2, vec3(.42, .40, .44), serv * .62); V2 = mix(V2, vec3(.10, .09, .09), keha); float a = max(m, keha); o = vec4(V2 * a + C * exp(-d * d * 5.) * .10 * smoothstep(1., .7, d), a * .97); }
  else if (k == 15) {                                                                                                                         // löögisähvatus: väike kuum tuum ja kuus eri pikkusega teravat kiirt, mis lahkuvad keskelt; iga kord teistmoodi, mitte tähemärk
    float a = atan(c.y, c.x + 1e-4), e = 1. - pow(1. - t, 2.2), z = 1. - t, l = 0.; for (int i = 0; i < 6; i++) { float f = float(i), h = fract(sin(f * 78.23 + s * 137.7) * 43758.5), h2 = fract(h * 17.3), b = (f + h * .9) * 1.0472, L = (.40 + .60 * h2) * mix(.45, 1., e), y = abs(mod(a - b + 3.1416, 6.2832) - 3.1416) * d, x = clamp(d / L, 0., 1.); l += smoothstep(.050 * (1. - x) + .004, .0, y) * (1. - x) * smoothstep(e * .62 - .10, e * .62 + .08, d) * (.5 + .5 * h2); }
    o = vec4(C * (exp(-d * d * 16.) * .55 * z * z + l * 1.2 * z) + mix(C, vec3(1.), .7) * (l * l * 1.6 * z + exp(-d * d * 110.) * 2.4 * z * z * z), 0.); }
#ifdef PAEV
  if (uPa.x > .01) {      // heledal maal peab valgusel olema keha: kiirel on tume küllastunud südamik ja õhuke hele kontuur, muu valgus katab tausta natuke
    vec4 p;
    if (k == 9) { float y = q.y, h = texture(uMyra, vec2(s, y * .26 - T * .045)).g - .5, x = q.x + h * .16 * y, ax = abs(x), m = texture(uMyra, vec2(x * 1.5 - s, y * .30 - T * .22)).r, laius = .105 + .16 * exp(-y * 9.), sud = smoothstep(laius, laius * .35, ax), aar = exp(-pow((ax - laius * 1.12) / .030, 2.)), e = pow(max(0., 1. - y), 1.15) * smoothstep(-.004, .02 + .30 * ax, y) * smoothstep(0., .34, t * 1.36 - y); p = vec4(C * C * (.30 + .45 * m) * sud + mix(C, vec3(1., .98, .92), .62) * aar * .95 + C * C * exp(-x * x * 9.) * .06, clamp(sud * .88 + aar * .55 + exp(-x * x * 9.) * .10, 0., .95)) * e; }
    else if (k == 22 || k == 14) p = o; else { if (k < 2 || k == 5 || k == 13 || k == 21) o.rgb *= vec3(1., .82, .52); float m = max(o.r, max(o.g, o.b)); p = vec4(o.rgb / (1. + m * .22), max(o.a, .96 * (1. - exp(-1.7 * m)))); }      // katab seda rohkem, mida heledam ta on: nii jääb leek oranžiks, mitte valgeks
    o = mix(o, p, uPa.x); }
#endif
  o *= A; if (max(o.a, max(o.r, max(o.g, o.b))) < .002) discard;
}`;

/* ---------- Lindid: löögikaar, saba, välk, kiir, nool, juur ---------- */
V.lint = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; uniform sampler2D uL0, uL1, uL2, uNah; out vec4 v1; out vec4 v2; flat out int vK; out vec3 vL0; out vec2 vNh;   // a0: iso x, y, d, liik; a1: u, v, seeme, kulg; a2: värv, tugevus
void main() { v1 = a1; v2 = a2; vK = int(a0.w + .5); vec2 lu = vec2(a0.x / PX, a0.z) * uLraam.xy + uLraam.zw; vL0 = vec3(textureLod(uL0, lu, 0.).r, textureLod(uL1, lu, 0.).r, textureLod(uL2, lu, 0.).r); vNh = textureLod(uNah, lu, 0.).rg;
  vec2 k = vec2(uKang.x / PX, uKang.w) - vec2(a0.x / PX, a0.z); vNh.x = max(vNh.x, textureLod(uNah, lu + k * min(1., 1.5 / max(length(k), .01)) * uLraam.xy, 0.).r);      // teine lugem meetri võrra kangelase poolt: madala esiseina kohal käiv leek, saba ja kiir ei tohi tuhmuda
  gl_Position = klipp(a0.xy, a0.z + .75); }`;
F.lint = PEA + `in vec4 v1; in vec4 v2; flat in int vK; in vec3 vL0; in vec2 vNh; uniform sampler2D uMyra; out vec4 o;
void main() {
  if (vNh.y < .01) discard; float u = v1.x, v = v1.y, s = v1.z, t = v1.w, x = v * 2. - 1.; vec3 C = v2.rgb, W = uTaust.rgb * 1.2 + uKuuV.rgb * .8 + vL0 * .55 + .045; float A = v2.a; o = vec4(0.);
  if (vK == 0) {                                                                                                                              // löögikaar: t = kui ammu tera siit möödus (0 nüüd, 1 kustunud), u = tee pikkus meetrites; tera on terav joon, selle taga jääb õhku jutiline jälg, mis hajub
    float n = textureLod(uMyra, vec2(u * .13 + s, v * .50 + s * .3), 1.5).g, n2 = textureLod(uMyra, vec2(u * .07 - s, v * 1.30), 2.).b, z = 1. - t, d1 = (v - .95) * 34.;
    float keha = pow(max(v, 0.), 2.6) * smoothstep(1., .94, v) * smoothstep(t * .60 + .12, t * .60 + .50, n * .60 + n2 * .50 + .16 * v), tera = exp(-d1 * d1) * mix(1., smoothstep(.34, .72, n), min(t * 1.8, 1.));
    o = vec4(C * keha * (.22 + .95 * z * z) * z + mix(C, vec3(1.), .75) * tera * z * z * z * z * 2.5, keha * z * .10) * A; }
  else if (vK == 1) { A *= smoothstep(0., .14, u); float n = texture(uMyra, vec2(u * .6 - uSyg.z * .5 + s, v * .4)).g, k = exp(-x * x * 5.) * (.55 + n * .8), c = exp(-x * x * 40.); o = vec4(C * k * .9 + mix(C, vec3(1.), .6) * c * .9, k * .06) * A; }                                                   // saba
  else if (vK == 2) { A *= smoothstep(0., .04, u) * smoothstep(1., .97, u); float y = x + (textureLod(uMyra, vec2(u * 2.1 + s, s * 3.), 0.).b - .5) * .18; o = vec4(C * (exp(-x * x * 5.) * .16 + exp(-y * y * 60.) * .95) + mix(C, vec3(1.), .9) * exp(-y * y * 380.) * 7.5, 0.) * A; }      // välk: peen valge kanal, ümber õhuke hõõg
  else if (vK == 3) {                                                                                                                         // kiir: kaks põimuvat kiudu voolavad alguspunktist lõpu poole, ümber pehme kest (s = pikkus samades ühikutes kui u)
    A *= smoothstep(0., .10, u) * smoothstep(0., .10, s - u); float T = uSyg.z, s2 = fract(s * .37), n = textureLod(uMyra, vec2(u * .50 - T * 1.05, v * .22 + s2), 0.).g - .5, n2 = textureLod(uMyra, vec2(u * 1.6 - T * 2.2, v * .60 - s2), 0.).r - .5, b = sin(u * 6.5 - T * 9.) * .30, y1 = x - b - n * .55, y2 = x + b - n * .40;
    float kest = max(exp(-x * x * 4.5) * smoothstep(1., .8, abs(x)) * (.34 + n2 * 1.1 + n * .5), 0.), kiud = exp(-y1 * y1 * 70.) + exp(-y2 * y2 * 70.); o = vec4(C * (kest * .85 + kiud * .95) + mix(C, vec3(1.), .8) * (exp(-x * x * 90.) * 1.1 + kiud * kiud * .55), kest * .06) * A; }
  else if (vK == 4) {                                                                                                                         // nool ja polt
    float a = abs(x), var_ = step(a, .085) * step(.02, u) * step(u, .90), ots = step(.86, u) * step(a, (1. - u) * 2.9), sulg = step(.02, u) * step(u, .24) * step(a, .16 + (.22 - u) * 1.35) * step(.10, a) * step(.02 + (a - .10) * .22, u), m = max(max(var_, ots), sulg * .95); if (m < .5) discard; vec3 c = ots > .5 ? vec3(.42, .43, .46) * (x > 0. ? 1.3 : .7) : sulg > .5 ? vec3(.42, .38, .30) : vec3(.24, .16, .09); o = vec4(c * W * 1.4 + C * .22 * ots, 1.) * A; o.rgb *= mix(.4, 1., vNh.x); }
  else if (vK == 5) {                                                                                                                         // juur: ümar tume vars, koore kiud ja ogad vaheldumisi kummalgi pool; alt kaob mulda
    float n = textureLod(uMyra, vec2(u * .9 + s, v * .20 + s), 1.).g - .5, n2 = textureLod(uMyra, vec2(u * 2.6 + s, v * .85), 1.).b - .5, y = x / (.56 + n * .20), ay = abs(y), f = u * 5. + s, og = fract(f), pool = step(.5, fract(f * .5)) * 2. - 1., fw = fwidth(x) * 1.2, oga = smoothstep(0., fw, .52 + .48 * (1. - og * 3.2) - x * pool) * smoothstep(0., fw, x * pool - .3) * step(og, .31) * step(u, .93), vars = smoothstep(1., 1. - fw * 1.8, ay), a = max(vars, oga); if (a < .03) discard;
    float k = sqrt(1.0001 - min(ay, 1.) * min(ay, 1.)); vec3 H = W / (1. + dot(W, vec3(.33)) * .45), c = mix(C * vec3(1.4, 1.3, 1.15) * .85, C * (.70 + n * 1.3 + n2 * .7) * (.20 + .95 * k * (.68 - y * .42)) + C * smoothstep(.5, .0, abs(y + .42)) * .28 * (.6 + n2), vars);
    a *= smoothstep(.0, .035, u); o = vec4(c * H * 1.65 * mix(.35, 1., smoothstep(.02, .34, u)) * mix(.35, 1., vNh.x) * a, a) * A; }
  else if (vK == 6) { float k = 1. - abs(x); if (k < .03) discard; float n = textureLod(uMyra, vec2(u * .55 + s, v * .30 + s), 0.).g - .5, h = x - .12 + n * .22, serv = smoothstep(.30, .0, k), hari = smoothstep(.09, .0, abs(h)); vec3 c = C * mix(.30, .95, smoothstep(-.03, .03, h)) * (.80 + n * .9) * mix(.50, 1.2, u); o = vec4(c * (W * .85 + .20) + mix(C, vec3(1.), .55) * (hari * .60 + serv * .30 + pow(max(u, 0.), 4.) * .25) * (W * .55 + .28), mix(.66, .92, serv)) * A; }      // jäänool, kild: kaks tahku, hele hari ja serv
  else if (vK == 8) { float a = abs(x), vr = step(a, .13) * step(u, .97), te = step(.60, u) * step(u, .60 + .38 * smoothstep(-.1, 1., x) + .22) * step(-.02, x) * step(.60 + (1. - smoothstep(0., .9, x)) * .10, u); if (max(vr, te) < .5) discard; vec3 H = W / (1. + dot(W, vec3(.33)) * .5), c = te > .5 ? vec3(.24, .25, .28) * (x > .74 ? 2.0 : .55 + x * .55) : vec3(.17, .11, .065) * (1.2 - a * 5.); o = vec4(c * H * 1.4, 1.) * A; o.rgb *= mix(.4, 1., vNh.x); }
  else if (vK == 7) { float n = texture(uMyra, vec2(u * .8, s)).g, k = exp(-x * x * 12.); o = vec4(C * k * (.5 + n), .0) * A; }
  else if (vK == 9) { float a = abs(x), pea = step(u, .20); if (a > mix(mix(.44, .26, u), 1., pea)) discard; vec3 c = vec3(.10, .10, .115) * (x > 0. ? 1.3 : .7) * (1. + pea * .3); o = vec4(c * W * .8 * mix(.35, 1., vNh.x) + C * smoothstep(0., .8, t) * mix(.9, .15, u) * (.9 + .1 * sin(uSyg.z * 7.)), 1.) * A; }                    // raudnael maas (koju): mida kauem kuulatakse, seda kuumem
  else if (vK == 10) {                                                                                                                        // hoog: õhuke kaarjas rõhufront, mis kihutab eemale ja hajub (u = nurk × raadius meetrites, v = 0 keskel, 1 ulatuse piiril, t = kulg); jutid ja tolm tema taga on osakesed. Lööja lähedal on front nähtamatu: seal oleks ta kitsas ja paistaks lameda tükina
    float ff = 1. - pow(1. - min(t * 1.25, 1.), 2.2), n = textureLod(uMyra, vec2(u * .06 + s, ff * .20 + v * .20), 1.5).g - .5, n2 = textureLod(uMyra, vec2(u * .10 + v * .45 - s, v * .45 - ff * .5), 1.5).g - .5, y = (v - ff * (.93 + n * .22)) * 5.5, keha = exp(-y * y * (y > 0. ? 15. : 1.3)) * (.55 + .45 * smoothstep(.20, .80, .5 + n2 * 1.2 + n * .7)) * smoothstep(.30, .72, v) * pow(1. - t, 1.2);
    o = vec4((mix(vec3(dot(C, vec3(.33))), C, .85) * W * .36 + C * .19) * keha, keha * .15) * A; }
  else if (vK == 11) {                                                                                                                        // hingeloor: siidina voogav valgus mööda hinge teed; ees kokku kogutud ja hele, taga jaguneb peenteks kiududeks ja hajub (u: 0 ees, 1 lõpus)
    float T = uSyg.z, n = textureLod(uMyra, vec2(u * .26 - T * .09 + s, s * 2.3 + v * .05), 0.).g - .5, n2 = textureLod(uMyra, vec2(u * .60 - T * .15 + s, v * .22), 0.).r - .5, k = 0., ots = smoothstep(0., .20, u), y = x + (n * 1.1 + sin(u * 4.6 - T * 1.5 + s * 6.) * .26) * u;
    for (int i = 0; i < 4; i++) { float f = float(i), w = .085 + .075 * u + .16 * (1. - ots), yi = y - (f - 1.5) * (.10 + .34 * u) * ots - sin(u * (4.4 + f * 1.3) - T * (.9 + f * .35) + f * 2.1 + s * 5.) * (.05 + .17 * u); k += exp(-yi * yi / (w * w)) * (1. - .15 * f); }
    float kest = exp(-y * y * mix(5.5, 3., u)) * .30; k = (k + kest) * pow(max(1. - u, 0.), 1.05) * smoothstep(0., .24, u) * smoothstep(1., .76, abs(x)) * smoothstep(-.28, .20, n2 * 1.4 + .38 - u * .38); vec3 C2 = C * C * 1.25; o = vec4(mix(C2, C, .4) * k * .85 + mix(C, vec3(1.), .45) * k * k * .20 * (1. - u), k * .06) * A; }
  else if (vK == 12) {                                                                                                                        // leegisaba: kera taha venib üks elav leek, mis rebeneb otsas keelteks (u: 0 pea juures, 1 lõpus)
    float T = uSyg.z, n = textureLod(uMyra, vec2(u * .42 - T * 1.15 + s, v * .24 + s), 0.).g - .5, n2 = textureLod(uMyra, vec2(u * 1.05 - T * 2.0 - s, v * .62), 0.).r - .5, w = mix(.92, .30, u), h = clamp(1.10 - abs(x + n * 1.3 * u) / w - u * .78 + n * 1.0 * (.35 + u) + n2 * .75, 0., 1.), a = smoothstep(.02, .34, h) * smoothstep(1., .78, u) * smoothstep(.0, .12, u) * smoothstep(1., .80, abs(x));
    vec3 k3 = mix(C * C * C * .9, C * C, smoothstep(.10, .40, h)); k3 = mix(k3, C, smoothstep(.36, .68, h)); k3 = mix(k3, mix(C, vec3(1., .92, .76), .7), smoothstep(.68, 1., h)); o = vec4(k3 * (h * .5 + h * h * 2.1) * a, a * .30) * A; }
  else if (vK == 13) {                                                                                                                        // leegisein: tulelaine esiserval jookseb püsti katkematu leek (u = 0 … 20 × n ümber ringi, et muster sulguks; v = 0 maas, 1 üleval, t = kustumine)
    float T = uSyg.z, n = textureLod(uMyra, vec2(u * .10 + s, v * .20 - T * .50), 0.).g - .5, n2 = textureLod(uMyra, vec2(u * .30 - s, v * .40 - T * .90), 0.).r - .5, n3 = textureLod(uMyra, vec2(u * .05 + s, T * .22), 0.).g, h = clamp(1.10 - v * (1.45 - n3 * .80) + n * 2.0 * v + n2 * 1.0 * (.25 + v) - t * .62, 0., 1.), a = smoothstep(.02, .30, h) * smoothstep(1., .86, v) * smoothstep(-.06 + n2 * .30, .24 + n2 * .30, v);
    vec3 k3 = mix(C * C * C * .9, C * C, smoothstep(.08, .34, h)); k3 = mix(k3, C, smoothstep(.30, .62, h)); k3 = mix(k3, mix(C, vec3(1., .92, .76), .60), smoothstep(.62, 1., h)); o = vec4(k3 * (h * .6 + h * h * 1.5) * a, a * .30) * A; }
  else if (vK == 20) { A *= smoothstep(0., .45, u) * smoothstep(1., .84, u); float n = texture(uMyra, vec2(u * .5 + s, v * .30 - uSyg.z * .2)).g, k = exp(-x * x * 7.) * (1. - x * x) * (.35 + n * .9), c = exp(-x * x * 80.); o = vec4(C * k * .55 + mix(C, vec3(1.), .5) * c * 1.15, k * .04) * A; }      // keeris: valguslint, mis tõuseb ümber kangelase
  else if (vK == 21) o = vec4(C * (x > 0. ? 1.7 : .75) * W * 1.5 * mix(.35, 1., vNh.x), 1.) * A;      // hundiraua hammas: kaks lihvitud külge
  else if (vK == 22) { float n = textureLod(uMyra, vec2(u * 2. + s, s * 2.3 + uSyg.z * .05), 0.).g, h = fract(u - uSyg.z * .38 + s), helk = exp(-h * 9.) + exp(-(1. - h) * 30.), j = exp(-x * x * 9.), sud = exp(-x * x * 46.), serv = smoothstep(1., .55, abs(x)); o = vec4(C * (j * (.34 + .55 * n) + sud * (.45 + 1.9 * helk)) + vec3(1., .95, .82) * sud * helk * 1.5, clamp(serv * .62 + j * .30, 0., .92)) * A; }      // kuldne võru: õhuke traat, mida mööda libiseb helk; tume serv hoiab teda heledal maal nähtavana
  o *= smoothstep(.0, .15, vNh.y) * (vK == 0 || vK == 22 || vK == 5 || vK == 9 || vK == 10 || vK == 21 ? 1. : mix(.12, 1., smoothstep(.0, .5, vNh.x))); 
#ifdef PAEV
  { float m = max(o.r, max(o.g, o.b)); if (vK == 0) o = mix(o, vec4(o.rgb * vec3(.40, .46, .56), min(.62, m * .85)) + vec4(vec3(1.4), .9) * smoothstep(.55, 1.5, m) * A, uPa.x); else if (vK != 22) o = mix(o, vec4(o.rgb * (vK == 12 || vK == 13 ? vec3(1., .78, .46) : vec3(1.)) / (1. + m * .15), max(o.a, .92 * (1. - exp(-1.3 * m)))), uPa.x); }      // löögikaar: heledal maal on tera taga jahe vari ja ees valge serv
#endif
  if (max(o.a, max(o.r, max(o.g, o.b))) < .002) discard;      // kõrvaltoas, mida kangelane praegu ei näe, on kaared ja sabad sama tuhmid kui osakesed: võitlejaid ennast seal näha ei ole (okkad, nael ja lõksu hambad on maa küljes ja tuhmuvad koos maaga; löögikaare ja puhangu kohta otsustab see, kas lööjat ennast on näha: kangelase kaar käib ka üle madala seina ega tohi seal kustuda)
}`;

/* ---------- Osakesed: asukoht arvutatakse vanusest, protsessor ainult sünnitab ---------- */
V.osake = PEA + VS + `layout(location = 0) in vec4 a0; layout(location = 1) in vec4 a1; layout(location = 2) in vec4 a2; layout(location = 3) in vec4 a3; layout(location = 4) in vec4 a4; layout(location = 5) in vec4 a5;   // a0: x, y, z, sünd; a1: kiirus, eluiga; a2: raskus, takistus, suurus alul, lõpul (m); a3: värv, alfa; a4: lõppvärv, maapinnal 1 peatub, 2 kaob (piisk vees); a5: lahter + 16 × valgustatud + 32 × liidetav, pööre, pöörlemine, venitus
uniform sampler2D uL0, uL1, uL2, uNah, uMyra; out vec2 vUv; out vec4 vC; flat out vec4 vP; out vec2 vK;
void main() {
  float a = uSyg.z - a0.w, l = a1.w; if (a < 0. || a >= l) { gl_Position = vec4(3., 3., 3., 1.); return; } float t = a / l, k = max(a2.y, .001), e = (1. - exp(-k * a)) / k; vec3 p = a0.xyz + a1.xyz * e; p.z -= .5 * a2.x * a * a; float lp = p.z; if (a4.w > 1.5 && lp < 0.) { gl_Position = vec4(3., 3., 3., 1.); return; } if (a4.w > .5) p.z = max(p.z, .03); bool maas = lp < .03 && a4.w > .5;
  int c = int(a5.x + .5); int lh = c & 15; bool valg = (c & 16) != 0, lis = (c & 32) != 0; vec2 iso = isoks(p); float s = mix(a2.z, a2.w, t) * 45.25; vec2 q = nurk() * 2. - 1.; vUv = (vec2(float(lh & 3), float(lh >> 2)) + vec2(q.x * .5 + .5, .5 - q.y * .5)) / 4.;
  if (a5.w > 0.) { vec3 v = a1.xyz * exp(-k * a); v.z -= a2.x * a; vec2 vi = maas ? vec2(1., 0.) : isoks(v); float L = length(vi); vec2 n = vi / max(L, .001); float pik = s + (maas ? 0. : L * a5.w); iso += n * q.x * pik + vec2(-n.y, n.x) * q.y * s; }
  else { float w = a5.y + a5.z * a, C = cos(w), S = sin(w); iso += mat2(C, S, -S, C) * vec2(q.x, -q.y) * s; }
  float d = p.x - p.y; vec2 lu = vec2(p.x + p.y, d) * uLraam.xy + uLraam.zw; vec2 nh = textureLod(uNah, lu, 0.).rg; vec3 col = mix(a3.rgb, a4.rgb, t); float al = a3.w * smoothstep(0., .06, t) * smoothstep(1., .55, t);
  if (valg) { vec3 l0 = vec3(textureLod(uL0, lu, 0.).r, textureLod(uL1, lu, 0.).r, textureLod(uL2, lu, 0.).r); col *= uTaust.rgb * 1.3 + uKuuV.rgb * .6 + l0 * .50 + .04; }
  vC = vec4(col, al) * 1.; vC.a *= nh.g * mix(.15, 1., nh.r); vP = vec4(lis ? 1. : 0., float(lh), t, 0.); vK = q; gl_Position = klipp(iso, d + .8);
}`;
F.osake = PEA + `in vec2 vUv; in vec4 vC; flat in vec4 vP; in vec2 vK; uniform sampler2D uAtlas; out vec4 o; void main() { vec4 m = textureLod(uAtlas, vUv, 0.); float a = m.r * vC.a; if (a < .004) discard; vec3 c = vC.rgb * mix(1., m.g, .85); if (vP.x > .5) c = mix(c, vec3(max(c.r, max(c.g, c.b)) * 1.15), m.b * .45) * (1. + m.b * 1.4); 
#ifdef PAEV
  o = vec4(c * a, vP.x > .5 ? a * mix(.06, .60, uPa.x) : a); }
#else
  o = vec4(c * a, vP.x > .5 ? a * .06 : a); }
#endif
`;

/* ---------- Ilm: kõik arvutatakse eksemplari numbrist ja ajast ---------- */
const H4 = `vec4 h4(float n) { vec4 p = fract(vec4(n) * vec4(.1031, .1030, .0973, .1099) + vec4(.11, .37, .61, .83)); p += dot(p, p.wzxy + 33.33); return fract((p.xxyz + p.yzzw) * p.zywx); }
`;
V.ilm = PEA + VS + H4 + `uniform vec4 uIlm; uniform vec4 uKoht; uniform sampler2D uL0, uL1, uL2, uNah, uMyra;
#ifdef PAEV
uniform sampler2D uKuuvari;
#endif
out vec2 vUv; out vec4 vC; flat out vec4 vP;   // uIlm: liik, arv, tugevus, –; uKoht: kaamera x, y, ulatus s ja d ühikutes
void main() {
  int k = int(uIlm.x + .5); float n = float(gl_InstanceID), T = uSyg.z; vec4 h = h4(n + 1.), g = h4(n * 1.7 + 91.); vec2 q = nurk() * 2. - 1.; float L = k == 1 ? 5.5 : 4.5, v = k == 6 ? .30 + g.x * .22 : k == 7 ? .26 + g.x * .12 : k == 1 ? .85 + g.x * .5 : k == 2 ? .35 + g.x * .25 : k == 3 ? .8 + g.x * .4 : k == 4 ? -(.5 + g.x * .8) : .04 + g.x * .05;
  float per = L / abs(v) * 1.25, f = fract(T / per + h.z), nr = floor(T / per + h.z); vec4 j = h4(n * 3.1 + nr * 17.3 + 7.); float z = v > 0. ? L - f * per * v : f * L * .8; if (k == 5) z = .15 + h.z * 2.6 + sin(T * .3 + h.x * 20.) * .2;
  vec2 sd = vec2(j.x, j.y); if (k == 5) sd = h.xy; vec2 U = uKoht.zw, kk = vec2(uKoht.x + uKoht.y, uKoht.x - uKoht.y); vec2 tr = vec2(k == 5 ? T * .05 * (g.z - .3) : 0., k == 5 ? T * .03 * (g.w - .5) : 0.); sd = (fract(sd + (k == 5 ? tr : vec2(0.)) - kk / U + .5) - .5) * U + kk; vec3 p = vec3((sd.x + sd.y) * .5, (sd.x - sd.y) * .5, max(z, .02)); bool maas = z <= .02;
  float tu = uMuu.y; if (!maas) { float a = T * (.9 + g.y) + h.w * 20.; p.xy += vec2(sin(a), cos(a * .8 + 1.)) * (k == 1 ? .42 : k == 4 ? .30 : .22) + vec2(.35, .15) * tu * f * per * (k == 1 ? .5 : .25); }
  if (k == 6 && !maas) { float a = T * (.55 + g.y * .5) + h.w * 20., r = .34 + .40 * g.z; p.xy += vec2(cos(a), sin(a * 1.07)) * r; p.z += sin(a * 1.9 + h.x * 9.) * .10; }      // õieleht keerleb laias kaares ja jääb hetkeks õhku rippuma
  float fa = T * (.42 + g.y * .30) + h.w * 20.; if (k == 7) { float r = .45 + .55 * g.z; p.xy += vec2(cos(fa * .7 + h.x * 9.), sin(fa * .8)) * r; p.z = 1.15 + 2.3 * j.z + .80 * (1. + sin(fa + .60 * sin(fa))); }      // sulg vajub pikalt ja tõuseb siis järsemalt jälle: madalamale kui meeter ei jõua ta kunagi
  vec2 iso = isoks(p); float d = p.x - p.y; vec2 lu = vec2(p.x + p.y, d) * uLraam.xy + uLraam.zw; vec2 nh = textureLod(uNah, lu, 0.).rg; vec3 l0 = vec3(textureLod(uL0, lu, 0.).r, textureLod(uL1, lu, 0.).r, textureLod(uL2, lu, 0.).r), W = uTaust.rgb * 1.4 + uKuuV.rgb * .8 + l0 * .55; float al = 1., lis = 0.; int lh = 0; vec2 s = vec2(4.);
  if (k == 1) { lh = g.z < .5 ? 8 : 9; float w = T * (1.6 + g.y * 2.) + h.x * 9., b = maas ? .75 : cos(w * 1.3); float a = maas ? h.w * 6.28 : sin(w) * 1.2 + h.w * 6.28; vec2 e = vec2(q.x * (abs(b) * .85 + .15), q.y) * (2.6 + g.w * 2.2); iso += mat2(cos(a), sin(a), -sin(a), cos(a)) * e * vec2(1., maas ? .6 : 1.); vec3 c = mix(vec3(.62, .36, .06), vec3(.42, .16, .04), g.x); c = mix(c, vec3(.30, .20, .08), step(.75, g.y)); vC = vec4(c * W * (.75 + .45 * b), 1.); al = smoothstep(0., .05, f) * smoothstep(1., .82, f); }
  else if (k == 2) { lh = 13; float a = T * (g.y - .5) * 2. + h.w * 6.28; iso += mat2(cos(a), sin(a), -sin(a), cos(a)) * q * (1.6 + g.w * 2.2); float hq = step(.88, g.z); vC = vec4(mix(vec3(.34, .32, .31) * W, vec3(1.6, .5, .1), hq), 1.); al = .85 * smoothstep(0., .05, f) * smoothstep(1., .8, f); }
  else if (k == 3) { lh = 0; iso += q * (1.8 + g.w * 2.4); vC = vec4(vec3(.85, .9, 1.) * W * 1.3, 1.); al = .85 * smoothstep(0., .05, f) * smoothstep(1., .8, f); }
  else if (k == 4) { lh = 0; iso += q * (1.6 + g.w * 2.) * (1. - f * .5); float y = .5 + .5 * sin(T * (6. + g.x * 9.) + h.x * 30.); vC = vec4(mix(vec3(2.6, .8, .16), vec3(1.8, .25, .05), f) * (.4 + y), 1.); al = smoothstep(0., .06, f) * smoothstep(1., .5, f); lis = 1.; }
  else if (k == 6) { lh = 9; float w = T * (1.1 + g.y * 1.3) + h.x * 9., b = maas ? .8 : cos(w), a = maas ? h.w * 6.28 : sin(w * .7) * .9 + h.w * 6.28 + T * .35 * (g.x - .5); vec2 e = vec2(q.x * (abs(b) * .80 + .20) * 1.5, q.y) * (2.9 + g.w * 1.7); iso += mat2(cos(a), sin(a), -sin(a), cos(a)) * e * vec2(1., maas ? .6 : 1.); vC = vec4(mix(vec3(.86, .80, .78), vec3(.88, .56, .60), smoothstep(.25, 1., g.x)) * W * (.42 + .58 * (.5 + .5 * b)), 1.); al = smoothstep(0., .06, f) * smoothstep(1., .80, f);
#ifdef PAEV
    vec2 kv = textureLod(uKuuvari, p.xy * uKuuM.xy, 0.).rg; vC.rgb *= 1. - .45 * kv.r * smoothstep(1.6, .2, p.z); al *= 1. - .96 * kv.g;      // õieleht paistab päikese käes; suures varjus (panga all ja rehe katuse all) neid ei ole
#endif
  }
  else if (k == 7) { float w = T * (.9 + g.y * .8) + h.x * 9., b = cos(w * .8), a = sin(w) * .75 + fa * .5 * (g.x - .5) + h.w * 6.28; vec2 e = vec2(q.x, q.y * (abs(b) * .65 + .35)) * (4.6 + g.w * 2.6); iso += mat2(cos(a), sin(a), -sin(a), cos(a)) * e; vC = vec4(mix(vec3(.98, .97, .94), vec3(.80, .81, .84), g.x * g.x) * W * (.66 + .40 * (.5 + .5 * b)), 1.); al = .80 * smoothstep(0., .10, f) * smoothstep(1., .88, f) * mix(.12, 1., smoothstep(46., 150., length((iso - uKang.xy) * vec2(1., .8))));      // kangelase ümber on taevas peaaegu tühi
#ifdef PAEV
    vC.rgb *= mix(vec3(1.), vec3(.50, .60, .78), textureLod(uKuuvari, p.xy * uKuuM.xy, 0.).g);
#endif
  }
  else { lh = 0; iso += q * (1.0 + g.w * 1.5); float y = .5 + .5 * sin(T * (.5 + g.x) + h.x * 30.); vC = vec4((l0 * .50 + uTaust.rgb * .5) * (.25 + .75 * y), 1.); al = .55; lis = 1.; }
  vC.a *= al * nh.g * mix(.1, 1., nh.r) * uIlm.z; vP = vec4(lis, k == 7 ? 1. : 0., 0., 0.); vUv = (vec2(float(lh & 3), float(lh >> 2)) + vec2(q.x, -q.y) * .49 + .5) / 4.; gl_Position = klipp(iso, d + .5);
}`;
F.ilm = PEA + `in vec2 vUv; in vec4 vC; flat in vec4 vP; uniform sampler2D uAtlas; out vec4 o; void main() {
  vec4 m = textureLod(uAtlas, vUv, 0.);
  if (vP.y > .5) {      // sulg: kaardus roots, ühel pool lai ja teisel kitsam lipp, tipp ümar, roo algus paljas
    vec2 p = vUv * 8. - 1.; float f = (fwidth(p.x) + fwidth(p.y)) * .55, y = p.y - .16 * (1. - p.x * p.x) + .08, u = clamp(p.x * .5 + .5, 0., 1.), l = (y > 0. ? .36 : .24) * smoothstep(.06, .50, u) * sqrt(max(1. - u * u * u * u, 0.)), roog = smoothstep(.06 + f, .02, abs(y)) * smoothstep(.02, .12, u) * smoothstep(.62, .40, u); m = vec4(max(smoothstep(f, -f, abs(y) - l) * smoothstep(.08, .24, u) * smoothstep(.985, .90, u), roog * .8), .74 + .26 * smoothstep(-.25, .20, y) - .22 * roog, 0., 0.); }
  float a = m.r * vC.a; if (a < .004) discard; o = vec4(vC.rgb * mix(1., m.g, .8) * a, vP.x > .5 ? 0. : a); }`;

/* ---------- Tähejärv (ala.tahed): must sile vesi (uLiik 0), tähed selle peal (1) ja liblikad vee kohal (2). Täht ongi liblika peegeldus: mõlemad käivad ekraanil ühes veerus, liblikas veest z meetrit kõrgemal ja täht sama palju madalamal.
   Kõik arvutatakse eksemplari numbrist ja ajast; uued tähed tulevad lõppu juurde ega liiguta vanu. Tõlgitakse alles siis, kui avatakse ala, millel on järv. ---------- */
V.tahed = PEA + VS + H4 + `uniform vec4 uJarv, uTahed; uniform sampler2D uNah, uVesiS; out vec2 vK; out vec2 vW; out vec4 vC; flat out vec4 vP;   // uJarv: keskkoht x, y, pooltelg rx, ry; uTahed: liik, tähti (sujuv), 1 = vee pind on maas olemas, –
void main() {
  int k = int(uTahed.x + .5); float n = float(gl_InstanceID), T = uSyg.z; vec2 q = nurk() * 2. - 1.; vK = q; vC = vec4(0.); vP = vec4(uTahed.x, 0., 0., 0.);
  if (k == 0) { vK = q * 1.12; vW = uJarv.xy + vK * uJarv.zw; gl_Position = klipp(isoks(vec3(vW, 0.)), 0.); return; }
  float i = k == 2 ? n * 4. : n; vec4 h = h4(i + 1.), g = h4(i * 1.7 + 31.); float a = h.x * 6.2832 + T * (.012 + .030 * g.x) * (g.y < .5 ? -1. : 1.), r = sqrt(h.y) * .74; vec2 e = vec2(cos(a), sin(a)) * r + vec2(sin(T * (.11 + .13 * g.z) + h.z * 20.), cos(T * (.09 + .12 * g.w) + h.w * 20.)) * .13;
  vW = uJarv.xy + e * uJarv.zw; vec2 lu = vec2(vW.x + vW.y, vW.x - vW.y) * uLraam.xy + uLraam.zw, nh = textureLod(uNah, lu, 0.).rg; float al = clamp(uTahed.y - i, 0., 1.) * nh.g * mix(.35, 1., nh.r), z = .30 + .95 * h.z + .10 * sin(T * (1.1 + g.x) + h.w * 9.), s, d = vW.x - vW.y;
  if (uTahed.z > .5) al *= smoothstep(.10, .45, textureLod(uVesiS, vW * uAla.xy, 0.).r);
  vec2 iso = isoks(vec3(vW, 0.)); vec3 C = mix(vec3(1., .66, .30), vec3(1., .86, .62), g.y);
  if (k == 1) { float v = .72 + .28 * sin(T * (.9 + 1.6 * g.w) + h.z * 40.) * sin(T * (.5 + g.z) + h.x * 30.); s = 4.2 + 4.0 * g.z * g.z; al *= .45 + .55 * g.x * g.x; iso.x += sin(T * 1.3 + vW.x * 2.1 + vW.y * 1.7) * .8; al *= v; }
  else { iso.y -= 2. * z * PZ; d -= z * PZ / PY; s = 7. + 2. * g.z; float w = T * (6. + 3. * g.x) + h.w * 30.; vP.y = .25 + .75 * abs(cos(w)); vP.z = (g.w - .5) * 1.2 + .35 * sin(T * .8 + h.x * 9.); }
  iso += q * s; vC = vec4(C, al); vP.w = h.z * 9.; gl_Position = al < .01 ? vec4(3., 3., 3., 1.) : klipp(iso, d + .3);
}`;
F.tahed = PEA + (KALLAS || '') + `in vec2 vK; in vec2 vW; in vec4 vC; flat in vec4 vP; uniform vec4 uTahed; uniform sampler2D uNah, uMyra; out vec4 o;
void main() {
  float d = length(vK);
  if (vP.x < .5) {      // vee kile: must ja rahulik, laine ja vaht jäävad selle alla. Kaldajoon tuleb veest endast, kui maas on vesi, muidu ebaühtlasest ellipsist
    vec4 m1 = textureLod(uMyra, vW * .21, 0.), m2 = textureLod(uMyra, vW * .83 + .31, 0.); float a, l = textureLod(uMyra, vW * .09 + vec2(uSyg.z * .006, -uSyg.z * .004), 0.).g; vec2 nh = textureLod(uNah, vec2(vW.x + vW.y, vW.x - vW.y) * uLraam.xy + uLraam.zw, 0.).rg;
    if (uTahed.z > .5) { vec2 kv = kaldal(vW, m1, m2); a = smoothstep(.02, .42, kv.x) * (kv.y > .5 ? 0. : 1.) * smoothstep(1.12, .98, d); } else { float e = d + (m1.g - .5) * .20 + (m2.g - .5) * .07; a = smoothstep(1., .90, e); }
    a *= nh.y; if (a < .01) discard; vec3 c = vec3(.0012, .0020, .0050) + uTaust.rgb * vec3(.022, .027, .036) * smoothstep(.42, .72, l) * smoothstep(.2, .9, d); o = vec4(c * a, a * (uTahed.z > .5 ? .88 : .965)); return; }
  if (vP.x < 1.5) { float w = sin(vK.y * 5. + uSyg.z * 2.1 + vP.w) * .16; vec2 p = vec2(vK.x + w * (1. - abs(vK.y)), vK.y * 1.12); float r = dot(p, p), g = exp(-r * 20.) * 1.25 + exp(-r * 4.5) * .24 * smoothstep(1., .55, d); o = vec4(vC.rgb * g * vC.a, 0.); }
  else { float S = sin(vP.z), C = cos(vP.z); vec2 p = vec2(vK.x * C - vK.y * S, vK.x * S + vK.y * C) * 2.2, w = vec2((abs(p.x) / vP.y - .46) / .44, (p.y - .10 - .20 * abs(p.x)) / .60); float m = exp(-dot(w, w) * 2.2); o = vec4(mix(vC.rgb, vec3(1., .90, .76), .40) * (m * .80 + exp(-d * d * 5.) * .16 * smoothstep(1., .6, d)) * vC.a, m * .35 * vC.a); }      // liblikas: kaks pehmet tiiba, mis avanevad ja sulguvad
  if (max(o.r, o.a) < .003) discard;
}`;

/* ---------- Valged linnud tiirlevad kalju kohal (ala.linnud): üks joonistuskutse, kummalgi tiival oma nelinurk, mis liigub üles ja alla. Varju neil ei ole: selle teeb ala.suurvari, mis seisab paigal ---------- */
V.linnud = PEA + VS + H4 + `uniform vec4 uParv; uniform sampler2D uNah; out vec2 vK; out vec3 vC; out float vA;   // uParv: keskkoht x, y, raadius, –
void main() {
  float n = float(gl_InstanceID), T = uSyg.z; vec4 h = h4(n + 3.), g = h4(n * 1.7 + 47.); int v = gl_VertexID % 6; float pool = gl_VertexID < 6 ? -1. : 1.; vec2 c = vec2(v == 1 || v == 2 || v == 4 ? 1. : 0., v == 2 || v == 4 || v == 5 ? 1. : 0.);      // c.x: 0 keha, 1 tiiva ots; c.y: 0 saba, 1 pea
  float R = uParv.z * (.30 + .75 * sqrt(h.x)), s = (h.w < .80 ? 1. : -1.) * (3.6 + 2.2 * g.x) / max(R, 1.), a = h.y * 6.2832 + T * s, b = T * (.21 + .17 * g.y) + h.z * 20.; vec2 e = vec2(cos(a), sin(a)); vec3 p = vec3(uParv.xy + e * R * (1. + .14 * sin(b)), 4.4 + 7. * h.z + .55 * sin(b * 1.7));
  vec2 ed = normalize(vec2(-e.y, e.x) * sign(s) + e * .14 * cos(b)), ri = vec2(-ed.y, ed.x); float liug = smoothstep(-.35, .30, sin(T * (.33 + .25 * g.z) + h.x * 30.)), lk = mix(.22, sin(T * (8. + 3. * g.w) + h.y * 40.) * .62 + .10, liug), kalle = -sign(s) * .30;
  float r = c.x * .42 * (.9 + .25 * g.y), u = (c.y - .5) * .58; float z = r * sin(lk) + pool * r * kalle; p += vec3(ed * u + ri * pool * r * cos(lk), z);
  vec2 iso = isoks(p), iso0 = isoks(vec3(p.xy, 0.)), nh = textureLod(uNah, vec2(p.x + p.y, p.x - p.y) * uLraam.xy + uLraam.zw, 0.).rg; vA = mix(.55, 1., nh.g) * mix(.30, 1., smoothstep(40., 110., length(iso - uKang.xy)));      // kangelase ees on lind poolläbipaistev
  vK = vec2(c.x * .46, u); vC = (uTaust.rgb * 1.10 + uKuuV.rgb * (.33 + .22 * sin(lk) * pool)) * vec3(.93, .95, .98); gl_Position = klipp(iso, p.x - p.y + 9.);
}`;
F.linnud = PEA + `in vec2 vK; in vec3 vC; in float vA; out vec4 o;   // vK: x kaugus kehast, y piki keha (m, pea pool +)
void main() {
  float x = vK.x, f = fwidth(vK.x) + fwidth(vK.y), t = x / .46, ees = .105 + .10 * smoothstep(0., .42, t) - .30 * max(t - .40, 0.), taga = ees - .155 * pow(max(1. - t, 0.), .60) - .012, tiib = smoothstep(-f, f * .4, ees - vK.y) * smoothstep(-f, f * .4, vK.y - taga) * smoothstep(1., .94, t);
  float y = vK.y, kw = .050 * sqrt(max(1. - (y - .06) * (y - .06) / .050, 0.)), saba = step(y, -.08) * smoothstep(f, 0., abs(x - (-.08 - y) * .16) - .016) * smoothstep(-.31, -.27, y), keha = max(smoothstep(f, 0., x - kw) * step(.001, kw), saba), a = max(tiib, keha); if (a < .02) discard;
  vec3 c = vC * mix(1., .60, smoothstep(.62, .95, t)) * mix(1., .16, smoothstep(.18, .21, y) * smoothstep(.06, .04, x)); a *= vA; o = vec4(c * a, a);      // pea on must, tiivaotsad hallid
}`;

/* ---------- Vihm: peen piisk langeb tuule suunas ja lõpeb seal, kus ta maad tabab; üksik tilk ei tohi silma hakata. Jutt helendab ainult lampide valguses. Vihma kannab märg maa: lombid ja piiskade ringid neis joonistab maapinna šeider (uLomp),
   siin on ainult jutid ja kõval märjal maal paar tillukest pritset; murul kaob piisk ära. ---------- */
V.vihm = PEA + VS + H4 + `uniform vec4 uIlm, uKoht; uniform vec4 uMarg[2]; uniform sampler2D uL0, uL1, uL2, uNah, uMyra; uniform usampler2D uPind; out vec2 vK; out vec3 vC; flat out vec4 vP;   // uIlm: –, arv, tugevus; uKoht: kaamera x, y, ulatus s ja d ühikutes; uMarg: pindade märgus; vP: liik (0 jutt, 2 pritsmed), alfa, vanus, seeme
void main() {
  float n = float(gl_InstanceID), T = uSyg.z; vec4 h = h4(n + 1.); vec2 q = nurk() * 2. - 1., U = uKoht.zw, kk = vec2(uKoht.x + uKoht.y, uKoht.x - uKoht.y);
  const float L = 9.; float v = mix(12., 16., h.y), kukub = L / v, per = kukub + .22, a = T / per + h.z, f = fract(a) * per; vec4 j = h4(n * 3.1 + mod(floor(a), 911.) * 17.3 + 7.);
  vec2 sd = (fract(j.xy - kk / U + .5) - .5) * U + kk; vec3 p = vec3((sd.x + sd.y) * .5, (sd.x - sd.y) * .5, max(L - f * v, 0.)); float d = p.x - p.y; vec2 iso = isoks(vec3(p.xy, 0.)), lu = vec2(sd.x, d) * uLraam.xy + uLraam.zw, nh = textureLod(uNah, lu, 0.).rg;
  vec3 l0 = vec3(textureLod(uL0, lu, 0.).r, textureLod(uL1, lu, 0.).r, textureLod(uL2, lu, 0.).r), W = uTaust.rgb * 1.1 + uKuuV.rgb * .55; float px = 1. / uSyg.w, hoog = textureLod(uMyra, vec2(T * .011, .37), 0.).r, tihe = smoothstep(.20, .70, textureLod(uMyra, p.xy * .021 - vec2(T * .035, T * .012), 0.).g), al, kalle = uMuu.y * (.05 + .20 * max(hoog - .25, 0.) + .030 * (h.x - .5)); vP = vec4(0., 0., 0., j.z);
  if (f < kukub) {      // jutt: tuhm ja pikk nagu pikal säril, kaugemad peenemad
    bool ligi = h.w > .72; float pikk = ligi ? 30. + 20. * j.w : 15. + 13. * j.w, lai = ligi ? .34 : .25, w = max(lai, px * .62); al = (ligi ? .070 : .092) * lai / w * smoothstep(0., .12, f);
    vec2 s = normalize(vec2(kalle, 1.)); iso -= vec2(kalle, 1.) * p.z * PZ; iso += s * (q.x - 1.) * pikk + vec2(-s.y, s.x) * q.y * w * 1.7; vC = W * .9 + l0 * .85 * exp(-p.z * .24);
  } else {
    int i = int(texelFetch(uPind, clamp(ivec2(floor(p.xy)), ivec2(0), textureSize(uPind, 0) - 1), 0).r); float e = (f - kukub) / .22, m = i > 7 ? 0. : uMarg[i >> 2][i & 3]; vC = W + l0 * .8; vP = vec4(2., 0., e, j.z);
    if (j.w < m * .9) { float s = 1.5 + 1.1 * m; iso += q * vec2(s * 1.3, s) - vec2(0., s * .75); al = (.05 + .16 * m) * (1. - e) * smoothstep(.75, .55, e); } else al = 0.;
  }
  vP.y = al * mix(.45, 1.2, tihe) * nh.g * mix(.25, 1., nh.r) * uIlm.z; vK = q; gl_Position = vP.y < .003 ? vec4(3., 3., 3., 1.) : klipp(iso, d + .4);
}`;
F.vihm = PEA + `in vec2 vK; in vec3 vC; flat in vec4 vP; out vec4 o; float ruut(float x) { return x * x; }      // NB! pow(negatiivne, 2.) ja mõnel graafikal ka sqrt(0.) annavad NaN-i: must täpp heleda kumaga
void main() {
  float a = 0.; if (vP.x < .5) { float u = clamp(vK.x * .5 + .5, 0., 1.); a = exp(-ruut(vK.y) * 4.2) * u * sqrt(u + 1e-4) * smoothstep(1., .82, u) * 1.35; }
  else { for (int i = 0; i < 3; i++) { float s = fract(vP.w * 7.3 + float(i) * .37) * 2. - 1., g = .55 + .45 * fract(vP.w * 13.7 + float(i) * .61), e = vP.z; vec2 k = (vK - vec2(s * (.15 + e * .8), .8 - (e * 3.4 - e * e * 3.6) * g * 1.7)) * vec2(1.25, 1.); a += exp(-dot(k, k) * 46.) * (1. - .3 * float(i)); } a += .5 * exp(-ruut(vK.x * 1.5) - ruut((vK.y - .82) * 6.)) * smoothstep(.4, .0, vP.z); }
  a *= vP.y; if (!(a > .002)) discard; o = vec4(vC * a, a * .30);
}`;

/* Päevasaare kujud: samad šeiderid reaga #define PAEV (vt mootor-sheiderid.js) */
for (const n of ['maafx', 'maavalgus', 'kuma', 'lint', 'osake', 'ilm', 'voru']) { V['p_' + n] = SH.paevane(V[n]); F['p_' + n] = SH.paevane(F[n]); }

/* ================= Loogika ================= */
const hex = {}; function varv(h, vaike) { if (!h) return vaike; if (typeof h !== 'string') return h; let v = hex[h]; if (!v) { const n = parseInt(h.slice(1), 16), l = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; v = hex[h] = [l(n >> 16 & 255), l(n >> 8 & 255), l(n & 255)]; } return v; }
const LIIK = { raud: [1, .86, .66], tuli: [1, .42, .10], kylm: [.42, .78, 1], jaa: [.42, .78, 1], pikne: [.72, .80, 1], myrk: [.42, .85, .18], hing: [.62, .45, 1] };
const SERVAD = [-1, 1], KILDV = [.55, .16, .07], NEEDV = [.55, .16, 1], TYHIV = [.42, .05, .14], PUNA = [1, .17, .05], KULD = [1, .66, .24], VALGE = [1, .95, .86], HELE = [.75, .72, .66], LEEKV = [1, .55, .18], JAAV = [.45, .80, 1], MYRKV = [.40, .82, .16], HINGV = [.62, .72, 1];
const NAEL = [.42, -.20], KADU = .5;      // koju: naela koht jalgade juures (ekraanil veidi paremal ja eespool, et kangelane teda ei varjaks) ja mitu sekundit enne lahkumist tõuseb valgussammas

function loo(api) {
  const T = R.mootorTekstuurid, N = api.kv.osakesi, OS = 24, os = new Float32Array(N * OS), fx = {}; let gl, vo = {}, tx = {}, oi = 0, on0 = 0, onN = 0, viimS = null;
  const M = api.M, MF = 260, mf = new Float32Array(MF * 16), KF = 260, kf = new Float32Array(KF * 16), LF = 3600, lf = new Float32Array(LF * 12); let mn = 0, kn = 0, ln = 0, kPeeg = 0;
  function gls() { gl = api.gl; const V0 = api.osa(V, false); delete V0.voru; delete V0.tahed; delete V0.linnud; api.programmid(V0, F); vo = { maafx: api.massiiv([4, 4, 4, 4]), kuma: api.massiiv([4, 4, 4, 4]), lint: api.massiiv([4, 4, 4]), osake: api.massiiv([4, 4, 4, 4, 4, 4]), rada: api.massiiv([4, 4]) }; gl.bindVertexArray(vo.lint.v); for (let i = 0; i < 3; i++) gl.vertexAttribDivisor(i, 0); gl.bindVertexArray(vo.rada.v); for (let i = 0; i < 2; i++) gl.vertexAttribDivisor(i, 0); gl.bindVertexArray(null); for (let i = 0; i < N; i++) os[i * OS + 3] = -1e6; gl.bindBuffer(gl.ARRAY_BUFFER, vo.osake.b); gl.bufferData(gl.ARRAY_BUFFER, os, gl.DYNAMIC_DRAW); onN = 0; const a = T.osakesed(); tx.leht = api.baidid(a.N, a.N, a.o); }
  let maaB = null; const maaValgus = () => { maaB = api.massiiv([4, 4, 4, 4]); };      // šeideri maavalgus puhver
  gls(); maaValgus(); fx.taasta = () => { gls(); maaValgus(); };
  /* Võrude šeider tõlgitakse alles siis, kui seda vaja läheb: Loojasaarel ei lähe. Päevastel aladel on see päevase komplekti sees; teise saare tubades kutsub mootor seda ala avades */
  fx.tuuleks = () => { if (!api.P.tuul && !gl.isContextLost()) api.programmid({ tuul: V.tuul }, { tuul: F.tuul }); };
  fx.voruks = () => { if (!api.P.voru && !gl.isContextLost()) api.programmid({ voru: V.voru }, { voru: F.voru }); };
  /* Tähejärv ja linnuparv: šeider tõlgitakse alles ala avades (või esimesel kaadril, kui väli tekib hiljem) */
  fx.alaks = ala => { for (const n of ['tahed', 'linnud']) if (ala && ala[n] && !api.P[n] && !gl.isContextLost()) api.programmid({ [n]: V[n] }, { [n]: F[n] }); return api.P; };
  const L = T.LAHTER, VA = 16, LI = 32, aeg = () => api.aeg % 7200;

  /* ---------- Osakese sünd. f = lahter + VA (valgustatud) või LI (liidetav) ---------- */
  function osa(x, y, z, vx, vy, vz, elu, rask, tak, s0, s1, c, al, c2, f, poore, poorl, ven, maas, viiv) { const e = oi * OS; os[e] = x; os[e + 1] = y; os[e + 2] = z; os[e + 3] = aeg() + (viiv || 0); os[e + 4] = vx; os[e + 5] = vy; os[e + 6] = vz; os[e + 7] = elu; os[e + 8] = rask; os[e + 9] = tak; os[e + 10] = s0; os[e + 11] = s1; os[e + 12] = c[0]; os[e + 13] = c[1]; os[e + 14] = c[2]; os[e + 15] = al; os[e + 16] = c2[0]; os[e + 17] = c2[1]; os[e + 18] = c2[2]; os[e + 19] = maas || 0; os[e + 20] = f; os[e + 21] = poore; os[e + 22] = poorl; os[e + 23] = ven; if (onN === 0) on0 = oi; if (onN < N) onN++; oi = (oi + 1) % N; }
  const cA = [0, 0, 0], cB = [0, 0, 0], kor = (c, k, o) => { o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; return o; };
  /* Mahu piir: tarkvara ja nõrk telefon saavad vähem osakesi */
  const hulk = n => Math.max(1, Math.round(n * (api.kv.osakesi / 3500 > 1 ? 1 : .45 + .55 * api.kv.osakesi / 3500)));
  function sademed(x, y, z, n, v, c, suund, laius, tug) { n = hulk(n); for (let i = 0; i < n; i++) { const a = suund == null ? juh() * TAU : suund + (juh() - .5) * (laius || 1.6), k = v * (.35 + juh() * .9), t = vah(.26, .65); osa(x, y, z, Math.cos(a) * k, Math.sin(a) * k, vah(.2, 1) * v * .8, t, 9.8, 1.4, vah(.018, .036), .008, kor(c, 5 * (tug || 1), cA), 1, kor(c, 1.8, cB), L.sade + LI, 0, 0, .022, 1); } }
  function suitsu(x, y, z, r, n, c, elu, tous, al, kasv) { n = hulk(n); const R1 = r > 1 ? Math.pow(r, .5) : r; for (let i = 0; i < n; i++) { const a = juh() * TAU, q = Math.sqrt(juh()) * r, s = R1 * vah(.28, .5) + .06; osa(x + Math.cos(a) * q, y + Math.sin(a) * q, z + juh() * .25, Math.cos(a) * vah(.05, .5) * r, Math.sin(a) * vah(.05, .5) * r, tous * vah(.5, 1.3), elu * vah(.6, 1.2), 0, 1.2, s, s * (kasv || 2.2), c, al, c, 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.8, .8), 0, 0, i / n * .06); } }
  function leeke(x, y, z, r, n, c, elu, tous, m) { n = hulk(n); for (let i = 0; i < n; i++) { const a = juh() * TAU, q = Math.sqrt(juh()) * r, s = vah(.20, .42) * (.5 + r * .5) * (m || 1); osa(x + Math.cos(a) * q, y + Math.sin(a) * q, z + juh() * .15, Math.cos(a) * r * .5, Math.sin(a) * r * .5, tous * vah(.5, 1.4), elu * vah(.5, 1.1), -.4, 1.5, s, s * .35, kor(c, 2.6, cA), .85, [c[0] * 1.1, c[1] * .25, c[2] * .08], (juh() < .5 ? L.leek : L.leek2) + LI, vah(-.35, .35), vah(-.6, .6), 0, 0, juh() * .12); } }
  function hingi(x, y, z, r, n, c, elu, tous) { n = hulk(n); for (let i = 0; i < n; i++) { const a = juh() * TAU, q = Math.sqrt(juh()) * r; osa(x + Math.cos(a) * q, y + Math.sin(a) * q, z, vah(-.18, .18), vah(-.18, .18), tous * vah(.6, 1.3), elu * vah(.7, 1.25), 0, .5, vah(.16, .30), vah(.10, .18), kor(c, .85, cA), .62, kor(c, .35, cB), L.hing + LI, vah(-.3, .3), vah(-.35, .35), 0, 0, juh() * .25); } }
  function killud(x, y, z, r, n, c, v, rask) { n = hulk(n); for (let i = 0; i < n; i++) { const a = juh() * TAU, q = Math.sqrt(juh()) * r, k = v * vah(.3, 1); osa(x + Math.cos(a) * q, y + Math.sin(a) * q, z + juh() * .3, Math.cos(a) * k, Math.sin(a) * k, vah(.8, 2.6), vah(.45, 1.1), rask || 7, .6, vah(.05, .14), .03, c, 1, c, L.kild + VA, juh() * TAU, vah(-9, 9), 0, 1); } }
  function pritsmed(x, y, z, n, v, c, suund, al) { n = hulk(n); for (let i = 0; i < n; i++) { const a = suund == null ? juh() * TAU : suund + (juh() - .5) * 1.5, k = v * vah(.25, 1); osa(x, y, z, Math.cos(a) * k, Math.sin(a) * k, vah(.1, 1) * v * .7, vah(.35, .75), 9.8, .9, vah(.018, .05), vah(.012, .03), c, al || .95, c, L.tilk + VA, 0, 0, .010, 1); } }
  function motid(x, y, z, r, n, c, elu, tous) { n = hulk(n); for (let i = 0; i < n; i++) { const a = juh() * TAU, q = Math.sqrt(juh()) * r; osa(x + Math.cos(a) * q, y + Math.sin(a) * q, z + juh() * .4, -Math.sin(a) * .5, Math.cos(a) * .5, tous * vah(.4, 1.5), elu * vah(.6, 1.2), 0, .4, vah(.018, .042), .006, kor(c, 3., cA), 1, kor(c, 1.2, cB), L.tapp + LI, 0, 0, 0, 0, juh() * .3); } }

  /* ---------- Varud: maajäljed, kujundid, lindid, valgused ---------- */
  const varu = (n, f) => { const a = []; for (let i = 0; i < n; i++) a.push(f()); return a; };
  const maaV = varu(150, () => ({ on: 0, liik: 0, x: 0, y: 0, rx: 1, ry: 1, suund: 0, t: 0, kestus: 1, c: [1, 1, 1], tug: 1, a: 0, b: 0, g: 0, seeme: 0, id: 0, kasv: 0, hoiatus: 0, stopp: 0 })), kujuV = varu(60, () => ({ on: 0, liik: 0, x: 0, y: 0, z: 0, w: 1, h: 1, t: 0, kestus: 1, c: [1, 1, 1], tug: 1, a: 0, id: 0, seeme: 0, nihe: 0, vz: 0, pysib: 0 })), lintV = varu(48, () => ({ on: 0, liik: 0, t: 0, kestus: 1, c: [1, 1, 1], tug: 1, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0, r: 1, suund: 0, nurk: 1, w: 1, seeme: 0, kild: 0, n: 0, a: 1, e: 0, s: new Float32Array(6), vt: 0, vn: 0 })), valV = varu(30, () => ({ on: 0, x: 0, y: 0, z: 0, r: 1, c: [1, 1, 1], tug: 1, t: 0, kestus: 1, laine: 0, pysib: 0, kiir: 0 })), sabaV = varu(36, () => ({ on: 0, id: 0, loor: 0, c: [1, 1, 1], p: new Float32Array(3 * 16), n: 0, w: 8, viim: 0, kadu: 0, t: 0, kestus: 1e9 }));
  /* Omaette varud: ohu hoiatus (ohuV) ei tohi jääda vereplekkide tõttu ruumita; keeris (keerV) on kangelase ümber tõusev valguslint */
  const ohuV = varu(48, () => ({ on: 0, liik: 11, x: 0, y: 0, rx: 1, ry: 1, suund: 0, t: 0, loogini: 1, c: [1, 1, 1], r0: 0, nurk: 0, id: 0, stopp: 0, kulg: 0, hele: 0, seeme: 0, kestus: 1 })), keerV = varu(14, () => ({ on: 0, id: 0, x: 0, y: 0, z: 0, t: 0, kestus: 1, c: [1, 1, 1], tug: 1, r0: .4, r1: .3, h: 1.8, poordeid: 1.3, faas: 0, w: 14, seeme: 0 }));
  /* Võrud maas (šeider voru): 1 langenu ring, 2 tantsuring, 3 sõna ring; ku kustub, la lahvatab (−1 = ei). Liblikad: langenu uni. Kuldvõrud (traat keha ümber) on omaette, sest need kestavad kaua */
  const voruV = varu(26, () => ({ on: 0, liik: 1, id: 0, x: 0, y: 0, r: .85, siht: .85, suund: 0, t: 0, kestus: 9, p: 0, ku: -1, la: -1, e: 0, c: [1, 1, 1], seeme: 0, faas: 0, vaba: 0, kaua: 3, os: 0 })), libV = varu(12, () => ({ on: 0, x: 0, y: 0, z: .2, t: 0, kestus: 3.6, seeme: 0, suund: 0, c: [1, 1, 1], os: 0 })), kuldV = varu(16, () => ({ on: 0, id: 0, x: 0, y: 0, z: 0, r: .5, h: 1, t: 0, kuni: 0, e: 0, tuleb: 0, m: 1, seeme: 0, kestus: 1 }));
  const imebV = [];
  /* Kohad, kus vesi keeb (uppunu tuleb, aer lööb): vaht on osa veest (maapinna šeider, uKeeb), nii katavad paat, kai ja kallas selle ise. Kohad on seal, kus asi veepinnal paistab, nagu ujuvatel asjadel (z = 0) */
  const KEEB = 6, keebV = varu(KEEB, () => ({ on: 0, x: 0, y: 0, r: 1, t: 0, kestus: 1, tous: .3, saba: 0, tug: 1, seeme: 0, suund: 0, piiska: 0, piisk: 0 })), keebA = new Float32Array(KEEB * 4), keebB = new Float32Array(KEEB * 4), VAHT = [.52, .64, .76], RABA = [.17, .145, .10]; let keebN = 0;
  const veeVarv = (x, y) => { const a = api.A && api.A.ala, i = a && a.pind ? Math.floor(y) * a.w + Math.floor(x) : -1; return i >= 0 && a.pinnad[a.pind[i]] === 'rabavesi' ? RABA : VAHT; };
  function keema(x, y, r, kestus, tous, saba, tug, piiska, suund) { const q = vota(keebV); q.on = 1; q.x = x; q.y = y; q.r = r; q.t = 0; q.kestus = kestus; q.tous = tous; q.saba = saba; q.tug = tug; q.seeme = juh(); q.piiska = piiska; q.piisk = 0; q.suund = suund === undefined ? null : suund; return q; }
  /* n piiska veepinnalt: suund = kuhu poole (null: igale poole), v = hoog üles */
  function piisad(x, y, r, n, v, suund, viiv) { const C = veeVarv(x, y); for (let i = 0; i < n; i++) { const a = juh() * TAU, d = Math.sqrt(juh()) * r, b = suund === null ? juh() * TAU : suund + (juh() - .5) * 2.4, k = v * vah(.10, .42), s = vah(.014, .040); osa(x + Math.cos(a) * d, y + Math.sin(a) * d, .01, Math.cos(b) * k, Math.sin(b) * k, v * vah(.45, 1.05), 1.1, 9.8, .35, s, s * .7, C, .85, C, L.tilk + VA, 0, 0, .012, 2, (viiv || 0) * juh()); } }
  function keebSamm(dt) {
    keebN = 0; for (const q of keebV) {
      if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; continue; } const e = q.tug * pehme(q.t / q.tous) * pehme((q.kestus - q.t) / Math.min(.9, q.kestus * .5)), k = keebN++ * 4;
      keebA[k] = q.x; keebA[k + 1] = q.y; keebA[k + 2] = q.r; keebA[k + 3] = e; keebB[k] = q.t; keebB[k + 1] = q.saba; keebB[k + 2] = q.seeme; keebB[k + 3] = 0;
      if (q.piiska) { q.piisk += dt * q.piiska * e * hulk(100) / 100; const n = Math.floor(q.piisk); if (n) { q.piisk -= n; piisad(q.x, q.y, q.r * .55, n, 2.1, q.suund); } }
    }
  }
  fx.keeb = u => { if (!u.uKeebN) return; gl.uniform1i(u.uKeebN, keebN); if (keebN) { gl.uniform4fv(u.uKeeb, keebA); gl.uniform4fv(u.uKeebT, keebB); } };
  const vota = a => { let b = a[0], v = -1; for (let i = 0; i < a.length; i++) { const q = a[i]; if (!q.on) return q; const k = q.t / q.kestus; if (k > v) { v = k; b = q; } } return b; };
  const pc = (o, c) => { o.c[0] = c[0]; o.c[1] = c[1]; o.c[2] = c[2]; };
  function maha(liik, x, y, rx, ry, suund, kestus, c, tug, a, b, g) { const q = vota(maaV); q.on = 1; q.liik = liik; q.x = x; q.y = y; q.rx = rx; q.ry = ry; q.suund = suund || 0; q.t = 0; q.kestus = kestus; pc(q, c); q.tug = tug; q.a = a || 0; q.b = b || 0; q.g = g || 0; q.seeme = juh(); q.id = 0; q.kasv = 0; q.hoiatus = q.stopp = 0; return q; }
  function kuju(liik, x, y, z, w, h, kestus, c, tug, a) { const q = vota(kujuV); q.on = 1; q.liik = liik; q.x = x; q.y = y; q.z = z; q.w = w; q.h = h; q.t = 0; q.kestus = kestus; pc(q, c); q.tug = tug; q.a = a || 0; q.id = 0; q.seeme = juh(); q.nihe = .75; q.vz = q.pysib = 0; return q; }
  function lint(liik, kestus, c, tug) { const q = vota(lintV); q.on = 1; q.liik = liik; q.t = 0; q.kestus = kestus; pc(q, c); q.tug = tug; q.seeme = juh() * 9; q.n = 0; q.kild = 0; return q; }
  function valgus(x, y, z, r, c, tug, kestus) { const q = vota(valV); q.on = 1; q.x = x; q.y = y; q.z = z; q.r = r; pc(q, c); q.tug = tug; q.t = 0; q.kestus = kestus; q.laine = q.pysib = q.kiir = 0; q.kell = null; return q; }
  /* Valguslaine: valgus jookseb ringina keskelt r meetri kaugusele ja kustub. See on päris valgus (mootor.js, pakuValgus), mitte maha joonistatud ring: maapinna pilt jääb näha, asjad löövad korraks helendama ja sein peab laine kinni */
  function valguslaine(x, y, r, c, tug, kestus, viiv) { const q = valgus(x, y, .8, r, c, tug, kestus); q.laine = r; q.t = -(viiv || 0); return q; }
  /* Laine laad värvi järgi: sama värv tähendab mängus alati sama kahju liiki, nii kannab laine kaasa selle, mis temasse kuulub (0 tolm, 1 tuli, 2 härm, 3 pikne, 4 hing või mürk) */
  const laad = (h, c) => { if (h && R.KAHJU && h === R.KAHJU.pikne.varv) return 3; const r = c[0], g = c[1], b = c[2]; if (b >= r && b >= g) return r > g * 1.15 ? 4 : r < b * .75 ? 2 : 0; if (g > r) return b < g * .6 ? 4 : 0; return g < r * .4 ? 1 : 0; };

  /* Mitu meetrit saab punktist (x, y) suunas (C, S) enne seina või tühjust, kuni max: tulelaine, puhang, kiir, okkad ja leegid jäävad tuppa nagu löök ise. Kui koht ise on seinas, ei piira me midagi */
  const seinakoht = (x, y) => { const A = api.A; if (!A || !A.blokk || !A.ala.tokk) return false; const X = Math.floor(x), Y = Math.floor(y), i = Y * A.w + X; return X < 0 || Y < 0 || X >= A.w || Y >= A.h || A.blokk[i] || A.ala.tokk[i] === 4; };
  function seinani(x, y, C, S, max) {      // ruut-ruudult: tulelaine küsib seda igas kaadris iga tipu kohta
    if (x !== x || y !== y) return 0; if (seinakoht(x, y)) return max; const dx = Math.abs(C) > 1e-6 ? Math.abs(1 / C) : 1e9, dy = Math.abs(S) > 1e-6 ? Math.abs(1 / S) : 1e9, sx = C > 0 ? 1 : -1, sy = S > 0 ? 1 : -1; let X = Math.floor(x), Y = Math.floor(y), a = dx < 1e9 ? (C > 0 ? X + 1 - x : x - X) * dx : 1e9, b = dy < 1e9 ? (S > 0 ? Y + 1 - y : y - Y) * dy : 1e9;
    for (;;) { let l; if (a < b) { l = a; a += dx; X += sx; } else { l = b; b += dy; Y += sy; } if (l >= max) return max; if (seinakoht(X + .5, Y + .5)) return Math.max(0, l - .05); }
  }
  fx.seinani = seinani; fx.seinakoht = seinakoht;
  const tuppa = (x, y, a, d, v) => Math.max(0, seinani(x, y, Math.cos(a), Math.sin(a), d + v) - v);      // koht suunas a ja kaugusel d, aga vähemalt v meetrit enne seina
  const kiirePoore = (s, X, Y) => { const x = s[3] - s[0], y = s[4] - s[1]; return Math.atan2(x * Y - y * X, x * X + y * Y); };      // nurk kiire eelmise suuna ja suuna (X, Y) vahel
  const kiirePikkus = (x, y, X, Y, l) => { if (l < .01) return l; const C = X / l, S = Y / l; for (let a = 0; a < l;) { const L = a + seinani(x + C * a, y + S * a, C, S, l - a); if (L > l - .01) return l; if (seinakoht(x + C * (L + .25), y + S * (L + .25))) return L; a = L + .25; } return l; };      // pöörleva kiire pikkus muutub nurkade ja sammaste juures hüppega: pildil lõpeb ta igal hetkel seinas, mis tal ees on. Nurga riivamine alla 0,25 m ei loe: ka löök ise mõõdab oma tee 0,2 m sammuga

  /* ================= Efektide tabel (leping, jaotis 8) ================= */
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const PAASP = [.058, .043, .028], PAASO = [.34, .31, .27], paas = () => (api.paevane ? PAASP : PAASO), SULEV = [.92, .92, .90], KOIV = [.84, .79, .68];      // paetolm, valged suled, koitiiva tolm
  const TOLMV = [.26, .23, .19];      // kui veri on seadetes välja lülitatud, jääb tabamusest tolm
  const JALG = { veri: [1, [.055, .006, .005], .95, .55, .35, .55, 45], polenud: [2, [.018, .014, .012], 1, .5, .55, .12, 40], jaa: [3, [.30, .50, .62], .80, .35, .25, .85, 9], muda: [4, [.060, .042, .028], .85, .5, .4, .35, 25] };
  function jalg(l, x, y, r, t) {
    if (!JALG[l]) l = 'veri'; if (l === 'veri' && !api.sea.veri) return null;
    if (l === 'veri') r *= 1.2;      // laiali löönud plekk (šeideri pritse) täidab nelinurgast vähem
    if (l === 'polenud') { if (api.kaldaAt(x, y) > .15) { suitsu(x, y, .05, r * .8, 5 + r * 4, [.42, .46, .50], 1.3, .9, .34, 2.6); return null; } valgus(x, y, .30, 1.7 + r * 1.5, [1, .40, .11], 1.15, 5); r *= 1.35; }      // vees kustub leek auruks; maas hõõgub koht veel mõne hetke
    const j = JALG[l], q = maha(j[0], x, y, r, r, juh() * TAU, t || j[6], j[1], j[2], j[3], j[4], j[5]); q.kasv = l === 'polenud' ? .02 : l === 'jaa' ? .25 : .10; return q;
  }
  /* Ohu hoiatus: f.t on aeg löögini. Pärast lööki hajub märk JARG sekundiga, katkestatud löögi oma (stopp) veel kiiremini */
  const VIHUV = [1, .80, .42], KULDL = [1.5, 1.02, .34], KULLAV = [1, .60, .15], UNEV = [.62, .78, 1];      // langenu kuld ja une valgus
  function voru(liik, x, y, r, c, id) { const q = vota(voruV); q.on = 1; q.liik = liik; q.id = id || 0; q.x = q.sx = x; q.y = q.sy = y; q.r = q.siht = r; q.suund = 0; q.t = q.p = q.e = q.faas = q.vaba = 0; q.kestus = 1e9; q.ku = q.la = -1; q.kaua = 3; pc(q, c); q.seeme = juh(); return q; }
  const leiaVoru = (liik, id) => { for (const q of voruV) if (q.on && q.liik === liik && q.id === id && q.ku < 0 && q.la < 0) return q; return null; };
  function kuldne(id) { for (const q of kuldV) if (q.on && q.id === id) return q; const o = api.vis.get(id); if (!o) return null; const q = vota(kuldV); q.on = 1; q.id = id; q.x = o.x; q.y = o.y; q.z = o.z; q.r = .30 + .55 * o.r * o.m; q.h = .92 * o.m; q.m = o.m; q.t = q.e = q.tuleb = q.kuni = 0; q.seeme = juh(); return q; }
  const JARG = .20, KATK = .13, AAR = .5;
  function hoiatus(liik, f, x, y, rx, ry, suund, r0, nurk) { const q = vota(ohuV); q.on = 1; q.liik = liik; q.x = x; q.y = y; q.rx = rx + AAR; q.ry = ry + AAR; q.suund = suund; q.t = q.kulg = q.hele = q.stopp = 0; q.loogini = Math.max(.05, num(f.t, .8)); q.kestus = q.loogini + JARG; pc(q, varv(f.varv, PUNA)); q.r0 = r0; q.nurk = nurk; q.id = f.id || 0; q.seeme = juh(); }
  /* Keeris: n valguslinti tõuseb ümber olendi o; r0 → r1 raadius, h kõrgus, w laius pikslites */
  function keeris(o, c, n, r0, r1, h, kestus, w, tug) { const a = juh() * TAU; for (let i = 0; i < n; i++) { const q = vota(keerV); q.on = 1; q.id = o.id; q.x = o.x; q.y = o.y; q.z = 0; q.t = -i * .07; q.kestus = kestus * (1 + i * .07); pc(q, c); q.tug = tug; q.r0 = r0; q.r1 = r1; q.h = h * (1 - i * .08); q.poordeid = 1.25; q.faas = a + i / n * TAU; q.w = w; q.seeme = juh() * 9; } }
  /* Madal tolm, mis veereb ringi äärest välja ja jääb tuppa: n pahvakut, al = tihedus, m = suurus lõpus */
  function tolmuring(x, y, r, n, al, m) { n = hulk(n); const P0 = paas(); if (api.paevane) al = Math.min(.8, al * 1.35); for (let i = 0; i < n; i++) { const a = (i + juh() * .8) / n * TAU, C = Math.cos(a), D = Math.sin(a), d = tuppa(x, y, a, r * vah(.35, .60), .25), v = Math.min(r * .9, Math.max(0, seinani(x, y, C, D, r) - d) * 1.6) * vah(.7, 1.1); osa(x + C * d, y + D * d, .05, C * v, D * v, vah(.10, .45), vah(.45, .80), .5, 2.4, .12, m * vah(1, 1.5), P0, al, P0, 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.8, .8), 0, 0); } }
  /* Efekti koht: sündmuse x ja y või olend id; kui kumbagi ei ole, jääb efekt ära */
  const kohal = f => { const o = api.vis.get(f.id), x = num(f.x, o ? o.x : NaN), y = num(f.y, o ? o.y : NaN); return x === x && y === y ? Object.assign({}, f, { x, y }) : null; };
  const FX = {
    kaar(f) {
      const c = varv(f.varv, HELE), r = num(f.r, 1.8), n = piira(num(f.nurk, 1.9), .3, TAU), s = num(f.suund, 0), hoog = r >= 4.2 && n < 1.8, t = num(f.t, .30), q = lint(hoog ? 10 : 0, hoog ? t * 1.7 : t * 1.25, c, 1);      // pikk kitsas kaar ei ole tera, vaid puhang: jutid lendavad lööjast eemale
      q.x = f.x; q.y = f.y; q.z = num(f.z, .95); q.r = r; q.suund = s; q.nurk = n; q.w = f.vastu ? -1 : 1; if (!api.naebKoht(f.x, f.y, viimS && viimS.me)) q.tug = .12; if (r > 1.2) valgus(f.x + Math.cos(s) * r * .6, f.y + Math.sin(s) * r * .6, 1, r * 1.5, c, .35, .22);
      if (hoog) for (let i = 0, m = hulk(10 + r * 3); i < m; i++) { const a = s + vah(-.5, .5) * n * .94, d = vah(.3, .3 + r * .35), v = (r - d) * vah(2.6, 4.2), k = vah(-.12, .12), z = vah(.1, 1.5), e = vah(.30, .62); osa(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, z, Math.cos(a + k) * v, Math.sin(a + k) * v, vah(-.2, .5), e, 0, 2.7, vah(.03, .05), .016, kor(c, .8, cA), .20, kor(c, .5, cB), L.tapp + VA, 0, 0, .045, 0, juh() * .12); if (i % 4 === 0) osa(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, .08, Math.cos(a) * v * .72, Math.sin(a) * v * .72, vah(.1, .5), vah(.5, .9), .3, 2.6, .12, vah(.32, .50), [c[0] * .42, c[1] * .42, c[2] * .42], .24, [c[0] * .36, c[1] * .36, c[2] * .36], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-1, 1), 0, 0); }
    },
    torge(f) {      // oda torge: kitsas hele joon jookseb käest otsani ja kustub käe poolt
      const c = varv(f.varv, HELE), r = num(f.r, 3.5), s = num(f.suund, 0), q = lint(11, num(f.t, .26), c, 1); q.x = f.x; q.y = f.y; q.z = num(f.z, .98); q.r = r; q.suund = s; q.w = num(f.w, 1); if (!api.naebKoht(f.x, f.y, viimS && viimS.me)) q.tug = .12; valgus(f.x + Math.cos(s) * r * .75, f.y + Math.sin(s) * r * .75, 1, r, c, .3, .18);
    },
    laine(f) {      // löögi laine on valgus, mis jookseb üle maa (valguslaine); maas liigub kaasas ainult see, mida ta kannab: tolm, leek, härm, säde või loor. valgus: 1 = ainult valgus, midagi kaasa ei lenda (pidulik hetk)
      const c = varv(f.varv, KULD), r = num(f.r, 2), t = num(f.t, .45), l = laad(f.varv, c), k = piira(r / 2.4, .55, 1.25), kest = Math.max(.44, t * 1.45); valguslaine(f.x, f.y, r * 1.04, c, (l === 1 ? 2.6 : 2.1) * k, kest).kiir = 1; if (f.valgus) return; maha(10, f.x, f.y, r * 1.08, r * 1.08, 0, kest, c, 1, piira(r / 3, .55, 1.2), l); if (r <= .8) return;
      const n = hulk(l ? 4 + r * 3 : 6 + r * 5), v = r * .80 * (l ? 2 : 2.4); for (let i = 0; i < n; i++) { const a = (i + juh() * .8) / n * TAU, C = Math.cos(a), S = Math.sin(a), x = f.x + C * r * .25, y = f.y + S * r * .25, h = vah(.75, 1.1) * v;
        if (l === 1) osa(x, y, .08, C * h, S * h, vah(.4, 1.4), vah(.3, .6), -.3, 1.9, .026, .007, kor(c, 3.4, cA), 1, kor(c, 1, cB), L.tapp + LI, 0, 0, .010, 0, juh() * .05); else if (l === 3) osa(x, y, .10, C * h * 1.3, S * h * 1.3, vah(.3, 1.6), vah(.16, .34), 6, 2, .022, .006, kor(c, 4, cA), 1, kor(c, 1.6, cB), L.sade + LI, 0, 0, .022, 1);
        else if (l === 2 || l === 4) { osa(x, y, .10, C * h, S * h, vah(.1, .5), vah(.45, .85), 0, 2.2, .10, .30, l === 2 ? [.52, .62, .70] : [c[0] * .3, c[1] * .3, c[2] * .3], .20, l === 2 ? [.45, .55, .62] : [c[0] * .2, c[1] * .2, c[2] * .2], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.8, .8), 0, 0); if (i & 1) osa(x, y, .15, C * h * .9, S * h * .9, vah(.2, .9), vah(.4, .8), 0, 1.8, .024, .006, kor(c, 2.4, cA), .9, kor(c, 1, cB), L.tapp + LI, 0, 0, 0, 0); }
        else osa(x, y, .06, C * h, S * h, vah(.1, .6), vah(.42, .8), .5, 2.4, .12, vah(.34, .52), [.32, .28, .23], .30, [.30, .27, .23], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.9, .9), 0, 0); } },
    sade(f) { const n = num(f.n, 8), v = num(f.v, 3), c = varv(f.varv, KULD); sademed(f.x, f.y, num(f.z, 1), n, v, c, f.suund, 1.8); valgus(f.x, f.y, num(f.z, 1), 1.6 + n * .06, c, .6, .14); },
    veri(f) { if (!api.sea.veri) { suitsu(f.x, f.y, num(f.z, 1) - .1, .18, Math.min(6, 2 + num(f.n, 8) * .25), TOLMV, .45, .15, .5, 2.2); return; } const n = num(f.n, 8), c = varv(f.varv, [.075, .008, .007]), s = f.suund; pritsmed(f.x, f.y, num(f.z, 1), n * 1.3, 2.6, c, s, .95); suitsu(f.x, f.y, num(f.z, 1) - .1, .16, Math.min(5, 2 + n * .2), c, .42, .1, .55, 2); const k = num(s, juh() * TAU), d = vah(.3, .8); if (n >= 4) jalg('veri', f.x + Math.cos(k) * d, f.y + Math.sin(k) * d, piira(.22 + n * .02, .25, .8)); },
    leek(f) {      // plahvatus on üks rulluv leegipilv (kuju 14), suurel ka paar väiksemat pahvakut serval; tükkideks laguneb alles suits
      const r = num(f.r, .8), c = varv(f.varv, LEEKV), z = num(f.z, .2), W = .42 + r * 1.12, t = .46 + .14 * Math.min(r, 2.4); let X = f.x, Y = f.y, sein = 0; for (let i = 0; i < 8; i++) { const C = Math.cos(i / 8 * TAU), S = Math.sin(i / 8 * TAU), l = seinani(f.x, f.y, C, S, W * 1.2), k = Math.max(0, W * .55 - l) * .25; if (l < W * 1.2) sein = 10; X -= C * k; Y -= S * k; } if (seinakoht(X, Y)) { X = f.x; Y = f.y; }      // seina ääres paisub pilv toa poole, muidu jääks pool sellest müüri sisse; sein (10): šeider hajutab pilve enne seina, lagedal seda ei arvutata
      const q = kuju(14, X, Y, z * .4 + W * .30, W, W, t, c, 1, piira(r * .9, .35, 1) + sein); q.nihe = 1.1; if (r < .7) { q.t = t * .10; q.tug = .85; }      // väike leek on osa suuremast tulest: ilma oma valge välgatuseta
      if (r > .9) { const a0 = juh() * TAU, n = r > 2.4 ? 4 : 2; for (let i = 0; i < n; i++) { const a = a0 + (i + vah(-.25, .25)) / n * TAU, d = tuppa(f.x, f.y, a, r * vah(.40, .58), .3), w = W * vah(.42, .54), p = kuju(14, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, z * .3 + w * .35, w, w, t * vah(.75, .95), c, .9, .6 + sein); p.nihe = .9; p.t = p.kestus * .16; } }
      sademed(f.x, f.y, z + .1, 7 + r * 6, 3 + r * 1.1, c); motid(f.x, f.y, z, r * .7, 7 + r * 6, c, 1.1, 1.8); if (r > .7) suitsu(f.x, f.y, z + .4 + r * .2, r * .6, 2 + r * 2.4, [.10, .090, .084], 1.5, 1.1, .36, 2.4); valgus(f.x, f.y, z + .6, 2.5 + r * 2.2, c, 1.9, .55);
    },
    suits(f) { const r = num(f.r, .5); suitsu(f.x, f.y, num(f.z, .4), r, 6 + r * 6, varv(f.varv, [.20, .19, .18]), 1.5, .8, .62, 2.5); },
    /* Vesi keeb parda taga: uppunu tuleb. r raadius, t kestus, l kui pikalt veab vool vahtu −y poole (paat sõidab), suund = kuhu piisad lendavad */
    keeb(f) { keema(num(f.x, 0), num(f.y, 0), num(f.r, .9), num(f.t, 1.6), .45, num(f.l, 0), 1, 26 * num(f.r, .9), f.suund); },
    /* Aerulaba jälg: väike keeris ja paar tilka */
    aerujalg(f) { keema(num(f.x, 0), num(f.y, 0), num(f.r, .45), num(f.t, 1.3), .14, num(f.l, 0), .72, 0); piisad(num(f.x, 0), num(f.y, 0), .12, hulk(5), 1.3, null); },
    /* Keegi tuleb veest välja: piiskade kroon, veetolm ja vahulaik */
    sulps(f) { const x = num(f.x, 0), y = num(f.y, 0), r = num(f.r, .8), s = f.suund === undefined ? null : f.suund; keema(x, y, r * 1.15, 1.7, .10, num(f.l, 0), 1, 0); piisad(x, y, r * .30, hulk(16 + 22 * r), 4.1, s, .10); piisad(x, y, r * .55, hulk(10 + 12 * r), 2.4, s, .22); suitsu(x + (s === null ? 0 : Math.cos(s) * r * .3), y + (s === null ? 0 : Math.sin(s) * r * .3), .1, r * .42, 5, veeVarv(x, y), .5, 1.0, .15, 2.0); },
    plahvatus(f) { const r = num(f.r, 2); FX.laine({ x: f.x, y: f.y, r: r, t: .34, varv: f.varv }); for (let i = 0; i < 3; i++) { const a = vah(0, TAU), d = r * vah(.1, .4); suitsu(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, .5, .45, 7, [.62, .55, .42], .75, .4, .7, 1.8 + r * .4); } sademed(f.x, f.y, .7, 10, 3.4, varv(f.varv, KULD), undefined, 1.8); },      // kott läheb lõhki: jahupilv ja valguse ring
    taispuhub(f) { suitsu(f.x, f.y, .5, .5, 9, [.52, .44, .30], .7, .35, .6, 1.8); },
    tolm(f) { const r = num(f.r, .5), c = varv(f.varv, [.30, .25, .19]); suitsu(f.x, f.y, num(f.z, .1), r, 5 + r * 7, c, .85, .45, .5, 2.6); },
    hing(f) {      // vaimud tõusevad rahulikult: üks suurem loor keskel, laiemas ringis veel mõni; nende vahel ainult üksikud kübemed
      const r = num(f.r, .5), c = varv(f.varv, HINGV), z = num(f.z, .3), n = r > .9 ? Math.min(6, 2 + Math.round(r * 1.6)) : 1, a0 = juh() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, d = n > 1 ? tuppa(f.x, f.y, a, r * vah(.45, .8), .3) : 0, k = n > 1 ? vah(.78, 1.05) : .85 + r * .35, q = kuju(7, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, z - .35, .46 * k, 1.75 * k, vah(1.3, 1.7), c, n > 1 ? .72 : .95); q.vz = vah(.45, .65); q.pysib = .2; if (i) q.t = -i * .05; }
      motid(f.x, f.y, z, r * .7, 6 + r * 6, c, 1.4, 1.0); valgus(f.x, f.y, z + .5, 2.2 + r * .8, c, .8, 1.1);
    },
    jaa(f) {      // kristallid sööstavad maast välja: keskel suuremad, servas väikesed ja rohkem kaldu; ümber härmatis ja külm aur
      const r = num(f.r, 1), n = num(f.n, 10), c = varv(f.varv, [.46, .72, .92]), m = Math.min(11, 3 + Math.round(n * .45)); killud(f.x, f.y, .15, r * .5, n * .8, [c[0] * .9, c[1] * .95, c[2]], 1.6 + r, 7); suitsu(f.x, f.y, .06, r * .8, 3 + r * 3, [.50, .62, .72], 1.1, .22, .26, 2.4); motid(f.x, f.y, .1, r * .6, 3 + r * 3, JAAV, .7, 1.1);
      const j = r > .75 || juh() < .4 ? jalg('jaa', f.x, f.y, r > .75 ? r * .9 : r * 1.6) : null; if (j) { j.a = 1.15; j.b = .60; if (r <= .75) j.tug *= .8; }      // ebaühtlane serv; mitu väikest lähestikku (Hallahoog) sulavad üheks härmatiseks, mitte ringideks
      for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - 1) : 0, a = i * 2.39996 + juh() * .7, q = tuppa(f.x, f.y, a, Math.sqrt(u) * r * .72, .12), l = lint(6, vah(.75, 1.15), c, 1), h = (.34 + r * .30) * (1.15 - u * .62) * vah(.8, 1.15), k = (.10 + .42 * u) * h; l.x = f.x + Math.cos(a) * q; l.y = f.y + Math.sin(a) * q; l.z = -.02; l.x2 = l.x + Math.cos(a) * k; l.y2 = l.y + Math.sin(a) * k; l.z2 = h; l.w = (6 + 9 * Math.min(1, h)) * vah(.8, 1.15); l.kild = 1; l.t = -u * .05; } valgus(f.x, f.y, .6, 2 + r * 1.5, JAAV, 1., .35);
    },
    valk(f) {
      const c = varv(f.varv, LIIK.pikne), q = lint(2, num(f.t, .24) * 1.25, c, 1); q.x = f.x; q.y = f.y; q.z = num(f.z, 1); q.x2 = num(f.x2, f.x); q.y2 = num(f.y2, f.y); q.z2 = num(f.z2, f.z2 === 0 ? 0 : 1); q.w = num(f.w, 1) > 3 ? 1.4 : 1; const s = kuju(15, q.x2, q.y2, Math.max(.12, q.z2), .62, .62, .20, c, 1); s.nihe = 1.2;
      valgus(q.x2, q.y2, Math.max(.5, q.z2), 4.2, c, 2.6, .24); sademed(q.x2, q.y2, Math.max(.15, q.z2), 8, 3.4, c); if (q.z > 3) { jalg('polenud', q.x2, q.y2, .5); valgus(sega(q.x2, q.x, .25), sega(q.y2, q.y, .25), 2.2, 6.5, c, 1.3, .16); }
    },
    kiir(f) {      // kestev kiir (Eluimu, bosside kiir) tuleb jupikaupa: uus jupp pikendab sama kiirt ja otsad libisevad uude kohta, muidu kiir vilguks
      const c = varv(f.varv, [1, .35, .18]), x = f.x, y = f.y, z = num(f.z, 1), X = num(f.x2, x) - x, Y = num(f.y2, y) - y, l = Math.hypot(X, Y) || 1, k = kiirePikkus(x, y, X, Y, l) / l, x2 = x + X * k, y2 = y + Y * k, z2 = sega(z, num(f.z2, 1), k), w = piira(num(f.w, .3), .08, 3), t = num(f.t, .25); let q = null; for (const o of lintV) if (o.on && o.liik === 3 && o.w === w && Math.hypot(o.s[0] - x, o.s[1] - y) < 1.6 && (Math.hypot(o.s[3] - x2, o.s[4] - y2) < 2.6 || (Math.abs(kiirePoore(o.s, X, Y)) < .2 && Math.hypot(o.s[0] - x, o.s[1] - y) < .3))) { q = o; break; }      // k: Päikesekild ütleb ainult kiire pikkuse, sein võib olla ees
      if (q) { const d = q.t - q.vt, a = kiirePoore(q.s, X, Y); q.vn = d > .03 && Math.abs(a) < .4 ? a / d : 0; q.vt = q.t; q.kestus = q.t + t + .10; }      // vn: kui kiiresti kiir pöörleb. Pöörlev kiir (Vana Päike) ei tohi pildil lööva kiire kohast maha jääda
      else { q = lint(3, t + .06, c, 1); q.vt = q.vn = 0; q.x = x; q.y = y; q.z = z; q.x2 = x2; q.y2 = y2; q.z2 = z2; q.w = w; } const s = q.s; s[0] = x; s[1] = y; s[2] = z; s[3] = x2; s[4] = y2; s[5] = z2; if (juh() < .6) sademed(x2, y2, z2, 3, 2, c);
    },
    sammas(f) { const c = varv(f.varv, KULD), h = num(f.h, 3), t = num(f.t, 1); kuju(3, f.x, f.y, 0, .42 + h * .09, h, t, c, 1.1); valguslaine(f.x, f.y, 1.5 + h * .22, c, 1.7, Math.max(.6, t * .8)); motid(f.x, f.y, .1, .45, 10 + h * 4, c, .9, 1.9); valgus(f.x, f.y, 1, 3 + h * .6, c, 1.5, t); },
    ring(f) { const r = num(f.r, 1); hoiatus(11, f, f.x, f.y, r, r, 0, num(f.r0, 0), 0); },
    koonus(f) { const r = num(f.r, 2); hoiatus(12, f, f.x, f.y, r, r, num(f.suund, 0), 0, num(f.nurk, 1.2)); },
    riba(f) { const l = num(f.l, 4), s = num(f.suund, 0); hoiatus(13, f, f.x + Math.cos(s) * l / 2, f.y + Math.sin(s) * l / 2, l / 2, num(f.w, 1) / 2, s, 0, 0); },
    stopp(f) { for (const q of ohuV) if (q.on && !q.stopp && q.id === f.id) { q.stopp = Math.max(q.t, 1e-4); q.kestus = q.stopp + KATK; } },
    juured(f) {
      const r = num(f.r, 1.2), t = num(f.t, 1.4), c = varv(f.varv, [.150, .098, .058]), n = Math.min(13, 5 + Math.round(r * 3)); maha(19, f.x, f.y, r * 1.2, r * 1.2, juh() * TAU, t, [.12, .08, .05], .9).kasv = .12;
      for (let i = 0; i < n; i++) { const a = (i + vah(-.3, .3)) * 2.39996, u = (i + .5) / n, d = tuppa(f.x, f.y, a, r * (.22 + .72 * Math.sqrt(u)), .1), q = lint(5, t * vah(.85, 1), c, 1); q.x = f.x + Math.cos(a) * d; q.y = f.y + Math.sin(a) * d; q.z = 0; q.suund = a + Math.PI + vah(-.7, .7); q.r = vah(.75, 1.25) * Math.min(1.35, .7 + r * .35); q.w = vah(7.5, 11.5); q.nurk = vah(-.75, .75); q.t = -u * .07; }
      suitsu(f.x, f.y, .05, r * .8, 6 + r * 4, [.20, .15, .10], .7, .5, .50, 2); killud(f.x, f.y, .1, r * .7, 6 + r * 3, [.10, .07, .045], 1.4, 9);
    },
    kilp(f) { for (const q of kujuV) if (q.on && q.liik === 4 && q.id === f.id) { q.kestus = q.t + num(f.t, 1.2); pc(q, varv(f.varv, [.5, .75, 1])); return; } const o = api.vis.get(f.id), q = kuju(4, o ? o.x : num(f.x, 0), o ? o.y : num(f.y, 0), 0, .78, 2.15, num(f.t, 1.2), varv(f.varv, [.5, .75, 1]), 1); q.id = f.id; q.nihe = 1; },
    jalg(f) { for (const q of sabaV) if (q.on && q.id === f.id) { pc(q, varv(f.varv, KULD)); q.kestus = f.t ? q.t + f.t : 1e9; if (f.loor) { q.loor = f.loor; q.w = num(f.w, 9); } return; } const q = vota(sabaV); q.on = 1; q.id = f.id; pc(q, varv(f.varv, KULD)); q.n = 0; q.w = num(f.w, 9); q.kadu = 0; q.t = 0; q.kestus = f.t || 1e9; q.viim = 0; q.loor = f.loor || 0; },
    udu(f) { const r = num(f.r, 1.5), vesine = !f.varv && viimS && viimS.alad && viimS.alad.some(q => q.k === 'udu' && Math.abs(q.x - f.x) + Math.abs(q.y - f.y) < .1), c = vesine ? [.36, .42, .48] : varv(f.varv, [.24, .38, .12]), t = num(f.t, 1.6), n = 5 + r * 5; suitsu(f.x, f.y, .12, r * .85, n * .7, c, Math.min(3, t * 1.15), .16, .40, 2.1); suitsu(f.x, f.y, .35, r * .55, n * .4, [c[0] * 1.25, c[1] * 1.25, c[2] * 1.25], Math.min(3, t), .42, .30, 2.5); motid(f.x, f.y, .1, r * .8, 4 + r * 2, [c[0] * 1.6, c[1] * 1.6, c[2] * 1.4], 1, .5); },
    plekk(f) { jalg(f.l || 'veri', f.x, f.y, num(f.r, .6), f.t); },
    /* Päevasaar. Langenu ring: argeb täidab selle f.t sekundiga, uinub kustutab, touseb lahvatab. Kes sündmust ei saanud (liitus hiljem), näeb ringi ikka: vorud() loeb ka olendi välja argeb */
    argeb(f) { const o = api.vis.get(f.id), q = leiaVoru(1, f.id) || voru(1, o ? o.x : num(f.x, 0), o ? o.y : num(f.y, 0), .80 * (o ? piira(o.m * Math.sqrt(o.r / .35), .85, 2.4) : 1), KULLAV, f.id); q.kaua = Math.max(.2, num(f.t, 3)); q.t = q.vaba = 0; },
    uinub(f) {
      const o = api.vis.get(f.id), x = o ? o.x : num(f.x, 0), y = o ? o.y : num(f.y, 0); const q = leiaVoru(1, f.id); if (q) q.ku = 0;      // kes langes kohe varju, sellel ringi ei olnudki: siis on ainult liblikas
      const s = api.suu ? api.suu(f.id) : null, l = vota(libV); l.on = 1; l.x = s ? s[0] : x; l.y = s ? s[1] : y; l.z = s ? s[2] : .22; l.t = 0; l.kestus = vah(3.3, 4.1); l.seeme = juh(); l.suund = juh() < .5 ? 1 : -1; l.os = 0; pc(l, UNEV);
      for (let i = 0, n = hulk(7); i < n; i++) { const a = juh() * TAU, d = vah(.15, .6); osa(x + Math.cos(a) * d, y + Math.sin(a) * d, vah(.05, .25), vah(-.06, .06), vah(-.06, .06), vah(.10, .30), vah(1.2, 2.2), 0, .3, vah(.020, .032), .008, kor(UNEV, 1.5, cA), .55, kor(UNEV, .6, cB), L.tapp + LI, 0, 0, 0, 0, juh() * .5); } valgus(x, y, .6, 1.9, UNEV, .30, 1.3);
    },
    touseb(f) {
      const o = api.vis.get(f.id), x = o ? o.x : num(f.x, 0), y = o ? o.y : num(f.y, 0); let q = leiaVoru(1, f.id); if (!q) { q = voru(1, x, y, .80, KULLAV, f.id); q.e = 1; } q.p = 1; q.la = 0; q.ku = -1; valguslaine(x, y, 2.1, KULLAV, 1.5, .62); valgus(x, y, .7, 2.6, KULLAV, 1.1, .5);
      for (let i = 0, n = hulk(16); i < n; i++) { const a = (i + juh()) / n * TAU, C = Math.cos(a), S = Math.sin(a), d = q.r * vah(.85, 1.05); osa(x + C * d, y + S * d, vah(.03, .10), C * vah(.2, .9), S * vah(.2, .9), vah(.7, 2.0), vah(.45, .9), -.2, 1.3, vah(.022, .036), .006, kor(KULLAV, 3, cA), 1, kor(KULLAV, 1.1, cB), L.tapp + LI, 0, 0, .008, 0, juh() * .08); }
    },
    /* Pillimehe kott tõmbab hinge: kuldne tolm tuleb ümberringi koti poole kokku, lähedal kiiremini */
    hingab(f) { imebV.push({ id: f.id, x: num(f.x, 0), y: num(f.y, 0), z: num(f.z, 1.15), t: num(f.t, 3.5), n: 0 }); if (imebV.length > 4) imebV.shift(); },
    /* 7. peatükk. Kõik on madalad, pehmed ja alla sekundi: järgmise sammu hoiatus peab olema näha */
    kolmsammu(f) { if (!(f = kohal(f))) return; const r = num(f.r, 2.2); maha(10, f.x, f.y, r * 1.02, r * 1.02, 0, .52, PAASO, 1, 1, 0); tolmuring(f.x, f.y, r, 9 + r * 4, .46, .30); killud(f.x, f.y, .04, r * .4, 4, api.paevane ? [.20, .17, .13] : [.42, .39, .33], 1.2, 9); },
    kirstmaha(f) {      // raske asi pandi maha, mitte ei visatud: tolm tuleb külgedelt välja ja vajub
      if (!(f = kohal(f))) return; const x = f.x, y = f.y; maha(10, x, y, 1.9, 1.9, 0, .66, PAASO, 1, 1.1, 0); tolmuring(x, y, 1.7, 18, .52, .36); api.raputa(.16);
      for (let i = 0, n = hulk(9); i < n; i++) { const a = juh() * TAU, d = vah(.3, 1.1); osa(x + Math.cos(a) * d, y + Math.sin(a) * d, vah(.3, .9), vah(-.10, .10), vah(-.10, .10), vah(-.12, .02), vah(1.2, 2.2), 0, .3, vah(.012, .020), .008, [.70, .64, .52], .55, [.6, .55, .45], L.tapp + VA, 0, 0, 0, 0, juh() * .4); }
    },
    parv(f) {      // parv laskub: suled lendavad üles, pöörlevad ja kaovad õhku, enne kui maani jõuavad
      if (!(f = kohal(f))) return; const r = num(f.r, 1.7); tolmuring(f.x, f.y, r, 6 + r * 3, .34, .26); for (let i = 0, n = hulk(16); i < n; i++) { const a = (i + juh()) / n * TAU, C = Math.cos(a), D = Math.sin(a), d = tuppa(f.x, f.y, a, r * vah(.15, .75), .2), v = vah(.4, 1.5); osa(f.x + C * d, f.y + D * d, vah(.3, 1.2), C * v - D * .5, D * v + C * .5, vah(.6, 1.8), vah(.8, 1.35), .9, 1.7, vah(.10, .15), vah(.09, .12), SULEV, .95, SULEV, L.leht2 + VA, juh() * TAU, vah(-4.5, 4.5), 0, 0, juh() * .10); }
    },
    koitolm(f) {      // kahvatu tiivatolm hõljub nii kaua, kui ta mõjub (t), ja vajub siis
      if (!(f = kohal(f))) return; const r = num(f.r, 1.5), t = piira(num(f.t, 1), .3, 4), n = hulk(6 + r * 5 * Math.min(t, 2)); for (let i = 0; i < n; i++) { const a = juh() * TAU, d = tuppa(f.x, f.y, a, Math.sqrt(juh()) * r * .85, .2), C = Math.cos(a), D = Math.sin(a); osa(f.x + C * d, f.y + D * d, vah(.15, .9), -D * .22, C * .22, vah(-.05, .10), vah(.8, 1.25), 0, .5, vah(.22, .32), vah(.46, .66), KOIV, api.paevane ? .46 : .26, KOIV, 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.35, .35), 0, 0, Math.max(0, i / n - .4) / .6 * Math.max(0, t - .6)); }
      for (let i = 0, m = hulk(14 * Math.min(t, 2)); i < m; i++) { const a = juh() * TAU, d = tuppa(f.x, f.y, a, Math.sqrt(juh()) * r, .1); osa(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, vah(.3, 1.5), vah(-.15, .15), vah(-.15, .15), vah(-.30, -.08), vah(.8, 1.5), 0, .3, vah(.014, .024), .008, [1.5, 1.36, 1.05], .60, [.9, .8, .6], L.tapp + LI, 0, 0, 0, 0, i / m * Math.max(0, t - .5)); }
    },
    /* 8. peatükk */
    kolin(f) {      // löök vastu kulda: lühike valge läige ja paar kullahelvest, kahju peaaegu ei ole
      if (!(f = kohal(f))) return; const z = num(f.z, 1.3); valgus(f.x, f.y, z, 1.4, [1, .82, .45], .55, .16); for (let i = 0, n = hulk(5); i < n; i++) osa(f.x + vah(-.2, .2), f.y + vah(-.2, .2), z + vah(-.4, .3), vah(-1.2, 1.2), vah(-1.2, 1.2), vah(.6, 1.8), vah(.35, .6), 6, .8, vah(.018, .030), .010, KULDL, 1, [.9, .55, .14], L.tapp + LI, 0, 0, .01, 0);
    },
    pragu(f) {      // vari jõudis peale: kuldleht praguneb ja langeb helvestena maha
      if (!(f = kohal(f))) return; const z = num(f.z, 1.1); for (let i = 0, n = hulk(15); i < n; i++) { const a = juh() * TAU, C = Math.cos(a), D = Math.sin(a); osa(f.x + C * .26, f.y + D * .26, z * vah(.4, 1.6), C * vah(.2, .9), D * vah(.2, .9), vah(-.2, .7), vah(.7, 1.3), 3.4, 1.6, vah(.045, .080), vah(.035, .055), [.95, .66, .20], 1, [.62, .40, .10], L.leht2 + VA, juh() * TAU, vah(-6, 6), .01, 1, juh() * .12); } tolmuring(f.x, f.y, .5, 5, .28, .22);
    },
    tukub(f) {      // boss tukub püsti: unine sinine hingus tõuseb nii kaua, kui uni kestab
      if (!(f = kohal(f))) return; const t = num(f.t, 1.5); valgus(f.x, f.y, 1, 2.6, UNEV, .40, t); for (let i = 0, n = hulk(8 + t * 5); i < n; i++) { const a = juh() * TAU, d = vah(.1, .45); osa(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, vah(1.2, 1.8), vah(-.08, .08), vah(-.08, .08), vah(.22, .45), vah(1, 1.7), 0, .25, vah(.022, .036), .010, kor(UNEV, 1.8, cA), .75, kor(UNEV, .6, cB), L.tapp + LI, 0, 0, 0, 0, i / n * Math.max(0, t - .4)); }
    },
    koitlaheb(f) {      // ta ei lange, vaid pöördub ukse poole: soe valguslaine ja tolm jalgade juurest
      if (!(f = kohal(f))) return; valguslaine(f.x, f.y, 4.2, KULLAV, 1.3, .9); valgus(f.x, f.y, 1, 3.2, KULLAV, .8, 1.4); tolmuring(f.x, f.y, 1.1, 10, .40, .28);
    },
    latern(f) {      // latern läheb kaarega käest varna (või varnast kätte); t = 0: jälle käes
      const x2 = num(f.x2, f.x), y2 = num(f.y2, f.y), d = Math.hypot(x2 - f.x, y2 - f.y), T = piira(d / 16, .12, .45); if (d > .6) for (let i = 0; i < 7; i++) osa(f.x, f.y, 1.3, (x2 - f.x) / T, (y2 - f.y) / T, (f.t ? .9 : -.4) / T + 5 * T, T, 10, 0, .15 - i * .014, .13 - i * .013, KULDL, i ? .55 : 1, KULDL, L.tapp + LI, 0, 0, 0, 0, i * .012); valgus(x2, y2, 1.9, 5.5, KULLAV, 1.2, .5); valguslaine(x2, y2, 3.4, KULLAV, 1.1, .6, T); motid(x2, y2, 1.6, .4, 8, KULDL, .8, .5);
    },
    koputus(f) {      // kolm koputust: ukse kujuline valgus läheb iga korraga heledamaks (hoiatuse enda joonistab riba)
      const n = piira(num(f.n, 1), 1, 3), l = num(f.l, 7), w = num(f.w, 3), s = num(f.suund, 0), C = Math.cos(s), D = Math.sin(s); for (let i = -1; i < 2; i++) valgus(f.x + C * i * l * .31, f.y + D * i * l * .31, .5, w * .95, KULLAV, .22 + .30 * n, .34); for (let i = 0, m = hulk(5 * n); i < m; i++) { const u = vah(-.5, .5) * l, v = (juh() < .5 ? -.5 : .5) * w; osa(f.x + C * u - D * v, f.y + D * u + C * v, .04, 0, 0, vah(.5, 1.3), vah(.3, .6), 0, .6, vah(.020, .034), .006, KULDL, 1, KULLAV, L.tapp + LI, 0, 0, 0, 0); } api.raputa(.05 * n, f.x, f.y);
    },
    valguslaine(f) {      // valgus läheb uksest üle terve väljaku; ohtlikud vöödid joonistab hoiatus (ring aukudega)
      const r = num(f.r, 14); valgus(f.x, f.y, 1.4, 5, KULDL, 1.6, num(f.t, 1.75)); for (let i = 0; i < 3; i++) valguslaine(f.x, f.y, r, KULLAV, .8, num(f.t, 1.75), i * .22);
    },
    kuldvoru(f) { const q = kuldne(f.id); if (q) { q.kuni = Math.max(q.kuni, q.t + num(f.t, 4)); if (q.e < .2) q.tuleb = 0; } },
    tantsuring(f) {      // sama ringi uus sündmus (raadius kahaneb) ei tee teist ringi: olemasolev läheb sujuvalt uude mõõtu
      let q = null; for (const o of voruV) if (o.on && o.liik === 2 && o.ku < 0 && Math.hypot(o.x - f.x, o.y - f.y) < Math.max(1.5, o.r * .6)) q = o; const r = Math.max(.6, num(f.r, 3)), t = num(f.t, .6); if (!q) { q = voru(2, f.x, f.y, r, KULLAV, num(f.id, 0)); q.r = r; } q.siht = r; q.sx = f.x; q.sy = f.y; q.kestus = q.t + t; if (f.varv) pc(q, varv(f.varv));
    },
    sihik(f) { hoiatus(16, { t: .42, varv: f.varv || [1, .82, .5] }, f.x, f.y, .25, .25, 0, 0, 0); }
  };
  fx.liigid = Object.keys(FX);

  /* Surm liigi järgi: s = suuruse kordaja. Keha jääb maha ja hajub hiljem ise (olendid); siin on hetk, mil elu lahkub. SURMT on üksikute vastaste oma viis */
  const KULDH = [1, .74, .40], tolmu = (e, s, c, al) => suitsu(e.x, e.y, .10, .42 * s, 6 * s, c, 1.05, .22, al || .42, 2.7);
  const hingus = (e, s, c, tug, vz) => { const q = kuju(7, e.x, e.y, .25, .26 * s, 1.15 * s, 1.35, c, tug); q.vz = vz || .85; hingi(e.x, e.y, .3, .26 * s, 5 * s, c, 1.25, 1.2); valgus(e.x, e.y, .8, 2.4 * s, c, .75, 1); };
  const SURM = {
    koolnu(e, s) { tolmu(e, s, [.21, .185, .15]); suitsu(e.x, e.y, .7, .22 * s, 4 * s, [.24, .21, .17], .7, .35, .34, 2.2); hingus(e, s, [.40, .58, 1], .80); },
    loom(e, s) { if (!api.sea.veri) { suitsu(e.x, e.y, .3, .35 * s, 7 * s, TOLMV, .8, .3, .5, 2.4); return; } pritsmed(e.x, e.y, .5, 9 * s, 2.3, [.075, .008, .007]); jalg('veri', e.x, e.y, .62 * s); tolmu(e, s * .8, [.22, .185, .14], .26); },
    olend(e, s) { suitsu(e.x, e.y, .35, .38 * s, 7 * s, [.10, .135, .12], 1.25, .45, .42, 2.5); hingus(e, s, [.30, .95, .66], .50, .6); motid(e.x, e.y, .3, .34 * s, 9 * s, [.40, .95, .70], 1.2, 1); },
    raud(e, s) { sademed(e.x, e.y, .8, 17 * s, 4.4, LEEKV); killud(e.x, e.y, .6, .25, 8 * s, [.12, .115, .12], 2.6, 9); suitsu(e.x, e.y, .5, .3 * s, 6 * s, [.085, .078, .078], 1.5, 1, .46, 2.6); valgus(e.x, e.y, .7, 3 * s, LEEKV, 1.5, .7); motid(e.x, e.y, .2, .3 * s, 8 * s, [1, .42, .10], 1.3, .9); },
    nimetu(e, s) { suitsu(e.x, e.y, .5, .30 * s, 6 * s, [.035, .035, .045], 1.3, .55, .50, 2.6); hingi(e.x, e.y, .2, .32 * s, 9 * s, [.80, .84, .95], 1.3, 1.35); valgus(e.x, e.y, .9, 2.6 * s, [.72, .80, 1], .7, .9); }
  };
  const SURMT = {
    mudakoll(e, s) { jalg('muda', e.x, e.y, 1.25 * s, 14); pritsmed(e.x, e.y, .7, 20 * s, 3, [.055, .038, .024]); suitsu(e.x, e.y, .2, .55 * s, 7 * s, [.12, .10, .075], 1, .3, .4, 2.3); },
    nakk(e, s) { pritsmed(e.x, e.y, .8, 18 * s, 2.8, [.24, .33, .36], null, .7); suitsu(e.x, e.y, .3, .40 * s, 7 * s, [.30, .40, .43], 1.3, .4, .30, 2.6); hingus(e, s, [.36, .78, .95], .55, .7); },
    virvatuli(e, s) { valguslaine(e.x, e.y, 2.4 * s, [.45, .80, 1], 1.7, .65); motid(e.x, e.y, .7, .22, 16 * s, [.45, .80, 1], 1.1, .8); sademed(e.x, e.y, .9, 8 * s, 2.4, [.45, .80, 1]); valgus(e.x, e.y, .9, 3, [.45, .80, 1], 1.4, .6); },
    kannukoll(e, s) { killud(e.x, e.y, .6, .35, 14 * s, [.11, .075, .045], 2.2, 8); tolmu(e, s * 1.1, [.20, .15, .10]); motid(e.x, e.y, .3, .4 * s, 7 * s, [.62, .90, .30], 1.4, .8); for (let i = 0, n = hulk(9 * s); i < n; i++) { const a = juh() * TAU, k = vah(.4, 1.5); osa(e.x, e.y, vah(.4, 1.2), Math.cos(a) * k, Math.sin(a) * k, vah(.6, 1.8), vah(1, 1.9), 1.6, 1.3, vah(.07, .12), vah(.05, .09), [.30, .20, .05], 1, [.20, .11, .03], (juh() < .5 ? L.leht : L.leht2) + VA, juh() * TAU, vah(-3, 3), 0, 1); } },
    luupainaja(e, s) { suitsu(e.x, e.y, .5, .42 * s, 11 * s, [.030, .020, .045], 1.6, .5, .60, 2.7); hingus(e, s, [.56, .34, 1], .45, .6); },
    soekoll(e, s) { SURM.raud(e, s); jalg('polenud', e.x, e.y, .75 * s); }
  };

  /* Mängu sündmused, millel on kindel välimus */
  const veritu = l => l === 'raud' || l === 'olend' || l === 'nimetu';
  const SYND = {
    tabas(e) { const q = api.vis.get(e.siht && e.siht.id != null ? e.siht.id : e.siht), l = e.liik || 'raud', c = LIIK[l] || LIIK.raud, z = num(e.z, 1), k = e.krit ? 1.7 : 1, a = q && viimS && viimS.me ? Math.atan2(e.y - viimS.me.y, e.x - viimS.me.x) + (e.minule ? Math.PI : 0) : juh() * TAU; const s = kuju(15, e.x, e.y, z, .46 * k, .46 * k, .17 * k, c, .8 * k); s.nihe = 1.2; valgus(e.x, e.y, z, 1.6 * k, c, .8 * k, .13);
      if (l === 'raud') { if (q && q.liik && !veritu(q.liik) && !api.sea.veri) suitsu(e.x, e.y, z - .1, .16, 4 * k, TOLMV, .45, .2, .5, 2.2); else if (q && q.liik && !veritu(q.liik)) { pritsmed(e.x, e.y, z, 5 * k, 2.6, q.liik === 'koolnu' ? [.05, .025, .018] : [.085, .009, .008], a); if (e.krit) jalg('veri', e.x + Math.cos(a) * .5, e.y + Math.sin(a) * .5, .38); } else sademed(e.x, e.y, z, 6 * k, 3.4, c, a, 1.9); if (e.krit) sademed(e.x, e.y, z, 8, 4.5, KULD, a, 2.4); }
      else if (l === 'tuli') { kuju(14, e.x, e.y, z + .05, .52 * k, .52 * k, .34, LEEKV, .85, .25).nihe = 1.1; sademed(e.x, e.y, z, 4 * k, 2.6, c); motid(e.x, e.y, z - .2, .2, 3 * k, LEEKV, .7, 1.4); } else if (l === 'kylm') { killud(e.x, e.y, z, .12, 4 * k, [.55, .75, .9], 1.8, 8); suitsu(e.x, e.y, z - .1, .2, 2, [.5, .62, .72], .5, .2, .4); } else if (l === 'pikne') sademed(e.x, e.y, z, 8 * k, 4, c); else if (l === 'myrk') pritsmed(e.x, e.y, z, 5 * k, 2, [.12, .26, .05], a); else if (l === 'hing') { hingi(e.x, e.y, z - .2, .16, 2 * k, c, .8, .9); motid(e.x, e.y, z - .2, .2, 3 * k, c, .8, 1); }
      if (e.krit && !e.minule) api.raputa(.10); },
    torje(e) { sademed(e.x, e.y, num(e.z, 1.2), 9, 3.6, VALGE); const q = kuju(15, e.x, e.y, num(e.z, 1.2), .66, .66, .20, VALGE, 1); q.nihe = 1.2; valgus(e.x, e.y, 1.2, 2, VALGE, 1, .14); },
    surm(e) {
      const s = e.boss ? 2.1 : e.eliit ? 1.55 : 1, f = SURMT[e.t] || SURM[e.liik] || SURM.olend; f(e, s); if (s <= 1) return;
      // võimsam vastane: vägi vabaneb valguslainena; bossil mitu lainet ja sammas
      const c = e.boss ? KULD : KULDH, n = e.boss ? 3 : 1; for (let i = 0; i < n; i++) valguslaine(e.x, e.y, (e.boss ? 4.4 : 3.2) + i * 1.6, c, (e.boss ? 2.9 : 1.9) - i * .7, .9 + i * .2, .06 + i * .17); valgus(e.x, e.y, 1, e.boss ? 6.5 : 4, c, e.boss ? 2.2 : 1.1, .8); motid(e.x, e.y, .2, .55 * s, e.boss ? 30 : 12, c, 1.3, 1.9);
      if (e.boss) { kuju(3, e.x, e.y, 0, 1.05, 6.5, 1.3, KULD, .60); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + juh() * .8, q = kuju(7, e.x + Math.cos(a) * .7, e.y + Math.sin(a) * .7, .1, .22, 1.2, 1.7 + i * .12, HINGV, .55); q.vz = 1.1 + juh() * .7; q.t = -.10 * i; } api.raputa(.3); }
    },
    minusurm(e) { const m = viimS && viimS.me; if (!m) return; const q = kuju(7, m.x, m.y, .3, .30, 1.35, 2.2, VALGE, .65); q.vz = .75; hingi(m.x, m.y, .4, .4, 12, VALGE, 2, 1.1); tolmu(m, 1, [.24, .21, .17], .30); valguslaine(m.x, m.y, 4.2, [1, .90, .78], 1.6, 1.4); valgus(m.x, m.y, 1, 4.5, VALGE, 1.2, 1.6); },
    kukkus(e) {      // haruldane leid on mängu tippelamus: valgus sööstab maha ja jookseb lainena laiali; tavaline ainult tolmab
      const h = e.h || 0; suitsu(e.x, e.y, .05, .15, 3, [.28, .24, .19], .55, .22, .30); if (h < 1) return; const c = varv(R.HARULDUS && R.HARULDUS[h] && R.HARULDUS[h].varv, KULD);
      if (h < 3) { valgus(e.x, e.y, .5, 1.5 + h * .5, c, .45 + h * .35, .55); motid(e.x, e.y, .1, .20, 1 + h * 4, c, .8, 1); return; } const v = h - 3;
      kuju(20, e.x, e.y, 0, .62 + v * .16, 5 + v * 1.6, .85 + v * .12, c, .95 + v * .30); for (let i = 0; i <= v; i++) valguslaine(e.x, e.y, 2.5 + v * .8 + i * 1.3, c, 1.9 + v * .55 - i * .8, .80 + v * .10 + i * .18, .07 + i * .16);
      motid(e.x, e.y, .1, .34, 12 + v * 9, c, 1.2, 1.7); sademed(e.x, e.y, .12, 6 + v * 7, 2.6 + v * .5, c, null, 0, .8); valgus(e.x, e.y, .8, 3.2 + v, c, 1.4 + v * .4, 1).t = -.09; if (h >= 5) { api.raputa(.35); api.valgusta(.12); } },
    korjas(e) {      // leid läheb kangelase kätte: sädemed lendavad tema poole, mitte lihtsalt üles
      const m = viimS && viimS.me, x = num(e.x, m ? m.x : 0), y = num(e.y, m ? m.y : 0); if (!m && e.x == null) return; const h = e.ese ? e.ese.h || 0 : 0, c = e.taaler ? KULD : e.jook ? (e.jook === 'vagi' ? [.25, .5, 1] : [1, .22, .15]) : varv(R.HARULDUS && R.HARULDUS[h] && R.HARULDUS[h].varv, VALGE), X = m ? m.x : x, Y = m ? m.y : y;
      for (let i = 0, n = hulk(e.ese ? 6 + h * 3 : 5); i < n; i++) { const t = vah(.28, .50), a = juh() * TAU, q = vah(.02, .16), x0 = x + Math.cos(a) * q, y0 = y + Math.sin(a) * q; osa(x0, y0, vah(.08, .3), (X - x0) / t + Math.cos(a) * .7, (Y - y0) / t + Math.sin(a) * .7, vah(1.5, 3), t * 1.25, 1.2, .5, vah(.022, .042), .008, kor(c, 2.6, cA), .95, kor(c, 1.1, cB), L.tapp + LI, 0, 0, 0, 0, i / n * .10); }
      if (h > 1) valgus(X, Y, .9, 1.8 + h * .3, c, .35 + h * .12, .45); },
    tase() {      // pidulik, aga lühike: sammas, kaks valguslainet ja kolm kuldset linti ümber kangelase
      const m = viimS && viimS.me; if (!m) return; kuju(3, m.x, m.y, 0, 1.15, 6.5, 1.35, KULD, .95).nihe = -.6; taseAeg = aeg(); for (let i = 0; i < 2; i++) valguslaine(m.x, m.y, 4.6 + i * 1.8, KULD, 3 - i, 1.1 + i * .25, i * .2); keeris(m, KULD, 3, .74, .34, 2.5, 1.35, 20, 1); motid(m.x, m.y, .1, .8, 34, KULD, 1.5, 2.1); valgus(m.x, m.y, 1.4, 8, KULD, 2.4, 1.5); },
    ravi(e) { const m = viimS && viimS.me, k = m ? (e.n || 0) / (m.eluMax || 100) : 0; if (k < .03) return; motid(m.x, m.y, .2, .30, piira(4 + k * 20, 4, 15), [1, .27, .18], .9, 1.2); if (k > .12) { keeris(m, [1, .30, .18], 1, .42, .28, 1.6, .85, 11, .55); valgus(m.x, m.y, .8, 2.2, [1, .30, .18], .35, .6); } },
    jook(e) { const m = viimS && viimS.me; if (!m) return; const c = e.liik === 'vagi' ? [.22, .46, 1] : [1, .20, .13]; keeris(m, c, 2, .46, .26, 1.75, .85, 14, .95); motid(m.x, m.y, .2, .28, 8, c, .9, 1.3); valgus(m.x, m.y, .8, 2.6, c, .65, .7); },
    loits(e) {      // loitsu alguses koguneb kätte see, mida ta teeb: leek, säde, härm või hingus
      const o = R.oskused && R.oskused[e.osk], h = o && o.haru, c = varv(e.varv, h === 'tulepikne' ? (o.liik === 'pikne' ? LIIK.pikne : LEEKV) : h === 'vesiudu' ? JAAV : h === 'hinged' ? HINGV : null); if (!c) return; const s = num(e.suund, 0), x = e.x + Math.cos(s) * .45, y = e.y + Math.sin(s) * .45, l = o && o.liik, g = kuju(2, x, y, 1.15, .52, .52, .36, c, .75, .35); g.nihe = 1.1; g.pysib = .08;
      if (l === 'tuli') kuju(14, x, y, 1.18, .36, .36, .30, c, .8, .15).nihe = 1.15; else if (l === 'pikne') kuju(6, x, y, 1.15, .46, .46, .22, c, .8).nihe = 1.15; else if (l === 'hing') { const q = kuju(7, x, y, .72, .28, 1.05, .65, c, .7); q.nihe = 1.15; q.vz = .4; q.pysib = .12; }
      else if (l === 'kylm') for (let i = 0, n = hulk(6); i < n; i++) osa(x + vah(-.1, .1), y + vah(-.1, .1), 1.15 + vah(-.12, .12), vah(-.8, .8), vah(-.8, .8), vah(-.4, .7), vah(.28, .5), 0, 2.4, .05, .014, kor(c, 2.2, cA), .9, kor(c, 1, cB), L.taht + LI, juh() * TAU, vah(-3, 3), 0, 0);
      motid(x, y, 1, .2, 6, c, .5, .8); valgus(x, y, 1.2, 3.4, c, 1.3, .3);
    },
    samm(e) { const p = e.pind; if (!p) return; if (p === 'meri') piisad(e.x, e.y, .10, hulk(4), 1.5, null); else if (p === 'rabavesi' || p === 'muda' || p === 'turvas' || p === 'adru') pritsmed(e.x, e.y, .05, 3, 1.1, [.09, .08, .07], null, .6); else if (p !== 'vaip' && p !== 'parkett' && p !== 'muru' && p !== 'sammal') suitsu(e.x, e.y, .03, .07, 1, [.28, .24, .19], .60, .10, .16, 3); },
    murdus(e) { killud(e.x, e.y, .8, .4, 14, [.7, .68, .6], 3, 8); sademed(e.x, e.y, 1, 12, 4.2, VALGE); const q = kuju(2, e.x, e.y, 1.05, 1.15, 1.15, .34, VALGE, .62, .45); q.nihe = 1.4; valguslaine(e.x, e.y, 2.6, [1, .92, .78], 2.2, .55); api.valgusta(.10); },
    hyyti(e) { const m = viimS && viimS.me; if (!m) return; for (let i = 0; i < 3; i++) valguslaine(m.x, m.y, 5 + i * 3, e.ok ? KULD : HELE, (e.ok ? 3 : 1.3) - i * .5, 1 + i * .3, i * .16); if (e.ok) { kuju(3, m.x, m.y, 0, 1.3, 8, 1.35, KULD, 1).nihe = -.6; keeris(m, KULD, 3, .85, .40, 3, 1.4, 18, 1); valgus(m.x, m.y, 1.5, 9, KULD, 2.4, 1.3); api.valgusta(.12); api.raputa(.5); } },
    /* Koju ja tagasi (koju.js): jalge ees maas hõõgub nael, iga hüüd jookseb valguslainena üle maa, minek ja tulek on valguse sambas. Maha ei joonistata midagi: maapind ainult lööb helendama (omanik 25.12: endised ringid katsid maa kinni) */
    koju(e) {
      const x = num(e.x, 0), y = num(e.y, 0), c = e.suund === 'tagasi' ? [1, .42, .16] : KULD, o = e.olek; const nx = x + NAEL[0], ny = y + NAEL[1], siin = (q, a, b) => q.on && Math.abs(q.x - a) + Math.abs(q.y - b) < .1, kustu = (q, t) => { q.kestus = Math.min(q.kestus, q.t + t); };
      if (o === 'algas') { const t = R.koju && R.koju.KESTUS[e.suund] || 3; if (e.suund !== 'tagasi') { const q = lint(9, t + 1, [1, .30, .05], 1); q.x = q.x2 = nx; q.y = q.y2 = ny; q.z = .22; q.z2 = 0; q.w = 5; q.a = t; sademed(nx, ny, .05, 13, 3.2, c); suitsu(nx, ny, .03, .16, 4, [.28, .24, .19], .6, .25, .4); } const q = kuju(2, nx, ny, .12, .55, .55, t + 1, c, .55, .5); q.pysib = t; valgus(nx, ny, .7, 3.6, c, 1, t + 1).pysib = t; motid(nx, ny, .05, .35, 8, c, 1.4, .8);
        kuju(3, x, y, 0, .8, 6, 1.1, c, .62).t = KADU - t; valgus(x, y, 1.2, 6.5, c, 2.1, 1.3).t = KADU - t; }      // sammas tõuseb enne lahkumist: hetkel „valmis" läheb laadimise kate juba ette
      else if (o === 'hyyd') { for (let i = 0; i < 2; i++) valguslaine(x, y, 4.4 + i * 1.6, c, 2.7 - i * 1., 1.15 + i * .25, i * .24); motid(x, y, .05, .9, 16, c, 1.2, 1.6); for (let i = 0, n = hulk(18); i < n; i++) { const a = (i + juh() * .7) / n * TAU, C = Math.cos(a), s = Math.sin(a); osa(x + C * .5, y + s * .5, .06, C * 5, s * 5, vah(.1, .5), vah(.6, 1), .5, 1.5, .022, .006, kor(c, 2.6, cA), .8, kor(c, 1, cB), L.tapp + LI, 0, 0, 0, 1, juh() * .08); } }
      else if (o === 'katkes') { for (const q of kujuV) if (siin(q, nx, ny) || (q.liik === 3 && siin(q, x, y))) kustu(q, .15); for (const q of lintV) if (q.liik === 9 && siin(q, nx, ny)) kustu(q, .15); for (const q of valV) if (siin(q, nx, ny) || siin(q, x, y)) kustu(q, .3); suitsu(nx, ny, .05, .2, 3, [.2, .19, .18], .7, .4, .4); }
      else { if (o === 'saabus') { kuju(3, x, y, 0, .8, 6, 1.1, c, .62); valgus(x, y, 1.2, 6.5, c, 2.1, 1.3); } valguslaine(x, y, 4.2, c, 2.9, .95); motid(x, y, .1, .7, 34, c, 1.3, 2.2); }
    },
    objekt(e) { if (e.tegu !== 'ava' && e.olek !== 'katki' && e.olek !== 'sees') return; const o = viimS && viimS.obj && viimS.obj.find(q => q.id === e.id); if (!o) return; if (e.olek === 'katki') { killud(o.x, o.y, .4, .3, 12, [.16, .10, .055], 2.2, 9); suitsu(o.x, o.y, .3, .35, 5, [.24, .20, .15], .7, .4, .5); } else { motid(o.x, o.y, .5, .35, e.olek === 'sees' ? 26 : 12, KULD, 1.2, 1.4); valgus(o.x, o.y, .8, 3.5, KULD, 1.2, .8); if (e.olek !== 'sees') valguslaine(o.x, o.y, 2.2, KULD, 1.3, .70); if (e.olek === 'sees') { kuju(3, o.x, o.y, 0, .95, 5, 1.3, KULD, .70); valguslaine(o.x, o.y, 4, KULD, 2.8, .95); } } }
  };
  let taseAeg = -1;      // taseme tõusul saadab simulatsioon ka oma samba ja laine (fx): tase() teeb need ise, ühe korra ja kangelase taha
  /* Krooni rästik ei veritse: temast tõuseb kuldne tolm ja keha hajub hiljem samasse uttu (udust) */
  const surm0 = SYND.surm; SYND.surm = e => { const q = e.id == null ? null : api.vis.get(e.id); if (!q || !q.helk) return surm0(e); motid(q.x, q.y, .15, .4, 18, q.helk, 1.1, 1.2); valgus(q.x, q.y, .5, 2.2, q.helk, .8, .7); };
  fx.syndmus = (e, otse) => { if (e.x === undefined && e.id === undefined && !SYND[e.k] && !FX[e.k]) return; const f = otse ? FX[e.k] : SYND[e.k] || FX[e.k]; if (f) f(e); else if (otse && e.x != null) FX.sade(e); };
  { const p = fx.syndmus; fx.syndmus = (e, otse) => { if (otse && taseAeg === aeg() && (e.k === 'sammas' || e.k === 'laine')) return; p(e, otse); }; }
  let soe = 0;         // esimesed kaadrid pärast ala vahetust joonistavad iga šeideriga midagi nähtamatut, et esimene löök ei hakiks
  fx.puhasta = () => { for (const o of iilV) o.on = o.jn = 0; soe = 3; for (const a of [maaV, kujuV, lintV, valV, sabaV]) for (const q of a) q.on = 0; for (let i = 0; i < N; i++) os[i * OS + 3] = -1e6; on0 = 0; onN = N; oi = 0; lasuS.clear(); };

  { const p = fx.puhasta; fx.puhasta = () => { p(); keebN = 0; for (const q of keebV) q.on = 0; for (const q of ohuV) q.on = 0; for (const q of keerV) q.on = 0; for (const a of [voruV, libV, kuldV]) for (const q of a) q.on = 0; sonaR.q = null; imebV.length = 0; }; }

  /* ================= Kaader ================= */
  const lasuS = new Map(); let leegiAeg = 0, tempel = 0;
  function mpane(liik, x, y, rx, ry, suund, t, c, tug, a, b, g, seeme) { if (mn >= MF) return; const X = (x + y) * PX, Y = (x - y) * PY, r = Math.max(rx, ry) * 46; if (X + r < api.ix0 || X - r > api.ix1 || Y + r < api.iy0 || Y - r > api.iy1) return; const e = mn++ * 16; mf[e] = x; mf[e + 1] = y; mf[e + 2] = rx; mf[e + 3] = ry; mf[e + 4] = Math.cos(suund); mf[e + 5] = Math.sin(suund); mf[e + 6] = liik; mf[e + 7] = t; mf[e + 8] = c[0]; mf[e + 9] = c[1]; mf[e + 10] = c[2]; mf[e + 11] = tug; mf[e + 12] = a; mf[e + 13] = b; mf[e + 14] = g; mf[e + 15] = seeme; }
  /* kuju: (x, y, z) = alumine keskpunkt maailmas, w = pool laiust m, h = kõrgus m; kesk = 1: z on keskpunkt */
  function kpane(liik, x, y, z, w, h, t, c, tug, a, nihe, seeme, kesk, alati) { if (kn >= KF) return; const X = (x + y) * PX, Yg = (x - y) * PY, W = w * 45.25, H = h * (kesk ? 45.25 : PZ), Y = Yg - z * PZ + (kesk ? H : 0), HH = kesk ? H * 2 : H; if (X + W < api.ix0 || X - W > api.ix1 || Y < api.iy0 || Y - HH > api.iy1) return; const e = kn++ * 16; kf[e] = X; kf[e + 1] = Y; kf[e + 2] = W; kf[e + 3] = HH; kf[e + 4] = x - y; kf[e + 5] = liik; kf[e + 6] = seeme; kf[e + 7] = t; kf[e + 8] = c[0]; kf[e + 9] = c[1]; kf[e + 10] = c[2]; kf[e + 11] = tug; kf[e + 12] = a; kf[e + 13] = nihe; kf[e + 14] = alati ? 1 : 0; kf[e + 15] = Yg; }
  const lv = (x, y, d, k, u, v, s, t, c, a) => { if (ln >= LF) return; const e = ln++ * 12; lf[e] = x; lf[e + 1] = y; lf[e + 2] = d; lf[e + 3] = k; lf[e + 4] = u; lf[e + 5] = v; lf[e + 6] = s; lf[e + 7] = t; lf[e + 8] = c[0]; lf[e + 9] = c[1]; lf[e + 10] = c[2]; lf[e + 11] = a; };
  /* Lint läbi punktide p (iso x, y, d), laius w0…w1 pikslites */
  const pp = new Float32Array(3 * 40);
  function lindiks(k, n, w0, w1, wm, c, a, s, t, u0, u1) {
    if (k === 5) { w0 *= 1.6; w1 *= 1.6; wm *= 1.6; }      // juure šeider jätab varre kõrvale ruumi okastele
    if (n < 2 || ln + n * 2 + 4 >= LF) return; for (let i = 0; i < n; i++) { const j = i * 3, a0 = Math.max(0, i - 1) * 3, a1 = Math.min(n - 1, i + 1) * 3; let dx = pp[a1] - pp[a0], dy = pp[a1 + 1] - pp[a0 + 1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const f = i / (n - 1), w = (wm ? (f < .5 ? sega(w0, wm, f * 2) : sega(wm, w1, f * 2 - 1)) : sega(w0, w1, f)) * .5, u = sega(u0 == null ? 0 : u0, u1 == null ? 1 : u1, f), X1 = pp[j] + dy * w, Y1 = pp[j + 1] - dx * w, X2 = pp[j] - dy * w, Y2 = pp[j + 1] + dx * w; if (i === 0 && ln > 0) { const e = (ln - 1) * 12; for (let q = 0; q < 12; q++) lf[ln * 12 + q] = lf[e + q]; ln++; lv(X1, Y1, pp[j + 2], k, u, 0, s, t, c, a); } lv(X1, Y1, pp[j + 2], k, u, 0, s, t, c, a); lv(X2, Y2, pp[j + 2], k, u, 1, s, t, c, a); }
  }
  const pt = (i, x, y, z) => { pp[i * 3] = (x + y) * PX; pp[i * 3 + 1] = (x - y) * PY - z * PZ; pp[i * 3 + 2] = x - y; };
  const hv = (n, k) => { let x = Math.imul((n * 1013 + k * 7919) | 0, 2654435761 | 0) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519 | 0) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  /* Välk: üks kanal lööb kohe täies pikkuses välja ja virvendab paigal (peenim murre vahetub iga 45 ms järel, suur kuju jääb), kaks või kolm haru kustuvad enne */
  const murd = (s, k, i, o) => { const a = i / 7, b = i / 2.6, A = Math.floor(a), B = Math.floor(b); return (sega(hv(s, A + o), hv(s, A + 1 + o), a - A) - .5) * 1.5 + (sega(hv(s, B + o + 300), hv(s, B + 1 + o + 300), b - B) - .5) * .62 + (hv(s + k, i + o + 600) - .5) * .11; };
  const valguKoht = (q, s, k, am, f, i, z) => { const m = Math.min(1, f * 5, (1 - f) * 5) * am; pt(z, q.x + (q.x2 - q.x) * f + murd(s, k, i, 0) * m, q.y + (q.y2 - q.y) * f + murd(s, k, i, 40) * m, q.z + (q.z2 - q.z) * f + murd(s, k, i, 80) * m * .8); };
  function valguJoon(q, w, c, a) {
    const s = (q.seeme * 997) | 0, k = Math.floor(q.t / .045), dx = q.x2 - q.x, dy = q.y2 - q.y, dz = q.z2 - q.z, l = Math.hypot(dx, dy, dz) || 1, n = piira(Math.round(l * 4.2) + 4, 7, 38), am = Math.min(1.15, l * .20), t = q.t / q.kestus;
    for (let i = 0; i < n; i++) valguKoht(q, s, k, am, i / (n - 1), i, i); lindiks(2, n, 30 * w, 26 * w, 0, c, a, s % 17, t);
    const H = l > 4 ? 4 : 2; for (let h = 0; h < H; h++) { const e = a * piira(1 - t * 2.1, 0, 1) * .8; if (e < .02) break; const i0 = 1 + Math.floor((h + hv(s, 200 + h)) / H * (n - 3)), f = i0 / (n - 1), L2 = Math.min(1.7, l * .30) * (.6 + .6 * hv(s, 205 + h)), b = hv(s, 210 + h) * TAU, vx = dx / l * .75 + Math.cos(b) * .75, vy = dy / l * .75 + Math.sin(b) * .75, vz = dz / l * .75 - .1, m = 7; valguKoht(q, s, k, am, f, i0, 0); const X = pp[0], Y = pp[1], D = pp[2];
      for (let i = 1; i < m; i++) { const g = i / (m - 1), r = L2 * .20, ax = vx * L2 * g + (hv(s + h, 220 + i) - .5) * r, ay = vy * L2 * g + (hv(s + h, 240 + i) - .5) * r, az = vz * L2 * g + (hv(s + h, 260 + i) - .5) * r; pp[i * 3] = X + (ax + ay) * PX; pp[i * 3 + 1] = Y + (ax - ay) * PY - az * PZ; pp[i * 3 + 2] = D + ax - ay; } lindiks(2, m, 15 * w, 3, 0, c, e, s % 13 + h, t); }
  }
  /* Löögikaar: tera jookseb kaare läbi, iga koht hakkab kustuma siis, kui tera on sealt möödas; otstes on jälg kitsam, nagu tera tõuseks ja langeks */
  function loogiKaar(q) {
    const TH = Math.min(.13, q.kestus * .42), h = piira(q.t / TH, 0, 1), e = 1 - (1 - h) * (1 - h), KF = q.kestus - TH, ring = q.nurk > 6, n = piira(Math.round(q.nurk * e * 9), 10, 52), a0 = q.suund - q.nurk / 2 * q.w, L2 = q.nurk * q.r; let esi = 1; if (ln + n * 2 + 4 >= LF) return;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), F = f * e, b = a0 + q.nurk * q.w * F, C = Math.cos(b), S = Math.sin(b), t = piira((q.t - TH * (1 - Math.sqrt(1 - F))) / KF, 0, 1), a = q.tug * Math.min(1, F * L2 / .5) * (h < 1 ? Math.min(1, (1 - f) * e * L2 / .35) : 1) * (ring ? 1 : Math.min(1, (1 - F) * L2 / .4 + .15)), lai = ring ? .40 : .16 + .36 * Math.pow(Math.sin(Math.PI * piira(F * .92 + .06, 0, 1)), .8), r0 = q.r * (1 - lai), z = q.z + (ring ? 0 : (.5 - F) * .34), x0 = q.x + C * r0, y0 = q.y + S * r0, x1 = q.x + C * q.r, y1 = q.y + S * q.r, Z = z * PZ, X0 = (x0 + y0) * PX, Y0 = (x0 - y0) * PY - Z, X1 = (x1 + y1) * PX, Y1 = (x1 - y1) * PY - Z;
      if (esi && ln > 0) { kordus(); lv(X0, Y0, x0 - y0, 0, F * L2, 0, q.seeme, t, q.c, a); } esi = 0; lv(X0, Y0, x0 - y0, 0, F * L2, 0, q.seeme, t, q.c, a); lv(X1, Y1, x1 - y1 + .3, 0, F * L2, 1, q.seeme, t, q.c, a);
    }
  }
  /* Oda torge: kaks poolt, terav serv keskel ja hajub külgedele; ots on kitsas, kõige laiem veidi enne otsa */
  function torkeJoon(q) {
    const TH = .08, e = 1 - (1 - piira(q.t / TH, 0, 1)) ** 2, KF = q.kestus - TH, n = 14, C = Math.cos(q.suund), S = Math.sin(q.suund), l0 = .55, l = l0 + (q.r - l0) * e; for (let h = -1; h <= 1; h += 2) {
      let esi = 1; if (ln + n * 2 + 4 >= LF) return; for (let i = 0; i < n; i++) {
        const f = i / (n - 1), d = l0 + (l - l0) * f, t = piira((q.t - TH * f) / KF + (1 - f) * .35, 0, 1), a = q.tug * Math.min(1, f * 2.2) * (1 - t * .3), w = h * .17 * q.w * Math.pow(Math.sin(Math.PI * piira(.12 + f * .88, 0, 1)), .7) * (.35 + .65 * f), x0 = q.x + C * d - S * w, y0 = q.y + S * d + C * w, x1 = q.x + C * d, y1 = q.y + S * d, Z = q.z * PZ, X0 = (x0 + y0) * PX, Y0 = (x0 - y0) * PY - Z;
        if (esi && ln > 0) { kordus(); lv(X0, Y0, x0 - y0, 0, d, 0, q.seeme, t, q.c, a); } esi = 0; lv(X0, Y0, x0 - y0, 0, d, 0, q.seeme, t, q.c, a); lv((x1 + y1) * PX, (x1 - y1) * PY - Z, x1 - y1 + .3, 0, d, 1, q.seeme, t, q.c, a);
      } }
  }
  const kordus = () => { const e = (ln - 1) * 12; for (let j = 0; j < 12; j++) lf[ln * 12 + j] = lf[e + j]; ln++; };      // uus riba samasse jadasse: eelmise viimane tipp kaks korda
  /* Puhang: kaks õhukest kihti eri kõrgusel, jutid jooksevad lööjast eemale (šeideri liik 10) */
  function puhang(q, t) {
    const n = 18, L2 = q.nurk * q.r, ff = .93 * (1 - (1 - Math.min(t * 1.25, 1)) ** 2.2), v0 = Math.max(.06, ff - .46), v1 = Math.min(1.02, ff + .24); for (let l = 0; l < 2; l++) {      // riba katab ainult frondi ümbruse, mitte tervet sektorit
      let esi = 1; if (ln + n * 2 + 4 >= LF) return; for (let i = 0; i < n; i++) { const f = i / (n - 1), b = q.suund + (f - .5) * q.nurk, C = Math.cos(b), S = Math.sin(b), L = seinani(q.x, q.y, C, S, q.r * v1) / q.r, V0 = Math.min(v0, L), V1 = Math.min(v1, L), a = q.tug * Math.sin(f * Math.PI) ** .8 * (l ? .8 : 1) * pehme((L - v0) * q.r / .6), x0 = q.x + C * q.r * V0, y0 = q.y + S * q.r * V0, x1 = q.x + C * q.r * V1, y1 = q.y + S * q.r * V1, Z0 = (l ? .9 : .15) * PZ, Z1 = (l ? .78 : .05) * PZ, X0 = (x0 + y0) * PX, Y0 = (x0 - y0) * PY - Z0;
      if (esi && ln > 0) { kordus(); lv(X0, Y0, x0 - y0 + .4, 10, f * L2, V0, q.seeme + l * 3.7, t, q.c, a); } esi = 0; lv(X0, Y0, x0 - y0 + .4, 10, f * L2, V0, q.seeme + l * 3.7, t, q.c, a); lv((x1 + y1) * PX, (x1 - y1) * PY - Z1, x1 - y1 + .4, 10, f * L2, V1, q.seeme + l * 3.7, t, q.c, V1 < v1 - .001 ? 0 : a); } }      // seinas hajub: sein peab puhangu kinni
  }
  /* Tulelaine esiserval jookseb püsti katkematu leegisein: tõuseb, kui laine kiirendab, ja vajub, kui ta kohale jõuab (raadius ja aeg on samad, mis maafx 10-s ja valguslainel) */
  function tuleLaine() {
    for (const q of maaV) {
      if (!q.on || q.liik !== 10 || q.b !== 1 || q.t <= 0 || q.rx < 1) continue; const t = q.t / q.kestus, R0 = q.rx * .93 * (1 - (1 - Math.min(1, t * 1.5)) ** 2.6), n = Math.min(49, 17 + Math.round(q.rx * 8)), um = 20 * Math.max(1, Math.round(q.rx * .42)), H = (.52 + .20 * Math.min(4, q.rx)) * Math.min(1, t * 7) * (1 - t * .5), al0 = Math.min(1, t * 12) * Math.min(1, (1 - t) * 2.6); let esi = 1; if (R0 < .15 || ln + n * 2 + 4 >= LF) continue;
      for (let i = 0; i < n; i++) { const f = i / (n - 1), a = f * TAU, C = Math.cos(a), S = Math.sin(a), u = f * um, r1 = R0 - .16 * H, r2 = R0 + .30 * H, al = al0 * pehme((seinani(q.x, q.y, C, S, R0 + .5) - R0) / .5), x = q.x + C * r1, y = q.y + S * r1, x2 = q.x + C * r2, y2 = q.y + S * r2, d = x - y + .1; if (esi && ln > 0) { kordus(); lv((x + y) * PX, (x - y) * PY, d, 13, u, 0, q.seeme, t, q.c, al); } esi = 0; lv((x + y) * PX, (x - y) * PY, d, 13, u, 0, q.seeme, t, q.c, al); lv((x2 + y2) * PX, (x2 - y2) * PY - H * PZ, d, 13, u, 1, q.seeme, t, q.c, al); }
    }
  }
  function lindid(dt) {
    tuleLaine();
    for (const q of lintV) {
      if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; q.kild = 0; continue; } if (q.t < 0) continue; const t = q.t / q.kestus;
      if (q.liik === 0) loogiKaar(q); else if (q.liik === 11) torkeJoon(q); else if (q.liik === 10) puhang(q, t);
      else if (q.liik === 2) valguJoon(q, q.w, q.c, q.tug * (Math.exp(-q.t * 24) + .55 * Math.exp(-(((q.t - .085) / .022) ** 2)) + .40 * (1 - t)));      // esimene löök, nõrgem järellöök ja hajuv jälg
      else if (q.liik === 3) { const e = q.e = Math.min(1, q.t / .06) * piira((q.kestus - q.t) / .10, 0, 1), s = q.s, m = 1 - Math.exp(-dt * (Math.hypot(s[3] - s[0], s[4] - s[1]) > Math.hypot(q.x2 - q.x, q.y2 - q.y) + 1.5 ? 60 : 16)); q.x += (s[0] - q.x) * m; q.y += (s[1] - q.y) * m; q.z += (s[2] - q.z) * m; { const h = q.vn * (piira(q.t - q.vt - dt, 0, .13) + (dt > 1e-4 ? dt * (1 - m) / m : .06)), C = Math.cos(h), S = Math.sin(h), X = s[3] - s[0], Y = s[4] - s[1]; q.x2 += (s[0] + X * C - Y * S - q.x2) * m; q.y2 += (s[1] + X * S + Y * C - q.y2) * m; } q.z2 += (s[5] - q.z2) * m; const l0 = Math.hypot(q.x2 - q.x, q.y2 - q.y), k = q.ots = kiirePikkus(q.x, q.y, q.x2 - q.x, q.y2 - q.y, l0) / (l0 || 1), l = l0 * k, n = 6, X2 = sega(q.x, q.x2, k), Y2 = sega(q.y, q.y2, k), Z2 = sega(q.z, q.z2, k); for (let i = 0; i < n; i++) { const f = i / (n - 1); pt(i, sega(q.x, X2, f), sega(q.y, Y2, f), sega(q.z, Z2, f)); } lindiks(3, n, (q.w * 80 + 9) * (.6 + .4 * e), (q.w * 80 + 9) * (.6 + .4 * e), 0, q.c, q.tug * e, l * .5, t, 0, l * .5); kpane(2, X2, Y2, Z2, q.w * 1.7, q.w * 1.7, t, q.c, 1.6 * e, 1.6, 1, q.seeme, 1); kpane(2, q.x, q.y, q.z, q.w * 1.2, q.w * 1.2, t, q.c, 1.1 * e, 1, 1, q.seeme, 1); }      // 60: sambast möödunud kiir ulatub kohe seinani, muidu lööks ta kohas, kus teda pildil veel ei ole
      else if (q.liik === 9) { const k = .22 * (1 - Math.min(1, q.t / .09)); pt(0, q.x, q.y, q.z + k); pt(1, q.x2, q.y2, q.z2 + k); lindiks(9, 2, q.w, q.w, 0, q.c, q.tug * Math.min(1, (q.kestus - q.t) / .15), q.seeme, Math.min(1, q.t / q.a)); }
      else if (q.liik === 5) { const g = q.t < .22 ? 1 - (1 - q.t / .22) ** 2 : 1 - piira((q.t - q.kestus + .30) / .30, 0, 1), n = 9, L2 = q.r * g; let x = q.x, y = q.y, z = -.03; const v = Math.sin(aeg() * 3 + q.seeme * 5) * .10; for (let i = 0; i < n; i++) { const f = i / (n - 1), b = q.suund + q.nurk * f * f * 1.6 + v * f; pt(i, x, y, z); const s = L2 / (n - 1), y2 = 1.42 - f * 1.75 - Math.abs(q.nurk) * .12 * f; x += Math.cos(b) * s * Math.cos(y2) * 1.05; y += Math.sin(b) * s * Math.cos(y2) * 1.05; z = Math.max(-.03, z + s * Math.sin(y2) * 1.05); } if (g > .03) { lindiks(5, n, q.w * (.5 + .5 * g), 1.2, 0, q.c, 1, q.seeme, t); mpane(0, q.x, q.y, .24, .24, 0, 0, HELE, .75 * g, 0, 0, 0, 0); } }
      else if (q.liik === 6) { const g = q.kild ? Math.min(1, q.t / .08) : 1, a = 1 - piira((t - .7) / .3, 0, 1); for (let i = 0; i < 9; i++) { const f = i / 8 * g; pt(i, sega(q.x, q.x2, f), sega(q.y, q.y2, f), sega(q.z, q.z2, f)); } lindiks(6, 9, q.w * .72, 0, q.w, q.c, a, q.seeme, t); }
    }
  }
  /* Saba läbi punktide p: u on päris kaugus peast (L meetrit = 1), nii ei hüppa muster siis, kui ette tekib uus punkt, ja ots hajub enne, kui viimane punkt ära võetakse */
  function sabaks(k, p, n, w0, w1, L, c, a, s) {
    if (n < 2 || ln + n * 2 + 4 >= LF) return; let u = 0, esi = 1, U = 0; for (let i = 0; i < n; i++) { const j = i * 3; pt(i, p[j], p[j + 1], p[j + 2]); if (i) U += Math.hypot(p[j] - p[j - 3], p[j + 1] - p[j - 2], p[j + 2] - p[j - 1]) / L; } if (U < .02) return;
    for (let i = 0; i < n; i++) {
      const j = i * 3, a0 = Math.max(0, i - 1) * 3, a1 = Math.min(n - 1, i + 1) * 3; let dx = pp[a1] - pp[a0], dy = pp[a1 + 1] - pp[a0 + 1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (i) u += Math.hypot(p[j] - p[j - 3], p[j + 1] - p[j - 2], p[j + 2] - p[j - 1]) / L;
      const e = Math.min(1, u), w = sega(w0, w1, e) * (k === 11 ? .36 + .14 * Math.min(1, e / .24) : .5), al = (k === 1 ? a * (1 - e) ** 1.2 : a) * Math.min(1, (U - u) / (.4 * Math.min(U, 1))), X1 = pp[j] + dy * w, Y1 = pp[j + 1] - dx * w; if (esi && ln > 0) { kordus(); lv(X1, Y1, pp[j + 2], k, e, 0, s, 0, c, al); } esi = 0; lv(X1, Y1, pp[j + 2], k, e, 0, s, 0, c, al); lv(pp[j] - dy * w, pp[j + 1] + dx * w, pp[j + 2], k, e, 1, s, 0, c, al);
    }
  }
  function sabad(dt, S) {
    for (const q of sabaV) {
      if (!q.on) continue; q.t += dt; const o = api.vis.get(q.id), l = o ? null : lasuS.get(q.id); let x, y, z; if (o && o.alfa > .2) { x = o.x; y = o.y; z = o.z + .85; } else if (l && l.tempel === tempel) { x = l.x; y = l.y; z = l.z; } const p = q.p;
      if (x !== undefined && q.t < q.kestus) {      // p[0] käib kaasa, p[1] on viimane kindel punkt: nii on saba sama pikk 30 ja 144 kaadriga
        q.kadu = 0; const liikus = q.n ? Math.hypot(x - p[0], y - p[1]) : 0; if (!q.n) { p[3] = x; p[4] = y; p[5] = z; q.n = 2; } p[0] = x; p[1] = y; p[2] = z; if (Math.hypot(x - p[3], y - p[4]) > (q.loor === 1 ? .17 : .12)) { const m = Math.min(q.n, 15); for (let i = m * 3 - 1; i >= 3; i--) p[i + 3] = p[i]; p[3] = x; p[4] = y; p[5] = z; q.n = m + 1; } if (liikus < dt * .6) { q.viim += dt; if (q.viim > .03 && q.n > 2) { q.viim = 0; q.n--; } }
      } else { q.kadu += dt; if (q.kadu > .30 || q.n < 2) { q.on = 0; continue; } }
      const e = 1 - q.kadu / .30; if (q.loor) sabaks(q.loor === 2 ? 12 : 11, p, q.n, q.w, q.w * (q.loor === 2 ? .85 : 1.2), q.loor === 2 ? 1.35 : 2.3, q.c, 1.1 * e * (q.loor === 1 ? Math.min(1, q.t / .25) : 1), q.id % 7); else sabaks(1, p, q.n, q.w * 2.4, q.w * .5, 1.45, q.c, .85 * e, q.id % 7);
    }
  }
  /* ---------- Lasud ---------- */
  const LASK = { tulekera: { r: .34, c: LEEKV, v: 5.2, liik: 5 }, pikne: { r: .34, c: LIIK.pikne, v: 4, liik: 6 }, myrk: { r: .20, c: MYRKV, v: 2.2, liik: 5 }, hing: { r: .26, c: HINGV, kuriC: [.84, .38, .95], v: 3, liik: 7 }, jaanool: { c: [.55, .82, 1], v: 3 } };
  /* Lask, mis on asi (l.asi: mööda maad libisev kirst): pildi paneb mootor.js (kogu), siin on vari ja tolm, mida ta kannab */
  function libiseb(o, q, l, vx, vy) {
    const C = l > .01 ? vx / l : 1, D = l > .01 ? vy / l : 0; mpane(0, o.x, o.y, 1.05, .55, Math.atan2(D, C), 0, HELE, .55, 0, 0, 0, 0); if (l < .5 || q.os < .06) return; q.os = 0; const w = vah(-.42, .42), b = -vah(.6, 1.0);
    osa(o.x + C * b - D * w, o.y + D * b + C * w, .06, C * l * .12 - D * w * .8, D * l * .12 + C * w * .8, vah(.10, .40), vah(.40, .75), .3, 1.8, .10, vah(.30, .46), paas(), .42, paas(), 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.8, .8), 0, 0);
  }
  function lasud(S, dt) {
    const A = S && S.lasud; tempel++; if (A) for (let i = 0; i < A.length; i++) {
      const o = A[i]; let q = lasuS.get(o.id); if (!q) { q = { x: o.x, y: o.y, z: o.z, vana: 0, os: 0, tempel: 0, saba: 0 }; lasuS.set(o.id, q); } q.x = o.x; q.y = o.y; q.z = o.z == null ? 1 : o.z; q.tempel = tempel; q.vana += dt; q.os += dt; const k = o.k, D = LASK[k], c = o.varv ? varv(o.varv) : D ? o.kuri && D.kuriC || D.c : KULD; let vx = o.vx || 0, vy = o.vy || 0, vz = o.vz || 0; const l = Math.hypot(vx, vy, vz); if (o.asi) { libiseb(o, q, l, vx, vy); continue; } if (l < .01) { vx = Math.cos(o.suund || 0); vy = Math.sin(o.suund || 0); vz = 0; } else { vx /= l; vy /= l; vz /= l; } const x = q.x, y = q.y, z = q.z; mpane(0, x, y, .22, .22, 0, 0, c, .35, 0, 0, 0, 0);
      if (k === 'nool' || k === 'polt' || k === 'okas') { const p = k === 'nool' ? .48 : k === 'polt' ? .30 : .22; pt(0, x - vx * p, y - vy * p, z - vz * p); pt(1, x + vx * p, y + vy * p, z + vz * p); lindiks(k === 'okas' ? 5 : 4, 2, k === 'okas' ? 6 : 11, k === 'okas' ? 0 : 11, 0, k === 'okas' ? [.30, .22, .10] : c, 1, i, 0); if (k !== 'okas') { pt(0, x - vx * .3, y - vy * .3, z - vz * .3); pt(1, x - vx * 1.25, y - vy * 1.25, z - vz * 1.25); lindiks(1, 2, 5, 0, 0, o.kuri ? [1, .45, .3] : [.8, .78, .7], .28, i, 0); } }
      else if (k === 'kuul') { pt(0, x + vx * .12, y + vy * .12, z); pt(1, x - vx * 1.5, y - vy * 1.5, z); lindiks(1, 2, 7, 0, 0, KULD, .9, i, 0); kpane(2, x, y, z, .16, .16, 0, KULD, 1.4, 2, .9, 0, 1); }
      else if (k === 'jaanool') { for (let m = 0; m < 9; m++) { const u = -.55 + m * .125; pt(m, x + vx * u, y + vy * u, z + vz * u); } lindiks(6, 9, 1, 0, 9, c, 1, o.id % 7, 0); kpane(2, x, y, z, .55, .55, 0, c, .42, .1, .7, 0, 1); if (q.os > .032) { q.os = 0; if (juh() < .6) osa(x - vx * .3, y - vy * .3, z, vah(-.25, .25), vah(-.25, .25), vah(-.2, .2), vah(.35, .7), .4, 1, .05, .20, [.50, .64, .76], .30, [.45, .56, .66], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-1, 1), 0, 0); else osa(x - vx * .3, y - vy * .3, z, vah(-.5, .5), vah(-.5, .5), vah(-.1, .6), vah(.3, .6), 4, .8, .022, .006, [c[0] * 3, c[1] * 3, c[2] * 3], 1, c, L.taht + LI, 0, 2, 0, 1); } }
      else if (k === 'kirves' || k === 'kild') { const a = q.vana * (k === 'kirves' ? 15 : 9), p = k === 'kirves' ? .34 : .26, C = Math.cos(a) * p, Sn = Math.sin(a) * p; pt(0, x - vx * C, y - vy * C, z - Sn); pt(1, x, y, z); pt(2, x + vx * C, y + vy * C, z + Sn); if (k === 'kirves') lindiks(8, 3, 30, 30, 0, HELE, 1, i, 0); else lindiks(6, 3, 1, 0, 9, KILDV, 1, i, 0); if (k === 'kild') kpane(2, x, y, z, .35, .35, 0, [1, .3, .12], 1, .3, .8, 0, 1); }
      else if (D && D.liik === 7) {      // hing ei ole pall sabaga, vaid loor, mis voogab mööda oma teed (sabaks, lint 11)
        const r = D.r * (o.r > .4 ? piira(o.r / .4, 1, 1.6) : 1), e = Math.min(1, q.vana / .22); if (!q.saba) { q.saba = 1; FX.jalg({ id: o.id, varv: c, w: 96 * r, loor: 1 }); }
        kpane(2, x, y, z, r * 2.8, r * 2.8, 0, c, .34 * e, .0, .8, 0, 1); if (q.os > .10) { q.os = 0; osa(x + vah(-.12, .12), y + vah(-.12, .12), z + vah(-.3, .2), vah(-.2, .2), vah(-.2, .2), vah(.05, .4), vah(.6, 1.1), 0, .8, .026, .006, [c[0] * 2, c[1] * 2, c[2] * 2], .8, c, L.tapp + LI, 0, 0, 0, 0); }
      }
      else {
        const r = (D ? D.r : .22) * (o.r > .5 ? piira(o.r / .4, 1, 2) : 1), lk = D ? D.liik : 6, tuli = k === 'tulekera'; if (tuli && !q.saba) { q.saba = 1; FX.jalg({ id: o.id, varv: c, w: 98 * r, loor: 2 }); }
        kpane(lk, x, y, z, r * (lk === 6 ? 1.25 : 1), r * (lk === 6 ? 1.25 : 1), 0, c, 1, 0, .9, o.id % 13, 1); kpane(2, x, y, z, r * 2.6, r * 2.6, 0, c, lk === 6 ? .5 : .6, .1, .8, 0, 1);
        if (lk === 6) { const s = Math.floor(aeg() / .045) + o.id * 7; for (let j = 0; j < 2; j++) { for (let m = 0; m < 6; m++) { const u = m * .19, b = m ? .05 + .05 * m : 0; pt(m, x - vx * u + (hv(s + j * 31, m) - .5) * b * 2, y - vy * u + (hv(s + j * 31, m + 9) - .5) * b * 2, z - vz * u + (hv(s + j * 31, m + 18) - .5) * b * 2); } lindiks(2, 6, 8, 2, 0, c, .42, o.id % 9 + j, 0); } }      // pisikesed säikmed järel
        if (q.os > .032) {
          q.os = 0; if (tuli) { osa(x + vah(-.1, .1), y + vah(-.1, .1), z + vah(-.1, .1), -vx * vah(0, 1.4) + vah(-.6, .6), -vy * vah(0, 1.4) + vah(-.6, .6), vah(.1, 1), vah(.3, .7), 1.2, 1, .026, .006, [3, 1.2, .3], 1, [1.4, .28, .05], L.tapp + LI, 0, 0, .014, 0); if (juh() < .25) osa(x - vx * .5, y - vy * .5, z + .1, 0, 0, .5, .9, 0, .5, .12, .40, [.10, .09, .08], .24, [.1, .09, .08], L.suits2 + VA, juh() * TAU, .5, 0, 0); }
          else if (k === 'myrk') osa(x, y, z, vah(-.4, .4), vah(-.4, .4), .1, vah(.3, .6), 2, .8, .07, .03, [.25, .6, .1], .8, [.2, .5, .08], L.tilk + VA, 0, 0, 0, 1); else osa(x, y, z, vah(-.6, .6), vah(-.6, .6), vah(-.3, .5), vah(.2, .5), 0, 1, .026, .006, [c[0] * 2.4, c[1] * 2.4, c[2] * 2.4], .9, c, L.tapp + LI, 0, 0, 0, 0);
        }
      }
    }
    for (const [k, q] of lasuS) if (q.tempel !== tempel) lasuS.delete(k);
  }
  /* ---------- Valgus maas (šeider maavalgus): 11–13 hoiatus, 14 kuma, 15 rõngas, 16 sihtkoha märk, 17 lävi ---------- */
  const VF = 160, vf = new Float32Array(VF * 16), pehme = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)); let vn = 0;
  function vpane(liik, x, y, rx, ry, suund, t, c, tug, a, b, g, seeme) { if (vn >= VF || tug < .004) return; const X = (x + y) * PX, Y = (x - y) * PY, r = Math.max(rx, ry) * 46; if (X + r < api.ix0 || X - r > api.ix1 || Y + r < api.iy0 || Y - r > api.iy1) return; const e = vn++ * 16; vf[e] = x; vf[e + 1] = y; vf[e + 2] = rx; vf[e + 3] = ry; vf[e + 4] = Math.cos(suund); vf[e + 5] = Math.sin(suund); vf[e + 6] = liik; vf[e + 7] = t; vf[e + 8] = c[0]; vf[e + 9] = c[1]; vf[e + 10] = c[2]; vf[e + 11] = tug; vf[e + 12] = a; vf[e + 13] = b; vf[e + 14] = g; vf[e + 15] = seeme; }
  const kumaMaas = (x, y, r, c, tug, kordab, liidab, tihe) => vpane(14, x, y, r, r, 0, 0, c, tug, tihe || 0, kordab, liidab, .37);      // müra on maailma küljes, seepärast võib laik ka liikuda ilma värelemata
  function ohud(dt) {
    for (const q of ohuV) {
      if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; continue; } if (!q.stopp) q.kulg = Math.min(1, q.t / q.loogini);
      const kaob = q.stopp ? (q.kestus - q.t) / KATK : Math.min(1, (q.kestus - q.t) / JARG); q.hele = pehme(q.t / .11) * kaob * kaob; vpane(q.liik, q.x, q.y, q.rx, q.ry, q.suund, q.kulg, q.c, q.liik === 16 ? pehme(q.t / .05) : q.hele, q.r0, q.nurk, 0, q.seeme);
    }
  }
  function keerised(dt) {
    for (const q of keerV) {
      if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; continue; } if (q.t <= 0) continue; const o = api.vis.get(q.id); if (o) { q.x = o.x; q.y = o.y; q.z = o.z; }
      const t = q.t / q.kestus, pea = 1 - (1 - t) ** 2.2, saba = Math.max(0, pea - .62 * (1 - t * t)), a = q.tug * pehme(t / .12) * (1 - pehme((t - .62) / .38)), n = 34; if (pea - saba < .01 || ln + n * 2 + 4 >= LF) continue;
      for (let i = 0; i < n; i++) {      // laius sõltub sellest, kui kiiresti lint ekraanil liigub: pöördekohas, kus ta läheb meist eemale, paistab ta servast
        const f = i / (n - 1), u = sega(saba, pea, f), b = q.faas + u * q.poordeid * TAU, r = sega(q.r0, q.r1, u), C = Math.cos(b), D = Math.sin(b), px = q.x + C * r, py = q.y + D * r, w1 = q.poordeid * TAU * r, vx = (C - D) * w1 * PX, vy = (-D - C) * w1 * PY - q.h * PZ, l = Math.hypot(vx, vy) || 1;
        const w = q.w * .5 * Math.min(1, l / (w1 * PX * 1.25)) * (.25 + .75 * Math.sin(Math.PI * Math.min(1, .10 + f * .85))), X = (px + py) * PX, Y = (px - py) * PY - (q.z + .06 + u * q.h) * PZ, d = px - py - .15, nx = -vy / l * w, ny = vx / l * w; if (!i && ln > 0) { const e = (ln - 1) * 12; for (let k = 0; k < 12; k++) lf[ln * 12 + k] = lf[e + k]; ln++; lv(X + nx, Y + ny, d, 20, f, 0, q.seeme, t, q.c, a); }
        lv(X + nx, Y + ny, d, 20, f, 0, q.seeme, t, q.c, a); lv(X - nx, Y - ny, d, 20, f, 1, q.seeme, t, q.c, a);      // d: lint käib kangelase eest ja tagant läbi
      }
    }
  }
  /* ---------- Väljapääsud: lävi tee otsas, õhuke ring ukse ja luugi ümber. v.hele (liides): 1 = hiire all või kangelane juba läheb, .6 = kangelane on kohal ---------- */
  const LAVIV = [1, .76, .40];
  function lavid(S, dt) {
    const L1 = S && S.valjad, me = S && S.me; if (!L1 || !me) return;
    for (let i = 0; i < L1.length; i++) {
      const v = L1[i]; if (!v.silt) continue; const d = Math.hypot(v.x - me.x, v.y - me.y), siht = d > 26 ? 0 : (.42 + .30 * pehme((9 - d) / 6)) * pehme((26 - d) / 5) + .75 * (v.hele || 0); v.kuma = (v.kuma || 0) + (siht - (v.kuma || 0)) * Math.min(1, dt * 7); const t = v.kuma * (v.lukus ? .45 : 1); if (t < .01) continue;
      const s = (i * .37 + .11) % 1, h = .93 + .07 * Math.sin(aeg() * 1.3 + i * 2); if (!v.lai) { vpane(15, v.x, v.y, (v.r || 1) + .42, (v.r || 1) + .42, 0, 0, LAVIV, t * h, 1, .42, .42, s); kumaMaas(v.x, v.y, (v.r || 1) + .7, LAVIV, t * h * .8, .34, .010); continue; }
      const e = 1.1 + .52, k = (v.lai[1] - v.lai[0]) / 2, l = (v.lai[1] + v.lai[0]) / 2 + .5, x = v.x + v.a * e + v.b * k, y = v.y + v.b * e - v.a * k; vpane(17, x, y, l + .3, 1.9, Math.atan2(-v.a, v.b), 0, LAVIV, t * h, 0, 1.15, .55, s);
      const ribasid = 9, vk = .115 * t; for (let j = 0; j < ribasid; j++) { const u = (j - (ribasid - 1) / 2) / (ribasid / 2), ka = 1 - u * u * .85; kpane(24, x + v.b * u * l, y - v.a * u * l, .02, l / ribasid * 2.1, 1.35 + .75 * ka, 0, LAVIV, vk * ka, 0, .3, s + j * .117, 0); }
      if (juh() < dt * (2.2 + 6 * (v.hele || 0)) * t * hulk(100) / 100) { const u = vah(-.85, .85) * l, w = vah(-.2, .5); osa(x + v.b * u + v.a * w, y - v.a * u + v.b * w, .04, v.a * .10, v.b * .10, vah(.20, .46), vah(1.6, 3), 0, .2, .017, .004, [2.2, 1.5, .70], .85, [1.2, .72, .28], L.tapp + LI, 0, 0, 0, 0); }
    }
  }
  /* ---------- Alad ---------- */
  function alad(S, dt) {
    const A = S && S.alad, tihe = hulk(100) / 100; if (!A) return; for (let i = 0; i < A.length; i++) {      // tihe: nõrgas seadmes vähem osakesi ja leeke
      const o = A[i], r = o.r || 1, t = o.t || 0, ke = o.kestus || 1e9, lahkub = pehme((ke - t) / .5), e = pehme(t / .22) * lahkub, kasv = (.55 + .45 * pehme(t / .30)) * (.86 + .14 * lahkub), s = ((o.id || i) * .37) % 1, k = o.k, pr = dt * r * r, x = o.x, y = o.y, juhuR = () => Math.sqrt(juh()) * r * .92; if (e <= 0) continue;      // ala imbub maast välja ja tõmbub lõpus tagasi, mitte ei ilmu korraga; täissuuruses on ta enne, kui esimest korda kahju teeb
      const tee = (n, f) => { let m = n * pr * 3.1 * lahkub * tihe; m = Math.floor(m) + (juh() < m % 1 ? 1 : 0); for (let j = 0; j < m && j < 12; j++) { const a = juh() * TAU, q = juhuR(), C = Math.cos(a), S = Math.sin(a); if (r < 1 || seinani(x, y, C, S, q) > q - .01) f(x + C * q, y + S * q); } };
      if (k === 'tuli' || ((k === 'tork' || k === 'torv') && o.olek === 'poleb')) {
        if (k !== 'tuli') mpane(5, x, y, r, r, 0, 1, [.012, .010, .009], .95 * e, .35, .2, .9, s); mpane(16, x, y, r * 1.12 * kasv, r * 1.12 * kasv, 0, 1, LEEKV, e, 0, 0, 0, s); kumaMaas(x, y, r * 1.65, LEEKV, e * api.virve(s * 9, .25), .50, .03);
        const n = piira(Math.round((3 + r * r * 2) * tihe), 3, 10), f0 = s * 9; for (let j = 0; j < n; j++) { const a = j * 2.39996 + f0 + hv(j, 5) * .7, q = tuppa(x, y, a, Math.sqrt((j + .35) / n) * r * .80 * kasv, .2), m = 1 - q / r * .42, h = (.62 + .62 * hv(j, 77)) * m * (.72 + .28 * Math.min(1.5, r)) * (.5 + .5 * e); const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, me = S.me, lahi = me ? .52 + .48 * pehme((Math.hypot(X - me.x, Y - me.y) - .3) / .9) : 1; kpane(21, X, Y, -.09, (.40 + .24 * hv(j, 31)) * m * (.8 + .2 * Math.min(1.6, r)), h * 1.65 * lahi, 0, LEEKV, .86 * e, 0, .25, j * 1.73 + s * 7, 0); }      // leegid ühtlaselt laiali (kuldnurk), keskel kõrgemad; kangelase juures madalamad, et ta ära ei kaoks
        tee(2.4, (a, b) => osa(a, b, .1, vah(-.3, .3), vah(-.3, .3), vah(.8, 2), vah(.5, 1.1), -.2, .5, .020, .005, [3, 1.1, .25], 1, [1.4, .25, .05], L.tapp + LI, 0, 0, 0, 0)); tee(.8, (a, b) => osa(a, b, .5, 0, 0, .8, 1.4, 0, .4, .16, .55, [.08, .07, .065], .32, [.08, .07, .065], L.suits2 + VA, juh() * TAU, .4, 0, 0)); }
      else if (k === 'jaa') { mpane(3, x, y, r * 1.12 * kasv, r * 1.12 * kasv, 0, 1, [.28, .48, .60], .92 * e, .42, .22, .9, s); kumaMaas(x, y, r * 1.35, JAAV, e, .34, .010); tee(1.1, (a, b) => osa(a, b, .05, vah(-.1, .1), vah(-.1, .1), vah(.1, .3), vah(1, 1.8), 0, .4, .18, .50, [.5, .62, .72], .20, [.5, .6, .7], L.suits + VA, juh() * TAU, .2, 0, 0)); tee(.35, (a, b) => osa(a, b, vah(.03, .25), 0, 0, .06, vah(.6, 1.1), 0, .3, .05, .02, [.75, 1.25, 1.7], .75, [.3, .6, 1], L.taht + LI, vah(-.4, .4), .5, 0, 0)); }
      else if (k === 'myrk') { mpane(6, x, y, r * 1.04 * kasv, r * 1.04 * kasv, 0, 1, [.105, .26, .036], .95 * e, .45, .35, .6, s); kumaMaas(x, y, r * 1.45, MYRKV, e, .34, .006); tee(1.5, (a, b) => osa(a, b, .08, vah(-.15, .15), vah(-.15, .15), vah(.12, .4), vah(1.1, 2), 0, .4, .20, .58, [.115, .20, .055], .30, [.09, .16, .045], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.4, .4), 0, 0)); tee(.8, (a, b) => osa(a, b, .05, 0, 0, vah(.3, .8), .9, 0, .3, .024, .008, [.7, 1.6, .28], .8, [.3, .8, .1], L.tapp + LI, 0, 0, 0, 0)); }
      else if (k === 'udu') { const uus = t < .35 ? 3.2 : 1; kumaMaas(x, y, r * 1.25, [.55, .66, .80], e, .40, .016); tee(1.5 * uus, (a, b) => osa(a, b, .12, vah(-.2, .2), vah(-.2, .2), vah(.04, .16), vah(1.8, 2.8), 0, .3, .42, .95, [.42, .47, .52], .27 / tihe, [.4, .45, .5], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.2, .2), 0, 0)); }      // esimesel kolmandikul sekundil tihedamalt: udu peab olema kohe seal, kus ta aeglustab
      else if (k === 'raud') { const kinni = o.olek === 'kinni'; mpane(18, x, y, .46, .46, s * TAU, 1, HELE, e, kinni ? 1 : 0, 0, 0, s); for (let j = 0; j < 10; j++) { const a = (j + .5) / 10 * TAU + s * TAU, C = Math.cos(a), D = Math.sin(a), v = Math.abs(Math.sin((j + .5) / 10 * TAU)), R0 = .34, sk = kinni ? .06 : 0; pt(0, x + C * (kinni ? sk + R0 * .55 * (1 - v) : R0), y + D * (kinni ? sk + R0 * .55 * (1 - v) : R0), kinni ? .16 + .12 * v : .01); pt(1, x + C * (kinni ? .02 : R0 * .74), y + D * (kinni ? .02 : R0 * .74), kinni ? .30 + .14 * v : .15); lindiks(21, 2, 5.5, .6, 0, [.13, .125, .135], e, j, 0); } }
      else if (k === 'tork' || k === 'torv') mpane(5, x, y, r * kasv, r * kasv, 0, 1, [.012, .010, .009], .95 * e, .35, .2, .9, s);
      else if (k === 'muda') mpane(4, x, y, r * 1.04 * kasv, r * 1.04 * kasv, 0, 1, [.055, .038, .025], .92 * e, .45, .42, .34, s);
      else if (k === 'vork') { const l = 1 - (1 - Math.min(1, t / .22)) ** 3; mpane(21, x, y, r * (.35 + .65 * l), r * (.35 + .65 * l), s * TAU, 1, HELE, pehme(t / .08) * pehme((ke - t) / .4), 0, 0, 0, s); }      // võrk lendab lahti
      else if (k === 'needus') { const c = o.varv ? varv(o.varv) : NEEDV; mpane(22, x, y, r * kasv, r * kasv, 0, 1, c, e, 0, 0, 0, s); kumaMaas(x, y, r * 1.35, c, e, .55, .012); tee(1.2, (a, b) => osa(a, b, .05, vah(-.1, .1), vah(-.1, .1), vah(.3, .8), vah(1.1, 2), 0, .4, .18, .56, [.085, .045, .13], .32, [.05, .03, .08], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.5, .5), 0, 0)); tee(.55, (a, b) => osa(a, b, .05, 0, 0, vah(.4, .9), vah(.9, 1.4), 0, .3, .07, .03, [.95, .30, 1.8], .7, [.4, .1, .8], L.hing + LI, 0, vah(-.4, .4), 0, 0)); }
      else if (k === 'tyhjus') { mpane(23, x, y, r * 1.22 * kasv, r * 1.22 * kasv, 0, 1, TYHIV, e, 0, 0, 0, s); tee(1.0, (a, b) => { const dx = a - x, dy = b - y; osa(x + dx * 1.15, y + dy * 1.15, .05, -dx * .75 - dy * .55, -dy * .75 + dx * .55, vah(.05, .3), vah(.9, 1.5), 0, .5, .24, .05, [.014, .009, .016], .55, [.01, .005, .01], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-1, 1), 0, 0); }); tee(.5, (a, b) => { const dx = a - x, dy = b - y; osa(x + dx * 1.1, y + dy * 1.1, .04, -dx * .9 - dy * .8, -dy * .9 + dx * .8, .05, vah(.8, 1.2), 0, .4, .022, .006, [1.5, .22, .50], .8, [.5, .04, .12], L.tapp + LI, 0, 0, 0, 0); }); }      // kõik voolab keerises sisse
      else if (k === 'nooled') {                                                                  // nooled langevad, jäävad hetkeks maasse ja kaovad
        vpane(15, x, y, r + .30, r + .30, 0, 0, o.kuri ? PUNA : KULD, .85 * e, 1, .55, .42, s); const n = Math.min(26, Math.round(6 + r * r * 4)), P = .62; for (let j = 0; j < n; j++) { const q = t / P + hv(j, (o.id || i) + 5), nr = Math.floor(q), f = q - nr; if (t < (nr - hv(j, (o.id || i) + 5)) * P - .01) continue; const a = hv(j + nr * 31, 11) * TAU, d = Math.sqrt(hv(j + nr * 31, 17)) * r * .95; if (seinani(x, y, Math.cos(a), Math.sin(a), d) < d - .01) continue; const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, l = .34, u = Math.min(1, f / .34), H = (1 - u) * 6.5, kx = -.32, ky = .20, al = piira((1 - f) / .25, 0, 1) * piira((ke - t + .3) / .3, 0, 1); pt(0, X + kx * (H + l * 2), Y + ky * (H + l * 2), H + l * 2 + .02); pt(1, X + kx * H, Y + ky * H, H + .02); lindiks(4, 2, 10, 10, 0, KULD, al, j, 0); if (u < 1) { pt(0, X + kx * (H + 2.6), Y + ky * (H + 2.6), H + 2.6); pt(1, X + kx * (H + .5), Y + ky * (H + .5), H + .5); lindiks(1, 2, 0, 4, 0, VALGE, .30, j, 0); } else if (f < .34 + dt / P * 1.1 && juh() < .6) osa(X, Y, .04, vah(-.3, .3), vah(-.3, .3), .5, .45, 0, 1, .07, .24, [.30, .25, .19], .42, [.3, .25, .2], L.suits + VA, juh() * TAU, 0, 0, 0); } }
      else if (k === 'pyha') { const c = o.varv ? varv(o.varv) : KULD, pk = 1 + .25 * piira((r - 1) * .5, 0, 1); kpane(3, x, y, 0, r * .75, 2.6, .35, c, .085 * e, 0, .4, s, 0, 1); mpane(17, x, y, r * kasv, r * kasv, 0, 1, c, 1.15 * pk * e, 0, 0, 0, s); kumaMaas(x, y, r * 1.25, c, e, .95, .016); tee(1.4, (a, b) => osa(a, b, .05, 0, 0, vah(.4, 1), vah(.9, 1.6), 0, .3, .024, .006, [2.4, 1.6, .7], .9, [1.4, .8, .3], L.tapp + LI, 0, 0, 0, 0)); }
      else if (k === 'juured') {                                                                  // okkad tõusevad maast järjest ja kõverduvad tagasi maa poole
        mpane(24, x, y, r * 1.15, r * 1.15, s * TAU, e, HELE, .9, 0, 0, 0, s); const n = piira(Math.round(5 + r * 6), 8, 20); for (let j = 0; j < n; j++) { const ej = e * pehme((t - hv(j, 41) * .22) / .30), a = j * 2.39996 + hv(j, (o.id || i) + 31) * .9, q = tuppa(x, y, a, Math.sqrt((j + .5) / n) * r * .95, .1), L2 = (.55 + .75 * hv(j, 7)) * ej; if (ej < .03) continue; let X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, Z = -.03; const b0 = a + (hv(j, 13) - .5) * 2.6, kv = (hv(j, 17) - .5) * 2.6, m8 = 9; for (let m = 0; m < m8; m++) { const f = m / (m8 - 1), b = b0 + kv * f + Math.sin(aeg() * 1.7 + j) * .10 * f; pt(m, X, Y, Z); const st = L2 / (m8 - 1), el = 1.45 - f * 2.35; X += Math.cos(b) * st * Math.cos(el); Y += Math.sin(b) * st * Math.cos(el); Z = Math.max(-.03, Z + st * Math.sin(el)); } lindiks(5, m8, 8 * (.6 + .4 * ej), .4, 0, [.078, .053, .035], 1, j, 0); } }
      else vpane(15, x, y, r + .30, r + .30, 0, 0, o.kuri ? PUNA : KULD, e, 1, .9, .75, s);
    }
  }
  /* ---------- Võrud maas, liblikad ja kuldvõrud (Päevasaar) ---------- */
  const RF = 46, rf = new Float32Array(RF * 16); let rn = 0;
  function rpane(q, R0, A) { if (rn >= RF || A < .004) return; const r = R0 * (q.liik === 2 ? 1.12 : 1.42) + .30, X = (q.x + q.y) * PX, Y = (q.x - q.y) * PY; if (X + r * 46 < api.ix0 || X - r * 46 > api.ix1 || Y + r * 46 < api.iy0 || Y - r * 46 > api.iy1) return; const e = rn++ * 16; rf[e] = q.x; rf[e + 1] = q.y; rf[e + 2] = rf[e + 3] = r; rf[e + 4] = Math.cos(q.suund); rf[e + 5] = Math.sin(q.suund); rf[e + 6] = q.liik; rf[e + 7] = q.liik === 2 ? q.faas : q.p; rf[e + 8] = q.c[0]; rf[e + 9] = q.c[1]; rf[e + 10] = q.c[2]; rf[e + 11] = A; rf[e + 12] = R0; rf[e + 13] = Math.max(0, q.ku); rf[e + 14] = Math.max(0, q.la); rf[e + 15] = q.seeme; }
  const sonaR = { q: null };
  /* Kell, mida saab lüüa (sim-kell.js), kumab pehmelt; kuni ta võngub ja häält ei tee, on ta tume. Valgus süttib ja kustub sujuvalt. Uus kell (b.uus, Kellavalaja) on alles kuum. */
  const KELLAV = [1, .84, .50], UUSV = [1, .50, .16], kellV = new Map();
  function kellad(S) {
    const me = S && S.me, T = S && S.aeg; if (!me || !S._kellS) { if (kellV.size) kellV.clear(); return; }
    for (const b of S.obj) { if (!b.kell || b.peidus) continue; let q = kellV.get(b.id); if (q && (!q.on || q.kell !== b || q.uus !== !!b.uus)) { if (q.on && q.kell === b) q.t = Math.max(q.t, 2.65); kellV.delete(b.id); q = null; } const on = !(b.vaikib > T) && Math.hypot(b.x - me.x, b.y - me.y) < 15; if (on && !q) { if (kellV.size >= 6) continue; q = valgus(b.x + .5, b.y - .5, 1.5, b.uus ? 3.4 : 2.3, b.uus ? UUSV : KELLAV, b.uus ? 1.35 : .85, 3); q.uus = !!b.uus; q.pysib = .4; q.kell = b; kellV.set(b.id, q); } else if (q && !on) { q.t = Math.max(q.t, 2.65); kellV.delete(b.id); } if (on && q.t > 1) q.t = 1; }
  }
  /* Käsud maas (S.kasud, sim-kask.js). Kiri tekib sulega ringi kirjutades, liiva all läheb kuldseks ja lõpus hajub. Saali käsk: suur märk keset saali ja väike kangelase jalge all, et ta oleks alati näha */
  const KASUV = [[.30, .50, 1], [.36, .92, .50], [.86, .42, 1]], kaskV = new Map(), kaskQ = { liik: 4, suund: 0, x: 0, y: 0, p: 0, ku: 0, la: 0, seeme: 0, c: null }; let kaskNr = 0;
  function kasud(S, dt) {
    const L2 = S && S.kasud, me = S && S.me; if (!me || !L2 || !L2.length && !kaskV.size) { if (kaskV.size) kaskV.clear(); return; } kaskNr++;
    for (const q of L2) { let v = kaskV.get(q.id); if (!v) kaskV.set(q.id, v = { x: q.x, y: q.y, r: q.saal ? 5 : q.r, saal: q.saal, mis: Math.max(0, R.kask.LIIGID.indexOf(q.mis)), kuiv: 0, ku: 0, seeme: (q.id * .618) % .98, nr: 0, p: 0 }); v.nr = kaskNr; v.p = q.mark > 0 ? piira(q.t / q.mark, 0, 1) : 1; if (q.t >= q.mark) v.kuiv = Math.min(1, v.kuiv + dt / .3); }
    for (const [id, v] of kaskV) { if (v.nr !== kaskNr) { v.ku += dt / .55; if (v.ku >= 1) { kaskV.delete(id); continue; } } const q = kaskQ; q.p = v.kuiv > 0 ? 1 + v.kuiv : v.p; q.ku = v.ku; q.c = KASUV[v.mis]; q.seeme = v.mis + v.seeme; q.x = v.x; q.y = v.y; rpane(q, v.r, 1); if (v.saal) { q.x = me.x; q.y = me.y; rpane(q, 1.3, .92); } }
  }
  /* Iil (S.tuul, sim-tuul.js): hoiatus kasvab sujuvalt, iil jookseb üle maa, lõpus hajub. Joonistab fx.maas (šeider tuul), siin on aeg ja lendavad aganad */
  const tuulV = { eel: 0, iil: 0, tee: 0, c: 1, s: 0, kx: 0, ky: 0, kese: 0, silm: 0, sx: 0, sy: 0, on: 0, n: 0, v: new Float32Array(96), os: 0 };
  function tuuled(S, dt) {
    const q = tuulV, w = S && S.tuul, me = S && S.me, f = w && me ? w.faas : 0, sil = S && S.tuulesilm; if (!w && !q.on && !sil) return; const lah = (a, b, k) => a + (b - a) * Math.min(1, dt * k);
    if (f) { if (q.nr !== w.nr) { q.nr = w.nr; if (q.on < .02) q.tee = 0; } q.c = Math.cos(w.a); q.s = Math.sin(w.a); q.kese = w.kese ? 1 : 0; if (w.kese) { q.kx = w.kese.x; q.ky = w.kese.y; } } const T = R.tuul, tug = f === 2 ? T.praegu(S) : 0;
    q.eel = f === 1 ? lah(q.eel, 1, 3.4) : lah(q.eel, f === 2 ? .85 : 0, 3.2); q.iil = lah(q.iil, tug, 9); q.tee += dt * (2.2 + 13 * q.iil); q.silm = sil ? lah(q.silm, sil.r, 3) : lah(q.silm, 0, 4); if (sil) { q.sx = sil.x; q.sy = sil.y; } q.on = Math.max(q.eel, q.iil, q.silm > .05 ? .1 : 0); if (q.on < .004) { q.on = q.eel = q.iil = 0; return; }
    const L2 = S && S.kaart && S.kaart.varjud; q.n = 0; if (L2 && me) for (const v of L2) { if (v.kaob || Math.abs(v.x - me.x) > 20 || Math.abs(v.y - me.y) > 20) continue; if (q.n >= 24) break; const e = q.n++ * 4; q.v[e] = v.x; q.v[e + 1] = v.y; q.v[e + 2] = v.r; }
    if (me && q.iil > .1 && dt > 0) { q.os += dt * q.iil * (api.kv.osakesi < 2000 ? 16 : 46); while (q.os > 1) { q.os--; const a = vah(-11, 11), b = vah(-11, 11), x = me.x + a, y = me.y + b; if (T.varjus(S, x, y)) continue; let c = q.c, s = q.s; if (q.kese) { const l = Math.hypot(x - q.kx, y - q.ky) || 1; c = (x - q.kx) / l; s = (y - q.ky) / l; } const k = vah(5, 9); osa(x, y, vah(.1, 1.5), c * k - s * vah(-.6, .6), s * k + c * vah(-.6, .6), vah(-.1, .7), vah(.5, 1.0), .8, .25, vah(.018, .034), .010, AGANV, .85, AGANV2, L.tapp + VA, 0, 0, .035, 0); } }
  }
  const AGANV = [.62, .46, .20], AGANV2 = [.42, .32, .15];
  function vorud(S, dt) {
    tuuled(S, dt);
    rn = 0; kasud(S, dt); kellad(S); const L2 = api.olL, so = S && S.sona, me = S && S.me;
    for (let i = 0; i < L2.length; i++) { const o = L2[i]; if (o.argeb > 0 && !leiaVoru(1, o.id)) FX.argeb({ id: o.id, x: o.x, y: o.y, t: Math.max(3, o.argeb) }); if (o.voru && !o.surnud) { const q = kuldne(o.id); if (q) q.kuni = Math.max(q.kuni, q.t + .12); } }
    // bossi viimase sõna ring kangelase jalge all: S.sona.osa 0…1; kui see katkeb, hajub ring sealsamas
    if (so && me) { let q = sonaR.q; if (!q || !q.on || q.liik !== 3 || q.ku >= 0 || q.la >= 0) { q = sonaR.q = voru(3, me.x, me.y, .98, SONAV, -1); q.suund = Math.atan2(-api.kuu.hy, -api.kuu.hx); } q.sx = me.x; q.sy = me.y; q.vaba = 0; q.osa = piira(+so.osa || 0, 0, 1); } else if (sonaR.q) { const q = sonaR.q; if (q.on && q.liik === 3 && q.ku < 0 && q.la < 0) { if (q.p > .97) { q.la = 0; valguslaine(q.x, q.y, 3.4, SONAV, api.paevane ? .55 + .95 * api.suurAt(q.x, q.y) : 1.5, 1.1); } else q.ku = 0; } sonaR.q = null; }
    for (const q of voruV) {
      if (!q.on) continue; q.t += dt; q.e = Math.min(1, q.e + dt / (q.liik === 3 ? .35 : .22));
      if (q.liik === 1) {
        const o = api.vis.get(q.id); if (o && q.la < 0) { const l = api.lebab ? api.lebab(q.id) : null, X = l ? l[0] : o.x, Y = l ? l[1] : o.y, k = q.t < .05 ? 1 : 1 - Math.exp(-dt * 9); q.x += (X - q.x) * k; q.y += (Y - q.y) * k; if (l) q.r += (piira(l[2] * .98, .8, 2.6) - q.r) * k; } const siht = o && o.argeb > 0 ? 1 - o.argeb / q.kaua : q.t / q.kaua; if (q.ku < 0 && q.la < 0) { q.p += (piira(siht, 0, 1) - q.p) * Math.min(1, dt * 14); if (!o || !(o.argeb > 0)) { q.vaba += dt; if (q.vaba > .3 && (q.t > q.kaua + .25 || !o || (o && !o.surnud))) { if (o && !o.surnud) q.la = 0; else q.ku = 0; } } else q.vaba = 0; if (q.p > .02 && q.p < .98 && (q.os += dt) > .075) { q.os = 0; const a = 2.35619 - q.p * TAU; osa(q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r, .04, vah(-.09, .09), vah(-.09, .09), vah(.16, .46), vah(.5, 1), -.05, .8, vah(.012, .022), .004, kor(KULLAV, 2.2, cA), .75, kor(KULLAV, .9, cB), L.tapp + LI, 0, 0, 0, 0); } }
      } else if (q.liik === 2) { const k = 1 - Math.exp(-dt * 5); q.r += (q.siht - q.r) * k; q.x += (q.sx - q.x) * k; q.y += (q.sy - q.y) * k; q.faas = (q.faas + dt * .42 / Math.max(1.2, q.r)) % 1; if (q.ku < 0 && q.t > q.kestus) q.ku = 0; }
      else { const k = 1 - Math.exp(-dt * 16); q.x += (q.sx - q.x) * k; q.y += (q.sy - q.y) * k; if (q.ku < 0 && q.la < 0) q.p += (q.osa - q.p) * Math.min(1, dt * 12); }
      if (q.ku >= 0) { q.ku += dt / (q.liik === 1 ? 1.05 : .75); if (q.ku >= 1) { q.on = 0; continue; } } if (q.la >= 0) { q.la += dt / (q.liik === 3 ? .95 : .62); if (q.la >= 1) { q.on = 0; continue; } }
      rpane(q, q.r, pehme(q.e) * (q.liik === 2 ? (q.ku >= 0 ? 1 - q.ku : 1) : 1));
    }
    for (const q of libV) { if (q.on) liblikas(q, dt); } for (const q of kuldV) if (q.on) kuldtraat(q, dt); if (imebV.length) imeb(dt); const ri = api.A && api.A.ala.riba; if (ri && dt > 0) ribatolm(ri, dt, me);
  }
  function imeb(dt) {
    let n = 0; for (const q of imebV) {
      if ((q.t -= dt) <= 0) continue; imebV[n++] = q; const o = api.vis.get(q.id); if (o) { if (o.surnud) { q.t = 0; continue; } q.x = o.x; q.y = o.y; } q.n += dt * hulk(34);
      for (; q.n >= 1; q.n--) { const a = juh() * TAU, C = Math.cos(a), D = Math.sin(a), ligi = juh() < .45, r = tuppa(q.x, q.y, a, ligi ? vah(1.1, 1.9) : vah(2.2, 4.4), .2), e = ligi ? .22 : r * .42, l = ligi ? vah(.45, .7) : vah(.8, 1.2), k = (r - e) / l, z = ligi ? vah(.5, 1.5) : vah(.08, 1.1); if (r < .5) continue; osa(q.x + C * r, q.y + D * r, z, -C * k, -D * k, (q.z - z) * (ligi ? .9 : .45) / l, l, 0, .001, vah(.016, .030), .010, kor(KULLAV, 1.9, cA), .75, kor(KULLAV, 1.1, cB), L.tapp + LI, 0, 0, .05, 0); }
    } imebV.length = n;
  }
  /* ala.riba (rehe idavärava valgus): tolm hõljub ainult valgusribas ja hakkab seal helkima. Hulk sõltub sellest, kui palju riba on ekraanil */
  let ribaN = 0;
  function ribatolm(b, dt, me) {
    const C = Math.cos(b.suund), D = Math.sin(b.suund), w = num(b.w, 3) * .5 - .25, l = num(b.l, 12), d0 = me ? (me.x - b.x) * C + (me.y - b.y) * D : l / 2, a0 = Math.max(.3, d0 - 13), a1 = Math.min(l - .5, d0 + 13); if (a1 <= a0 || w <= 0) return; ribaN += dt * hulk((a1 - a0) * w * 1.5);
    for (; ribaN >= 1; ribaN--) { const u = vah(a0, a1), v = vah(-w, w), z = Math.pow(juh(), 1.4) * 2.4 + .06; osa(b.x + C * u - D * v, b.y + D * u + C * v, z, vah(-.05, .05), vah(-.05, .05), vah(-.05, .06), vah(2.4, 4.6), 0, .05, vah(.011, .021), vah(.008, .014), kor(RIBAV, vah(1.0, 1.9), cA), .72, kor(RIBAV, .8, cB), L.tapp + LI, 0, 0, 0, 0); }
  }
  const RIBAV = [1, .82, .50];
  const SONAV = [.50, .68, 1];
  /* Liblikas: tõuseb suust, teeb ühe ringi magaja kohal ja lendab ära. Tee on üks sujuv kõver, võbelus on tiibadest */
  function liblikas(q, dt) {
    q.t += dt; const u = q.t / q.kestus; if (u >= 1) { q.on = 0; return; } const T0 = aeg() + q.seeme * 50, tous = pehme(u / .24), ring = piira((u - .16) / .52, 0, 1), ara = piira((u - .62) / .38, 0, 1), a = q.seeme * TAU + q.suund * TAU * (ring + .12 * ara), r = .46 * pehme(ring / .35) * (1 + ara * 1.6), v = ara * ara * 2.6, x = q.x + Math.cos(a) * r + v * .62 * q.suund + Math.sin(T0 * 5.1) * .035, y = q.y + Math.sin(a) * r + v * .30 + Math.cos(T0 * 4.3) * .035, z = q.z + tous * .92 + ring * .22 + ara * ara * 1.7 + Math.sin(T0 * 8.7) * .045, e = pehme(u / .06) * (1 - pehme((u - .84) / .16));
    kpane(22, x, y, z, .155, .155, (T0 * 5.6 + q.seeme) % 1, q.c, e, Math.sin(T0 * 3.1) * .35 + q.suund * .15, .5, q.seeme, 1); mpane(0, x, y, .15, .10, .6, 0, q.c, .34 * e * (1 - ara * .7), 0, 0, 0, 0); kpane(2, x, y, z, .34, .34, 0, q.c, .20 * e, 0, .4, 0, 1);
    q.os += dt; if (q.os > .11) { q.os = 0; osa(x, y, z - .03, vah(-.05, .05), vah(-.05, .05), vah(-.16, -.05), vah(.7, 1.2), 0, .4, vah(.012, .020), .004, kor(q.c, 1.5, cA), .55 * e, kor(q.c, .5, cB), L.tapp + LI, 0, 0, 0, 0); }
  }
  /* Kuldvõru: peenike traat ringi ümber keha, tagumine pool jääb keha taha. Tuleb kaugelt kokku, kõigub aeglaselt ja läheb lahti, kui aeg on läbi */
  function kuldtraat(q, dt) {
    const o = api.vis.get(q.id); q.t += dt; if (o) { q.x = o.x; q.y = o.y; q.z = o.z; } const on = o && !o.surnud && q.t < q.kuni; q.e = piira(q.e + (on ? dt / .30 : -dt / .35), 0, 1); q.kestus = q.t + 1; if (q.e <= 0 && !on) { q.on = 0; return; } q.tuleb = Math.min(1, q.tuleb + dt / .42); const A = pehme(q.e) * (o ? piira(o.alfa, 0, 1) * o.labip : 1) * (o && o.peidus ? 0 : 1), n = 44, kokku = 1 - (1 - q.tuleb) ** 3, r = q.r * (2.1 - 1.1 * kokku) * (on ? 1 : 1 + (1 - q.e) * .35), T0 = aeg() * .55 + q.seeme * 9, z0 = q.z + q.h * (.72 + .28 * kokku) + Math.sin(T0 * 1.7) * .025; if (A < .01 || ln + n * 2 + 4 >= LF) return;
    let esi = 1; for (let i = 0; i <= n; i++) { const f = i / n, a = f * TAU, C = Math.cos(a), D = Math.sin(a), x = q.x + C * r, y = q.y + D * r, z = z0 + Math.sin(a - T0) * .10 * q.m + Math.sin(a * 2 + T0 * 2) * .012, X = (x + y) * PX, Y = (x - y) * PY - z * PZ, dx = (C - D) * PX, dy = -(C + D) * PY - Math.cos(a - T0) * .10 * q.m / r * PZ, l = Math.hypot(dx, dy) || 1, w = 2.3 * (.8 + .2 * q.m), nx = -dy / l * w, ny = dx / l * w, d = x - y - .15; if (esi && ln > 0) { kordus(); lv(X + nx, Y + ny, d, 22, f, 0, q.seeme, 0, KULLAV, A); } esi = 0; lv(X + nx, Y + ny, d, 22, f, 0, q.seeme, 0, KULLAV, A); lv(X - nx, Y - ny, d, 22, f, 1, q.seeme, 0, KULLAV, A); }
  }
  /* ---------- Krooni rästik (pakk väljaga helk): tõuseb kuldsest udust ja hajub sinna tagasi; muidu ainult üksikud täpid ---------- */
  fx.udust = (q, ara) => {      // kutsub mootor.js (sujuv); ara = 1: läheb ära
    const c = q.helk || KULD, x = q.x, y = q.y, r = .44 * q.m, udu = [c[0] * .34, c[1] * .38, c[2] * .55], helk = [c[0] * .66, c[1] * .58, c[2] * .42];
    for (let i = 0, n = hulk(12); i < n; i++) { const a = (i + juh()) / n * TAU, C = Math.cos(a), s = Math.sin(a), d = r * (ara ? vah(.3, 1) : vah(.8, 1.35)), k = ara ? vah(.15, .5) : -vah(.2, .55), w = vah(.5, 1); osa(x + C * d, y + s * d, vah(.03, .12), C * k - s * w, s * k + C * w, vah(.08, .30), vah(.8, 1.3), 0, 1.5, vah(.14, .22), vah(.40, .60), udu, .34, udu, 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.6, .6), 0, 0, i / n * .16); }
    for (let i = 0, n = hulk(13); i < n; i++) { const a = (i + juh()) / n * TAU, C = Math.cos(a), s = Math.sin(a), d = r * vah(.35, 1.1), k = ara ? .25 : -.30, w = vah(.6, 1.2); osa(x + C * d, y + s * d, vah(.03, .14), C * k - s * w, s * k + C * w, vah(.06, .34), vah(.7, 1.15), 0, 1.4, vah(.13, .20), vah(.38, .56), helk, .24, udu, 1 + ((juh() * 3) | 0) + LI, juh() * TAU, vah(-.7, .7), 0, 0, ara ? juh() * .4 : i / n * .22); }
    for (let i = 0, n = hulk(ara ? 26 : 22); i < n; i++) { const a = juh() * TAU, C = Math.cos(a), s = Math.sin(a), z = ara ? juh() * juh() * .85 : vah(.02, .15), d = z > .25 ? vah(0, .16) : r * vah(.4, 1.15), w = vah(.4, 1.1), k = ara ? .15 : -.35; osa(x + C * d, y + s * d, z, C * k - s * w, s * k + C * w, vah(.35, 1.15), vah(.6, 1.15), -.1, 1.1, vah(.024, .044), .006, kor(c, 3, cA), 1, kor(c, 1.2, cB), L.tapp + LI, 0, 0, 0, 0, juh() * (ara ? .5 : .34)); }
    if (ara) valgus(x, y, .5, 2.1, c, .7, .9); else { valgus(x, y, .5, 2.7, c, .75, .95).pysib = .3; valguslaine(x, y, 2.3, c, .8, .85, .05); }      // lahkuja valgus kustub sealt, kus tema enda oma lõppes
  };
  function helgib(q, dt, a) {
    const c = q.helk, liigub = q.anim === 'liigu' || q.anim === 'yle', n = liigub ? q.paris : q.suund, C = Math.cos(n), s = Math.sin(n); if (q.surnud) return;
    if (liigub) mpane(0, q.x - C * .30, q.y - s * .30, 1.10 * q.m, .46 * q.m, n, 0, HELE, .40 * a * q.yle, 0, 0, 0, 0);      // pikal kehal on pikk vari
    if (juh() < dt * (liigub ? 5.5 : 1.3) * hulk(10) / 10) { const u = liigub ? vah(-1.3, .5) : 0, w = liigub ? vah(-.3, .3) : vah(-.42, .42), k = liigub ? 0 : vah(-.42, .42); osa(q.x + C * u - s * w + k, q.y + s * u + C * w, vah(.04, .22), vah(-.08, .08), vah(-.08, .08), vah(.14, .42), vah(.7, 1.3), 0, .4, vah(.014, .024), .005, kor(c, 2, cA), .8 * a, kor(c, .8, cB), L.tapp + LI, 0, 0, 0, 0); }
  }
  /* ---------- Olendite seisundid, eliidid, kontaktvarjud ---------- */
  function olendid(S, dt) {
    if (S && S._vihud) for (const k of S._vihud) {      // laternakrati vihk (sim-vari.js): täpselt seal, kus vari ei loe
      const q = api.vis.get(k.id), v = k.def && k.def.viht; if (!q || !v || k.surnud) continue; vpane(18, q.x, q.y, v.r, v.r, k.suund, 0, VIHUV, q.alfa * (1 - q.haju) * (.94 + .06 * Math.sin(api.aeg * 7 + q.seeme * 9)), v.nurk * Math.PI / 180, 0, 0, q.seeme);
      if (juh() < dt * 9 * hulk(10) / 10) { const d = vah(1, v.r * .85), a = k.suund + vah(-.4, .4) * v.nurk * Math.PI / 180; osa(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, vah(.2, 1.2), vah(-.08, .08), vah(-.08, .08), vah(-.06, .10), vah(1.2, 2.2), 0, .3, vah(.012, .020), .006, [2.2, 1.7, .8], .6, [1.2, .9, .4], L.tapp + LI, 0, 0, 0, 0); }
    }
    const L2 = api.olL, me = S && S.me; for (let i = 0; i < L2.length; i++) {
      const q = L2[i]; if (!q.nahtav) continue; const a = q.alfa * q.labip * (1 - q.haju), rr = piira(q.r * 1.35, .28, 2.2) * (q.anim === 'surm' ? 1.5 : 1); mpane(0, q.x, q.y, rr, rr, 0, 0, HELE, (q.z > .4 ? .35 : q.helk ? .62 - .44 * q.yle : .62) * a, 0, 0, 0, 0); if (q.surnud) { if (q.haju > 0 && !q.helk) hajub(q, dt); continue; } const s = q.st, m = q.m, h = 1.75 * m;
      if (q.eliit > 0 && q.kes === 'kuri') {      // võimas vastane: õhuke valgusrõngas maas, mis heidab maale oma värvi
        const c = q.kuma || (q.eliit >= 3 ? KULD : q.eliit === 2 ? [1, .62, .15] : [.35, .6, 1]), R1 = rr * 1.32; vpane(15, q.x, q.y, R1 + .30, R1 + .30, 0, 0, c, a, q.eliit >= 2 ? 1 : -1, .85, .50, q.seeme); if (juh() < dt * 4) { const b = juh() * TAU; osa(q.x + Math.cos(b) * R1, q.y + Math.sin(b) * R1, .04, 0, 0, vah(.35, .8), vah(.9, 1.5), 0, .3, .022, .005, [c[0] * 2.2, c[1] * 2.2, c[2] * 2.2], .8, c, L.tapp + LI, 0, 0, 0, 0); } }
      if (q.helk) helgib(q, dt, a);
      if (!s) continue; if (s.uim > 0) kpane(10, q.x, q.y, q.z + h + .10, .36, .20, 0, [1, .80, .42], piira(s.uim / .25, 0, 1) * a, 0, 1, q.seeme, 1);
      if (s.polet > 0) {      // põlemine: üks leek selja taga, teine madalam ees, keha jääb näha
        const e = piira(s.polet / .35, 0, 1) * a; kpane(21, q.x, q.y, q.z - .06, .42 * m, 1.35 * h, 0, LEEKV, .85 * e, .6, -.35, q.seeme * 7 + 3.1, 0); kpane(21, q.x, q.y, q.z - .04, .32 * m, .72 * h, 0, LEEKV, .50 * e, .3, .95, q.seeme * 7, 0); if (juh() < dt * 11) osa(q.x + vah(-.2, .2), q.y + vah(-.2, .2), q.z + vah(.3, h), 0, 0, vah(.8, 1.8), vah(.4, .8), -.2, .5, .020, .005, [3, 1, .2], 1, [1.3, .25, .05], L.tapp + LI, 0, 0, 0, 0); if (juh() < dt * 2.5) osa(q.x, q.y, q.z + h, vah(-.1, .1), vah(-.1, .1), .7, 1.4, 0, .4, .12, .42, [.08, .07, .065], .26, [.08, .07, .065], L.suits2 + VA, juh() * TAU, .4, 0, 0); }
      if (s.myrk > 0) { if (juh() < dt * 4.5) osa(q.x + vah(-.2, .2), q.y + vah(-.2, .2), q.z + vah(.3, h * .8), vah(-.08, .08), vah(-.08, .08), vah(.12, .32), vah(.8, 1.3), 0, .4, .09, .24, [.13, .23, .06], .34, [.10, .18, .05], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.5, .5), 0, 0); if (juh() < dt * 2.5) osa(q.x + vah(-.18, .18), q.y + vah(-.18, .18), q.z + vah(.4, h * .7), 0, 0, 0, .8, 7, .4, .022, .016, [.22, .50, .09], .9, [.14, .34, .05], L.tilk + VA, 0, 0, .008, 1); }
      if (s.veri > 0 && api.sea.veri && juh() < dt * 7) osa(q.x + vah(-.12, .12), q.y + vah(-.12, .12), q.z + vah(.5, h * .7), vah(-.2, .2), vah(-.2, .2), 0, .7, 9.8, .4, .024, .018, [.09, .009, .008], .95, [.07, .007, .006], L.tilk + VA, 0, 0, .008, 1);
      if (s.jaat > 0) { if (juh() < dt * 5) osa(q.x + vah(-.25, .25), q.y + vah(-.25, .25), q.z + vah(.1, h), 0, 0, -.12, 1.1, 0, .4, .10, .26, [.55, .68, .78], .24, [.5, .6, .7], L.suits + VA, juh() * TAU, 0, 0, 0); if (juh() < dt * 3) osa(q.x + vah(-.22, .22), q.y + vah(-.22, .22), q.z + vah(.2, h), 0, 0, 0, vah(.4, .7), 0, .3, .05, .02, [.8, 1.3, 1.8], .8, [.3, .6, 1], L.taht + LI, vah(-.4, .4), .5, 0, 0); mpane(3, q.x, q.y, rr * 1.25, rr * 1.25, 0, 1, [.28, .48, .60], .62 * a * piira(s.jaat / .3, 0, 1), .42, .22, .9, q.seeme); }
      if (s.hirm > 0) kpane(11, q.x, q.y, q.z + h * .75, .42, .36, 0, [.10, .03, .16], .8 * a * piira(s.hirm / .3, 0, 1), 0, 1, q.seeme, 1);
      if (s.kinni > 0) { const e = piira(s.kinni / .25, 0, 1) * a; mpane(24, q.x, q.y, rr * 1.35, rr * 1.35, 0, 1, HELE, .75 * e, 0, 0, 0, q.seeme); for (let j = 0; j < 6; j++) { const b = (j + hv(j, 3) * .6) / 6 * TAU + q.seeme * 9, C = Math.cos(b), D = Math.sin(b), l = (.20 + .12 * hv(j, 8)) * e; for (let k = 0; k < 5; k++) { const f = k / 4; pt(k, q.x + C * rr * (.92 - f * f * .62), q.y + D * rr * (.92 - f * f * .62), Math.sin(f * 1.9) * l - .02); } lindiks(5, 5, 5, .4, 0, [.115, .085, .055], 1, j, 0); } }      // jalad on kinni: juured või nöör pahkluude ümber
    }
  }
  /* Laip hajub: valgus või tolm tõuseb kehast üles, värv liigi järgi (sama värvi serv on spraidi šeideris, mootor.js hajuvarv) */
  const HAJUV = { koolnu: [.42, .62, 1], loom: [.70, .50, .28], olend: [.32, .95, .66], raud: [1, .42, .10], nimetu: [.78, .84, 1] };
  fx.hajuv = HAJUV;
  function hajub(q, dt) {
    const c = q.kuma || HAJUV[q.liik] || HAJUV.olend, m = q.m, k = dt * (1 - Math.abs(q.haju * 2 - .8) * .7) * Math.min(2.2, .6 + q.r * m), a = juh() * TAU, C = Math.cos(a), D = Math.sin(a), r = Math.sqrt(juh()) * .7 * m, loom = q.liik === 'loom';
    if (juh() < k * (loom ? 5 : 15)) osa(q.x + C * r, q.y + D * r, vah(.03, .28), vah(-.12, .12), vah(-.12, .12), vah(.3, .95), vah(.9, 1.7), -.15, .4, vah(.014, .028), .004, kor(c, 2.4, cA), .85, kor(c, .8, cB), L.tapp + LI, 0, 0, 0, 0);
    if (!loom && juh() < k * 17) osa(q.x - C * r * .8, q.y + D * r * .8, vah(.02, .18), vah(-.10, .10), vah(-.10, .10), vah(.30, .62), vah(.9, 1.5), -.1, .4, vah(.15, .24), vah(.32, .50), kor(c, .50, cA), .15, kor(c, .24, cB), L.tapp, 0, 0, 0, 0);      // helendav aur: sile laik, väike suitsupilv oleks teraline
    if (juh() < k * (loom ? 16 : 8)) osa(q.x + D * r, q.y - C * r, .08, vah(-.1, .1), vah(-.1, .1), vah(.12, .4), vah(1, 1.7), 0, .4, .14, .46, [.16, .145, .125], .24, [.14, .13, .11], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.4, .4), 0, 0);
  }
  /* ---------- Maas olevad leiud ---------- */
  const HV = [0, 1, 2, 3, 4, 5].map(i => [1, 1, 1]), TUIK = [3.6, 2.9, 2.1, 1.6, 1.25, 1.05]; let hvOn = false;      // TUIK: mitme sekundi tagant ese helgib
  const KUMAD = [[.42, .35, .006], [.58, 1.1, .020], [.84, 1.5, .032], [1.15, 1.35, .032], [1.45, 1.6, .038], [1.90, 2.0, .050]];      // haruldus → maas oleva valguslaigu raadius (m), kui palju see maad valgustab ja kui palju ise helendab
  function leiud(S, dt) {
    const A = S && S.maas; if (!A) return; if (!hvOn && R.HARULDUS) { R.HARULDUS.forEach((q, i) => { HV[i] = varv(q.varv); }); hvOn = true; }
    for (let i = 0; i < A.length; i++) { const o = A[i], h = o.ese ? (o.h == null ? o.ese.h || 0 : o.h) : 0, z = o.z || 0, tk = api.teadaKoht(o.x, o.y) / 255; if (!tk) continue; const c = o.taaler ? KULD : o.jook ? (o.jook === 'vagi' ? [.25, .5, 1] : [1, .22, .15]) : HV[h] || HV[0], v = Math.min(1, (o.t == null ? 1 : o.t) * 2.5), sm = (o.id % 17) / 17; mpane(0, o.x, o.y, .26, .26, 0, 0, c, .5, 0, 0, 0, 0);
      const M1 = o.ese ? KUMAD[h] : KUMAD[1]; kumaMaas(o.x, o.y, M1[0], c, pehme(v) * (o.ese ? 1 : .55) * (.90 + .10 * Math.sin(aeg() * 1.5 + o.id)), M1[1], M1[2], .55);
      if (z < .3 && v >= 1) { const tk = aeg() / TUIK[h] + (o.id % 97) * .137, nr = Math.floor(tk), u = (tk - nr) / (.20 + h * .02); if (u < 1) kpane(8, o.x + (hv(o.id, nr) - .5) * .28, o.y + (hv(o.id, nr + 9) - .5) * .28, .14 + hv(o.id, nr + 17) * .2, .15 + h * .035, .15 + h * .035, u, h || o.jook ? c : o.taaler ? KULD : VALGE, .55 + h * .12, 0, 1.2, 0, 1); }
      if (h >= 3 && z < .3) {      // haruldase leiu kiir kasvab maast välja, sädemed tõusevad aeglases keerises selle ümber
        const g = h - 3, k = Math.min(1, (o.t == null ? 9 : o.t) / .8), me = S.me, ees = me ? (o.x - o.y) - (me.x - me.y) : -1, kate = ees > 0 && ees < 6 ? .42 + .58 * pehme((Math.abs(o.x + o.y - me.x - me.y) - .25) / .55) : 1; kpane(9, o.x, o.y, 0, .40 + g * .10, 2.7 + g * 1.35, k, c, (.80 + g * .34) * kate * tk, 0, .4, sm, 0, 1);      // kate: kangelase ees on kiir tuhmim; tk: äsja avastatud toas süttib kiir koos kohaga, mitte ühe kaadriga
         kpane(2, o.x, o.y, .16, .42 + g * .12, .30 + g * .08, 0, c, pehme(k) * (.30 + g * .12) * tk, .12, -.1, sm, 1, 1);
        if (juh() < dt * (3 + g * 3.5)) { const a = juh() * TAU, r = vah(.12, .30 + g * .06), w = vah(.35, .6); osa(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, .04, -Math.sin(a) * w, Math.cos(a) * w, vah(.45, 1.1 + g * .25), vah(1.2, 2.1), -.05, .55, vah(.016, .030), .005, [c[0] * 2.5, c[1] * 2.5, c[2] * 2.5], .9, c, L.tapp + LI, 0, 0, 0, 0); } }
      else if (h === 2 && z < .3 && juh() < dt * 1.5) osa(o.x + vah(-.18, .18), o.y + vah(-.18, .18), .08, 0, 0, vah(.3, .55), vah(.9, 1.3), 0, .2, .022, .006, [c[0] * 2, c[1] * 2, c[2] * 2], .75, c, L.tapp + LI, 0, 0, 0, 0); }
  }
  /* Põlenud koht jahtub: söed kustuvad umbes 7 sekundiga, seni lendab sädemeid ja tõuseb suitsujutte */
  const kuum = t => Math.pow(Math.max(0, 1 - t / 7), 1.35);
  function soed(q, dt) {
    const r = q.rx * .45, a = juh() * TAU, d = Math.sqrt(juh()) * r, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d, k = 1 - q.t / 6; if (!api.teadaKoht(x, y)) return;
    if (juh() < dt * 9 * k * k * Math.min(1.4, q.rx)) osa(x, y, .03, vah(-.25, .25), vah(-.25, .25), vah(.5, 1.5), vah(.5, 1.2), -.2, .5, .017, .004, [3, 1.1, .25], 1, [1.4, .25, .05], L.tapp + LI, 0, 0, 0, 0);
    if (juh() < dt * 2.4 * k) osa(x, y, .06, vah(-.08, .08), vah(-.08, .08), vah(.35, .6), vah(1.6, 2.6), 0, .3, .08, .42, [.10, .095, .09], .20, [.08, .075, .07], L.suits3 + VA, juh() * TAU, vah(-.3, .3), 0, 0);
  }
  /* Õnnetuse lapp (sim-piir.js): õlekõrred tõusevad maast ja hõljuvad ilma tuuleta. Nii on lapi piir näha ka siis, kui kangelane ise seisab kõrval */
  let korsi = 0; const KORS = [1.25, .92, .36], KORS2 = [.80, .56, .20];
  function korred(dt, S) { korsi = Math.min(4, korsi + dt * 26); while (korsi >= 1) { korsi--; const x = S.me.x + vah(-13, 13), y = S.me.y + vah(-13, 13); if (R.piir.olek(S, R.piir.lapp(S, x, y)) !== 'halb') continue; const a = juh() * TAU, v = vah(.14, .34); osa(x, y, .04, Math.cos(a) * v, Math.sin(a) * v, vah(.16, .42), vah(2.2, 3.8), -.03, .25, .042, .034, KORS, 1, KORS2, L.tapp, a, vah(-.5, .5), .30, 0); } }
  let samm = .016; fx.samm = (dt, S) => {
    viimS = S; samm = dt; const A = api.A, B = api; mn = kn = ln = 0; leegiAeg += dt; if (!A) return;
    // jäljed maas; ohu hoiatused on omaette (ohud) ja tulevad kõige peale
    vn = 0; ohud(dt); keerised(dt);
    for (const q of maaV) { if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; continue; } if (q.t < 0) continue; const t = q.t / q.kestus, e = q.liik < 10 || q.liik === 17 || q.liik === 19 ? Math.min(1, (q.kestus - q.t) / Math.min(q.liik < 10 ? 3 : .35, q.kestus * .4)) : 1, g = q.kasv ? .35 + .65 * Math.min(1, q.t / q.kasv) : 1; mpane(q.liik, q.x, q.y, q.rx, q.ry, q.suund, q.liik < 10 || q.liik === 17 || q.liik === 19 ? g : t, q.c, q.tug * e, q.a, q.b, q.liik === 2 ? kuum(q.t) : q.g, q.seeme); if (q.liik === 2 && q.t < 6) soed(q, dt); }
    olendid(S, dt); leiud(S, dt); alad(S, dt); lindid(dt); lasud(S, dt); sabad(dt, S); vorud(S, dt); lavid(S, dt);
    iilid(dt); keebSamm(dt); if (S && S._piirS && S.me) korred(dt, S);
    for (const q of kujuV) { if (!q.on) continue; q.t += dt; if (q.t >= q.kestus) { q.on = 0; q.vz = 0; continue; } if (q.t < 0) continue; const t = q.t / q.kestus; if (q.liik === 4) { const o = api.vis.get(q.id); if (o) { q.x = o.x; q.y = o.y; q.z = o.z; } kpane(4, q.x, q.y, q.z - .12, q.w, q.h, Math.min(1, q.t / .42), q.c, q.tug * (o && !o.peidus ? o.alfa : 0) * piira((q.kestus - q.t) / .35, 0, 1), 0, 1, q.seeme, 0); continue; } if (q.vz) q.z += q.vz * dt; const kesk = q.liik === 5 || q.liik === 6 || q.liik === 8 || q.liik === 2 || q.liik === 14 || q.liik === 15; kpane(q.liik, q.x, q.y, q.z, q.w * (q.liik === 5 ? .6 + t * .7 : 1), q.h * (q.liik === 5 ? .6 + t * .7 : 1), t, q.c, q.tug * (q.pysib ? piira(q.t / .15, 0, 1) * piira((q.kestus - q.t) / .3, 0, 1) * (.45 + .55 * Math.min(1, q.t / q.pysib)) : q.liik === 8 || q.liik === 3 ? 1 : 1 - t * t), q.a, q.nihe, q.seeme, kesk ? 1 : 0); }
    // põlevad tõrvikud, lõkked ja kumad
    const me = S && S.me; for (let i = 0; i < A.leegid.length; i++) { const q = A.leegid[i], tk = q.toas ? B.majaK(q.toas) : 1; if (tk < .02 || me && !B.teadaKoht(q.x, q.y)) continue; const f = B.virve(q.seeme, .25), m = q.m; if (q.liik === 13) { const k = (q.sein >= 0 ? piira((A.seinH[q.sein] - 1.2) / .9, 0, 1) : 1) * tk; if (k > 0) { kpane(13, q.x, q.y, q.z, m * .42, m * (.92 + .12 * f), 0, LEEKV, k, 0, 1.1 + (q.d - q.x + q.y), q.seeme, 0); kpane(2, q.x, q.y, q.z + m * .4, m * 2.4, m * 2.4, 0, q.v, .34 * f * k, .12, 1.3, 0, 1); } continue; } if (q.liik) { kpane(21, q.x, q.y, q.z - m * .12, m * .60, m * 1.80 * (.88 + .12 * f), 0, LEEKV, .95 * tk, 1, q.nihe || .55, q.seeme * 7, 0); kpane(21, q.x, q.y, q.z - m * .11, m * .50, m * 1.10, 0, LEEKV, .80 * tk, .45, q.nihe ? q.nihe + .2 : .8, q.seeme * 7 + 3.3, 0); } else kpane(0, q.x, q.y, q.z - m * .08, m * .44, m * 1.5 * (.85 + .15 * f), 0, LEEKV, .68 + .28 * f, 0, .75, q.seeme, 0); kpane(2, q.x, q.y, q.z + m * .35, m * 2.6, m * 2.6, 0, LEEKV, .42 * f * tk, 0, q.nihe ? q.nihe + .3 : 1.2, 0, 1); if (q.nihe) continue; if (juh() < dt * (q.liik ? 7 : 2.4)) osa(q.x + vah(-.1, .1) * m, q.y + vah(-.1, .1) * m, q.z + m * .3, vah(-.25, .25), vah(-.25, .25), vah(.7, 1.7), vah(.6, 1.4), -.2, .5, .020, .006, [3, 1.1, .25], 1, [1.4, .25, .05], L.tapp + LI, 0, 0, 0, 0); if (q.liik && juh() < dt * 2.2) osa(q.x, q.y, q.z + m, vah(-.1, .1), vah(-.1, .1), .8, 2, 0, .3, .16, .6, [.07, .065, .06], .28, [.07, .065, .06], L.suits3 + VA, juh() * TAU, .3, 0, 0); }
    for (let i = 0; i < A.kumad.length; i++) { const q = A.kumad[i]; if (me && !B.teadaKoht(q.x, q.y)) continue; let k = 1; if (q.sein >= 0) k = piira((A.seinH[q.sein] - 1.2) / .9, 0, 1); if (q.toas) k *= B.majaK(q.toas); if (k > 0) kpane(2, q.x, q.y, q.z, q.m, q.m, 0, q.v, .55 * k * B.virve(q.seeme, q.vir), .5, q.ette, 0, 1); }
    M.info.osakesi = kn + mn; M.info.jalgi = mn;
  };
  fx.valgused = (paku, S) => {
    for (const q of valV) {
      if (!q.on) continue; q.t += samm; if (q.t >= q.kestus) { q.on = 0; continue; } if (q.t < 0) continue; const u = q.t / q.kestus, e = q.tug * api.TUG * .55 * (q.laine ? piira(u / .08, 0, 1) * (1 - u) ** (q.kiir ? 1.15 : 1.5) : q.pysib ? piira(q.t / .4, 0, 1) * piira((q.kestus - q.t) / .35, 0, 1) * (.55 + .45 * Math.min(1, q.t / q.pysib)) : (1 - u) ** 1.4);
      if (q.laine) { const r = .25 + (q.laine - .25) * (q.kiir ? 1 - (1 - Math.min(1, u * 1.5)) ** 2.6 : 1 - (1 - u) ** 1.9), w = .28 + .10 * r; paku(q.x, q.y, q.z, r + w * 2.4, q.c[0] * e, q.c[1] * e, q.c[2] * e, .1, 0, w, r); continue; }
      paku(q.x, q.y, Math.max(.35, q.z), q.r, q.c[0] * e, q.c[1] * e, q.c[2] * e, .1, 0, .3);
    }
    for (const q of lintV) if (q.on && q.liik === 3 && q.e > .02) { const e = q.e * api.TUG * .5, X = sega(q.x, q.x2, q.ots), Y = sega(q.y, q.y2, q.ots); paku(X, Y, Math.max(.4, sega(q.z, q.z2, q.ots)), 3, q.c[0] * e, q.c[1] * e, q.c[2] * e, .1, 0, .3); paku((q.x + X) / 2, (q.y + Y) / 2, 1, 2.8, q.c[0] * e * .7, q.c[1] * e * .7, q.c[2] * e * .7, .1, 0, .3); }      // kiir valgustab nii kaua, kui ta kestab
    if (jarvA && jarvN >= 1) { const t = jarvA, e = api.TUG * .22 * Math.sqrt(jarvN / 300), r = Math.max(num(t.rx, 5), num(t.ry, 5)); paku(t.x, t.y, 1.1, r * 1.55, e, e * .74, e * .42, r * .5, 0, .8); }      // liblikate kuma kallastel
    if (!S) return; const T2 = api.TUG; if (S.lasud) for (let i = 0; i < S.lasud.length; i++) { const o = S.lasud[i], D = LASK[o.k], v = o.valgus; if (v && v.r) { const c = v.v || KULD; paku(o.x, o.y, v.h || o.z || 1, v.r, c[0] * T2 * .7, c[1] * T2 * .7, c[2] * T2 * .7, .05, 0, .2); } else if (D) { const e = T2 * .62 * api.virve(o.id, .3); paku(o.x, o.y, o.z || 1, D.v, D.c[0] * e, D.c[1] * e, D.c[2] * e, .05, 0, .2); } }
    if (S.alad) for (let i = 0; i < S.alad.length; i++) { const o = S.alad[i], poleb = o.k === 'tuli' || o.olek === 'poleb', t = o.t || 0, e = pehme(t / .22) * pehme(((o.kestus || 1e9) - t) / .5) * T2; if (poleb) { const f = e * .75 * api.virve(o.id || i, .3); paku(o.x, o.y, .7, o.r * 1.4 + 2.2, f, f * .42, f * .12, .05, 0, .4); } else if (o.k === 'pyha') paku(o.x, o.y, .5, o.r + 1.6, e * .32, e * .22, e * .10, .05, 0, .4); else if (o.k === 'myrk') paku(o.x, o.y, .4, o.r + 1, e * .07, e * .16, e * .03, .05, 0, .4); else if (o.k === 'jaa') paku(o.x, o.y, .4, o.r + 1, e * .05, e * .11, e * .16, .05, 0, .4); else if (o.k === 'needus') { const c = o.varv ? varv(o.varv) : NEEDV; paku(o.x, o.y, .5, o.r + 1, c[0] * e * .14, c[1] * e * .14, c[2] * e * .14, .05, 0, .4); } }
    if (S.maas) for (let i = 0; i < S.maas.length; i++) { const o = S.maas[i], h = o.ese ? o.h || o.ese.h || 0 : 0; if (h >= 3) { const c = HV[h], e = T2 * (.20 + (h - 3) * .07) * pehme((o.t == null ? 9 : o.t) / .5); paku(o.x, o.y, .5, 2.2 + (h - 3) * .8, c[0] * e, c[1] * e, c[2] * e, .05, 0, .3); } }
    for (const q of ohuV) if (q.on && q.liik < 14 && q.hele > .03) { const e = T2 * q.hele * (.05 + .15 * q.kulg * q.kulg), k = q.liik === 12 ? q.rx * .5 : 0; paku(q.x + Math.cos(q.suund) * k, q.y + Math.sin(q.suund) * k, .6, Math.min(6, (q.liik === 12 ? q.rx * .62 : q.liik === 13 ? Math.min(q.rx, q.ry * 2.2) : q.rx) + .7), q.c[0] * e, q.c[1] * e, q.c[2] * e, .05, 0, .4); }      // oht valgustab ka neid, kes selles seisavad
    const L2 = api.olL; for (let i = 0; i < L2.length; i++) { const q = L2[i]; if (!q.nahtav || q.surnud) continue; if (q.st && q.st.polet > 0) { const f = T2 * .55 * q.alfa * api.virve(q.seeme * 9, .35); paku(q.x, q.y, 1, 3.2, f, f * .42, f * .12, .1, q.id, .2); } }      // nurga taha kadunud põleja valgus kustub koos temaga, mitte hüppega
  };


  /* ================= Teejuhi tuuleiil =================
     Liides annab iga kaader iili tee (p = [x, y, tee sihini m, tugevus, …], ühtlase vahega, n punkti), värvi ja oleku q = { w: iili otsa kaugus sihist m, v: kiirus m/s, nr: iili number, tug: üldine tugevus, siht: 1 = tee lõpp on siht }; n = 0 laseb iilil hajuda.
     Siin saab sellest kolm asja: lai vööt päris valgust maapinnal (fx.valguskaart), peened tuulejooned õhus (jooned) ja kaasa haaratud kuldsed täpid, tolm ja lehed (haarab). Kohti on kaks, et uue sihi iil saaks alata, kui eelmine alles hajub. */
  const RN = 72, iilV = varu(2, () => ({ on: 0, vaba: 0, e: 0, n: 0, p: new Float32Array(RN * 4), c: [1, 1, 1], w: 0, v: 0, nr: -1, tug: 0, siht: 0, vahe: .2, pikk: 0, s: 0, eel: 0, lehti: 0, j0: 0, jn: 0 }));
  M.rada = (p, n, c, q) => {
    n = Math.min(n | 0, RN); if (n < 2 || !q) { for (const o of iilV) o.vaba = 1; return; }
    let o = iilV.find(z => z.on && z.nr === q.nr); if (!o) { o = !iilV[0].on ? iilV[0] : !iilV[1].on || iilV[1].nr < iilV[0].nr ? iilV[1] : iilV[0]; for (const z of iilV) z.vaba = 1; o.on = 1; o.vaba = 0; o.e = 1; o.nr = q.nr; o.eel = 0; o.lehti = 0; }
    for (let i = 0; i < n * 4; i++) o.p[i] = p[i]; o.n = n; pc(o, c); o.w = q.w; o.v = q.v; o.tug = q.tug; o.siht = q.siht; o.vahe = (p[2] - p[n * 4 - 2]) / (n - 1); o.pikk = o.vahe * (n - 1); o.s = p[2] - q.w;
  };
  /* koht iili teel s meetrit algusest: x, y, suund ja tugevus; enne algust ja pärast lõppu läheb tee sirgelt edasi */
  const jk = { x: 0, y: 0, a: 0, tx: 1, ty: 0 };
  function iiliTee(o, s) {
    const p = o.p, n = o.n, k = s / o.vahe, i = piira(Math.floor(k), 0, n - 2), u = k - i, f = piira(u, 0, 1), e = i * 4, a = Math.max(0, i - 1) * 4, b = Math.min(n - 1, i + 2) * 4; jk.x = p[e] + (p[e + 4] - p[e]) * u; jk.y = p[e + 1] + (p[e + 5] - p[e + 1]) * u; jk.a = p[e + 3] + (p[e + 7] - p[e + 3]) * f;
    const tx = (p[e + 4] - p[a]) * (1 - f) + (p[b] - p[e]) * f, ty = (p[e + 5] - p[a + 1]) * (1 - f) + (p[b + 1] - p[e + 1]) * f, l = Math.hypot(tx, ty) || 1; jk.tx = tx / l; jk.ty = ty / l;
  }
  const sile = (a, b, v) => { const u = piira((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* Tuulejooned (venitus: tee nähtav pikkus ekraanil, 0,5 otse üles või alla kuni 1 külje peale; nii palju on ka lained ja tiirud väiksemad, muidu näevad jutid üles minnes välja nagu leegikeeled): iga joon on kindel kõver maailmas (tee kohal, oma külgnihke, kõrguse ja pikkade lainetega), mida mööda liigub nähtav lõik. Keskmised on ees, äärmised järel, nii on suund ka seisval pildil selge.
     Kaks joont teevad teel ühe tiiru; kui tee lõpeb sihi juures, keerduvad kõik sihi ümber kokku. */
  const venitus = () => Math.hypot((jk.tx + jk.ty) * PX, (jk.tx - jk.ty) * PY) / 45.25;
  const JM = 44, JF = 2 * 6 * (JM * 2 + 2), jf = new Float32Array(JF * 8), jp = new Float32Array(JM * 4); let jn = 0;
  function jooned(o) {
    const N = api.kv.osakesi < 2000 ? 4 : 5, S = o.nr % 997, kA = Math.floor(hv(S, 91) * N), kB = (kA + 2) % N, sg = hv(S, 95) < .5 ? -1 : 1; o.j0 = jn;
    for (let i = 0; i < N; i++) {
      const h = k => hv(S, i * 11 + k), lat = (i - (N - 1) / 2) * 1.5 / (N - 1) + (h(1) - .5) * .24, kr = .12 + .46 * h(2), taga = Math.abs(lat) * 1.5 + h(3) * .8, pikk = 3.4 + 2.2 * h(4), amp = .10 + .13 * h(5), lk = .85 + .55 * h(6), fa = h(7) * TAU;
      const ker = i === kA ? 1.9 + 1.3 * hv(S, 92) : i === kB ? 5.8 + 2.4 * hv(S, 93) : 99; iiliTee(o, Math.min(ker, o.pikk)); const kr0 = (.30 + .12 * h(8)) * (.45 + .55 * venitus()), kLf = .7, kE = TAU * kr0 + kLf, kk = lat >= 0 ? 1 : -1, r0 = .36 + .46 * h(9), kap = TAU * 1.15, sm = o.s - taga, uh = sm + (kE - kLf) * sile(ker, ker + 3.2, sm); if (uh < .1 || uh - pikk > o.pikk + r0 * kap) continue;
      for (let j = 0; j < JM; j++) {
        const f = j / (JM - 1), u = uh - pikk * (1 - f); let s = u, l = 0, z = 0, a = sile(0, .72, f) * sile(1, .84, f);
        if (u > ker) { if (u < ker + kE) { const t = (u - ker) / kE; s = ker + kLf * t + kr0 * Math.sin(TAU * t); l = kk * kr0 * (1 - Math.cos(TAU * t)); z = .22 * Math.sin(Math.PI * t); } else s = u - kE + kLf; }
        const lopp = o.siht ? s - o.pikk : -1, ss = Math.min(s, o.siht ? o.pikk : 1e3); iiliTee(o, ss); const ks = venitus(), la = lat * (.42 + .58 * sile(0, 3.4, ss)) * (.40 + .60 * ks) + (amp * Math.sin(lk * ss + fa) + .035 * Math.sin(lk * 2.7 * ss + fa * 3)) * ks * ks + l, nx = -jk.ty, ny = jk.tx; let x, y; z += kr + .10 * ks * Math.sin(lk * .9 * ss + fa * 2);
        if (lopp > 0) { const q = Math.min(.97, lopp / (r0 * kap)), fi = -kap * Math.log(1 - q), r = r0 * (1 - q), C = Math.cos(fi), Sn = Math.sin(fi); x = jk.x - sg * r * nx * C + jk.tx * r * Sn; y = jk.y - sg * r * ny * C + jk.ty * r * Sn; z += .085 * fi; a *= (1 - sile(.25, .90, q)) * (1 - .35 * sile(0, .2, q)); }
        else { const g = o.siht ? sile(o.pikk - 2.6, o.pikk, ss) : 0, e = la * (1 - g) - sg * r0 * g; x = jk.x + nx * e; y = jk.y + ny * e; }
        const e = j * 4; jp[e] = (x + y) * PX; jp[e + 1] = (x - y) * PY - Math.max(.04, z) * PZ; jp[e + 2] = x - y; jp[e + 3] = a * jk.a;
      }
      const laius = 5.5 + 3.5 * h(10), hele = (.55 + .45 * h(3)) * o.tug * o.e; for (let j = 0; j < JM; j++) {
        const e = j * 4, e0 = Math.max(0, j - 1) * 4, e1 = Math.min(JM - 1, j + 1) * 4, dx = jp[e1] - jp[e0], dy = jp[e1 + 1] - jp[e0 + 1], l = Math.hypot(dx, dy) || 1, f = j / (JM - 1), wp = laius * (.30 + .70 * sile(0, .6, f) * sile(1.08, .62, f)), w = wp / l; for (let s = -1; s < 2; s += 2) { if (!j && s < 0 && jn > o.j0) { jf.copyWithin(jn * 8, (jn - 1) * 8, jn * 8); jn++; } const v = jn++ * 8; jf[v] = jp[e] - dy * w * s; jf[v + 1] = jp[e + 1] + dx * w * s; jf[v + 2] = jp[e + 2]; jf[v + 3] = s; jf[v + 4] = uh - pikk * (1 - f); jf[v + 5] = h(6) * 7; jf[v + 6] = jp[e + 3] * hele; jf[v + 7] = wp; if (!j && s < 0 && v / 8 > o.j0) { jf.copyWithin(v + 8, v, v + 8); jn++; } }
      }
    } o.jn = jn - o.j0;
  }
  /* Mida iil kaasa haarab: kuldsed täpid, veidi tolmu ja õues mõni leht. Osa täppe jääb teele hõljuma ja kustub alles hetke pärast. */
  const LEHEV = [[.62, .36, .06], [.42, .16, .04], [.50, .30, .08]];
  function haarab(o) {
    const h = hulk(100) / 100; for (; o.eel < o.s; o.eel += .13) {
      if (o.eel > o.pikk + .3) return; const s = o.eel - juh() * .5; iiliTee(o, s); const a = jk.a * o.tug * o.e; if (a < .12) continue; const b = (juh() - .5) * 1.5, x = jk.x - jk.ty * b, y = jk.y + jk.tx * b, tx = jk.tx, ty = jk.ty;
      if (juh() < h) { const jaab = juh() < .35, v = jaab ? vah(.5, 1.4) : vah(3, 6.4), k = (juh() - .5) * .9; osa(x, y, vah(.05, .55), tx * v - ty * k, ty * v + tx * k, vah(.05, .55), jaab ? vah(1.1, 2) : vah(.6, 1.2), .15, 1.7, vah(.018, .036), .006, kor(o.c, 3, cA), a, kor(o.c, 1, cB), L.tapp + LI, 0, 0, 0, 0, juh() * .1); }
      if (juh() < .10 * h) osa(x, y, .06, tx * vah(1.5, 3), ty * vah(1.5, 3), vah(.05, .25), vah(.7, 1.2), 0, 1.8, .10, .42, [.30, .27, .22], .16 * a, [.28, .25, .21], 1 + ((juh() * 3) | 0) + VA, juh() * TAU, vah(-.6, .6), 0, 0);
      if (!api.A.ala.sees && o.lehti < 3 && juh() < .05) { const v = vah(3.4, 5.6), c = LEHEV[(juh() * 3) | 0]; o.lehti++; osa(x, y, vah(.1, .4), tx * v, ty * v, vah(.6, 1.3), vah(1.3, 2.1), .7, .9, .075, .065, c, a, c, (juh() < .5 ? L.leht : L.leht2) + VA, juh() * TAU, vah(-7, 7), 0, 1); }
    }
  }
  const touge = new Float32Array(4);      // kus iil parajasti on ja kuhu poole ta taimi painutab (V.spr, uIil)
  function iilid(dt) {
    jn = 0; touge.fill(0); for (const o of iilV) {
      o.jn = 0; if (!o.on) continue; if (o.vaba) { o.e -= dt * 5; o.w -= o.v * dt; o.s += o.v * dt; if (o.e <= 0) { o.on = 0; continue; } } jooned(o); if (!o.vaba) haarab(o);
      iiliTee(o, piira(o.s - .8, 0, o.pikk)); const x = (jk.tx + jk.ty) * PX, y = (jk.tx - jk.ty) * PY, k = 7 * jk.a * o.tug * o.e * piira(1 - (o.s - .8 - o.pikk) / 2.5, 0, 1) / (Math.hypot(x, y) || 1); touge[0] = jk.x; touge[1] = jk.y; touge[2] = x * k; touge[3] = y * k;
    }
  }
  /* Iili valgus valguskaardis: 18 punkti teel otsa ümbruses ja üks nelinurk nende ümber */
  const iT = new Float32Array(18 * 4);
  fx.valguskaart = () => {
    for (const q of [api.P.spr, api.P.sprK]) if (q && q.u.uIil) { gl.useProgram(q.p); gl.uniform4fv(q.u.uIil, touge); }
    for (const o of iilV) {
      if (!o.on && !soe) continue; let s0 = 1e9, s1 = -1e9, d0 = 1e9, d1 = -1e9, m = 0; if (o.on) for (let i = 0; i < 18; i++) { const s = o.s + .7 - i * .36; iiliTee(o, piira(s, -.5, o.pikk + (o.siht ? .4 : 0))); const e = i * 4, a = jk.x + jk.y, b = jk.x - jk.y; iT[e] = jk.x; iT[e + 1] = jk.y; iT[e + 2] = o.s - piira(s, -.5, o.pikk + (o.siht ? .4 : 0)); iT[e + 3] = jk.a; m = Math.max(m, jk.a); s0 = Math.min(s0, a); s1 = Math.max(s1, a); d0 = Math.min(d0, b); d1 = Math.max(d1, b); }
      const h = o.tug * o.e * api.TUG * 1.25; if (m * h < .01 && !soe) continue; const P = api.P.rada, u = P.u, g = 2.7; gl.useProgram(P.p); gl.bindVertexArray(api.tyhi); api.seo(13, api.tx.myra); api.seo(14, api.A.tSdf); if (m * h < .01) { gl.uniform4f(u.uKast, 0, 0, 0, 0); gl.uniform4f(u.uIil, 0, 0, 0, 0); } else { gl.uniform4f(u.uKast, s0 - g, d0 - g, s1 + g, d1 + g); gl.uniform4f(u.uIil, sega(o.c[0], 1, .28) * h, sega(o.c[1], 1, .28) * h, sega(o.c[2], 1, .28) * h, (o.nr * .37) % 1); } gl.uniform4fv(u.uTee, iT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); api.kopeeri(1); gl.disable(gl.BLEND);
    }
  };
  const joonistaIilid = () => { if (jn < 3 && !soe) return; const P = api.P.iil; gl.useProgram(P.p); gl.bindVertexArray(vo.rada.v); if (jn < 3) { jf.fill(0, 0, 32); jn = 4; } api.laadi(vo.rada, jf, jn); for (const o of iilV) { const n = o.jn || (soe ? 4 : 0); if (n < 3) continue; gl.uniform4f(P.u.uIil, o.c[0], o.c[1], o.c[2], 0); gl.drawArrays(gl.TRIANGLE_STRIP, o.jn ? o.j0 : 0, n); M.info.joonistusi++; } };

  /* ---------- Tähejärv ja linnud ---------- */
  let jarvA = null, jarvN = 0, jarvVesi = 0, jarvAeg = 0; const jarvArv = t => piira(Math.round(num(t.n, 0)), 0, 300);
  function jarv() {      // mitu tähte praegu on: kohale jõudes kõik kohe, hiljem süttivad uued ühekaupa
    const A = api.A, t = A && A.ala.tahed; if (!t) { jarvA = null; return null; } const n = jarvArv(t); if (jarvA !== t) { jarvA = t; jarvN = n; jarvVesi = A.vesi >= 0 && api.kaldaAt(t.x, t.y) > .3 ? 1 : 0; } else if (jarvAeg !== api.aeg) { const v = piira(api.aeg - jarvAeg, 0, .1) * 1.4; jarvN = n > jarvN ? Math.min(n, jarvN + v * Math.max(1, (n - jarvN) * .25)) : Math.max(n, jarvN - v * 8); } jarvAeg = api.aeg; return t;
  }
  const jarvNaha = (t, z) => { const X = (t.x + t.y) * PX, Y = (t.x - t.y) * PY, r = Math.hypot(num(t.rx, 5), num(t.ry, num(t.rx, 5))) * 1.15; return !(X + r * PX < api.ix0 || X - r * PX > api.ix1 || Y + r * PY < api.iy0 || Y - r * PY - z * PZ > api.iy1); };
  function joonistaJarv(liik) {
    const t = jarvA; if (!t || !jarvNaha(t, liik === 2 ? 3 : 0)) return; const n = liik === 0 ? 1 : liik === 1 ? Math.ceil(jarvN) : Math.ceil(jarvN / 4 / (api.kv.osakesi < 2000 ? 2 : 1)); if (!n) return; const p = fx.alaks(api.A.ala).tahed; if (!p) return;
    gl.useProgram(p.p); gl.bindVertexArray(api.tyhi); api.seo(3, api.A.tVesi); gl.uniform4f(p.u.uJarv, t.x, t.y, num(t.rx, 5), num(t.ry, num(t.rx, 5))); gl.uniform4f(p.u.uTahed, liik, jarvN, jarvVesi, 0); if (p.u.uVNihe) gl.uniform1f(p.u.uVNihe, api.A.ala.uputus ? .25 : .62); api.kopeeri(n);
  }
  function joonistaLinnud() {
    const l = api.A.ala.linnud; if (!l || !(l.n > 0)) return; const r = num(l.r, 8) * 1.3, X = (l.x + l.y) * PX, Y = (l.x - l.y) * PY; if (X + r * 45.3 < api.ix0 || X - r * 45.3 > api.ix1 || Y + r * 22.7 - 4 * PZ < api.iy0 || Y - r * 22.7 - 13 * PZ > api.iy1) return; const p = fx.alaks(api.A.ala).linnud; if (!p) return;
    gl.useProgram(p.p); gl.bindVertexArray(api.tyhi); gl.uniform4f(p.u.uParv, l.x, l.y, num(l.r, 8), 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, Math.min(80, Math.round(l.n))); M.info.joonistusi++;
  }

  /* ================= Joonistamine ================= */
  const korgem = (m, a, n) => { gl.bindVertexArray(m.v); api.laadi(m, a, n); };
  fx.maas = () => {
    const P = api.P, A = api.A; if (jarv()) { joonistaJarv(0); joonistaJarv(1); }
    if (mn) { gl.useProgram(P.maafx.p); api.seo(2, A.tPind); api.seo(3, A.tVesi); gl.uniform1f(P.maafx.u.uVNihe, A.ala.uputus ? .25 : .62); korgem(vo.maafx, mf, mn); api.kopeeri(mn); }
    if (soe > 0 && !vn) { vf.fill(0, 0, 16); vn = 1; } if (vn) { gl.useProgram(P.maavalgus.p); api.seo(2, A.tPind); gl.bindVertexArray(maaB.v); api.laadi(maaB, vf, vn); gl.blendFunc(gl.DST_COLOR, api.paevane ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); gl.uniform1f(P.maavalgus.u.uKorda, 1); api.kopeeri(vn); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(P.maavalgus.u.uKorda, 0); api.kopeeri(vn); }      // enne valgustab maad, siis liidab helenduse
    if (tuulV.on > .004) {
      fx.tuuleks(); const p = P.tuul, q = tuulV; if (p) { const u = p.u, X = (api.ix0 + api.ix1) / 64, Y = (api.iy0 + api.iy1) / 32, k = [(X + Y) / 2, (X - Y) / 2, ((api.ix1 - api.ix0) / 64 + (api.iy1 - api.iy0) / 32) / 2 + .5]; gl.useProgram(p.p); gl.bindVertexArray(api.tyhi); api.seo(2, A.tPind); api.seo(13, api.tx.myra); api.seo(14, A.tSdf); gl.uniform4f(u.uKast, k[0], k[1], k[2], 0); gl.uniform4f(u.uTuul, q.c, q.s, q.eel, q.iil); gl.uniform4f(u.uTuul2, q.kx, q.ky, q.kese, q.tee); gl.uniform4f(u.uSilm, q.sx, q.sy, q.silm > .05 ? q.silm : 0, q.n); gl.uniform4fv(u.uVarjud, q.v); gl.uniform2f(u.uKaug, R.tuul.VARI, api.paevane ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); M.info.joonistusi++; }
    }
    if (rn) { fx.voruks(); const p = api.P.voru; if (p) { gl.useProgram(p.p); api.seo(2, A.tPind); gl.bindVertexArray(maaB.v); api.laadi(maaB, rf, rn); api.kopeeri(rn); } }
  };
  fx.peegeldus = () => { if (!kn) return; const P = api.P; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.useProgram(P.kuma.p); gl.uniform1f(P.kuma.u.uPeegelda, 1); korgem(vo.kuma, kf, kn); api.kopeeri(kn); gl.depthMask(true); };
  /* Kui kergesti hüppab piisk maast tagasi: 0 = muru ja vesi, mis piisa ära neelavad */
  const MARG = { muda: .62, tee: .5, munakivi: .55, laudtee: .5, kruus: .3, adru: .3, turvas: .25, liiv: .2, muld: .2, pold: .15, kiriku: .5, krypt: .5, ruudud: .6, raudplaat: .6, parkett: .4, tellis: .4, klaas: .7, taevapind: .5 }, marg = new Float32Array(8); let margA = null;
  const ILM = { vihm: [0, 1250, 1], lehed: [1, 46, 1], tuhk: [2, 150, 1], lumi: [3, 260, 1], sademed: [4, 90, 1], tolm: [5, 130, 1], oied: [6, 120, 1], suled: [7, 34, 1] };
  fx.peal = () => {
    const P = api.P; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); api.seo(15, tx.leht); if (soe > 0) { soe--; if (ln < 3) { lf.fill(0, 0, 48); ln = 4; } if (!kn) { kf.fill(0, 0, 16); kn = 1; } }
    joonistaIilid(); if (jarvA) joonistaJarv(2); if (api.A.ala.linnud) joonistaLinnud();
    if (ln > 2) { gl.useProgram(P.lint.p); gl.bindVertexArray(vo.lint.v); api.laadi(vo.lint, lf, ln); gl.drawArrays(gl.TRIANGLE_STRIP, 0, ln); M.info.joonistusi++; }
    if (kn) { gl.useProgram(P.kuma.p); gl.uniform1f(P.kuma.u.uPeegelda, 0); korgem(vo.kuma, kf, kn); api.kopeeri(kn); }
    // osakesed: saadame ainult uued
    gl.bindBuffer(gl.ARRAY_BUFFER, vo.osake.b); if (onN > 0) { const b = OS * 4; if (onN >= N) gl.bufferSubData(gl.ARRAY_BUFFER, 0, os); else if (on0 + onN <= N) gl.bufferSubData(gl.ARRAY_BUFFER, on0 * b, os, on0 * OS, onN * OS); else { gl.bufferSubData(gl.ARRAY_BUFFER, on0 * b, os, on0 * OS, (N - on0) * OS); gl.bufferSubData(gl.ARRAY_BUFFER, 0, os, 0, (on0 + onN - N) * OS); } onN = 0; } gl.useProgram(P.osake.p); gl.bindVertexArray(vo.osake.v); api.kopeeri(N);
    const ilm = api.A.ala.ilm, w = ilm && ILM[ilm.sadu], tk = api.A.toasK || 0; if (w && tk < .97) { const vihm = w[0] === 0, pr = vihm ? P.vihm : P.ilm, u = pr.u, k = M.kaamera, U = (api.ix1 - api.ix0) / PX + 3, D = (api.iy1 - api.iy0) / PY + 14, n = Math.round(w[1] * piira(U * D / 640, .7, 3) * (ilm.saduN || 1) * (api.kv.osakesi < 2000 ? .5 : 1) * (1 - tk)); gl.useProgram(pr.p); gl.bindVertexArray(api.tyhi); gl.uniform4f(u.uIlm, w[0], n, w[2], 0); gl.uniform4f(u.uKoht, k.x + 2.5, k.y - 2.5, U, D);
      if (vihm) { const A = api.A; if (margA !== A) { margA = A; marg.fill(0); A.ala.pinnad.forEach((q, i) => { if (i < 8) marg[i] = MARG[q] || 0; }); } api.seo(2, A.tPind); gl.uniform4fv(u.uMarg, marg); } api.kopeeri(n); }
  };
  return fx;
}
R.mootorFx = { loo, V, F };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
