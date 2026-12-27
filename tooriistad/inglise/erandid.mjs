// Ühe faili asendused: [eestikeelne kood, ingliskeelne kood]. Iga algus peab failis olema täpselt üks kord.
const AVA = 'eestiavaandmed/';
export const ERANDID = {
  'index.html': [
    ['"inLanguage":"et"', '"inLanguage":"en"'],
    ["45: 'udu', 48: 'udu'", "45: 'fog', 48: 'fog'"], ["['Kuu', `${", "['Moon', `${"],
    ["`Kell ${kellaaeg.format(ms)}. `", "`Time ${kellaaeg.format(ms)}. `"],
  ],
  [AVA + 'yhis/alus.js']: [
    ["return k ? `${+k}.${+m}.${y}` : `${+m}.${y}`;", "const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]; return k ? `${+k} ${M} ${y}` : `${M} ${y}`;"],
  ],
  [AVA + 'yhis/kaart.js']: [
    ["['get', 'name'], 'Eesti']", "['get', 'name'], 'Eest' + 'i']"],
  ],
  [AVA + 'kodu/leht.js']: [
    ['/** Maja andmed ehitisregistrist.', `const EHR = { 'puit': 'wood', 'tellis': 'brick', 'metall': 'metal', 'looduslik kivi': 'natural stone', 'monoliitne raudbetoon': 'cast concrete', 'monteeritav raudbetoon': 'precast concrete', 'väike- või suurplokk, näiteks vaht, mull, kergkruus, kärg, betoon': 'blocks', 'plekk': 'sheet metal', 'katusekivi': 'roof tiles', 'eterniit': 'fibre cement', 'laast, laud': 'shingles', 'kaugküte': 'district heating', 'katel': 'boiler', 'ahi, kamin, pliit': 'stove or fireplace', 'õhk-õhk soojuspump': 'air-to-air heat pump', 'õhk-vesi soojuspump': 'air-to-water heat pump', 'maasoojuspump': 'ground source heat pump', 'soojuspump': 'heat pump', 'elektriküte': 'electric heating', 'elekter': 'electric heating', 'gaas': 'gas' };
const MAJA = { 'Üksikelamu': 'Detached house', 'Kahe korteriga elamu': 'House with two flats', 'Kaksikelamu': 'Semi-detached house', 'Ridaelamu': 'Terraced house', 'Büroohoone': 'Office building', 'Suvila, aiamaja': 'Summer cottage', 'Garaaž': 'Garage', 'Kaubandushoone': 'Shop', 'Põhikooli või gümnaasiumi õppehoone': 'School', 'Koolieelne lasteasutus': 'Nursery school', 'elamu': 'House' }, inglise = s => EHR[s] || (/^bituumen/.test(s) ? 'bitumen or PVC' : s);
/** Maja andmed ehitisregistrist.`],
    [".map(t => t.nimetus.split(' (')[0]).filter(t => t !== 'muu' && t !== 'puudub'))]", ".map(t => t.nimetus.split(' (')[0]).filter(t => t !== 'muu' && t !== 'puudub').map(inglise))]"],
    ["const algus = [liik && esc(liik)", "const algus = [liik && esc(MAJA[liik] || liik)"],
  ],
  [AVA + 'koolitee/leht.js']: [
    ["`${om} ${om === 1 ? 'õnnetus' : 'õnnetust'} vähem`", "`${om} fewer ${om === 1 ? 'accident' : 'accidents'}`"],
    ["`${vm(mm)} vähem maanteed`", "`${vm(mm)} less on highways`"],
  ],
  [AVA + 'laadimine/leht.js']: [
    ['">hinnakirjast</a>, vaatasime ', '">price list</a>, checked '],
  ],
  [AVA + 'suplus/leht.js']: [
    ["${esc(s)}.</strong>", "${{ 'väga hea': 'excellent', 'hea': 'good', 'piisav': 'sufficient', 'halb': 'poor' }[s] || esc(s)}.</strong>"],
  ],
  [AVA + 'vesi/leht.js']: [
    ['const arv = s =>', "const NIMI = { 'Soole enterokokid': 'Enterococci', 'Coli-laadsed bakterid': 'Coliform bacteria', Raud: 'Iron', Mangaan: 'Manganese', Nitraat: 'Nitrate', Nitrit: 'Nitrite', Ammoonium: 'Ammonium', Fluoriid: 'Fluoride', Kloriid: 'Chloride', Sulfaat: 'Sulphate', Naatrium: 'Sodium', Plii: 'Lead', 'Oksüdeeritavus': 'Oxidisability', 'Kolooniate arv 22 °C': 'Colony count at 22 °C', Efektiivdoos: 'Effective dose', Indikatiivdoos: 'Indicative dose', Nikkel: 'Nickel', 'Hägusus (NTU)': 'Turbidity (NTU)', 'Kloridasoon-desfenüül': 'Chloridazon-desphenyl', Alumiinium: 'Aluminium' }, nimi = k => NIMI[k] || k;\nconst arv = s =>"],
    ["koma = s => esc(String(s).replace('.', ','))", "koma = s => esc(String(s).replace(',', '.'))"],
    ["b[0].toLocaleLowerCase('et')", "nimi(b[0]).replace(/^[A-Z](?![. ])/, c => c.toLowerCase())"],
    ['<b>${k}</b><span>', '<b>${esc(nimi(k))}</b><span>'],
    ['${esc(b[1])} ${koma(b[2])} ${esc(b[3])}', "${esc(nimi(b[1]))} ${koma(b[2])} ${esc(b[3].replace('PMÜ', 'CFU'))}"],
  ],
  [AVA + 'saared/leht.js']: [
    ["SILT[s.o] === 'Saar' ?", '!s.o ?'],
  ],
  [AVA + 'parand/leht.js']: [
    ["K = await hangi('kaart.json');", "let E; [K, E] = await Promise.all([hangi('kaart.json'), hangi('liigid.en.json')]); K.ryhmad = K.ryhmad.map(r => E[r] || r); K.liigid = K.liigid.map(([n, r]) => [E[n] || n, r]);"],
  ],
  [AVA + 'kula/leht.js']: [
    ["k.n.toLocaleLowerCase('et').endsWith(k.liik) ? '' : k.liik;", "({ 'küla': 'village', 'alevik': 'small town', 'alev': 'town', 'linn': 'town', 'linnaosa': 'city district' })[k.liik] || k.liik;"],
    ['kihelkonnast on kirja pandud ${nf(d.arv)} regilaulu.', 'parish: ${nf(d.arv)} runic songs written down.'],
    ['>Loe kohanimeraamatust<', '>Read it in the dictionary<'],
  ],
  [AVA + 'elekter/leht.js']: [
    [".replace(/^[-−](0,0+)$/, '$1')", ".replace(/^[-−](0\\.0+)$/, '$1')"],
    [".replace('-0,00', '0,00')", ".replace('-0.00', '0.00')"],
    ['${paevaNimi(paev)} on odavaim tund ', '${paevaNimi(paev)}: the cheapest hour is '],
    ['${euro(halb[0])} €.</p>', '${euro(halb[0])} € at the most expensive time.</p>'],
    [".toLocaleLowerCase('et')}, siis", ".replace(/^[TY]/, c => c.toLowerCase())}, siis"],
  ],
  [AVA + 'hanked/leht.js']: [['kell ${esc(', 'at ${esc(']],
  [AVA + 'fotod/leht.js']: [['/^Koht kaardil, /', '/^(Koht kaardil|Place on the map), /']],
  [AVA + 'loomad/leht.js']: [
    ["'jaan veeb märt apr mai juun juul aug sept okt nov dets'", "'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'"],
    ["const D = await hangi('liigid.json');", "const [D, E] = await Promise.all([hangi('liigid.json'), hangi('nimed.en.json')]);"],
    ['[k, { k: +k, n, l,', "[k, { k: +k, n: E[k] || '', e: n, l,"],
    ["N.filter(s => s.n && lame(s.n).includes(n) ||", "N.filter(s => s.n && lame(s.n).includes(n) || s.e && lame(s.e).startsWith(n) ||"],
  ],
  [AVA + 'synnipaev/leht.js']: [
    ['kpv = () => `${$(\'paev\').value}. ${', 'kpv = () => `${$(\'paev\').value} ${'],
    ['${paev}. ${KUUL[kuu - 1]} ${aasta}', '${paev} ${KUUL[kuu - 1]} ${aasta}'],
    [' Soojuselt ${koht}. koht ${T.length} aasta seas.', ' ${koht === 1 ? `The warmest of ${T.length} years.` : `In ${koht - 1} of ${T.length} years it was warmer.`}'],
    ['Kõige soojem oli ${so.a}. aastal, ${kraad(so.max)}.', 'The highest temperature was ${kraad(so.max)} in ${so.a}.'],
    ['Kõige külmem oli ${ku.a}. aastal, ${kraad(ku.min)}. ', 'The lowest was ${kraad(ku.min)} in ${ku.a}. '],
    ['Sadas ${S.filter(r => r.sade > 0).length} aastal, kuiv oli ${S.filter(r => !(r.sade > 0)).length} aastal.', 'It rained or snowed in ${S.filter(r => r.sade > 0).length} years and was dry in ${S.filter(r => !(r.sade > 0)).length}.'],
  ],
};
