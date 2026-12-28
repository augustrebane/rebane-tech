// Laevad Eesti ümber praegu: laevade AIS-teated Fintrafficu teenusest Digitraffic (CC BY 4.0), uueneb poole minuti tagant
const AIS = 'https://meri.digitraffic.fi/api/ais/v1/', KESK = [59.35, 24.9, 240], KAUGEL = 90000; // päringu keskkoht ja raadius km; kui kaugel Eesti rannast laevu näitame
const LIIGID = { r: ['Reisilaev', 'Reisilaevad', '#e2620f'], k: ['Kaubalaev', 'Kaubalaevad', '#14805c'], t: ['Tanker', 'Tankerid', '#bb2539'], w: ['Töölaev', 'Töölaevad', '#7446bd'], p: ['Väikelaev', 'Väikelaevad', '#0a62a8'], m: ['Muu laev', 'Muud laevad', '#55617d'] };
const TYYP = { 30: 'Kalalaev', 31: 'Puksiir', 32: 'Puksiir', 33: 'Süvenduslaev', 34: 'Tuukrilaev', 35: 'Sõjalaev', 36: 'Purjekas', 37: 'Väikelaev', 50: 'Lootsilaev', 51: 'Päästelaev', 52: 'Puksiir', 53: 'Sadama abilaev', 54: 'Reostustõrje laev', 55: 'Valvelaev', 58: 'Meditsiinilaev', 59: 'Erilaev' };
const liik = t => t >= 60 && t < 70 ? 'r' : t >= 70 && t < 80 ? 'k' : t >= 80 && t < 90 ? 't' : t === 36 || t === 37 ? 'p' : t >= 30 && t < 36 || t >= 50 && t < 60 ? 'w' : 'm', tyyp = s => TYYP[s.tyyp] || (s.tyyp >= 40 && s.tyyp < 50 ? 'Kiirlaev' : LIIGID[s.l][0]);
/* Sadamate koodid (UN/LOCODE ja laevade endi kasutatavad lühendid) ning ladina tähtedega nimed, nagu laevad neid kirjutavad */
const SADAM = { 'Tallinn': 'EETLL ETLL TALLINN TALLIN', 'Tallinna Vanasadam': 'EEVAN VANASADAM', 'Muuga': 'EEMUG MUUGA', 'Paljassaare': 'EEPAS PALJASSAARE', 'Paldiski': 'EEPLS EEPLN EEPLA PALDISKI', 'Pärnu': 'EEPAR EEPRN PARNU', 'Kunda': 'EEKUN EEKND KUNDA', 'Sillamäe': 'EESLM SILLAMAE', 'Heltermaa': 'EEHLT HELTERMAA', 'Rohuküla': 'EEROH ROHUKULA', 'Virtsu': 'EEVIR VIRTSU', 'Kuivastu': 'EEKUI KUIVASTU', 'Roomassaare': 'EEROO ROOMASSAARE', 'Vene-Balti sadam': 'EEVEB VENEBALTI', 'Bekkeri sadam': 'EEBEK BEKKERI', 'Meeruse sadam': 'EEMRS MEERUSE', 'Hundipea': 'EEHUN HUNDIPEA', 'Miiduranna': 'MIIDURANNA MIIDURANNASADAM', 'Lennusadam': 'LENNUSADAM', 'Rohuneeme': 'ROHUNEEME', 'Kelnase': 'KELNASE', 'Leppneeme': 'LEPPNEEME', 'Naissaar': 'NAISSAAR', 'Aegna': 'AEGNA',
  'Helsingi': 'FIHEL HELSINKI FINHELSINKI HELSINGI', 'Vuosaari': 'FIVSS FIVUO VUOSAARI', 'Hanko': 'FIHKO FIHAN HANKO', 'Hamina': 'FIHMN HAMINA', 'Kotka': 'FIKTK KOTKA', 'Inkoo': 'FIINK INKOO', 'Sköldvik': 'FISKV SKOLDVIK KILPILAHTI', 'Porvoo': 'FIPRV PORVOO', 'Kantvik': 'FIKNT KANTVIK', 'Pargas': 'FIPAR PARGAS', 'Naantali': 'FINLI FINAA NAANTALI', 'Långnäs': 'FILAN LANGNAS', 'Turu': 'FITKU TURKU ABO', 'Rauma': 'FIRAU RAUMA', 'Pori': 'FIPOR PORI', 'Uusikaupunki': 'FIUKI UUSIKAUPUNKI', 'Loviisa': 'FILOV LOVIISA', 'Koverhar': 'FIKVH KOVERHAR', 'Maarianhamina': 'FIMHQ AXMHQ MARIEHAMN', 'Vaasa': 'FIVAA VAASA', 'Kokkola': 'FIKOK KOKKOLA', 'Pietarsaari': 'FIPRS PIETARSAARI JAKOBSTAD', 'Raahe': 'FIRAA RAAHE', 'Oulu': 'FIOUL OULU', 'Kemi': 'FIKEM KEMI', 'Tornio': 'FITOR TORNIO', 'Suomenlinna': 'SUOMENLINNA SUOMENLINNAFERRY',
  'Peterburi': 'RULED RUSPB SPB STPETERSBURG STPETERSBVRG SANKTPETERBURG SAINTPETERSBURG', 'Ust-Luga': 'RUULU USTLUGA', 'Viiburi': 'RUVYG VYBORG', 'Võssotsk': 'RUVYS VYSOTSK VISOTSK', 'Primorsk': 'RUPRI PRIMORSK RUPRIMORSK', 'Kaliningrad': 'RUKGD KALININGRAD', 'Baltiisk': 'RUBLT BALTIYSK', 'Riia': 'LVRIX RIGA', 'Ventspils': 'LVVNT VENTSPILS', 'Liepāja': 'LVLPX LIEPAJA', 'Skulte': 'LVSKU SKULTE', 'Klaipėda': 'LTKLJ KLAIPEDA', 'Stockholm': 'SESTO STOCKHOLM', 'Kapellskär': 'SEKPS SEKAP KAPELLSKAR', 'Nynäshamn': 'SENYN NYNASHAMN', 'Norrköping': 'SENRK NORRKOPING', 'Södertälje': 'SESOE SODERTALJE', 'Gävle': 'SEGVX GAVLE', 'Oxelösund': 'SEOXE OXELOSUND', 'Göteborg': 'SEGOT GOTHENBURG GOTEBORG', 'Malmö': 'SEMMA MALMO', 'Helsingborg': 'SEHEL HELSINGBORG', 'Trelleborg': 'SETRG TRELLEBORG', 'Karlshamn': 'SEKAN KARLSHAMN', 'Luleå': 'SELLA LULEA', 'Norvik': 'NORVIK', 'Visby': 'SEVBY VISBY',
  'Gdynia': 'PLGDY GDYNIA', 'Gdańsk': 'PLGDN GDANSK', 'Szczecin': 'PLSZZ SZCZECIN', 'Świnoujście': 'PLSWI SWINOUJSCIE', 'Rostock': 'DERSK ROSTOCK', 'Lübeck': 'DELBC LUBECK', 'Travemünde': 'DETRV TRAVEMUNDE', 'Kiel': 'DEKEL KIEL', 'Hamburg': 'DEHAM HAMBURG', 'Bremerhaven': 'DEBRV BREMERHAVEN', 'Bremen': 'DEBRE BREMEN', 'Wilhelmshaven': 'DEWVN WILHELMSHAVEN', 'Brunsbüttel': 'DEBRB BRUNSBUTTEL', 'Kopenhaagen': 'DKCPH COPENHAGEN', 'Skagen': 'DKSKA SKAGEN SKAW', 'Århus': 'DKAAR AARHUS', 'Fredericia': 'DKFRC FREDERICIA', 'Rotterdam': 'NLRTM ROTTERDAM', 'Amsterdam': 'NLAMS AMSTERDAM', 'Vlissingen': 'NLVLI VLISSINGEN FLUSHING', 'Moerdijk': 'NLMOE MOERDIJK', 'Terneuzen': 'NLTNZ TERNEUZEN', 'Antwerpen': 'BEANR ANTWERP ANTWERPEN', 'Gent': 'BEGNE GHENT GENT', 'Zeebrugge': 'BEZEE ZEEBRUGGE', 'Hull': 'GBHUL HULL', 'Immingham': 'GBIMM IMMINGHAM', 'Tilbury': 'GBTIL TILBURY', 'Thamesport': 'GBTHP', 'Teesport': 'GBTEE TEESPORT', 'Felixstowe': 'GBFXT FELIXSTOWE', 'Belfast': 'GBBEL BELFAST', 'Le Havre': 'FRLEH LEHAVRE', 'Dunkerque': 'FRDKK DUNKIRK DUNKERQUE', 'Rouen': 'FRURO ROUEN', 'Oslo': 'NOOSL OSLO', 'Bilbao': 'ESBIO BILBAO', 'Suessi kanal': 'EGSUZ SUEZ', 'Port Said': 'EGPSD PORTSAID', 'Aleksandria': 'EGALY ALEXANDRIA', 'Istanbul': 'TRIST ISTANBUL', 'Singapur': 'SGSIN SINGAPORE', 'Casablanca': 'MACAS CASABLANCA' };
