// Kui kaugele näeb: maapinna kõrgus Mapterhornist (Eestis Maa- ja Ruumiameti laserkõrgused), tornide ja mastide kõrgus ETAK-ist ja tornide pidajatelt; arvutab arvuta.js taustal
// Vaatekohad: nimi, pikkus, laius, kõrgus maapinnast, kas see on vaaterõdu (1) või ainult torni kogukõrgus (0), lugu
const TORNID = [
  ['Suur Munamägi', 27.0601, 57.71398, 29.1, 1, 'Baltimaade kõrgeima mäe torn. Vaaterõdu on 29 m kõrgusel.'],
  ['Tallinna teletorn', 24.88744, 59.47121, 170, 1, 'Eesti kõrgeim vaateplatvorm, 170 m maapinnast.'],
  ['Pesapuu torn Rõuges', 26.9374, 57.72762, 27, 1, 'Suurte linnupesadega torn ürgoru serval. Ülemine pesa on 27 m kõrgusel.'],
  ['Emumäe torn', 26.37421, 58.93755, 21.5, 0, 'Pandivere kõrgustiku kõrgeim mägi. Torn on 21,5 m kõrge.'],
  ['Harimäe torn', 26.35755, 57.98332, 24, 1, 'Otepää kuplite kohal. Ülemine rõdu on 24 m kõrgusel.'],
  ['Kõpu tuletorn', 22.19966, 58.91595, 37.7, 0, 'Seisab Hiiumaa kõrgeimal mäel. Torn on 38 m kõrge.'],
  ['Sõrve tuletorn', 22.05536, 57.90982, 53, 0, 'Saaremaa lõunatipus, üle vee on Läti. Torn on 53 m kõrge.'],
  ['Pakri tuletorn', 24.03771, 59.38742, 52, 0, 'Kõrgel pankrannikul. Torn on 52 m kõrge.'],
  ['Iisaku torn', 27.30597, 59.10682, 28, 0, 'Peipsi ja Kuremäe vahel künka otsas. Torn on 28 m kõrge.'],
  ['Valgesoo torn', 27.05759, 58.15347, 23.8, 1, 'Raba serval Põlvamaal. Ülemine rõdu on 24 m kõrgusel.'],
  ['Ninaotsa torn', 22.43871, 58.99318, 15.3, 1, 'Hiiumaal mere ääres. Rõdu on 15 m kõrgusel.'],
  ['Mukri raba torn', 24.98507, 58.74033, 14, 1, 'Raplamaa vanima raba kohal. Rõdu on 14 m kõrgusel.'],
  ['Viru raba torn', 25.6545, 59.46853, 11.4, 0, 'Lahemaa kuulsaim rabatorn. Torn on 11 m kõrge.'],
];
/* Mida otsida: nimi, liik, pikkus, laius, kõrgus maapinnast, kuju täisekraanil (kujud.js). Ilma kõrguseta kohas peab paistma vähemalt 20 m kõrgune maja või puu */
const KOHAD = `Narva|l|28.192|59.377||linn3;Kunda|l|26.518|59.502;Tapa|l|25.963|59.262;Paldiski|l|24.08|59.349;Valga|l|26.032|57.777||linn2;Keila|l|24.421|59.311;Tõrva|l|25.925|58.003;Viljandi|l|25.588|58.365||linn2;Rapla|l|24.794|59.006;Haapsalu|l|23.541|58.94||linn2;Loksa|l|25.722|59.582;Mustvee|l|26.935|58.848;Võru|l|27.009|57.839||linn2;Elva|l|26.413|58.223;Kallaste|l|27.163|58.663;Tamsalu|l|26.111|59.161;Lihula|l|23.832|58.685;Otepää|l|26.496|58.058;Jõhvi|l|27.414|59.358||linn2;Pärnu|l|24.503|58.387||linn3;Tallinn|l|24.745|59.437||linn4;Tartu|l|26.729|58.378||linn4;Kohtla-Järve|l|27.288|59.403||linn2;Rakvere|l|26.362|59.348||linn2;Põltsamaa|l|25.979|58.655;Antsla|l|26.529|57.829;Kärdla|l|22.748|58.999;Jõgeva|l|26.387|58.744;Karksi-Nuia|l|25.547|58.103;Räpina|l|27.464|58.098;Sillamäe|l|27.763|59.396||linn2;Kiviõli|l|26.968|59.355;Maardu|l|24.99|59.468||linn2;Kehra|l|25.329|59.336;Kuressaare|l|22.485|58.253||linn2;Türi|l|25.425|58.81;Paide|l|25.57|58.887;Põlva|l|27.058|58.054;Rõuge|l|26.925|57.729;Väike-Maarja|l|26.249|59.127;Petseri|l|27.608|57.813;Pihkva|l|28.334|57.817||linn3;Slantsõ|l|28.087|59.117||linn2;Oudova|l|27.815|58.743;Jaanilinn|l|28.219|59.374||linn2;Alūksne|l|27.051|57.42;Gulbene|l|26.751|57.176;Ape|l|26.69|57.54;Smiltene|l|25.905|57.424;Valmiera|l|25.426|57.539||linn2
Väike Munamägi|m|26.5134|58.037;Kuutsemägi|m|26.3275|58.0286;Vällamägi|m|27.0665|57.7356;Emumägi|m|26.3742|58.9375;Dēliņkalns, Läti|m|26.9434|57.5424
Naissaar|s|24.52|59.571;Prangli|s|25.003|59.628;Aegna|s|24.762|59.581;Osmussaar|s|23.393|59.289;Vormsi|s|23.252|59.004;Muhu|s|23.236|58.596;Saaremaa|s|22.33|58.53;Hiiumaa|s|22.62|58.83;Abruka|s|22.508|58.149;Vilsandi|s|21.863|58.381;Kihnu|s|23.988|58.126;Ruhnu|s|23.243|57.802;Suur-Pakri|s|23.907|59.326;Mohni|s|25.805|59.678
Porkkala, Soome|r|24.41|59.99;Hanko, Soome|r|22.968|59.825;Kolka neem, Läti|r|22.59|57.75;Miķeļtornis, Läti|r|21.98|57.598
Helsingi kõrghooned|l|24.9795|60.1875|130|korged;Tallinna teletorn|t|24.88744|59.47121|314|teletorn;Suure Munamäe torn|t|27.0601|57.71398|29|munamagi;Koeru telemast|t|26.05653|58.9747|349|vant;Valgjärve telemast|t|26.6781|58.09721|347|vant;Kohtla-Nõmme mast|t|27.19669|59.34808|254|vant;Eesti elektrijaama korstnad|t|27.90405|59.27408|250|eesti;Balti elektrijaama korstnad|t|28.11641|59.35294|180|balti;Iru elektrijaama korsten|t|24.92586|59.45197|200|iru;Pärnu telemast|t|24.57567|58.37777|196|vore;Tartu telemast|t|26.70208|58.36204|192|vore;Orissaare mast|t|23.06659|58.55858|187|vant;Oleviste kirik|t|24.74744|59.44134|124|kirik;Kõpu tuletorn|t|22.19966|58.91595|36|kopu;Sõrve tuletorn|t|22.05536|57.90982|52|sorve;Pakri tuletorn|t|24.03771|59.38742|52|pakri
Peipsi järv|v|27.4|58.9|1.7;Peipsi järv|v|27.3|58.75|1.7;Peipsi järv|v|27.5|58.55|1.7;Peipsi järv|v|27.1|58.88|1.7;Võrtsjärv|v|26.05|58.32|1.7;Võrtsjärv|v|26.02|58.24|1.7;Pihkva järv|v|27.9|57.98|1.7;Pihkva järv|v|27.75|58.08|1.7`.split(/[;\n]/).map(s => { const [t, l, lon, lat, k, kuju] = s.split('|'); return { t, l, lon: +lon, lat: +lat, k: +k || 20, kuju: kuju || { l: 'linn1', m: 'magi', s: 'saar', r: 'rannik', v: 'jarv' }[l] }; });
const LIIK = { l: 'linn', m: 'mägi', s: 'saar', r: 'rannik', t: 'torn', v: 'järv' };
Object.assign(IKOON, { vaade: '<path fill-rule="evenodd" d="M12 5C6.500 5 2.700 9 1.500 12c1.200 3 5 7 10.500 7s9.300-4 10.500-7C21.300 9 17.500 5 12 5zm0 2.800a4.200 4.200 0 1 1 0 8.400 4.200 4.200 0 0 1 0-8.400zm0 2.200a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>', mk: '<path d="M2 20 9 7l4 7 2.500-4L22 20z"/>', mast: '<path d="M10.8 2h2.4l3.800 20h-2.500l-.6-3.200h-3.800L9.500 22H7zm-.2 14.300h2.800L12 8.500z"/>' });
const PILT = { l: 'kula', m: 'mk', s: 'saar', r: 'saar', t: 'mast', v: 'tilk' }, VARVID2 = { l: '#7a4b1e', m: '#5a6b2a', s: '#1b7355', r: '#1b7355', t: '#51407a', v: '#1874b5' };
const ILM = [['põhja', 'põhjas'], ['kirdesse', 'kirdes'], ['itta', 'idas'], ['kagusse', 'kagus'], ['lõunasse', 'lõunas'], ['edelasse', 'edelas'], ['läände', 'läänes'], ['loodesse', 'loodes']], ilm = a => ILM[Math.round(a / 45) % 8], km = d => nf(d / 1000, d < 10000 ? 1 : 0) + '\u00a0km';
const SILM = 1.7, KORGUSED = [[1.7, 'Maapinnalt'], [10, 'Katuselt, 10 m'], [30, 'Kortermaja katuselt, 30 m'], [100, 'Kõrghoonest, 100 m']];
let m, siin, silm = 0, torn = null, tulem = null, naha = [], sihiks = null, nool, sihtnool, kirjuta = () => {}, jrk = 0, koik = false;

