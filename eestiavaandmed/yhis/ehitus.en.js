// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Majad ja ehitused: ühine kood lehtedele „Kodu ümbrus“, „Majade vanus“ ja „Mis tulevik toob“.
// Tulevased majad küsime otse Ehitisregistrist, sest Maa- ja Ruumiameti hoonete kihti jõuavad need alles siis, kui maja on kaardile joonistatud.
const EHR = 'https://livekluster.ehr.ee/api/', UUS = 121300000; // EHR kood umbes aastast 2021: vanemad lõpetamata kirjed on enamasti ammu valmis majad
const HOONED = 'etak_tuletis:etak_ehr_hooned', AASTA_NYYD = new Date().getFullYear();

/* Nimed inimese keelde */
const HOONELIIGID = [[/kolme või enama korteriga|^korter(maja|elamu)/i, 'Block of flats'], [/kahe korteriga/i, 'House with two flats'], [/üksikelamu/i, 'Private house'], [/abihoone$/i, 'Shed or outbuilding'], [/^Kirik/, 'Church or prayer house'], [/suvila/i, 'Summer cottage'], [/^Kaksikelamu/, 'Semi-detached house'], [/^Ridaelamu/, 'Terraced house'], [/hulgiladu|terminal|laohoone|hoidla/i, 'Warehouse'], [/garaaž|parkimismaja/i, 'Garage'], [/büroo|ärihoone/i, 'Office building'], [/loomakasvatus/i, 'Livestock building'], [/põllumajandusmasin/i, 'Farm machinery shed'], [/põllu-|teravili|teravilja/i, 'Farm building'], [/kohvik|restoran|toitlustus/i, 'Café or restaurant'], [/hotell|hostel|majutus|puhke|külaliste/i, 'Hotel or guest house'], [/kaubandus|kiosk|turu-/i, 'Shop'], [/lasteaed|lasteasutus|lasteaia|lastehoi/i, 'Nursery school'], [/ülikooli|kutseõppe/i, 'University or college'], [/kooli |koolkodu/i, 'School'], [/teadus|haridus|õppe/i, 'Education or research building'], [/raamatukogu/i, 'Library'], [/muuseum/i, 'Museum or gallery'], [/teater|kino/i, 'Theatre, cinema or concert hall'], [/klubi|rahvamaja|meelelahutus|tantsusaal|kasiino/i, 'Club or community centre'], [/spordi|võimla|ujula|maneež|lasketiir/i, 'Sports building'], [/haigla|arstiabi|tervishoiu|sanatoorium/i, 'Hospital or clinic'], [/veterinaar/i, 'Veterinary clinic'], [/ühiselamu/i, 'Hall of residence'], [/hooldekodu|lastekodu|tugikodu|noortekodu|varjupaik|päevakeskus|rehabilitatsiooni/i, 'Care home or social centre'], [/katlamaja|energeetika|alajaam/i, 'Boiler house or energy building'], [/kaevumaja|veepuhast/i, 'Water supply building'], [/reovee|jäätme/i, 'Waste or sewage building'], [/bensiinijaam/i, 'Petrol station'], [/sõidukite/i, 'Vehicle service building'], [/bussijaam|lennujaam|sadama|transpordi/i, 'Transport building'], [/side|raadio/i, 'Communications building'], [/tööstus|kaevandamise/i, 'Industrial building'], [/pääste/i, 'Rescue service building'], [/ajalooline|muinsus/i, 'Historic building'], [/ilu- ja|teenindus/i, 'Service building']];
const liigiNimi = t => { t = (t || '').replace(/^\d+ /, '').split(' (')[0].trim(); const n = HOONELIIGID.find(r => r[0].test(t)); if (n) return n[1]; return t ? 'Special building' : 'Building'; if (t && t === t.toUpperCase()) t = t.toLocaleLowerCase('et'); return t ? t[0].toUpperCase() + t.slice(1) : 'Building'; };
const ABIHOONE = /^12744|^1242|^1243|^2302|^1252[0-9]?8/, VAIKE = /^(tn|mnt|pst|tee|teed|põik|puiestee|maantee|tänav|tänava|tänavate|allee|plats|kinnistu|kinnistute|kinnistud|krundi|kruntide|krunt|maaüksuse|maaüksuste|katastriüksuse|katastriüksuste|detailplaneering|detailplaneeringu|osaline|ja|ning|või|sellega|lähiala|lähiümbruse|ala|alade|vahelise|vaheline|kvartali|kvartal|osa|osas|positsioon|osaliselt|lõunaosa|põhjaosa|külas|küla|vald|vallas|linn|piirkonna|elamu|elamute|äri|maa|tööstuspargi|kvartaliosa)$/i;
/** Suurtähtedega kirjutatud planeeringu nimi tavaliseks. */
const planNimi = t => { t = (t || 'Detailed plan').replace(/\s+/g, ' ').trim(); if (t.replace(/[^A-ZÕÄÖÜŠŽ]/g, '').length > t.replace(/[^a-zõäöüšž]/g, '').length) t = t.split(' ').map((s, i) => { const v = s.toLocaleLowerCase('et'); return VAIKE.test(v.replace(/[,.]/g, '')) && i ? v : v.replace(/(^|[-"„(\/])(\p{L})/gu, (q, a, b) => a + b.toLocaleUpperCase('et')); }).join(' '); return t[0].toUpperCase() + t.slice(1); };
const viide = s => { const u = (s || '').match(/https?:\/\/[^\s"'<>]+/)?.[0]?.replace(/^https?:\/\/tpr\.tallinn\.ee\/(?:DetailPlanning\/Details|Link\/Proceeding)\/(DP\d+).*$/i, 'https://tpr.tallinn.ee/menetlus/$1/yld'); return u && URL.canParse(u) ? u : ''; }; // Tallinna register vahetas aadresse, riigi andmetes on vanad

/* Majade vanus */
/** Sama aasta kümnetel naabritel tähendab, et register täideti korraga, mitte et kõik valmisid samal aastal (nimekiri: majad/taide.json). */
let taide = {}; const taideAasta = (y, o) => !!(taide[o[1]]?.includes(y) || taide[o[1] + '|' + o[2]]?.includes(y));
/* Üks järjestatud skaala: vanem on heledam ja soojem, uuem tumedam ja sinisem, et vahet näeks ka värvipime */
const SKAALA = [[1880, '#fff0a8'], [1910, '#ffcb5c'], [1930, '#ff9d4d'], [1950, '#f7707a'], [1970, '#d661bb'], [1990, '#ab6ae8'], [2020, '#4f66e0']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), varvus = y => { const i = SKAALA.findIndex(s => s[0] >= y); if (i < 1) return i ? SKAALA.at(-1)[1] : SKAALA[0][1]; const [a, p] = SKAALA[i - 1], [b, q] = SKAALA[i], f = (y - a) / (b - a), P = rgb(p), Q = rgb(q); return `rgb(${P.map((v, k) => Math.round(v + (Q[k] - v) * f))})`; };

/* Ehitisregister */
let ehrVabu = 6; const ehrOotel = [], ehrJark = f => new Promise((ok, ei) => { const k = () => { ehrVabu--; f().then(ok, ei).finally(() => { ehrVabu++; ehrOotel.shift()?.(); }); }; ehrVabu > 0 ? k() : ehrOotel.push(k); });
const ehrRuudud = new Map(), ehrMajad = new Map(), RUUT = 700;
/** Ühe ruudu uued hooned, mis on pooleli või plaanis: ainult koodid. Rajatisi (teed, torud, kaablid; kood algab kahega) ei võta. */
const ehrRuut = (i, j) => { const k = i + '/' + j; if (!ehrRuudud.has(k)) ehrRuudud.set(k, ehrJark(async () => {
  const x = i * RUUT, y = j * RUUT, r = await fetch(EHR + 'document/v1/document/buildings-by-geometry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ type: 'Polygon', coordinates: [[[x, y], [x + RUUT, y], [x + RUUT, y + RUUT], [x, y + RUUT], [x, y]]] }) }); if (!r.ok) throw Error('EHR ' + r.status);
  return (await r.json()).filter(b => /_(PYSTI|KAVAN)$/.test(b.buildingState || '') && /^1\d{8}$/.test(b.ehrCode) && +b.ehrCode >= UUS).map(b => b.ehrCode);
}).catch(e => { ehrRuudud.delete(k); throw e; })); return ehrRuudud.get(k); };
const ehrMaja = kood => { if (!ehrMajad.has(kood)) ehrMajad.set(kood, ehrJark(async () => {
  const E = (await hangi(EHR + 'building/v3/buildingData?ehr_code=' + kood, 15000)).ehitis, A = E.ehitiseAndmed, P = E.ehitisePohiandmed, o = (A.taisaadress || '').split(', ').map(s => s.trim()), kaos = A.kaosIdPeamine || A.kaosKood || '';
  const kujud = (E.ehitiseKujud?.ruumikuju || []).map(k => k.geometry).filter(g => g?.type === 'Polygon').map(g => ({ type: 'Polygon', coordinates: g.coordinates.map(r => r.map(c => LEST.ll(c[0], c[1]))), kese: [0, 1].map(i => g.coordinates[0].reduce((s, c) => s + c[i], 0) / g.coordinates[0].length) }));
  const m2 = Math.round(+P.suletud_netopind) || 0, liik = liigiNimi(A.kaosIdTxt || A.nimetus);
  return { kood: +kood, pool: /_PYSTI$/.test(A.seisund), n: liik, abi: ABIHOONE.test(kaos) || /kuur|abihoone|garaaž$|alajaam/i.test(liik) || m2 > 0 && m2 < 60, t: (o.at(-1) || '').split(/\s*\/\/\s*/).filter((s, i, L) => s && !(i && /^\d+\/\d+$/.test(s) && L[0].endsWith(' ' + s.split('/')[0]))).join(' / ') || 'No address', kus: o.slice(1, -1).reverse(), m2, k: +P.maxKorrusteArv || 0, h: +P.korgus || 0, aeg: (A.verTekkAeg || '').slice(0, 10), kujud };
}).catch(e => { ehrMajad.delete(kood); throw e; })); return ehrMajad.get(kood); };
/** Pooleli ja plaanis hooned ristkülikus (L-EST97). `on` ütleb, millised koodid on juba olemas ja mida pole vaja küsida. */
async function ehrTulemas(x0, y0, x1, y1, on = () => false) {
  const R = []; for (let i = Math.floor(x0 / RUUT); i * RUUT < x1; i++) for (let j = Math.floor(y0 / RUUT); j * RUUT < y1; j++) R.push(ehrRuut(i, j));
  const K = [...new Set((await Promise.all(R)).flat())].filter(k => !on(+k)), T = await Promise.allSettled(K.map(ehrMaja)); if (K.length && T.every(t => t.status === 'rejected')) throw Error('EHR');
  return T.filter(t => t.value?.kujud.length).map(t => t.value);
}
const ehrLink = kood => `https://livekluster.ehr.ee/ui/ehr/v1/building/${kood}`;

/* Planeeringud */
const tallinnas = b => b[2] > 24.5 && b[0] < 24.95 && b[3] > 59.33 && b[1] < 59.6;
/** Tallinna register: planeeringud, mis on alles tegemisel. Ilma kastita kõik. */
const TPR = b => 'https://gis.tallinn.ee/arcgis/rest/services/detailplaneeringud/Detailplaneeringute_alad_TPR/FeatureServer/0/query?' + new URLSearchParams({ where: "tyyp='menetletav'", outFields: 'objectid,nimetus,seisundi_nimi,seisundi_kp,eesmark,alustamiseaeg,lopetamiseaeg,avliik_nimi,link_sum_andmetele', outSR: 4326, geometryPrecision: 5, f: 'geojson', ...(b ? { geometry: b.map(v => v.toFixed(5)).join(), geometryType: 'esriGeometryEnvelope', inSR: 4326, spatialRel: 'esriSpatialRelIntersects' } : {}) });
/** Kas punkt (L-EST97) on ala sees; ala nurgad on kraadides. */
const alaSees = (g, x, y) => { let on = false; for (const r of g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []) { const P = r.map(c => LEST.xy(c[0], c[1])); for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; } return on; };