const KOOD = new Map(Object.entries(SADAM).flatMap(([n, L]) => L.split(' ').map(k => [k, n])));
const LIPP = Object.fromEntries(Object.entries({ 'Eesti': '276', 'Soome': '230', 'Rootsi': '265 266', 'Venemaa': '273', 'Läti': '275', 'Leedu': '277', 'Taani': '219 220', 'Fääri saared': '231', 'Saksamaa': '211 218', 'Holland': '244 245 246', 'Belgia': '205', 'Norra': '257 258 259', 'Poola': '261', 'Prantsusmaa': '226 227 228', 'Portugal': '255 263', 'Hispaania': '224 225', 'Itaalia': '247', 'Kreeka': '237 239 240 241', 'Türgi': '271', 'Küpros': '209 210 212', 'Malta': '215 229 248 249 256', 'Suurbritannia': '232 233 234 235', 'Gibraltar': '236', 'Luksemburg': '253', 'Antigua ja Barbuda': '304 305', 'Bahama': '308 309 311', 'Barbados': '314', 'Belize': '312', 'Kaimanisaared': '319', 'Saint Vincent': '375 376 377', 'Panama': '351 352 353 354 355 356 357 370 371 372 373 374', 'Libeeria': '636 637', 'Marshalli Saared': '538', 'Hongkong': '477', 'Hiina': '412 413 414', 'Singapur': '563 564 565 566', 'Cooki saared': '518', 'Palau': '511', 'Komoorid': '620', 'Gabon': '626', 'Sierra Leone': '667', 'Kamerun': '613' }).flatMap(([n, L]) => L.split(' ').map(k => [k, n])));
const SUUNDA = ['põhja', 'kirdesse', 'itta', 'kagusse', 'lõunasse', 'edelasse', 'läände', 'loodesse'], suunda = k => SUUNDA[Math.round(k / 45) % 8], SUUNAS = ['põhjas', 'kirdes', 'idas', 'kagus', 'lõunas', 'edelas', 'läänes', 'loodes'];
// Eesti rannajoon hõredalt, et mõõta kaugust; [pikkus, laius]
const RAND = [[28.04, 59.46], [27.55, 59.41], [27.1, 59.45], [26.55, 59.52], [26.1, 59.63], [25.75, 59.67], [25.4, 59.52], [25.05, 59.62], [24.75, 59.58], [24.5, 59.6], [24.1, 59.39], [23.73, 59.3], [23.5, 59.22], [23.5, 59.08], [23.2, 59.02], [22.6, 59.09], [22.1, 58.93], [22.35, 58.7], [21.85, 58.4], [21.83, 58.26], [22.05, 57.92], [22.5, 58.2], [23.05, 58.35], [23.25, 58.58], [23.5, 58.7], [23.5, 58.57], [23.7, 58.37], [24.05, 58.25], [24.45, 58.36], [24.5, 58.2], [24.35, 57.88], [23.25, 57.8]].map(p => LEST.xy(...p));
const rannast = (x, y) => Math.min(...RAND.map(r => Math.hypot(r[0] - x, r[1] - y)));
IKOON.laev = '<path d="M11 2.5h2V6h4.500v5.200l3.200 1.200-2.300 5.900c-1.200-.1-1.800-1.100-3.200-1.100-1.700 0-1.900 1.100-3.200 1.100s-1.500-1.100-3.200-1.100c-1.400 0-2 1-3.200 1.100l-2.300-5.900 3.200-1.200V6H11zM8.500 8v2.500L12 9.200l3.500 1.300V8zM3 20c1.900 0 2.300-1.100 4-1.100S9.500 20 12 20s3.300-1.100 5-1.100 2.100 1.100 4 1.100v1.900c-2.300 0-2.700-1.100-4-1.100s-2.500 1.100-5 1.100-3.700-1.100-5-1.100-1.700 1.100-4 1.100z"/>';