/* Arvutus taustal; kui brauser seda ei oska, siis samas aknas */
let tooline, ootel = new Map();
const loeTulemust = e => { const o = ootel.get(e.data.nr); if (!o) return; ootel.delete(e.data.nr); e.data.viga ? o.ei(Error(e.data.viga)) : o.jah(e.data.r); };
const korda = (k, nr) => { if (tooline === undefined) { try { tooline = typeof OffscreenCanvas === 'undefined' ? null : new Worker(document.querySelector('script[src^="arvuta.js"]')?.src || 'arvuta.js'); } catch { tooline = null; } if (tooline) { tooline.onmessage = loeTulemust; tooline.onerror = () => { tooline = null; for (const [n, o] of ootel) { ootel.delete(n); arvuta(o.k).then(o.jah, o.ei); } }; } }
  return tooline ? new Promise((jah, ei) => { ootel.clear(); ootel.set(nr, { jah, ei, k }); tooline.postMessage({ nr, ...k }); }) : arvuta(k); };

/* Nähtav ala: suuna ja kauguse tabel läheb otse videokaardile, seega on serv igas suurenduses sujuv */
let gl, prog, vork, tipud, vaadeTex, tulemKaardil = null, avane = 1, VN = 48;
const kiht = { id: 'naha', type: 'custom', renderingMode: '2d',
  onAdd(_, g) {
    gl = g; const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'in vec4 a; uniform vec2 S, O; out vec2 e; void main() { e = a.zw; gl_Position = vec4(a.xy * S + O, 0., 1.); }'], [gl.FRAGMENT_SHADER, `precision highp float; in vec2 e; uniform sampler2D T; uniform float R, M, p; out vec4 o;
float tabel(vec2 g) { float r = length(g), q = r < 2184. ? (r - 12.) / 12. : 181. + log(r / 2184.) / log(1.0055); return texture(T, vec2(atan(g.x, g.y) / 6.2831853 + .5 / ${SUUNDI}., (q + .5) / M)).r; }
void main() { float r = length(e); if (r > R * p) discard; float maa = 0., korge = 0., w = fwidth(e.x) + fwidth(e.y); // kaugelt vaadates katab ekraanitäpp suure ala, seega keskmine üheksast kohast
  for (int i = 0; i < 9; i++) { vec2 g = e + vec2(float(i % 3) - 1., float(i / 3) - 1.) * w * .45; float v = tabel(g); maa += smoothstep(.80, .97, v) / 9.; korge += smoothstep(.20, .60, v) / 9.; }
  float serv = 1. - smoothstep(.93, 1., r / (R * p)); vec3 c = mix(vec3(.96, .72, .36), vec3(.95, .47, .10), maa); float a = mix(korge * .42, .66, maa); vec3 t = vec3(.09, .13, .32); float b = .20 * (1. - korge); o = vec4(c * a * serv + t * b * (1. - a) * serv, (a + b * (1. - a)) * serv); }`]]) { const x = gl.createShader(k); gl.shaderSource(x, '#version 300 es\n' + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); prog = { p, u: Object.fromEntries('S O T R M p'.split(' ').map(n => [n, gl.getUniformLocation(p, n)])) };
    vork = gl.createVertexArray(); tipud = gl.createBuffer(); gl.bindVertexArray(vork); gl.bindBuffer(gl.ARRAY_BUFFER, tipud); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); const I = []; for (let j = 0; j < VN; j++) for (let i = 0; i < VN; i++) { const q = j * (VN + 1) + i; I.push(q, q + 1, q + VN + 1, q + 1, q + VN + 2, q + VN + 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null); vaadeTex = gl.createTexture();
  },
  render() {
    if (!tulem) return; const { R, M, lon, lat } = tulem;
    if (tulemKaardil !== tulem) { tulemKaardil = tulem; const X = mercX(lon), Y = mercY(lat), C = 40075016.686 * Math.cos(lat * KR), L = R * 1.03, A = new Float32Array((VN + 1) ** 2 * 4); tulem.C = C; let n = 0; // nurgad saavad täpse kauguse ja suuna, vahepealse arvutab videokaart
      for (let j = 0; j <= VN; j++) for (let i = 0; i <= VN; i++) { const x = (2 * i / VN - 1) * L, y = (1 - 2 * j / VN) * L, lo = mercLo(X + x / C), la = mercLa(Y - y / C), d = vahe(lon, lat, lo, la), a = suund(lon, lat, lo, la); A[n++] = x; A[n++] = y; A[n++] = d * Math.sin(a); A[n++] = d * Math.cos(a); }
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, tipud); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vaadeTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SUUNDI, M, 0, gl.RED, gl.UNSIGNED_BYTE, tulem.pilt); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    const o = m.project([lon, lat]), c = m.getCanvas(), w = c.clientWidth, h = c.clientHeight, e = 512 * 2 ** m.getZoom() / tulem.C; gl.useProgram(prog.p); gl.uniform2f(prog.u.S, 2 * e / w, 2 * e / h); gl.uniform2f(prog.u.O, 2 * o.x / w - 1, 1 - 2 * o.y / h); gl.uniform1f(prog.u.R, R); gl.uniform1f(prog.u.M, M); gl.uniform1f(prog.u.p, avane); gl.uniform1i(prog.u.T, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vaadeTex);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vork); gl.drawElements(gl.TRIANGLES, VN * VN * 6, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
  } };
