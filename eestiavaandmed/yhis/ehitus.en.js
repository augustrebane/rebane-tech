// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Majad ja ehitused: ühine kood lehtedele „Kodu ümbrus“, „Majade vanus“ ja „Mis tulevik toob“.
// Tulevased majad küsime otse Ehitisregistrist, sest Maa- ja Ruumiameti hoonete kihti jõuavad need alles siis, kui maja on kaardile joonistatud.
const EHR = 'https://livekluster.ehr.ee/api/', UUS = 121300000; // EHR kood umbes aastast 2021: vanemad lõpetamata kirjed on enamasti ammu valmis majad
const HOONED = 'etak_tuletis:etak_ehr_hooned', AASTA_NYYD = new Date().getFullYear();

/* Nimed inimese keelde */
const HOONELIIGID = [[/kolme või enama korteriga|^korter(maja|elamu)/i, 'Block of flats'], [/kahe korteriga/i, 'House with two flats'], [/üksikelamu/i, 'Private house'], [/abihoone$/i, 'Shed or outbuilding'], [/^Kirik/, 'Church or prayer house'], [/suvila/i, 'Summer cottage'], [/^Kaksikelamu/, 'Semi-detached house'], [/^Ridaelamu/, 'Terraced house'], [/hulgiladu|terminal|laohoone|hoidla/i, 'Warehouse'], [/garaaž|parkimismaja/i, 'Garage'], [/büroo|ärihoone/i, 'Office building'], [/loomakasvatus/i, 'Livestock building'], [/põllumajandusmasin/i, 'Farm machinery shed'], [/põllu-|teravili|teravilja/i, 'Farm building'], [/kohvik|restoran|toitlustus/i, 'Café or restaurant'], [/hotell|hostel|majutus|puhke|külaliste/i, 'Hotel or guest house'], [/kaubandus|kiosk|turu-/i, 'Shop'], [/lasteaed|lasteasutus|lasteaia|lastehoi/i, 'Nursery school'], [/ülikooli|kutseõppe/i, 'University or college'], [/kooli |koolkodu/i, 'School'], [/teadus|haridus|õppe/i, 'Education or research building'], [/raamatukogu/i, 'Library'], [/muuseum/i, 'Museum or gallery'], [/teater|kino/i, 'Theatre, cinema or concert hall'], [/klubi|rahvamaja|meelelahutus|tantsusaal|kasiino/i, 'Club or community centre'], [/spordi|võimla|ujula|maneež|lasketiir/i, 'Sports building'], [/haigla|arstiabi|tervishoiu|sanatoorium/i, 'Hospital or clinic'], [/veterinaar/i, 'Veterinary clinic'], [/ühiselamu/i, 'Hall of residence'], [/hooldekodu|lastekodu|tugikodu|noortekodu|varjupaik|päevakeskus|rehabilitatsiooni/i, 'Care home or social centre'], [/katlamaja|energeetika|alajaam/i, 'Boiler house or energy building'], [/kaevumaja|veepuhast/i, 'Water supply building'], [/reovee|jäätme/i, 'Waste or sewage building'], [/bensiinijaam/i, 'Petrol station'], [/sõidukite/i, 'Vehicle service building'], [/bussijaam|lennujaam|sadama|transpordi/i, 'Transport building'], [/side|raadio/i, 'Communications building'], [/tööstus|kaevandamise/i, 'Industrial building'], [/pääste/i, 'Rescue service building'], [/ajalooline|muinsus/i, 'Historic building'], [/ilu- ja|teenindus/i, 'Service building']];
const liigiNimi = t => { t = (t || '').replace(/^\d+ /, '').split(' (')[0].trim(); const n = HOONELIIGID.find(r => r[0].test(t)); if (n) return n[1]; return t ? 'Special-purpose building' : 'Building'; if (t && t === t.toUpperCase()) t = t.toLocaleLowerCase('et'); return t ? t[0].toUpperCase() + t.slice(1) : 'Building'; };
const ABIHOONE = /^12744|^1242|^1243|^2302|^1252[0-9]?8/, VAIKE = /^(tn|mnt|pst|tee|teed|põik|puiestee|maantee|tänav|tänava|tänavate|allee|plats|kinnistu|kinnistute|kinnistud|krundi|kruntide|krunt|maaüksuse|maaüksuste|katastriüksuse|katastriüksuste|detailplaneering|detailplaneeringu|osaline|ja|ning|või|sellega|lähiala|lähiümbruse|ala|alade|vahelise|vaheline|kvartali|kvartal|osa|osas|positsioon|osaliselt|lõunaosa|põhjaosa|külas|küla|vald|vallas|linn|piirkonna|elamu|elamute|äri|maa|tööstuspargi|kvartaliosa)$/i;
/** Suurtähtedega kirjutatud planeeringu nimi tavaliseks. */
const planNimi = t => { t = (t || 'Detailed plan').replace(/\s+/g, ' ').trim(); if (t.replace(/[^A-ZÕÄÖÜŠŽ]/g, '').length > t.replace(/[^a-zõäöüšž]/g, '').length) t = t.split(' ').map((s, i) => { const v = s.toLocaleLowerCase('et'); return VAIKE.test(v.replace(/[,.]/g, '')) && i ? v : v.replace(/(^|[-"„(\/])(\p{L})/gu, (q, a, b) => a + b.toLocaleUpperCase('et')); }).join(' '); return t[0].toUpperCase() + t.slice(1); };
const viide = s => { const u = (s || '').match(/https?:\/\/[^\s"'<>]+/)?.[0]?.replace(/^https?:\/\/tpr\.tallinn\.ee\/(?:DetailPlanning\/Details|Link\/Proceeding)\/(DP\d+).*$/i, 'https://tpr.tallinn.ee/menetlus/$1/yld'); return u && URL.canParse(u) ? u : ''; }; // Tallinna register vahetas aadresse, riigi andmetes on vanad

/* Majade vanus */
/** Sama aasta kümnetel naabritel tähendab, et register täideti korraga, mitte et kõik valmisid samal aastal (nimekiri: majad/taide.json). */
let taide = {}; const laeTaide = async () => { if (!Object.keys(taide).length) taide = await hangi('../majad/taide.json', 8000).catch(() => ({})); }; const taideAasta = (y, o) => !!(taide[o[1]]?.includes(y) || taide[o[1] + '|' + o[2]]?.includes(y));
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
const EHR_SONAD = { 'puit': 'wood', 'tellis': 'brick', 'metall': 'metal', 'looduslik kivi': 'natural stone', 'monoliitne raudbetoon': 'cast concrete', 'monteeritav raudbetoon': 'precast concrete', 'plokk': 'blocks', 'betoon': 'concrete', 'krohv': 'plaster', 'fassaadiplaat': 'cladding panels', 'keraamiline tellis': 'brick', 'silikaattellis': 'sand-lime brick', 'päikesekollektor': 'solar collector', 'mitmekihiline raudbetoonpaneel': 'concrete panels', 'plekk': 'sheet metal', 'katusekivi': 'roof tiles', 'eterniit': 'fibre cement', 'laast, laud': 'shingles', 'kaugküte': 'district heating', 'katel': 'boiler', 'ahi, kamin, pliit': 'stove or fireplace', 'õhk-õhk soojuspump': 'air-to-air heat pump', 'õhk-vesi soojuspump': 'air-to-water heat pump', 'maasoojuspump': 'ground source heat pump', 'soojuspump': 'heat pump', 'elektriküte': 'electric heating', 'elekter': 'electric heating', 'gaas': 'gas' };
const inglise = s => EHR_SONAD[s] || (/^bituumen/.test(s) ? 'bitumen or PVC' : s);
/** Tehnilised andmed lihtsamate sõnadega: „väike- või suurplokk, näiteks vaht, mull …“ on lihtsalt plokk. */
const ehrNait = (E, k) => [...new Set((E.ehitiseTehnilisedNaitajad?.tehnilineNaitaja || []).filter(t => t.klKood === k).map(t => (t.nimetus || '').split(' (')[0].replace(/^väike- või suurplokk.*/, 'plokk').replace('elektriotseküte', 'elektriküte')).filter(t => t && t !== 'muu' && t !== 'puudub').map(inglise))].slice(0, 3).join(', ');
/** Energiamärgis kehtib kümme aastat, kui registris ei ole teist kuupäeva. */
const margisKehtib = q => (q.energiaKehtibKuniKp || `${+q.energiaValjastKp.slice(0, 4) + 10}${q.energiaValjastKp.slice(4)}`).slice(0, 10) >= new Date().toISOString().slice(0, 10);
const ehrMark = E => { const k = (E.ehitiseEnergiamargised?.energiamargis || []).filter(q => q.energiaKlass && q.energiaValjastKp && margisKehtib(q)).sort((p, q) => q.energiaValjastKp.localeCompare(p.energiaValjastKp))[0]; return k ? `${k.energiaKlass.replace('ENERGIAKL_', '')} (${k.energiaValjastKp.slice(0, 4)})` : ''; };
const ehrMaja = kood => { if (!ehrMajad.has(kood)) ehrMajad.set(kood, ehrJark(async () => {
  const E = (await hangi(EHR + 'building/v3/buildingData?ehr_code=' + kood, 15000)).ehitis, A = E.ehitiseAndmed, P = E.ehitisePohiandmed, o = (A.taisaadress || '').split(', ').map(s => s.trim()), kaos = A.kaosIdPeamine || A.kaosKood || '';
  const kujud = (E.ehitiseKujud?.ruumikuju || []).map(k => k.geometry).filter(g => g?.type === 'Polygon').map(g => ({ type: 'Polygon', coordinates: g.coordinates.map(r => r.map(c => LEST.ll(c[0], c[1]))), kese: [0, 1].map(i => g.coordinates[0].reduce((s, c) => s + c[i], 0) / g.coordinates[0].length) }));
  const m2 = Math.round(+P.suletud_netopind) || 0, liik = liigiNimi(A.kaosIdTxt || A.nimetus);
  return { kood: +kood, pool: /_PYSTI$/.test(A.seisund), tulekul: /_(PYSTI|KAVAN)$/.test(A.seisund), aasta: /^\d{4}$/.test(A.esmaneKasutus) ? +A.esmaneKasutus : 0, n: liik, abi: ABIHOONE.test(kaos) || /kuur|abihoone|garaaž$|alajaam/i.test(liik) || m2 > 0 && m2 < 60, t: (o.at(-1) || '').split(/\s*\/\/\s*/).filter((s, i, L) => s && !(i && /^\d+\/\d+$/.test(s) && L[0].endsWith(' ' + s.split('/')[0]))).join(' / ') || 'No address', kus: o.slice(1, -1).reverse(), m2, k: +P.maxKorrusteArv || 0, h: +P.korgus || 0, aeg: (A.verTekkAeg || '').slice(0, 10), kujud,
    nimi: (A.nimetus || '').trim(), algus: (P.ehAlustKp || '').slice(0, 10), maaAll: +P.maaalusteKorrusteArv || 0, korterid: (E.ehitiseKehand?.kehand || []).flatMap(q => q.ehitiseOsad?.ehitiseOsa || []).filter(q => q.liik === 'K').length, kandev: ehrNait(E, 'KONS_KKONSTR'), sein: ehrNait(E, 'KONS_VALISV'), kyte: ehrNait(E, 'TEHNO_SOOJUSA'), mark: ehrMark(E) };
}).catch(e => { ehrMajad.delete(kood); throw e; })); return ehrMajad.get(kood); };
/** Mitme osaga hoonel näitab hoonete kiht mõnda osa pooleli olevana ka siis, kui kogu hoone on valmis. Nende seis tuleb registri põhikirjest; kui seda ei saa, ei väida me midagi. */
const osadOigeks = F => Promise.all(F.map(async f => { const p = f.properties, kood = parseInt(p.ehr_gid); if (!/-\d/.test(p.ehr_gid || '') || !(kood >= UUS) || !/^(Püstit|Kavand)/.test(p.seisund || '')) return f; try { const h = await ehrMaja(kood); if (!h.tulekul) { p.seisund = ''; p.esmane_kasutus ||= h.aasta; } } catch { p.seisund = ''; } return f; }));
/** Lubade ja teatiste kuupäevad. Sama hoone kohta võib olla mitu: ehitamisel loeb esimene, kasutamisel viimane. */
const ehrLoad = new Map(), ehrPaberid = kood => { if (!ehrLoad.has(kood)) ehrLoad.set(kood, ehrJark(() => hangi(EHR + 'document/v1/document/building/' + kood, 12000)).then(D => {
  const L = D.filter(d => d.date).map(d => ({ t: d.documentType || '', s: d.documentStateText || '', p: new Date(d.date).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }) })).sort((p, q) => p.p.localeCompare(q.p)), S = (t, s = /./) => L.filter(d => t.test(d.t) && s.test(d.s)).map(d => d.p);
  return { taotlus: S(/^Ehitusloa taotlus/)[0], luba: S(/^Ehitusluba$/, /^Antud/)[0], teatis: S(/^Ehitusteatis/)[0], algus: S(/^Ehitamise alustamise teatis/)[0], kasutada: S(/^Kasutus(loa taotlus|teatis)/).at(-1), kasutus: S(/^Kasutusluba$/, /^Antud/).at(-1) };
}).catch(e => { ehrLoad.delete(kood); throw e; })); return ehrLoad.get(kood); };
/** Ehitus läheb lehele ainult siis, kui registris on selle kohta värske dokument: ehitus algas kuni 3 aastat tagasi või luba anti või seda taotleti kuni 2 aastat tagasi, ja kasutusluba veel ei ole. Muidu null. */
const aastaidTagasi = n => { const d = new Date(); d.setFullYear(d.getFullYear() - n); return d.toLocaleDateString('sv-SE'); };
async function ehrKinnitus(kood, pool) {
  const [h, p] = await Promise.all([ehrMaja(kood), ehrPaberid(kood)]); if (!h.tulekul || h.pool !== pool || p.kasutus) return null;
  if (pool) { const a = h.algus || p.algus; return a > aastaidTagasi(0) ? { t: 'Work starts', p: a, algab: true } : a >= aastaidTagasi(3) ? { t: 'Work started', p: a } : null; }
  const [t, a] = p.luba ? ['Building permit granted', p.luba] : p.teatis ? ['Building notice filed', p.teatis] : ['Building permit requested', p.taotlus]; return a >= aastaidTagasi(2) ? { t, p: a } : null;
}
const lestis = g => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat()).map(r => r.map(c => LEST.xy(c[0], c[1]))), ringes = (R, x, y) => { let on = false; for (const P of R) for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
const pindala = R => R.reduce((s, r, k) => s + (k ? -1 : 1) * Math.abs(r.reduce((q, p, i) => { const n = r[(i + 1) % r.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0) / 2), 0);
/** Uus maja tuleb tihti vana asemele: `praegu` ütleb, mis samal kohal seisab. Kui sama koha peal on juba uuema kirjega valmis maja, on pooleli kirje aegunud (`valmis`). */
async function praegused(T) {
  T = T.filter(t => t.kujud.length && !t.abi); await laeTaide(); const Q = []; for (let i = 0; i < T.length; i += 30) Q.push(T.slice(i, i + 30));
  await Promise.all(Q.map(async L => {
    const kast = t => { const P = t.kujud.flatMap(g => g.coordinates[0]), X = P.map(p => p[0]), Y = P.map(p => p[1]); return `BBOX(shape,${[Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)].map(v => v.toFixed(5)).join()},'EPSG:4326')`; };
    const F = (await hangi(WFS + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json', srsName: 'EPSG:4326', typeNames: HOONED, count: 2000, propertyName: 'ehr_gid,esmane_kasutus,taisaadress,kaos_nimetus_peamine,kaos_kood_peamine,shape', cql_filter: `seisund='Olemas' AND (${L.map(kast).join(' OR ')})` }), 15000)).features.filter(f => f.geometry && !ABIHOONE.test(f.properties.kaos_kood_peamine || '')).map(f => ({ f, R: lestis(f.geometry) }));
    for (const t of L) { const U = t.kujud.map(lestis), uus = U.reduce((s, R) => s + pindala(R), 0); let parim = 0; for (const { f, R } of F) {
      const p = f.properties, X = R[0].map(c => c[0]), Y = R[0].map(c => c[1]), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) - x0, h = Math.max(...Y) - y0, N = 24; let sees = 0, koos = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = x0 + (i + .5) * w / N, y = y0 + (j + .5) * h / N; if (ringes(R, x, y)) { sees++; if (U.some(u => ringes(u, x, y))) koos++; } }
      const vana = koos / (sees || 1), yhine = vana * pindala(R), osa = yhine / (uus || 1), a = +p.esmane_kasutus; if (vana > .7 && osa > .7 && parseInt(p.ehr_gid) > t.kood && a > 2000) t.valmis = true;
      if (yhine > parim && osa > .1 && (vana > .4 || osa > .4)) { parim = yhine; const o = (p.taisaadress || '').split(', '); t.praegu = { n: liigiNimi(p.kaos_nimetus_peamine), a: a > 1200 && a <= AASTA_NYYD && !taideAasta(a, o) ? a : 0, g: f.geometry }; }
    } }
  }));
}
const suurelt = t => t[0].toLocaleUpperCase('et') + t.slice(1), praeguTekst = p => `now on the same site: ${p.n[0].toLowerCase() + p.n.slice(1)}${p.a ? `, from ${p.a} according to the register` : ''}`;
/** Pooleli ja plaanis hooned ristkülikus (L-EST97). `on` ütleb, millised koodid on juba olemas ja mida pole vaja küsida. */
async function ehrTulemas(x0, y0, x1, y1, on = () => false) {
  const R = []; for (let i = Math.floor(x0 / RUUT); i * RUUT < x1; i++) for (let j = Math.floor(y0 / RUUT); j * RUUT < y1; j++) R.push(ehrRuut(i, j));
  const K = [...new Set((await Promise.all(R)).flat())].filter(k => !on(+k)), T = await Promise.allSettled(K.map(ehrMaja)); if (K.length && T.every(t => t.status === 'rejected')) throw Error('EHR');
  const U = T.filter(t => t.value?.kujud.length).map(t => t.value); await praegused(U.filter(t => !t.vaadatud)).then(() => U.forEach(t => { t.vaadatud = true; }), console.warn); return U.filter(t => !t.valmis);
}
const ehrLink = kood => `https://livekluster.ehr.ee/ui/ehr/v1/building/${kood}`;

/* Planeeringud */
const tallinnas = b => b[2] > 24.5 && b[0] < 24.95 && b[3] > 59.33 && b[1] < 59.6;
/** Tallinna register: vaikimisi planeeringud, mis on alles tegemisel. Ilma kastita kõik. */
const TPR = (b, tyyp = 'menetletav') => 'https://gis.tallinn.ee/arcgis/rest/services/detailplaneeringud/Detailplaneeringute_alad_TPR/FeatureServer/0/query?' + new URLSearchParams({ where: `tyyp='${tyyp}'`, outFields: 'objectid,regnr,nimetus,seisundi_nimi,seisundi_kp,eesmark,alustamiseaeg,lopetamiseaeg,avliik_nimi,link_sum_andmetele', outSR: 4326, geometryPrecision: 5, f: 'geojson', ...(b ? { geometry: b.map(v => v.toFixed(5)).join(), geometryType: 'esriGeometryEnvelope', inSR: 4326, spatialRel: 'esriSpatialRelIntersects' } : {}) });
/** Kehtivad planeeringud. Tallinna omad võtame linna registrist: riigi kihis on neist ainult pool ja mõni on juba kehtetu. Riigi kihist (`Pl`) jääb neile ainult kehtestamise päev. */
async function kehtivadPlaanid(b, Pl) {
  Pl = Pl.filter(f => f.geometry && !/^Planeering või selle osa on kehtetuks/.test(f.properties.planseis_vaste || '')); if (!tallinnas(b)) return { Pl };
  const nr = f => `${f.properties.planviide} ${f.properties.plank_url}`.match(/tpr\.tallinn\.ee\S*?(DP\d+)/)?.[1], paev = new Map(Pl.map(f => [nr(f), f.properties.kehtestkp])), muu = Pl.filter(f => !nr(f));
  try { return { Pl: [...muu, ...(await hangi(TPR(b, 'kehtiv'), 20000)).features.filter(f => f.geometry).map(f => { const p = f.properties; return { geometry: f.geometry, properties: { sys_id: 't' + p.objectid, plannim: p.nimetus, planeesm: p.eesmark, plank_url: p.link_sum_andmetele, osa: /^Osaliselt/.test(p.seisundi_nimi), kehtestkp: paev.get(p.regnr) || (p.seisundi_nimi === 'Kehtestatud' ? (p.seisundi_kp || '').split('.').reverse().join('-') : '') } }; })] }; } catch (e) { console.warn(e); return { Pl: muu, viga: true }; }
}
/** Kas punkt (L-EST97) on ala sees; ala nurgad on kraadides. */
const alaSees = (g, x, y) => { let on = false; for (const r of g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []) { const P = r.map(c => LEST.xy(c[0], c[1])); for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; } return on; };