let m, META = new Map(), metaAeg = 0, siin = null, valitud = null, kirjuta = () => {}, koduMark, nihe = 0, seis = 0, viga2 = '', kysib = false, joonAeg = 0, naabrid = [];
const L = new Map(), peidus = new Set(), nyyd = () => Date.now() + nihe, SOLM = 1.852, PIIR = 36e5;
const pealkiri = $('pealkiri').textContent, kell = t => new Date(t).toLocaleTimeString('et-EE', { timeZone: 'Europe/Tallinn', hour: 'numeric', minute: '2-digit' }).replace(':', '.');

/** „MY STAR“ → „My Star“; lühendid ja numbritega nimed jäävad suurte tähtedega. */
const VAIKE = new Set('SEA BAY SKY SUN ICE RED ICY OLD NEW THE VON VAN DER JAN MAR MED BIG BOY EVE EVA IDA AVA ANN KAI KIM LEA PIA UTO NOR PRO ACE'.split(' '));
const nimeks = s => s.trim().split(/\s+/).map(o => /\d/.test(o) || !/[AEIOUY]/.test(o) || o.length < 4 && !VAIKE.has(o) ? o : o[0] + o.slice(1).toLowerCase().replace(/([-.'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())).join(' ');
/** Laeva enda sisestatud sihtkoht lahti kirjutatult; tundmatu tekst jääb nii, nagu laev selle saatis. */
function siht(s) {
  const t = (s || '').trim().toUpperCase().replace(/\s+/g, ' '); if (!/[A-Z]{3}/.test(t) || t === 'N/A') return null;
  if (/ORDER/.test(t)) return { t: 'Sihtsadam ei ole veel teada' }; if (/^HARB.*(ASSIST|TOW|TUG)|^PORT TOW/.test(t)) return { t: 'Aitab laevu sadamas' }; if (/^FAIRWAY ?WORK/.test(t)) return { t: 'Hooldab laevateid' }; if (/^PILOT AREA|PILOT( CH| ?$|ING)/.test(t)) return { t: 'Lootsitöö' };
  const leia = (o, osa) => { const K = o.split(/<=>|<->|<>|=>|->|>+|<|\//).map(q => q.replace(/ (VIA|OPL|PILOT|ANCH).*$/, '').replace(/\[.*\]/, '').replace(/[^A-Z]/g, '')).filter(Boolean), T = K.map(q => KOOD.get(q)); return T.length && T[osa ? 'some' : 'every'](Boolean) ? T.map((q, i) => q || K[i]).filter((q, i, A) => q !== A[i - 1]) : null; };
  const T = leia(t) || leia(t.replace(/-/g, '<>')) || leia(t, true); return T ? { t: T.join(/<.*>/.test(t) || !/>/.test(t) ? ' ↔ ' : ' → '), sadam: true } : { t: `„${t}“`, ise: true };
}
/** Saabumisaeg on AIS-is pakitud ühte arvu: kuu, päev, tund, minut (UTC). */
function saabub(e) {
  const k = e >> 16 & 15, p = e >> 11 & 31, h = e >> 6 & 31, i = e & 63; if (!k || !p || k > 12 || h > 23 || i > 59) return ''; const n = nyyd(), a = new Date(n).getUTCFullYear(), t = [a, a + 1].map(y => Date.UTC(y, k - 1, p, h, i)).find(q => q > n); if (!t || t - n > 40 * 864e5) return '';
  const Z = { timeZone: 'Europe/Tallinn' }, pv = q => new Date(q).toLocaleDateString('sv-SE', Z), d = pv(t); return `${d === pv(n) ? 'täna' : d === pv(n + 864e5) ? 'homme' : new Date(t).toLocaleDateString('et-EE', { ...Z, day: 'numeric', month: 'long' })} kell ${kell(t)}`;
}

/* Laevade andmed */
function lisaMeta(s) {
  const v = META.get(s.id); s.tyyp = v?.shipType ?? 0; s.l = liik(s.tyyp); s.v = v;
  // Väikelaeva nimi võib viidata eraisikule, seepärast jääb see koos sihtkohaga näitamata; sama kehtib tundmatu laeva kohta, millel ei ole registrinumbrit
  s.era = s.l === 'p' || s.l === 'm' && !v?.imo; s.nimi = !s.era && v?.name?.trim() ? nimeks(v.name) : ''; const A = v?.referencePointA || 0, B = v?.referencePointB || 0, C = v?.referencePointC || 0, D = v?.referencePointD || 0; s.moot = !s.era && A + B >= 8 && C + D >= 3 && A + B < 420 && C + D < 70 ? [A, B, C, D] : null;
}
const nimi = s => s.nimi || tyyp(s), vanus = s => nyyd() - s.t, soidab = s => s.sog >= 1 && !((s.nav === 1 || s.nav === 5) && s.sog < 3) && vanus(s) < 6e5, kahtlane = s => s.sog > 60 || (s.l === 'k' || s.l === 't') && s.sog > 30;
/** Laeva koht praegu: viimasest teatest edasi sama kursi ja kiirusega, aga mitte kauem kui viis minutit. Uue teate vahe kaob sujuvalt. */
function asub(s, t = nyyd()) { const d = s.liigub ? Math.max(0, Math.min(3e5, t - s.t)) / 1e3 : 0, e = rahulik.matches ? 0 : Math.max(0, 1 - (t - s.tu) / 4000), k = e * e * (3 - 2 * e); return [s.lon + s.kx * d + (s.ex || 0) * k, s.lat + s.ky * d + (s.ey || 0) * k]; }
async function kysiMeta() { const V = await hangi(AIS + 'vessels', 20000); META = new Map(V.map(v => [v.mmsi, v])); metaAeg = Date.now(); for (const s of L.values()) lisaMeta(s); }
async function kysi() {
  if (kysib) return; kysib = true;
  try {
    // Aeg on ümardatud, et ühel ja samal hetkel vaatajad saaksid allikast ühe ja sama vastuse
    const alates = Math.floor((nyyd() - PIIR) / 3e4) * 3e4, q = { latitude: KESK[0], longitude: KESK[1], radius: KESK[2] }, [D] = await Promise.all([hangi(AIS + 'locations?' + new URLSearchParams({ from: alates, ...q }), 20000), Date.now() - metaAeg > 18e5 ? kysiMeta().catch(e => { if (!META.size) throw e; }) : 0]);
    const S = Date.parse(D.dataUpdatedTime); if (S) { const v = S - Date.now(); nihe = Math.abs(v) > 12e4 ? v : 0; seis = S; } // telefoni kell võib olla vale
    const t = nyyd();
    for (const f of D.features) {
      if (/^TEST/.test(META.get(f.properties.mmsi)?.name)) continue; const p = f.properties, [lon, lat] = f.geometry.coordinates, vana = L.get(p.mmsi); if (vana && vana.t >= p.timestampExternal || t - p.timestampExternal > PIIR) continue; const [x, y] = LEST.xy(lon, lat); if (rannast(x, y) > KAUGEL) continue;
      const s = vana || { id: p.mmsi, rada: [] }, enne = vana && asub(vana, t); s.sog = p.sog < 102 ? p.sog : 0; s.cog = p.cog < 360 ? p.cog : null; s.nina = p.heading < 360 ? p.heading : s.cog ?? 0; s.nav = p.navStat; Object.assign(s, { lon, lat, t: p.timestampExternal, tu: t, x, y }); if (!vana) lisaMeta(s);
      s.liigub = soidab(s) && s.cog !== null && !kahtlane(s); const v = s.sog * SOLM / 3.6, r = (s.cog || 0) * Math.PI / 180; s.kx = v * Math.sin(r) / (111320 * Math.cos(lat * Math.PI / 180)); s.ky = v * Math.cos(r) / 111320; s.ex = s.ey = 0;
      if (enne) { const uus = asub(s, t), ex = enne[0] - uus[0], ey = enne[1] - uus[1]; if (Math.hypot(ex * .51, ey) < .02) { s.ex = ex; s.ey = ey; } }
      const e = s.rada.at(-1); if (!e || Math.hypot((e[0] - lon) * .51, e[1] - lat) > .0002) { s.rada.push([lon, lat]); if (s.rada.length > 400) s.rada.shift(); } L.set(s.id, s);
    }
    for (const [k, s] of L) if (vanus(s) > PIIR) L.delete(k); viga2 = '';
  } catch (e) { console.warn(e); viga2 = L.size ? 'Uusi teateid ei saanud. Proovime kohe uuesti.' : 'Laevade andmed praegu ei vasta.'; }
  kysib = false; naita();
}

/* Paneel */
const nahtav = s => !peidus.has(s.l) || s === valitud, kmh = s => nf(s.sog * SOLM), laevu = n => `${nf(n)} ${n === 1 ? 'laev' : 'laeva'}`;
const kaugus = (s, k) => { const [x, y] = LEST.xy(...asub(s)); return Math.hypot(x - k.x, y - k.y); }, kus = (s, k, S = SUUNDA) => { const [x, y] = LEST.xy(...asub(s)); return S[Math.round((Math.atan2(x - k.x, y - k.y) * 180 / Math.PI + 360) / 45) % 8]; };
const km = d => d < 9950 ? vm(d) : `${nf(d / 1000)} km`, lauses = s => s.nimi ? `„${esc(s.nimi)}“` : tyyp(s).toLowerCase();
const liigub = s => s.sog >= 1 && s.cog !== null ? `Sõidab ${suunda(s.cog)}, ${kmh(s)} km/h.` : 'Sõidab.', olek = s => soidab(s) ? liigub(s) : vanus(s) >= 6e5 && s.sog >= 1 ? 'Viimati sõitis, uut teadet ei ole tulnud.' : s.nav === 1 ? 'Seisab ankrus.' : s.nav === 5 ? 'Seisab kai ääres.' : 'Seisab paigal.';
const kirje = (s, paremal) => { const h = !s.era && siht(s.v?.destination); return `<li><button type="button" data-l="${s.id}"><b><i class="tapp" style="--v:${LIIGID[s.l][2]}"></i>${esc(nimi(s))}</b><small>${s.nimi ? tyyp(s) : 'Nime me ei näita'}${h ? `<br>${esc(h.t)}` : ''}</small><u><strong>${paremal[0]}</strong>${paremal[1]}</u></button></li>`; };
const nool = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', viimati = s => { const v = Math.max(0, vanus(s)) / 1000; return v < 60 ? 'alla minuti tagasi' : v < 5400 ? `${Math.round(v / 60)} ${Math.round(v / 60) === 1 ? 'minut' : 'minutit'} tagasi` : `kell ${kell(s.t)}`; };
function filtrid() {
  const n = {}; for (const s of L.values()) n[s.l] = (n[s.l] || 0) + 1;
  return `<h2>Mida näidata?</h2><div class="kiibid laevaliigid" id="liigid" role="group" aria-label="Laevade liigid">${Object.entries(LIIGID).filter(([k]) => n[k]).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${!peidus.has(k)}"><i class="tapp" style="--v:${v[2]}"></i>${v[1]} <span>${n[k]}</span></button>`).join('')}</div>`;
}
const katteta = 'Teated tulevad Soome vastuvõtjatest. Pärnu ja Liivi lahe, Saaremaa ja Väinamere laevu need enamasti ei kuule.';
function yldpilt() {
  const S = [...L.values()].filter(nahtav), K = S.filter(soidab), seisab = S.length - K.length; $('pealkiri').textContent = siin ? siin.t : pealkiri;
  if (!siin) {
    const T = K.filter(s => !kahtlane(s)).sort((a, b) => b.sog - a.sog); $('alapealkiri').textContent = seis ? `Seis kell ${kell(seis)}, uueneb ise.` : 'Laevad Eesti ümber praegu.';
    return `<p class="suur">${K.length ? `Eesti ümber sõidab praegu ${laevu(K.length)}.` : S.length ? 'Praegu ei sõida siin ükski valitud laev.' : L.size ? 'Kõik laevad on peidetud.' : 'Ühtegi laeva ei ole näha.'}<small>${T[0] ? `Kiireim on ${lauses(T[0])}, ${kmh(T[0])} km/h. ` : ''}${seisab ? `Veel ${laevu(seisab)} seisab või ei ole kümne minuti jooksul teadet saatnud.` : ''}</small></p>` + (T.length ? `<h2>Kiireimad praegu</h2><ul class="kohad">${T.slice(0, 5).map(s => kirje(s, [kmh(s), 'km/h'])).join('')}</ul>` : '') + filtrid();
  }
  naabrid = K.map(s => [kaugus(s, siin), s]).sort((a, b) => a[0] - b[0]).slice(0, 6); const [d, s] = naabrid[0] || [], rand = rannast(siin.x, siin.y), pime = rand < 30000 && LEST.ll(siin.x, siin.y)[1] < 58.95 && !(d < 25000);
  const lahim = s && `Lähim sõitev laev${pime ? ', mida näeme,' : ''} on ${lauses(s)} ${km(d)} kaugusel`, amet = s && `${s.nimi ? tyyp(s) + '. ' : ''}${liigub(s)}`, mereni = nf(Math.round(rand / 1e4) * 10), sisemaa = rand > 40000;
  $('alapealkiri').textContent = pime || sisemaa ? 'Laevad Eesti ümber praegu.' : !s ? '' : d < 25000 ? `Vaata ${kus(s, siin)}.` : 'Praegu ei sõida lähedal ühtegi laeva.';
  return (s ? `<p class="suur">${pime ? 'Siinseid laevu meie allikas ei kuule.' : sisemaa ? `Mereni on siit umbes ${mereni} km.` : lahim + '.'}<small>${pime ? katteta + ' ' : ''}${pime || sisemaa ? lahim + '. ' : ''}${amet}</small></p><h2>Lähimad sõitvad laevad</h2><ul class="kohad">${naabrid.map(([d, s]) => kirje(s, [km(d), kus(s, siin, SUUNAS)])).join('')}</ul>` : `<p class="suur">${S.length || !L.size ? `Ühtegi sõitvat laeva ei ole näha.<small>${katteta}</small>` : 'Kõik laevad on peidetud.<small>Vali, mida näidata.</small>'}</p>`)
    + filtrid() + `<button type="button" class="nupp vaikne vordle" id="koik">Näita kõiki laevu</button><h2>Veel selle koha kohta</h2><div class="lingid">${siia(siin, ['meri', 'saared', 'suplus', 'kodu'].filter(l => SIIA[l]))}</div>`;
}
function laevaleht(s) {
  const v = s.v || {}, h = !s.era && siht(v.destination), e = h?.sadam && saabub(v.eta), p = s.moot, riik = LIPP[String(s.id).slice(0, 3)], rida = (a, b) => b ? `<tr><th scope="row">${a}</th><td>${b}</td></tr>` : '';
  $('pealkiri').textContent = nimi(s); $('alapealkiri').textContent = s.nimi ? `${tyyp(s)}${riik ? `, lipp: ${riik}` : ''}` : 'Väikese või tundmatu laeva nime me ei näita.';
  return `<button type="button" class="tagasi" id="tagasi">${nool}${siin ? esc(siin.t) : 'Kõik laevad'}</button><p class="suur">${soidab(s) ? `${kmh(s)} km/h` : olek(s).replace(/\.$/, '')}<small>${soidab(s) ? `${s.cog !== null ? `Sõidab ${suunda(s.cog)}, ` : ''}${nf(s.sog, 1)} sõlme.` : ''}${kahtlane(s) ? ' See kiirus ei saa õige olla: laeva asukohta võidakse segada.' : ''}</small></p>
  <div class="rohk keri"><table class="hinnad laevatabel"><tbody>${rida('Kuhu', h ? esc(h.t) : s.era ? '' : 'Laev ei ole seda öelnud')}${rida('Peaks jõudma', e)}${rida('Sinu kohast', siin && `${km(kaugus(s, siin))}, vaata ${kus(s, siin)}`)}${rida('Pikkus ja laius', p && `${p[0] + p[1]} × ${p[2] + p[3]} m`)}${rida('Süvis', !s.era && v.draught > 0 && v.draught < 250 && `${nf(v.draught / 10, 1)} m`)}${rida('Viimane teade', `<span id="vanus">${viimati(s)}</span>`)}</tbody></table></div>
  ${h ? `<p class="mut">Sihtkoha kirjutab laeva meeskond ise ja see võib olla vana.${h.ise ? ' Seda teksti me ümber ei kirjuta, sest ei tea kindlalt, mida see tähendab.' : ''}</p>` : ''}`;
}
/** Kirjutab paneeli uuesti ainult siis, kui midagi muutus, ja jätab klaviatuuri fookuse paigale. */
let vanaSisu = ''; function naita() {
  document.body.classList.toggle('kohaga', !!(siin || valitud));
  if (valitud && !L.has(valitud.id)) valitud = null;
  let h = viga2 && !L.size ? '' : !seis ? '<p class="mut">Kuulan laevade teateid …</p>' : valitud ? laevaleht(valitud) : yldpilt(); if (viga2) h = `<div class="rohk" role="alert"><p>${viga2}</p><button type="button" class="nupp" id="uuesti">Proovi uuesti</button></div>` + h;
  if (h !== vanaSisu) { const y = () => $('liigid')?.getBoundingClientRect().top, y0 = y(), a = document.activeElement, v = $('laevad').contains(a) && (a.id ? '#' + a.id : a.dataset.l ? `[data-l="${a.dataset.l}"]` : a.dataset.k ? `[data-k="${a.dataset.k}"]` : ''); vanaSisu = h; const i = !siin && !valitud && h.startsWith('<p class="suur">') ? h.indexOf('</p>') + 4 : 0; $('juhtlause').innerHTML = h.slice(0, i); $('laevad').innerHTML = h.slice(i); if (v) $('laevad').querySelector(v)?.focus({ preventScroll: true }); if (y0 && y() && v.startsWith?.('[data-k')) document.querySelector('.sisu').scrollTop += y() - y0; } joonista(true);
}

/* Kaart */
const PILT = (varv, seisab) => { const k = 3, w = 26, h = 38, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); g.beginPath(); if (seisab) g.arc(w / 2, h / 2, 5, 0, 7); else { g.moveTo(13, 3.5); g.bezierCurveTo(18.5, 10, 19.5, 16, 19.500, 22); g.lineTo(18.6, 32.500); g.quadraticCurveTo(13, 35.500, 7.4, 32.500); g.lineTo(6.5, 22); g.bezierCurveTo(6.5, 16, 7.5, 10, 13, 3.5); } g.closePath(); g.shadowColor = 'rgba(15,35,60,.45)'; g.shadowBlur = 3 * k; g.lineJoin = 'round'; g.lineWidth = seisab ? 2.6 : 4; g.strokeStyle = '#fff'; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = varv; g.fill(); if (!seisab) { g.beginPath(); g.moveTo(10.2, 26.500); g.lineTo(10.2, 20.500); g.quadraticCurveTo(13, 18.500, 15.8, 20.500); g.lineTo(15.8, 26.500); g.closePath(); g.fillStyle = 'rgba(255,255,255,.88)'; g.fill(); } return [g.getImageData(0, 0, c.width, c.height), { pixelRatio: k }]; };
/** Laeva kere päris suuruses: antenni kaugus ninast, ahtrist ja külgedest tuleb laeva enda teatest. */
function kere(s, [lon, lat]) { const [A, B, C, D] = s.moot, w = s.nina * Math.PI / 180, si = Math.sin(w), co = Math.cos(w), kx = 1 / (111320 * Math.cos(lat * Math.PI / 180)), ky = 1 / 111320, P = A + B, W = C + D, kuju = [[0, 1], [.2, .965], [.36, .9], [.46, .82], [.5, .72], [.5, .04], [.44, 0], [-.44, 0], [-.5, .04], [-.5, .72], [-.46, .82], [-.36, .9], [-.2, .965], [0, 1]]; return [kuju.map(([a, b]) => { const x = a * W + (D - C) / 2, y = b * P - B; return [lon + (x * co + y * si) * kx, lat + (y * co - x * si) * ky]; })]; }
function joonista(kohe) {
  if (!m?.getSource('laevad')) return; const t = nyyd(), z = m.getZoom(), pikslis = 78271.5 * Math.cos(59.4 * Math.PI / 180) / 2 ** z, P = [], K = [], S = [];
  joonAeg = performance.now();
  for (const s of L.values()) {
    if (!nahtav(s)) continue; const c = asub(s, t), k = soidab(s), suur = s.moot && (s.moot[0] + s.moot[1]) / pikslis > 34, q = { id: s.id, l: s.l, n: nimi(s), v: +(s === valitud), k: +k, suur: +suur, nina: s.nina, vana: +(!k || vanus(s) > 6e5) };
    P.push({ type: 'Feature', properties: q, geometry: { type: 'Point', coordinates: c } }); if (suur) K.push({ type: 'Feature', properties: q, geometry: { type: 'Polygon', coordinates: kere(s, c) } });
    if (s.liigub) { const d = Math.min(480, 70 * pikslis / (s.sog * SOLM / 3.6)), a = [c[0] - s.kx * d, c[1] - s.ky * d]; S.push({ type: 'Feature', properties: { l: s.l }, geometry: { type: 'LineString', coordinates: [a, c] } }); }
  }
  m.getSource('laevad').setData(FC(P)); m.getSource('kered').setData(FC(K)); m.getSource('sabad').setData(FC(S)); const v = valitud, tee = v && [...v.rada, asub(v, t)]; m.getSource('rada').setData(FC(tee?.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: tee } }] : []));
}
/** Joonistab uuesti nii tihti, kui sellel suumil liikumist näha on: kaugel harva, lähedal kuni 30 korda sekundis. */
function tiksu() {
  requestAnimationFrame(tiksu); if (document.hidden || !L.size) return; const z = m.getZoom(), samm = rahulik.matches ? 5000 : Math.max(33, Math.min(3000, 250 * 2 ** (13 - z)));
  if (performance.now() - joonAeg > samm) joonista();
}
function kihid() {
  for (const [k, v] of Object.entries(LIIGID)) { m.addImage('s-' + k, ...PILT(v[2])); m.addImage('p-' + k, ...PILT(v[2], true)); }
  const varv = ['match', ['get', 'l'], ...Object.entries(LIIGID).flatMap(([k, v]) => [k, v[2]]), '#55617d'], alla = m.getStyle().layers.find(l => l.type === 'symbol')?.id; for (const i of ['laevad', 'kered', 'rada']) allikas(m, i, FC([])); m.addSource('sabad', { type: 'geojson', data: FC([]), lineMetrics: true });
  allikas(m, 'kuulmata', FC([[23.75, 57.98], [21.1, 58.35]].map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } }))));
  m.addLayer({ id: 'kuulmata', type: 'symbol', source: 'kuulmata', maxzoom: 10, layout: { 'text-field': 'Siinsed laevad\nenamasti\nei ole näha', 'text-font': ['Noto Sans Italic'], 'text-size': 13, 'text-line-height': 1.3 }, paint: { 'text-color': '#3d6283', 'text-halo-color': 'rgba(196,221,241,.9)', 'text-halo-width': 1.2 } });
  m.addLayer({ id: 'sabad', type: 'line', source: 'sabad', layout: { 'line-cap': 'round' }, paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 3, 13, 6], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(22,84,128,0)', 1, 'rgba(22,84,128,.62)'] } }, alla);
  m.addLayer({ id: 'rada', type: 'line', source: 'rada', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f2701c', 'line-width': 3 } }, alla);
  m.addLayer({ id: 'kered', type: 'fill', source: 'kered', paint: { 'fill-color': varv, 'fill-opacity': .95 } }); m.addLayer({ id: 'kered-serv', type: 'line', source: 'kered', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 2 } });
  m.addLayer({ id: 'valik', type: 'circle', source: 'laevad', filter: ['==', ['get', 'v'], 1], paint: { 'circle-radius': 23, 'circle-color': 'rgba(242,112,28,.2)', 'circle-stroke-color': '#f2701c', 'circle-stroke-width': 3 } });
  m.addLayer({ id: 'laevad', type: 'symbol', source: 'laevad', filter: ['==', ['get', 'suur'], 0], layout: { 'icon-image': ['concat', ['case', ['==', ['get', 'k'], 1], 's-', 'p-'], ['get', 'l']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 6, .52, 9, .82, 13, 1.05], 'icon-rotate': ['get', 'nina'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'symbol-sort-key': ['+', ['get', 'k'], ['*', 2, ['get', 'v']]] } });
  const silt = (id, filter, minzoom) => m.addLayer({ id, type: 'symbol', source: 'laevad', minzoom, filter, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 1.35, 'text-max-width': 9 }, paint: { 'text-color': '#12303f', 'text-halo-color': '#fff', 'text-halo-width': 1.8 } });
  silt('nimed', ['all', ['==', ['get', 'k'], 1], ['==', ['get', 'v'], 0]], 8.2); silt('nimed-seisab', ['all', ['==', ['get', 'k'], 0], ['==', ['get', 'v'], 0]], 12.4); silt('nimi-valitud', ['==', ['get', 'v'], 1], 0); m.setLayoutProperty('nimi-valitud', 'text-radial-offset', 2.2);
  legend(m, [...Object.values(LIIGID).map(v => ['laevake', v[2], v[0]]), ['tapp', '#55617d', 'Laev seisab'], ['saba', '#165480', 'Mida pikem jälg, seda kiirem'], siin && ['kodu', '#f2701c', 'Valitud koht']]);
}
const vahe = p => ({ padding: varu(p, true), duration: rahulik.matches ? 0 : 700 });
function vaade(lend = true) {
  if (!m) return; koduMark?.remove(); koduMark = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null; if (!lend) return;
  if (!siin) return void m.fitBounds(lai.matches ? [[22.4, 58.8], [27.9, 60.25]] : [[23.2, 59.05], [26.5, 60.2]], { ...vahe(4) });
  const P = [[siin.x, siin.y], ...naabrid.filter(([d], i) => i < 3 && d < Math.max(60000, naabrid[0][0] * 1.3)).map(([, s]) => LEST.xy(...asub(s)))], X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { ...vahe(44), maxZoom: 12.5 });
}
function valiLaev(id, lend = true) { const s = L.get(+id); if (!s) return; valitud = s; leheKoht(1); naita(); document.querySelector('.sisu').scrollTop = 0; if (!m) return; const q = m.project(asub(s)), v = varu(30, true), W = innerWidth, H = innerHeight; if (lend || q.x < v.left || q.x > W - v.right || q.y < v.top || q.y > H - v.bottom - 40) m.easeTo({ center: asub(s), zoom: Math.max(m.getZoom(), lend ? 9.3 : 0), ...vahe(56) }); }
let ootab = false; function valiKoht(k) { siin = k; valitud = null; history.replaceState(null, '', '#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); naita(); document.querySelector('.sisu').scrollTop = 0; ootab = !L.size; vaade(); }
function algus() { siin = valitud = null; if (location.hash) history.replaceState(null, '', location.pathname); kirjuta(''); naita(); vaade(); }

(async () => {
  $('info').innerHTML = '<div id="juhtlause"></div><div id="laevad"></div>'; naita();
  $('laevad').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) return valiLaev(b.dataset.l); if (b.dataset.k) { peidus.has(b.dataset.k) ? peidus.delete(b.dataset.k) : peidus.add(b.dataset.k); return naita(); } if (b.id === 'tagasi') { valitud = null; naita(); return vaade(!!siin); } if (b.id === 'koik') { peidus.clear(); return algus(); } if (b.id === 'uuesti') { b.disabled = true; b.textContent = 'Küsin …'; kysi(); } });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); valiKoht(k); }); $('otsi').parentNode.querySelector('.tyhjaks').addEventListener('click', () => { if (siin || valitud) algus(); });
  const h = (() => { try { return decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return []; } })(); if (+h[1] && +h[2]) { siin = { t: h[0] || 'Koht kaardil', x: +h[1], y: +h[2] }; kirjuta(siin.t); } meenuta(k => { siin = k; kirjuta(k.t); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); valiKoht(k); }), andmed0 = kysi();
  setInterval(() => { if (!document.hidden) kysi(); }, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden && nyyd() - seis > 25000) kysi(); });
  setInterval(() => { if (!document.hidden && valitud && $('vanus')) $('vanus').textContent = viimati(valitud); }, 5000);
  const kaart = avaKaart({ asukoht: siit, keskel: siin ? LEST.ll(siin.x, siin.y) : [24.8, 59.55], suum: 7.2 }), nupp = document.querySelector('.umbrus'); if (nupp) $('juhtlause').after(nupp); // vastus enne, nupp selle järel
  m = await kaart; m.setMinZoom(5.5); kihid(); vaade(!siin); await andmed0; joonista(true); if (siin) vaade();
  m.on('zoom', () => { if (performance.now() - joonAeg > 90) joonista(); }); m.on('zoomend', () => joonista()); tiksu(); for (const k of ['laevad', 'kered']) osutab(m, k); document.body.classList.add('valmis');
  m.on('click', e => {
    const p = e.point, f = vajutatud(m, p, ['laevad', 'nimed', 'nimed-seisab']) || m.queryRenderedFeatures(p, { layers: ['kered'] })[0]; if (f) return valiLaev(f.properties.id, false);
    if (m.queryRenderedFeatures(p, { layers: ['water'] }).length) { if (valitud) { valitud = null; naita(); } return teade('Siin laeva ei ole. Vajuta laevale või kohale kaldal.', 3500); } siit(e.lngLat.lng, e.lngLat.lat);
  });
})();