let avab = 0; const avaPilt = () => { cancelAnimationFrame(avab); if (rahulik.matches) { avane = 1; return m.triggerRepaint(); } const t0 = performance.now(), samm = t => { const f = Math.max(0, Math.min(1, (t - t0) / 1500)); avane = Math.max(.02, 1 - (1 - f) ** 3); m.triggerRepaint(); if (f < 1) avab = requestAnimationFrame(samm); }; avane = .02; avab = requestAnimationFrame(samm); };
/** Ringid kauguse lugemiseks. */
function ringid() {
  const { lon, lat, kuni: kaugus } = tulem, s = kaugus > 45000 ? 20 : kaugus > 18000 ? 10 : kaugus > 7000 ? 5 : 1, f = siht(lon, lat), L = [], N = []; for (let r = s; r * 1000 < Math.max(kaugus * 1.02, s * 1000 + 1) && L.length < 7; r += s) { const p = a => { const [x, y] = f(a, r * 1000); return [mercLo(x), mercLa(y)]; }; L.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 121 }, (_, i) => p(i * Math.PI / 60)) } }); for (const a of r > s ? [0, Math.PI] : [Math.PI]) N.push({ type: 'Feature', properties: { t: `${r} km` }, geometry: { type: 'Point', coordinates: p(a) } }); }
  allikas(m, 'ringid', FC(L)); allikas(m, 'ringinimed', FC(N));
}
/** Kaardil võib varasemast liikumisest olla oma varu sees: see arvatakse uuest maha, muidu liituksid need. */
const mahuta = (b, v) => m.fitBounds(b, { padding: v, maxZoom: 13, duration: rahulik.matches ? 0 : 900 });
function kaardile(vaade = true) {
  if (!m || !siin) return; const ll = [siin.lon, siin.lat]; nool?.remove(); nool = mark(m, ...LEST.xy(...ll), { ikoon: 'vaade', varv: '#f2701c', nimi: siin.t, valitud: true }); if (!tulem) return;
  ringid(); if (vaade) { const r = Math.max(2500, Math.min(tulem.kuni * .9, 62000)), f = siht(...ll), p = a => { const [x, y] = f(a, r); return [mercLo(x), mercLa(y)]; }, [N, E, S, W] = [0, .5, 1, 1.5].map(a => p(a * Math.PI)); mahuta([[W[0], S[1]], [E[0], N[1]]], varu(lai.matches ? 24 : 2)); } avaPilt();
}

/* Vastus */
const loend = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' ja ' + L.at(-1) : L[0];
function kokku() {
  const N = new Map(); tulem.paistab.forEach((v, i) => { if (!v) return; const k = KOHAD[i], [d, a, vaja] = v; if (vaja > k.k || k.lon === siin.lon) return; const e = N.get(k.t); if (!e || d < e.d) N.set(k.t, { ...k, d, a, vaja }); }); return [...N.values()].sort((p, q) => p.d - q.d);
}
function naita() {
  const { kaugus, kuhupoole, tavaline, kuni } = tulem; naha = kokku(); const madal = silm < 12 && !(torn && silm === torn[3]), T = torn && silm === torn[3], E = [...naha].reverse(), esile = [...new Set([...E.filter(k => k.l !== 't').slice(0, 4), ...E.slice(0, 3)])].slice(0, 5).sort((a, b) => b.d - a.d);
  $('vastus2').innerHTML = `<p class="suur">${madal ? 'Ilma puude ja majadeta näeksid' : 'Selge ilmaga näed'} kuni ${km(kuni)} kaugusele<small>${kaugus > kuni * 1.15 ? `Üksikud kõrgemad kohad ${ilm(kuhupoole)[1]} paistavad ka ${km(kaugus)} kauguselt. ` : `Kõige kaugemale ulatub vaade ${ilm(kuhupoole)[0]}. `}${esile.length ? `Näha on ka ${loend(esile.map(k => esc(k.t.replace(', ', ' (') + (k.t.includes(', ') ? ')' : ''))))}.` : ''}</small></p>`
    + (madal ? '<div class="rohk"><p style="margin:0"><strong>Puud ja majad jäävad tegelikult ette.</strong> Arvutus tunneb ainult maapinda. Nii madalalt vaadates on päris vaade enamasti palju lühem.</p></div>' : '') + (T && silm < 20 ? '<p class="mut">Torn on madalam kui vana mets. Üle lageda näeb hästi, aga kaugemal võivad puud ette jääda.</p>' : '') + (T && !torn[4] ? '<p class="mut">Vaaterõdu täpset kõrgust me ei tea, arvutasime torni tipust.</p>' : '');
  loetelu(); kumerus(); $('tais').hidden = false; ohk();
}
/* Kui kaugele praegune õhk näha laseb (ilmaennustus) */
let nahtavus = 2e4;
async function ohk() {
  const nr = jrk, { lon, lat } = tulem; nahtavus = 2e4; $('ohk').textContent = ''; let n = null; try { const w = await pilved([[lat, lon]]); n = pilvAjal(w, 0, Date.now(), w.N); } catch (e) { console.warn(e.message); } if (nr !== jrk || n === null) return; nahtavus = n;
  $('ohk').textContent = n >= 2e4 ? 'Praegu on õhk selge: nähtavus on üle 20 km.' : n < 1000 ? 'Praegu on udu: nähtavus on alla 1 km.' : `Praegu on nähtavus umbes ${Math.round(n / 1000)} km, kaugemad kohad ei paista.`;
}
function ringi() {
  const k = naha.find(q => q.t === sihiks); ringipilt.ava({ ...tulem, nahtavus, az: k ? k.a : tulem.kuhupoole, nimi: `Vaade ringi: ${siin.t}`, naha: naha.map(q => ({ t: q.t, a: q.a, d: q.d, kuju: q.kuju, k: q.l === 't' ? q.k : 0, x: q.lon, kaugel: km(q.d) })), piire: silm >= 8, sulgus: () => $('tais').focus({ preventScroll: true }) });
}
function loetelu() {
  const L = [...naha].reverse(), osa = koik ? L : L.slice(0, 6); $('nahapea').hidden = false; $('naha').innerHTML = L.length ? `<ul class="kohad naha">${osa.map(k => `<li><button type="button" data-n="${esc(k.t)}" aria-pressed="${sihiks === k.t}"><i style="--v:${VARVID2[k.l]}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[PILT[k.l]]}</svg></i><b>${esc(k.t)}</b><u>${km(k.d)} ${ilm(k.a)[1]}</u></button></li>`).join('')}</ul>${L.length > 6 ? `<button type="button" class="nupp vaikne" id="koik">${koik ? 'Näita vähem' : `Näita kõiki ${L.length} kohta`}</button>` : ''}<p class="mut">Linn, mägi või saar on kirjas siis, kui seal paistaks 20 m kõrgune maja või puu. Tornidel ja korstnatel paistab tipp.</p>` : '<p>Suuremaid linnu, saari ega torne siit ei paista. Proovi kõrgemalt.</p>';
}
function kumerus() { const d = Math.max(5, Math.round(tulem.kuni / 1000)), v = (d * 1000) ** 2 * KUMER; $('kumerus').innerHTML = fakt('vaade', '#2f6b3a', `${nf(v)} m`, `võtab ära maakera kumerus, kui vaatad ${d} km kaugusele. Seepärast aitab kõrgemale ronimine rohkem kui hea binokkel.`); }
/** Joon vaataja juurest valitud kohani. */
function siht2(t) {
  const k = naha.find(k => k.t === t); sihtnool?.remove(); sihtnool = null; if (!k || sihiks === t) { sihiks = null; if (m) allikas(m, 'siht', FC([])); return loetelu(); } sihiks = t; loetelu(); if (!m) return;
  const f = siht(siin.lon, siin.lat), c = Array.from({ length: 41 }, (_, i) => { const [x, y] = f(k.a * KR, k.d * i / 40); return [mercLo(x), mercLa(y)]; }); allikas(m, 'siht', FC([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }, { type: 'Feature', properties: { t: `${k.t}\n${km(k.d)}` }, geometry: { type: 'Point', coordinates: [k.lon, k.lat] } }]));
  sihtnool = mark(m, ...LEST.xy(k.lon, k.lat), { ikoon: PILT[k.l], varv: VARVID2[k.l], nimi: k.t, vajuta: () => hypikaken(m, [k.lon, k.lat], `${k.t}, ${km(k.d)} ${ilm(k.a)[1]}`) }); leheKoht(1);
  mahuta([[Math.min(siin.lon, k.lon), Math.min(siin.lat, k.lat)], [Math.max(siin.lon, k.lon), Math.max(siin.lat, k.lat)]], ((v) => ({ ...v, top: v.top + 44, bottom: v.bottom + 30 }))(varu(lai.matches ? 60 : 26)));
}

/* Koht ja kõrgus */
const hash = () => { if (siin.oma) ajalukku('#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y), silm].join('|'))); };
const korgused = () => { const L = torn ? [[torn[3], `${/tuletorn/.test(torn[0]) ? 'Tuletornist' : 'Tornist'}, ${nf(torn[3])} m`], [1.7, 'Jalamilt']] : KORGUSED; $('korgused').innerHTML = L.map(([h, t]) => `<button type="button" data-h="${h}" aria-pressed="${h === silm}">${t}</button>`).join(''); };
const tornid = () => { $('tornid').innerHTML = TORNID.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${t === torn}">${t[0]}</button>`).join(''); };
async function vali(k, h, vaade = true) {
  const nr = ++jrk; if (!k.lon) [k.lon, k.lat] = LEST.ll(k.x, k.y); siin = k; torn = TORNID.find(t => vahe(t[1], t[2], k.lon, k.lat) < (t[0] === k.t ? 2000 : 60)) || null; if (torn) { k.lon = torn[1]; k.lat = torn[2]; }
  silm = h > 0 && h <= 400 ? h : torn ? torn[3] : /^Koht kaardil/.test(k.t) ? 1.7 : 10; sihiks = null; koik = false; sihtnool?.remove(); hypik?.remove(); if (m) allikas(m, 'siht', FC([]));
  const valik = [...(torn ? [[torn[3]], [1.7]] : KORGUSED)].some(q => q[0] === silm); if (!valik) silm = torn ? torn[3] : 10; korgused(); tornid(); hash();
  $('pealkiri').textContent = siin.t; $('alapealkiri').textContent = torn ? torn[5].replace(/(\d) m\b/g, '$1\u00a0m') : 'Vaata, kui kaugele siit näeks.'; $('lingid').innerHTML = k.oma && !torn ? siia(k, ['meri', 'maapind', 'paike', 'fotod']) : ''; $('lingidpea').hidden = !(k.oma && !torn);
  if (!tulem) $('vastus2').innerHTML = '<p class="suur" data-viga>Arvutan …<small>Laen maapinna kõrgused ja vaatan igasse suunda.</small></p>'; $('leht').classList.add('arvutab'); const aeg = setTimeout(() => { if (nr === jrk && !$('leht').dataset.viga) teade('Arvutan vaadet …', 30000); }, 700);
  try {
    const r = await korda({ lon: k.lon, lat: k.lat, silm: silm <= 1.7 ? SILM : silm + SILM, ulatus: 110000, kohad: KOHAD.map(q => [q.lon, q.lat]) }, nr); if (nr !== jrk) return; clearTimeout(aeg); vaikus(); tulem = { ...r, lon: k.lon, lat: k.lat }; naita(); kaardile(vaade);
  } catch (e) { clearTimeout(aeg); if (nr !== jrk) return; vaikus(); console.warn(e); tulem = null; m?.triggerRepaint(); $('nahapea').hidden = $('tais').hidden = true; $('ohk').textContent = ''; $('naha').innerHTML = $('kumerus').innerHTML = ''; if (m) { allikas(m, 'ringid', FC([])); allikas(m, 'ringinimed', FC([])); } $('vastus2').innerHTML = '<p class="suur" data-viga>Kõrgusi ei saanud laadida<small>Mapterhorni kaardid praegu ei vasta. Kontrolli ühendust ja proovi uuesti.</small></p><button type="button" class="nupp" id="uuesti">Proovi uuesti</button>'; $('uuesti').onclick = () => vali(k, silm); kaardile(false); } finally { if (nr === jrk) $('leht').classList.remove('arvutab'); }
}
const tornist = t => { const [x, y] = LEST.xy(t[1], t[2]); return { t: t[0], x, y, lon: t[1], lat: t[2], oma: true }; };

(async () => {
  tornid(); $('tais').innerHTML = `${Ringi.LAIENDA}Vaata siit ringi`; $('tais').onclick = ringi; const uus = k => { kirjuta(k.t); leheKoht(1); document.querySelector('.sisu').scrollTop = 0; vali({ ...k, oma: true }); };
  $('tornid').onclick = e => { const t = TORNID[e.target.dataset.i]; if (t) uus(tornist(t)); };
  $('korgused').onclick = e => { const h = +e.target.dataset?.h; if (!h || h === silm) return; const k = { ...siin, oma: true }; vali(k, h); document.querySelector(`#korgused [data-h="${h}"]`)?.focus({ preventScroll: true }); };
  $('naha').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'koik') { koik = !koik; loetelu(); $('koik').focus({ preventScroll: true }); return; } siht2(b.dataset.n); document.querySelector(`#naha [data-n="${CSS.escape(b.dataset.n)}"]`)?.focus({ preventScroll: true }); };
  kirjuta = otsing($('otsi'), $('vasted'), async q => { const n = lame(q), L = TORNID.filter(t => lame(t[0]).includes(n)).map(t => ({ ...tornist(t), pikk: t[5] })); let A = []; try { A = await aadressid(q); } catch (e) { if (!L.length) throw e; } return [...L, ...A].slice(0, 8); }, uus, () => vali({ ...tornist(TORNID[0]), oma: false }));
  const [t, x, y, h] = decodeURIComponent(location.hash.slice(1)).split('|'); let algus = null; if (+x && +y) { algus = { t: t || 'Koht kaardil', x: +x, y: +y, oma: true }; kirjuta(algus.t); } else meenuta(k => { algus = { ...k, oma: true }; kirjuta(k.t); });
  const koht0 = algus || { ...tornist(TORNID[0]), oma: false }, too = vali(koht0, +h || 0, false);
  m = await avaKaart({ asukoht: (lon, lat) => kaardilt(lon, lat, uus), keskel: [koht0.lon, koht0.lat], suum: 8 }); m.setMinZoom(5.5);
  const K = m.getStyle().layers, nimed = K.find(l => l.type === 'symbol').id, tee = K.find(l => l.type === 'line' && /highway|road/.test(l.id))?.id;
  m.addSource('reljeef', { type: 'raster-dem', tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, maxzoom: 12, bounds: [20, 56.5, 30.5, 60.8] }); m.addLayer({ id: 'reljeef', type: 'hillshade', source: 'reljeef', minzoom: 8.5, paint: { 'hillshade-exaggeration': .42, 'hillshade-shadow-color': '#4b5a48', 'hillshade-highlight-color': '#fff', 'hillshade-accent-color': '#5a6b50' } }, tee || nimed);
  m.addLayer(kiht, nimed); for (const i of ['ringid', 'ringinimed', 'siht']) allikas(m, i, FC([]));
  m.addLayer({ id: 'ringid', type: 'line', source: 'ringid', paint: { 'line-color': '#1f3a27', 'line-width': 1.3, 'line-opacity': .55, 'line-dasharray': [2, 3] } }, nimed);
  m.addLayer({ id: 'siht-alus', type: 'line', source: 'siht', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 7 } }); m.addLayer({ id: 'siht', type: 'line', source: 'siht', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#1f5a2c', 'line-width': 3.5 } });
  m.addLayer({ id: 'ringinimed', type: 'symbol', source: 'ringinimed', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5 }, paint: { 'text-color': '#1f3a27', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  m.addLayer({ id: 'siht-nimi', type: 'symbol', source: 'siht', filter: ['==', ['geometry-type'], 'Point'], layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 13.5, 'text-anchor': 'top', 'text-offset': [0, .4], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#17301c', 'text-halo-color': '#fff', 'text-halo-width': 2.4 } });
  legend(m, [['punkt', '#f0802a', 'Maapind on näha'], ['punkt', '#f3cf93', 'Ainult puude ja majade tipud'], ['punkt', '#a9aeb9', 'Jääb varju'], ['vaade', '#f2701c', 'Siit vaatad'], ['tapid', '#1f3a27', 'Kaugus vaatajast']]);
  m.on('click', e => kaardilt(e.lngLat.lng, e.lngLat.lat, uus)); m.jumpTo({ center: [koht0.lon, koht0.lat], zoom: 8, padding: varu(20) }); await too; if (tulem) kaardile(); document.body.classList.add('valmis');
})();
