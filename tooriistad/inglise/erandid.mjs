// Ühe faili asendused: [eestikeelne kood, ingliskeelne kood]. Iga algus peab failis olema täpselt üks kord.
const AVA = 'eestiavaandmed/';
// Kellaajad liikumise lehtedel
const KELL = ["const kell = t => `kell ${t}–${t + 1}`", "const kell = t => `${t}:00–\\u2060${t + 1}:00`"], AJAD = ["[[0, '0.00'], [6, '6.00'], [12, '12.00'], [18, '18.00'], [23, '23.00']]", "[[0, '0:00'], [6, '6:00'], [12, '12:00'], [18, '18:00'], [23, '23:00']]"];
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
  [AVA + 'yhis/jaga.js']: [
    ["/^(?:Meri on kohe siin: )?(.+?) pärast jõuab piisk (.+)\\.$/", "/^(?:The sea is right here: )?[Aa]fter (.+?) the drop reaches (.+)\\.$/"], ["`Minu kodu vihmapiisk jõuab ${v[2]} ${v[1]} pärast.`", "`My home’s raindrop reaches ${v[2]} after ${v[1]}.`"],
    ["/(\\d+) minutiga jõuad kuni (.+) kaugusele/", "/In (\\d+) minutes you get up to (.+) away/"], ["`Minu kodust jõuab bussi ja rongiga ${v[1]} minutiga kuni ${v[2]} kaugusele.`", "`From my home, bus and train take you up to ${v[2]} away in ${v[1]} minutes.`"],
    ["/Jõulud olid valged (.+)/", "/Christmas was white (.+)/"], ["`Minu kodukohas olid jõulud valged ${t}.`", "`Where I live, Christmas was white ${t}.`"],
    ["/umbes ([\\d\\s.,]*\\d)/, n => `Minu kodu kohal paistab selgel ööl umbes ${n} tähte.`", "/about ([\\d\\s.,]*\\d) stars/, n => `On a clear night you can see about ${n} stars above my home.`"],
    ["/umbes (\\d+) m merepinnast/, n => `Minu kodu on umbes ${n} m merepinnast kõrgemal.`", "/about (\\d+) m above/, n => `My home is about ${n} m above sea level.`"],
    ["/soojem hetk/", "/highest temperature/"],
    ["`Minu sünnipäeval oli õues kuni ${t}.`", "`On my birthday it was up to ${t} outside.`"],
    ["`Minu kodu lähedal on maa all ${s[0]}`", "`Underground near my home: ${s[0]}`"],
    ["`Minu kodust kuni 1 km kaugusel on ${mitu(n, 'söögikoht', 'söögikohta')} ja ${mitu(p, 'toidupood', 'toidupoodi')}.`", "`Within a kilometre of my home there are ${nf(n)} places to eat and ${mitu(p, 'toidupood', 'toidupoodi')}.`"],
    ["`Minu kodust on lähima toidupoeni ${vm(kaugel.d)}.`", "`The nearest grocery shop is ${vm(kaugel.d)} from my home.`"],
  ],
  [AVA + 'kodu/kihid.js']: [
    ["'antud ' + kp(d)", "'granted ' + kp(d)"], ["'taotleti ' + kp(", "'requested ' + kp("],
    ["`${m} min` : 'siit'}", "`${m} min` : 'here'}"],
    ["`${Math.floor(m / 60) % 24}.${String(", "`${Math.floor(m / 60) % 24}:${String("],
    ["[`${Math.max(1, Math.round(720 / P))} min`, 'tagant'] : [nf(t.length), t.length === 1 ? 'kord päevas' : 'korda päevas']", "[`${Math.max(1, Math.round(720 / P))} min`, 'between departures'] : [nf(t.length), t.length === 1 ? 'departure a day' : 'departures a day']"],
    [", kokku ${mitu(L.length, 'liin', 'liini')}</button>", ", ${mitu(L.length, 'liin', 'liini')} in total</button>"],
    ["`Peatusest ${esc(liiniPeatus(s))}, ${vm(s.d)}${jalgsi(s.d)}. Tööpäeval esimene ${kell(s.t[0])} ja viimane ${kell(s.t.at(-1))}, kokku ${mitu(s.t.length, 'väljumine', 'väljumist')}.`", "`From ${esc(liiniPeatus(s))}, ${vm(s.d)}${jalgsi(s.d)}. On weekdays the first is at ${kell(s.t[0])} and the last at ${kell(s.t.at(-1))}, ${nf(s.t.length)} in total.`"],
    [" ? `, ${mitu(z.k, 'korrus', 'korrust')}` : ''}.${h ? ` Sama vanas majas maksab korteri ruutmeeter siin ${nf(h)} €.` : ''} Allikas: ehitisregister.`", " ? `, ${nf(z.k)} storeys` : ''}.${h ? ` In a building of this age a flat costs ${nf(h)} € per square metre here.` : ''} Source: building register.`"],
    ["`Kuni 1 km kaugusel on pooleli ${mitu(n, 'maja', 'maja')} ja plaanis ${nf(p)}.` : n ? `Kuni 1 km kaugusel on pooleli ${mitu(n, 'maja', 'maja')}.` : p ? `Kuni 1 km kaugusel on plaanis ${mitu(p, 'maja', 'maja')}.`", "`Within 1 km: ${nf(n)} under construction, ${nf(p)} planned.` : n ? `Within 1 km: ${nf(n)} under construction.` : p ? `Within 1 km: ${nf(p)} planned.`"],
  ],
  [AVA + 'kodu/leht.js']: [
    ["s: av ? `${p.avliik_nimi}: ${kp(aeg(p.alustamiseaeg))}` : p.seisundi_nimi || 'Tegemisel'", "s: av ? `${/arutelu/i.test(p.avliik_nimi) ? 'Public discussion' : 'Public display'}: ${kp(aeg(p.alustamiseaeg))}` : { Algatamisel: 'Being initiated', Koostamisel: 'Being drafted', 'Eskiis avalikustamisel': 'Sketch on public display', Avalikustamisel: 'On public display', Kehtestamisel: 'Being adopted' }[p.seisundi_nimi] || 'In progress'"],
    ["lah(r.kultuur, 'kultuurimaja'), lah(r.suplus, 'supluskoht')", "lah(r.kultuur, 'cultural centre'), lah(r.suplus, 'bathing place')"],
    ["lah(r.pakk, 'pakiautomaat')))}", "lah(r.pakk, 'parcel locker')))}"],
    ["`kehtivaid planeeringuid on ${nf(E.plaanid.length)}`)}`", "`${mitu(E.plaanid.length, 'planeering', '')} in force`)}`"],
    ["`planeeringuid ${nf(E.plaanid.length)}`, E.raie", "mitu(E.plaanid.length, 'planeering', ''), E.raie"],
    ["E.pooleli.length ? `${mitu(E.pooleli.length, 'ehitus', 'ehitust')} pooleli`", "E.pooleli.length ? mitu(E.pooleli.length, 'ehitus', 'ehitust')"],
    ["R.length ? `${mitu(R.length, 'ehitus', 'ehitust')} pooleli`", "R.length ? mitu(R.length, 'ehitus', 'ehitust')"],
    ["const mitu = (n, uks, palju) => `${nf(n)} ${n === 1 ? uks : palju}`;", "const SONA = { ehitus: ['building site', 'building sites'], planeering: ['plan', 'plans'], maja: ['house', 'houses'], raie: ['felling', 'fellings'], kortermaja: ['block of flats', 'blocks of flats'], tehing: ['sale', 'sales'], liin: ['line', 'lines'], toidupood: ['grocery shop', 'grocery shops'], vargus: ['theft', 'thefts'] };\nconst mitu = (n, uks, palju) => `${nf(n)} ${n === 1 ? (SONA[uks] || [uks])[0] : (SONA[uks] || [0, palju])[1]}`;"],
    ["['enne 1940'", "['before 1940'"],
    ["</b>mujalt", "</b>from elsewhere"],
    ["b: 'buss', t: 'tramm', r: 'rong', l: 'laev'", "b: 'bus', t: 'tram', r: 'train', l: 'ship'"],
    ['/** Maja andmed ehitisregistrist.', `const MAJA = { 'Üksikelamu': 'Detached house', 'Kahe korteriga elamu': 'House with two flats', 'kolme või enama korteriga elamu': 'Block of flats', 'Kortermaja': 'Block of flats', 'Elamu, kooli vms abihoone': 'Outbuilding', 'Laohoone': 'Warehouse', 'laohoone': 'Warehouse', 'garaaž': 'Garage', 'erihoone': 'Special building', 'Ridaelamu või kaksikelamu sektsioon': 'Part of a terraced house', 'lühiajalise majutuse hoone': 'Guest house', 'teenindushoone': 'Service building', 'tööstushoone': 'Industrial building', 'Puidutööstuse hoone': 'Timber industry building', 'Loomakasvatushoone, sealhulgas karuslooma- või linnukasvatus': 'Livestock building', 'Puhkeküla või puhkelaagri majutushoone': 'Holiday village building', 'Hotell, motell, külalistemaja': 'Hotel or guest house', 'Kohvik, baar või söökla': 'Café, bar or canteen', 'Katlamaja, boilerjaam': 'Boiler house', 'Kiosk': 'Kiosk', 'Jäätmekäitluse hoone': 'Waste handling building', 'toitlustushoone': 'Catering building', 'meelelahutushoone': 'Entertainment building', 'kaubandushoone': 'Shop', 'spordihoone': 'Sports building', 'haridus- või teadushoone': 'Education or research building', 'Külmhoone': 'Cold store', 'Loomasööda hoidla': 'Feed store', 'Toiduainete laohoone': 'Food warehouse', 'Reoveepuhasti hoone': 'Sewage treatment building', 'Loomaaia või botaanikaaia hoone': 'Zoo or botanical garden building', 'Kergetööstuse hoone': 'Light industry building', 'Masina- ja seadmetööstuse hoone': 'Machinery industry building', 'Ilu- ja isikuteenuste  hoone': 'Beauty and personal services building', 'Kaevumaja': 'Well house', 'Ehitusmaterjalide ja -toodete tööstuse hoone': 'Building materials factory', 'Energeetikatööstuse hoone': 'Energy industry building', 'Sõidukite teeninduse hoone': 'Vehicle service building', 'Maneež': 'Riding hall', 'Veepuhastusjaama hoone': 'Water treatment building', 'Toiduainetetööstuse hoone': 'Food industry building', 'Sadamahoone': 'Port building', 'Sanatoorium, spaa': 'Spa', 'Teraviljakuivati': 'Grain dryer', 'Restoran': 'Restaurant', 'Haigla': 'Hospital', 'Kaksikelamu': 'Semi-detached house', 'Ridaelamu': 'Terraced house', 'Büroohoone': 'Office building', 'Suvila, aiamaja': 'Summer cottage', 'Garaaž': 'Garage', 'Kaubandushoone': 'Shop', 'Põhikooli või gümnaasiumi õppehoone': 'School', 'Koolieelne lasteasutus': 'Nursery school', 'elamu': 'House' };
/** Maja andmed ehitisregistrist.`],
    ["const algus = [liik,", "const algus = [MAJA[liik] || liik,"],
    ["[[5, 'viie'], [10, 'kümne']]", "[[5, 'five'], [10, 'ten']]"],
    ["`${t} aastaga <b>${muutus(g.h, v[1])}</b>`", "`<b>${muutus(g.h, v[1])}</b> in ${t} years`"],
    ["n: z[2], d:", "n: z[2].replace(/^Perearst, /, 'Family doctor, ').replace(/^Haruapteek, /, 'Branch pharmacy, ').replace(/^Lasteaed(?=, |$)/, 'Nursery school'), d:"],
    ["z.n.toLowerCase().includes(LIIK[z.liik][1].toLowerCase()) ? z.n", "z.n.toLowerCase().includes(LIIK[z.liik][1].toLowerCase()) ? z.n"],
    ["lah(r.pakk, 'pakiautomaat'))) + loend", "lah(r.pakk, 'parcel locker'))) + loend"],
    ["`${n.toLowerCase()} (${kp(q[0])})`", "`${NAITAJA[n] || n} (${kp(q[0])})`"],
    ["/* ---- Kraanivesi ---- */", "/* ---- Kraanivesi ---- */\nconst NAITAJA = { 'Escherichia coli': 'E. coli', 'Soole enterokokid': 'intestinal enterococci', 'Coli-laadsed bakterid': 'coliform bacteria', Raud: 'iron', Mangaan: 'manganese', Nitraat: 'nitrate', Nitrit: 'nitrite', Ammoonium: 'ammonium', Fluoriid: 'fluoride', Kloriid: 'chloride', Sulfaat: 'sulphate', Naatrium: 'sodium', Plii: 'lead' };"],
    ["ruutmeetri hind ${L[0][0]}. aastal ${nf(L[0][1])} €", "ruutmeetri hind ${L[0][0]}: ${nf(L[0][1])} €"],
  ],
  [AVA + 'koolitee/leht.js']: [
    ["${i + 1}. koht: ${c.n}", "Place ${i + 1}: ${c.n}"],
    ["`${om} ${om === 1 ? 'õnnetus' : 'õnnetust'} vähem`", "`${om} fewer ${om === 1 ? 'accident' : 'accidents'}`"],
    ["`${vm(mm)} vähem maanteed`", "`${vm(mm)} less on highways`"],
  ],
  [AVA + 'laadimine/leht.js']: [
    [".replace(':', '.'), paev", ", paev"],
    ['">hinnakirjast</a>, vaatasime ', '">price list</a>, checked '],
  ],
  [AVA + 'suplus/leht.js']: [
    ["Kaardil on ${nf(D.length)} supluskohta. ${nf(korras)} kohas vastas viimane proov nõuetele${viga1.length ? `, ${nf(viga1.length)} kohas ei vastanud` : ''}.", "The map shows ${nf(D.length)} swimming places. The latest sample met the requirements at ${nf(korras)}${viga1.length ? ` and did not at ${nf(viga1.length)}` : ''}."],
    [".replace(':', '.');", ";"],
    ["`<br>Vesi ${v[0] < SIIN ? 'praegu' : vm(v[0]) + ' kaugusel'} ${kraad(v[1].t)}`", "`<br>Water ${v[0] < SIIN ? 'now' : vm(v[0]) + ' away'} ${kraad(v[1].t)}`"],
    ["${esc(s)}.</strong>", "${{ 'väga hea': 'excellent', 'hea': 'good', 'piisav': 'sufficient', 'halb': 'poor' }[s] || esc(s)}.</strong>"],
  ],
  [AVA + 'vesi/leht.js']: [
    ['const arv = s =>', "const NIMI = { 'Soole enterokokid': 'Enterococci', 'Coli-laadsed bakterid': 'Coliform bacteria', Raud: 'Iron', Mangaan: 'Manganese', Nitraat: 'Nitrate', Nitrit: 'Nitrite', Ammoonium: 'Ammonium', Fluoriid: 'Fluoride', Kloriid: 'Chloride', Sulfaat: 'Sulphate', Naatrium: 'Sodium', Plii: 'Lead', 'Oksüdeeritavus': 'Oxidisability', 'Kolooniate arv 22 °C': 'Colony count at 22 °C', Efektiivdoos: 'Effective dose', Indikatiivdoos: 'Indicative dose', Nikkel: 'Nickel', 'Hägusus (NTU)': 'Turbidity (NTU)', 'Kloridasoon-desfenüül': 'Chloridazon-desphenyl', Alumiinium: 'Aluminium' }, nimi = k => NIMI[k] || k;\nconst arv = s =>"],
    ["koma = s => esc(String(s).replace('.', ','))", "koma = s => esc(String(s).replace(',', '.'))"],
    ["b[0].toLocaleLowerCase('et')", "nimi(b[0]).replace(/^[A-Z](?![. ])/, c => c.toLowerCase())"],
    ['<b>${k}</b><span>', '<b>${esc(nimi(k))}</b><span>'],
    ['${esc(b[1])} ${koma(b[2])} ${yhik(b[3], b[2])}', "${esc(nimi(b[1]))} ${koma(b[2])} ${yhik(b[3])}"],
  ],
  [AVA + 'saared/leht.js']: [
    ["SILT[s.o] === 'Saar' ?", '!s.o ?'],
  ],
  [AVA + 'parand/leht.js']: [
    ["`Kuni 3 km kaugusel on ${nf(r.kokku)} ${", "`Within 3 km: ${nf(r.kokku)} ${"], ["` Lugu on kirjas ${nf(r.lugusid)} kohal.`", "` ${nf(r.lugusid)} of them have a story.`"],
    ["K = await hangi('kaart.json');", "let E; [K, E] = await Promise.all([hangi('kaart.json'), hangi('liigid.en.json')]); K.ryhmad = K.ryhmad.map(r => E[r] || r); K.liigid = K.liigid.map(([n, r]) => [E[n] || n, r]);"],
  ],
  [AVA + 'kula/leht.js']: [
    ["k.n.toLocaleLowerCase('et').endsWith(k.liik) ? '' : k.liik;", "({ 'küla': 'village', 'alevik': 'small town', 'alev': 'town', 'linn': 'town', 'linnaosa': 'city district' })[k.liik] || k.liik;"],
    ['kihelkonnast on kirja pandud ${nf(d.arv)} regilaulu.', 'parish: ${nf(d.arv)} runic songs written down.'],
    ['>Loe kohanimeraamatust<', '>Read it in the dictionary<'],
  ],
  [AVA + 'elekter/hind.js']: [["vorm.format(t * 1000).replace(':', '.')", "vorm.format(t * 1000)"], [".replace(/^[-−](0,0+)$/, '$1')", ".replace(/^[-−](0\\.0+)$/, '$1')"]],
  [AVA + 'tana.js']: [
    ["h < 6 ? 'öösel' : h < 11 ? 'hommikul' : h < 17 ? 'päeval' : 'õhtul'", "h < 6 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'"],
    ["onKohe('hea') ? 'praegu, odavaim' : onKohe('halb') ? 'praegu, kalleim' : 'praegu'", "onKohe('hea') ? 'now, cheapest' : onKohe('halb') ? 'now, dearest' : 'now'"], ["[['hea', 'odavaim', HELE], ['halb', 'kalleim', '#fff']]", "[['hea', 'cheapest', HELE], ['halb', 'dearest', '#fff']]"],
    ["`Täna on valge kell ${valgeAeg(A.paevad[0])}.`", "`Daylight today: ${valgeAeg(A.paevad[0])}.`"],
    ["korda >= 9 ? 'palju' : ", "korda >= 9 ? 'much' : "], [": 'veidi'", ": 'slightly'"],
    ["`Pane pesu käima ${osaPaevast(a) === 'öösel' && a - Date.now() < 12 * H ? 'öösel' : kunas(a)} kell ${kl(a)}.`", "`Do the laundry ${osaPaevast(a) === 'night' && a - Date.now() < 12 * H ? 'tonight' : kunas(a)} at ${kl(a)}.`"],
    ["`${kunas(b) === 'täna' ? 'Täna' : 'Homme'} ${osaPaevast(b)} maksab elekter ${palju} rohkem${kohe ? '' : ' kui siis'}.`", "`Electricity costs ${palju} more ${kunas(b) === 'today' ? 'this' : 'tomorrow'} ${osaPaevast(b)}${kohe ? '' : ' than at that hour'}.`"],
    ["=== Hind.tana() ? 'täna' : 'homme'", "=== Hind.tana() ? 'today' : 'tomorrow'"],
    ["`Homme on päev ${m} ${m === 1 ? 'minut' : 'minutit'} ${d > 0 ? 'pikem' : 'lühem'}`", "`Tomorrow is ${m} ${m === 1 ? 'minute' : 'minutes'} ${d > 0 ? 'longer' : 'shorter'}`"],
    ["`Praegu ${senti(r[1])} senti`", "`Now ${senti(r[1])} cents`"], [">Elektri hind, senti/kWh<", ">Electricity price, cents/kWh<"], ["`30 päeva keskmine on ${senti(kuu)} senti`", "`30-day average is ${senti(kuu)} cents`"],
    ["`${senti(nyyd[1])} senti`", "`${senti(nyyd[1])} cents`"], ["`${senti(o[q].h)} senti`", "`${senti(o[q].h)} cents`"],
    ["`kell ${a}–${b}` : `kell ${a} paiku`", "`${a}–${b}` : `around ${a}`"],
  ],
  [AVA + 'elekter/leht.js']: [
    ["kellaaeg(x.t).split('.')[0]", "kellaaeg(x.t).split(':')[0]"], ["kl = h => `${h}–${h + 1}`;", "kl = h => `${h}:00–${h + 1}:00`;"],
    ["`${nf(Math.abs(e) < .05 ? 0 : e, 1)} senti`", "`${nf(Math.abs(e) < .05 ? 0 : e, 1)} cents`"],
    ["paevake = d => kp(d).replace(/\\.\\d{4}$/, '.')", "paevake = d => new Date(d + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })"],
    ["`Kõige kallim oli ${paevake(ma.d)}: <b>${s1(ma.h)} senti</b>. Kõige odavam ${paevake(mi.d)}: <b>${s1(mi.h)} senti</b>.`", "`Most expensive: ${paevake(ma.d)}, <b>${s1(ma.h)} cents</b>. Cheapest: ${paevake(mi.d)}, <b>${s1(mi.h)} cents</b>.`"],
    ["`${paevake(r.d)}: ${s1(r.h)} senti`", "`${paevake(r.d)}: ${s1(r.h)} cents`"],
    ["`${paevake(r.d)} oli päeva keskmine hind <b>${s1(r.h)} senti</b>.`", "`${paevake(r.d)}: the average price was <b>${s1(r.h)} cents</b>.`"],
    ["`Kuu keskmisena oli odavaim tund kell ${kl(T[0][0])} (${s1(T[0][1])} senti) ja kalleim kell ${kl(T.at(-1)[0])} (${s1(T.at(-1)[1])} senti).`", "`Over the month, the cheapest hour was ${kl(T[0][0])} (${s1(T[0][1])} cents) and the most expensive ${kl(T.at(-1)[0])} (${s1(T.at(-1)[1])} cents).`"],
    [".replace('-0,00', '0,00')", ".replace('-0.00', '0.00')"],
    ['${euro(halb)} €.</p>', '${euro(halb)} € at the most expensive time.</p>'],
    [".toLocaleLowerCase('et')}, siis", ".replace(/^[TY]/, c => c.toLowerCase())}, siis"],
  ],
  [AVA + 'hanked/leht.js']: [["kell ${esc(h.t.slice(11).replace(':', '.').replace(/^0(?=\\d)/, ''))}", "at ${esc(h.t.slice(11))}"], ["Jäänud ${d} ${d === 1 ? 'päev' : 'päeva'}", "${d} ${d === 1 ? 'day' : 'days'} left"]],
  [AVA + 'fotod/leht.js']: [['/^Koht kaardil, /', '/^(Koht kaardil|Place on the map), /']],
  [AVA + 'loomad/leht.js']: [
    ["'jaan veeb märt apr mai juun juul aug sept okt nov dets'", "'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'"],
    ["const D = await hangi('liigid.json');", "const [D, E] = await Promise.all([hangi('liigid.json'), hangi('nimed.en.json')]);"],
    ['[k, { k: +k, n, l,', "[k, { k: +k, n: E[k] || '', e: n, l,"],
    ["N.filter(s => s.n && lame(s.n).includes(n) ||", "N.filter(s => s.n && lame(s.n).includes(n) || s.e && lame(s.e).startsWith(n) ||"],
  ],
  [AVA + 'synnipaev/leht.js']: [
    ["pikkKp = t => { const d = new Date(t); return `${d.getUTCDate()}. ${", "pikkKp = t => { const d = new Date(t); return `${d.getUTCDate()} ${"],
    ["${n === 1 ? 'päev' : 'päeva'}`)}${arv(", "${n === 1 ? 'day' : 'days'}`)}${arv("],
    ["`${nf(ymar)} päeva`", "`${nf(ymar)} days`"],
    ["`${veel} ${veel === 1 ? 'päev' : 'päeva'}`", "`${veel} ${veel === 1 ? 'day' : 'days'}`"],
    ["Kuust oli õhtul valge ${nf(K.osa * 100)}%.", "In the evening ${nf(K.osa * 100)}% of the Moon was lit."],
    ["Päike tõusis kell ${kell(P.tous)} ja loojus kell ${kell(P.loojang)}. Päev oli ${Math.floor(m / 60)}\\u00a0h ${m % 60}\\u00a0min pikk.", "The Sun rose at ${kell(P.tous)} and set at ${kell(P.loojang)}. The day was ${Math.floor(m / 60)}\\u00a0h ${m % 60}\\u00a0min long."],
    ["i === 17 ? 'enne 1941. aastat' : `aastatel ${", "i === 17 ? 'before 1941' : `in ${"],
    ["kp2 = v => `${p}. ${KUUL", "kp2 = v => `${p} ${KUUL"],
    ["`${p}. ${KUUL[k - 1]} ${a} ${sama.length === 1 ? 'sündis ka' : 'sündisid ka'} ${", "`Also born on ${p} ${KUUL[k - 1]} ${a}: ${"],
    ["`Tuntud eestlased, kes on sündinud ${p}. ${KUUL[k - 1]}.`", "`Well-known Estonians born on ${p} ${KUUL[k - 1]}.`"],
    ["Levinumad nimed neil, kes on sündinud ${aeg}.", "Most common names among people born ${aeg}."],
    ["`Mida kirjutas ajaleht ${kp2(a)}.`", "`What an Estonian newspaper wrote on ${kp2(a)}.`"],
    ["`Mida kirjutas ajaleht ${kp2(leht)}, ${a - leht} aastat enne sind.`", "`What an Estonian newspaper wrote on ${kp2(leht)}, ${a - leht} years before you.`"],
    ["Satelliidipilt, ${kp2(a)}.", "Satellite image, ${kp2(a)}."],
    ['kpv = () => `${$(\'paev\').value}. ${', 'kpv = () => `${$(\'paev\').value} ${'],
    ['${paev}. ${KUUL[kuu - 1]} ${aasta}', '${paev} ${KUUL[kuu - 1]} ${aasta}'],
    ['Tavaliselt on ${paev}. ${KUUL[kuu - 1]} kõige soojem hetk ${kraad(kesk)} (${aastad} keskmine).', 'The usual high on ${paev} ${KUUL[kuu - 1]} is ${kraad(kesk)} (average of ${aastad}).'],
    ['` Veel soojem on see kuupäev olnud ${soojem} aastal.`', '` It has been even warmer on this date in ${soojem} ${soojem === 1 ? "year" : "years"}.`'],
    ['` Veel külmem on see kuupäev olnud ${kylmem} aastal.`', '` It has been even colder on this date in ${kylmem} ${kylmem === 1 ? "year" : "years"}.`'],
    ['`aastal ${so.a}`', '`in ${so.a}`'],
    ['`aastal ${ku.a}`', '`in ${ku.a}`'],
    ['Nii soe on ${paev}. ${KUUL[kuu - 1]} tavaliselt, ${kus}.', 'This is the usual high on ${paev} ${KUUL[kuu - 1]}, ${kus}.'],
    ['See arv on aastate ${aastad} keskmine.', 'This number is the average of ${aastad}.'],
    ["L.length === 1 ? '1 kord' : `${L.length} korda`, `aastatel ${", "L.length === 1 ? 'once' : `${L.length} times`, `in ${"],
  ],
  // ALGUS uued lehed
  [AVA + 'aike/leht.js']: [
    ["<b>${+d}. ${KUU[", "<b>${+d} ${KUU["],
    ["KUU = ['jaan',", "KUU = ['Jan',"],
    ["`Kell ${kell(tund(D.a + (D.b - D.a) * f)).replace(/^0.00$/, f ? '24.00' : '0.00')}`", "`${kell(tund(D.a + (D.b - D.a) * f)).replace(/^0:00$|^00:00$/, f ? '24:00' : '0:00')}`"],
    ["'Kellaaeg', tekst: h => `kell ${kell(tund(h))}`", "'Time', tekst: h => kell(tund(h))"],
    ["kell(tund(h)).split('.')[0]", "kell(tund(h)).split(':')[0]"],
    [", kogu päev.` : `${paeval(paev)} kell ${kell(", ", the whole day.` : `${paeval(paev)}, ${kell("],
    ["`Lähim välk, ${kaugele(L.d)}, kell ${kell(q.t)}`", "`Nearest lightning, ${kaugele(L.d)}, at ${kell(q.t)}`"],
    ["`Päeva tugevaim välk, kell ${kell(q.t)}`", "`Strongest lightning of the day, ${kell(q.t)}`"],
    [".replace(':', '.'), tana = ", ", tana = "],
    ["return `${+d}. ${KUUL[k - 1]} ${a}`; }, kordi = n => `${nf(n)} ${n === 1 ? 'kord' : 'korda'}`", "return `${+d} ${KUUL[k - 1]} ${a}`; }, kordi = n => n === 1 ? 'once' : `${nf(n)} times`"],
    ["${kus} lõi lähim välk ${kaugele(L.d)} kaugusel kell ${kell(q.t)}.", "On ${kus} the nearest lightning struck ${kaugele(L.d)} away at ${kell(q.t)}."],
    ["/ 340))} sekundiga. `", "/ 340))} seconds to get here. `"],
    ["`lõi välk sel päeval Eestis maasse.${L.kymme ? ` Neist ${kordi(L.kymme)} kuni 10 km kaugusel sinu kohast.` : ' Sinu kohale lähemale kui 10 km ei löönud ükski.'}${veel}`", "`is how often lightning hit the ground in Estonia that day.${L.kymme ? ` It struck within 10 km of your place ${kordi(L.kymme)}.` : ' None of it came within 10 km of your place.'}${veel}`"],
    ["`${kus} lõi välk Eestis maasse ${kordi(D.ee)}.` : `${kus} välk Eestis maasse ei löönud.`", "`On ${kus} lightning hit the ground in Estonia ${kordi(D.ee)}.` : `On ${kus} no lightning hit the ground in Estonia.`"],
    ["${kus} Eestis äikest ei olnud.", "There were no thunderstorms in Estonia on ${kus}."],
    ["`Veel ${kordi(D.pilves)} sähvatas välk pilvedes. `", "`There ${D.pilves === 1 ? 'was one more flash' : `were ${nf(D.pilves)} more flashes`} inside the clouds. `"],
    ["`Naabrite juures ja merel lõi see maha ${kordi(D.umber)}.`", "`In neighbouring countries and at sea it struck ${kordi(D.umber)}.`"],
    ["`Kell ${kell(a).split('.')[0]}–${kell(a + 36e5).split('.')[0]}`, `oli äike kõige ägedam: välk lõi maasse ${kordi(D.tihedus)}, umbes ${D.tihedus < 60 ? `iga ${nf(60 / D.tihedus, 1)} minuti tagant` : `${nf(D.tihedus / 60, D.tihedus < 120 ? 1 : 0)} korda minutis`}.`", "`${kell(a).split(':')[0]}:00–${kell(a + 36e5).split(':')[0]}:00`, `was when the storm was fiercest: lightning hit the ground ${kordi(D.tihedus)}, about ${D.tihedus < 60 ? `every ${nf(60 / D.tihedus, 1)} minutes` : `${nf(D.tihedus / 60, D.tihedus < 120 ? 1 : 0)} times a minute`}.`"],
    ["amprit`, `oli päeva tugevaimas välgus kell ${kell(D.tugevaim.t)}. Kodune pistikupesa kannab 16 amprit. ", "amperes`, `was the current in the strongest lightning of the day, at ${kell(D.tugevaim.t)}. A socket at home carries 16 amperes. "],
    ["`Küsin ${paeval(p)} löönud välke …`", "`Loading the lightning of ${paeval(p)} …`"],
    ["`Vali päev alates ${+ESIMENE.slice(0, 4)}. aastast kuni tänaseni.`", "`Pick a day from ${+ESIMENE.slice(0, 4)} up to today.`"],
  ],
  [AVA + 'kosmos/leht.js']: [
    ["return `${d.getUTCDate()}. ${KUUD", "return `${d.getUTCDate()} ${KUUD"],
    ["`Pilvi on umbes ${Math.max(1, Math.round(c * 100))}% Eesti kohal.`", "`Clouds cover about ${Math.max(1, Math.round(c * 100))}% of Estonia.`"],
    ["`<p>${a}. aastal oli <b>${k}</b> päeva, kui peaaegu kogu Eesti oli pildil selge. Ajaribal on need sinised.</p>`", "`<p>In ${a} there were <b>${k}</b> days when almost all of Estonia was clear in the picture. They are blue on the time bar.</p>`"],
    ["`Satelliidipildid algavad 2000. aastast. Su sünnipäeval on Eesti olnud kõige selgem <b>${kuup(j).getUTCFullYear()}. aastal</b>${n ? `, selgeid sünnipäevi on olnud ${n}` : ', päris selget sünnipäeva pole olnud'}.`", "`Satellite pictures begin in 2000. Your clearest birthday over Estonia was in <b>${kuup(j).getUTCFullYear()}</b>. ${n ? `Clear birthdays so far: ${n}` : 'There has been no truly clear one yet'}.`"],
    ["`Sel päeval, kui sa sündisid: ${ilmaks(c).toLowerCase()}.`", "`The day you were born: ${ilmaks(c).replace(/^./, x => x.toLowerCase()).replace('estonia', 'Estonia')}.`"],
  ],
  [AVA + 'laevad/leht.js']: [
    ["n === 1 ? 'laev' : 'laeva'", "n === 1 ? 'ship' : 'ships'"],
    [": tyyp(s).toLowerCase();", ": 'an unnamed ' + tyyp(s).toLowerCase().replace('other ship', 'ship');"],
    ["'Helsingi': '", "'Helsinki': '"],
    ["'Tallinna Vanasadam': '", "'Tallinn Old City Harbour': '"],
    ["'Vene-Balti sadam': '", "'Vene-Balti port': '"],
    ["'Bekkeri sadam': '", "'Bekker port': '"],
    ["'Meeruse sadam': '", "'Meeruse port': '"],
    ["'Turu': '", "'Turku': '"],
    ["'Maarianhamina': '", "'Mariehamn': '"],
    ["'Peterburi': '", "'St Petersburg': '"],
    ["'Viiburi': '", "'Vyborg': '"],
    ["'Võssotsk': '", "'Vysotsk': '"],
    ["'Baltiisk': '", "'Baltiysk': '"],
    ["'Riia': '", "'Riga': '"],
    ["'Göteborg': '", "'Gothenburg': '"],
    ["'Kopenhaagen': '", "'Copenhagen': '"],
    ["'Antwerpen': '", "'Antwerp': '"],
    ["'Gent': '", "'Ghent': '"],
    ["'Dunkerque': '", "'Dunkirk': '"],
    ["'Suessi kanal': '", "'Suez Canal': '"],
    ["'Aleksandria': '", "'Alexandria': '"],
    ["'Eesti': '", "'Estonia': '"],
    ["'Soome': '", "'Finland': '"],
    ["'Rootsi': '", "'Sweden': '"],
    ["'Venemaa': '", "'Russia': '"],
    ["'Läti': '", "'Latvia': '"],
    ["'Leedu': '", "'Lithuania': '"],
    ["'Taani': '", "'Denmark': '"],
    ["'Fääri saared': '", "'Faroe Islands': '"],
    ["'Saksamaa': '", "'Germany': '"],
    ["'Holland': '", "'Netherlands': '"],
    ["'Belgia': '", "'Belgium': '"],
    ["'Norra': '", "'Norway': '"],
    ["'Poola': '", "'Poland': '"],
    ["'Prantsusmaa': '", "'France': '"],
    ["'Hispaania': '", "'Spain': '"],
    ["'Itaalia': '", "'Italy': '"],
    ["'Kreeka': '", "'Greece': '"],
    ["'Türgi': '", "'Türkiye': '"],
    ["'Küpros': '", "'Cyprus': '"],
    ["'Suurbritannia': '", "'United Kingdom': '"],
    ["'Luksemburg': '", "'Luxembourg': '"],
    ["'Antigua ja Barbuda': '", "'Antigua and Barbuda': '"],
    ["'Bahama': '", "'Bahamas': '"],
    ["'Kaimanisaared': '", "'Cayman Islands': '"],
    ["'Libeeria': '", "'Liberia': '"],
    ["'Marshalli Saared': '", "'Marshall Islands': '"],
    ["'Hongkong': '", "'Hong Kong': '"],
    ["'Hiina': '", "'China': '"],
    ["'Cooki saared': '", "'Cook Islands': '"],
    ["'Komoorid': '", "'Comoros': '"],
    ["'Kamerun': '", "'Cameroon': '"],
    ["(v / 60) === 1 ? 'minut' : 'minutit'} tagasi`", "(v / 60) === 1 ? 'minute' : 'minutes'} ago`"],
    ["kell ${kell(t)}`;", "${kell(t)}`;"],
    [".replace(':', '.');", ";"],
    ["`„${esc(s.nimi)}“`", "`“${esc(s.nimi)}”`"],
    ["`Sõidab ${suunda(s.cog)}, ${kmh(s)} km/h.`", "`Heading ${suunda(s.cog)}, ${kmh(s)} km/h.`"],
    ["`Eesti ümber sõidab praegu ${laevu(K.length)}.`", "`${laevu(K.length)} sailing around Estonia right now.`"],
    ["`Veel ${laevu(seisab)} seisab või ei ole kümne minuti jooksul teadet saatnud.`", "`Another ${laevu(seisab)}: not moving, or no message for ten minutes.`"],
    ["`Mereni on siit umbes ${mereni} km.`", "`The sea is about ${mereni} km from here.`"],
    ["''} on ${lauses(s)} ${km(d)} kaugusel`", "''} is ${lauses(s)}, ${km(d)} away`"],
    [", vaata ${kus(s, siin)}`", ", look ${kus(s, siin)}`"],
    ["`kell ${kell(s.t)}`; };", "`at ${kell(s.t)}`; };"],
    ["`Seis kell ${kell(seis)}, uueneb ise.`", "`As of ${kell(seis)}, updates by itself.`"],
  ],
  [AVA + 'linnud/leht.js']: [
    ["saabub: 'saabub Eestisse', lahkub: 'lahkub Eestist'", "saabub: 'arriving in Estonia', lahkub: 'leaving Estonia'"],
    ["const p = kuup(d).getUTCDate(); return `${KUU[kuup(d).getUTCMonth()]} ${p <= 10 ? 'alguses' : p <= 20 ? 'keskel' : 'lõpus'}`;", "const p = kuup(d).getUTCDate(); return `${p <= 10 ? 'early' : p <= 20 ? 'mid' : 'late'} ${KUU[kuup(d).getUTCMonth()]}`;"],
    ["`${kuup(d).getUTCDate()}. ${K[", "`${kuup(d).getUTCDate()} ${K["],
    ["${sona(tipp, KUU)} paiku.\"", "${sona(tipp, KUU)}.\""],
    ["`Kaardil on ${K.size} kohta, kus teda on ${sona(D, KUU)} paiku nähtud.` : K.size ? `Kaardil on üks koht, kus teda on ${sona(D, KUU)} paiku nähtud.` : `${sona(D, KUU)} paiku ei ole teda Eestis kirja pandud.`", "`The map shows ${K.size} places where it has been seen around ${sona(D, KUU)}.` : K.size ? `The map shows one place where it has been seen around ${sona(D, KUU)}.` : `It has not been recorded in Estonia around ${sona(D, KUU)}.`"],
    ["`Siit kuni 10 km kaugusel on seda lindu aastatel 2010–2026 kirja pandud ${n === 1 ? 'üks kord' : nf(n) + ' korda'}.`", "`Within 10 km of here this bird was recorded ${n === 1 ? 'once' : nf(n) + ' times'} in 2010–2026.`"],
    ["`Neist ${LINNUD.length} linnust on siin nähtud ${N.length}. Puudu on ${puudu.map(q => q.n.toLowerCase()).join(', ')}.`", "`Of these ${LINNUD.length} birds, ${N.length} have been seen here. Missing: ${puudu.map(q => q.n.toLowerCase()).join(', ')}.`"],
    ["return `Praegu, ${kp1}, on ta ${kus(L, TANA)}. Esimesi võib oodata ${n > 20 ? `umbes ${Math.round(n / 7)} nädala pärast` : n > 1 ? `umbes ${n} päeva pärast` : 'juba homme'}.`; } return `Praegu, ${kp1}, ${o === 'siin'", "return `Now, on ${kp1}, it is ${kus(L, TANA)}. The first ones can be expected ${n > 20 ? `in about ${Math.round(n / 7)} weeks` : n > 1 ? `in about ${n} days` : 'as soon as tomorrow'}.`; } return `Now, on ${kp1}, ${o === 'siin'"],
    ["if (L.praegu) return `Praegu, ${kp1}, ", "if (L.praegu) return `Now, on ${kp1}, "],
    ["`on ta ${L.siin || 'Eestis'}`", "`it is ${L.siin || 'in Estonia'}`"],
  ],
  [AVA + 'maasees/leht.js']: [
    ["const s = { moreen: 'moreeni', liiv: 'liiva', peenliiv: 'liiva', segu: 'liiva ja savi', savi: 'savi', kruus: 'kruusa', turvas: 'turvast', muld: 'mulda', tais: 'täitepinnast', rahk: 'paerähka' }[k.t];", "const s = { moreen: 'moraine', liiv: 'sand', peenliiv: 'sand', segu: 'sand and clay', savi: 'clay', kruus: 'gravel', turvas: 'peat', muld: 'soil', tais: 'fill', rahk: 'limestone rubble' }[k.t];"],
    ["return u.includes('liiva ja savi') || u.length < 2 ? u[0] || 'pinnast' : u.join(' ja '); };", "return u.includes('sand and clay') || u.length < 2 ? u[0] || 'soil' : u.join(' and '); };"],
    ["/puudub|ei ole/.test(q.n)", "/^No description|is no description/.test(q.n)"],
    [": `${meeter(k.pohi)} ${pinnas(k.K)}, kivimini see kaev ei jõua`", ": `${meeter(k.pohi)} of ${pinnas(k.K)}, this well does not reach rock`"],
    ["return `${meeter(e.a)} sügavusel algab ${n}`", "return `At ${meeter(e.a)} deep ${n} begins`"],
    ["return `${meeter(e.a)} ${pinnas(k.K.slice(0, j))}, siis algab ${n}`", "return `${meeter(e.a)} of ${pinnas(k.K.slice(0, j))}, then comes ${n}`"],
    [".replace('umbes ', '')", ".replace('about ', '')"],
    [", mis on su kohast ${vm(d)} kaugusel`", " ${vm(d)} from your place`"],
    ["<b>Kaev lõpeb ${meeter(w.pohi)} sügavusel.</b>", "<b>The well ends at ${meeter(w.pohi)}.</b>"],
    ["`${meeter(w.pohi)} sügav kaev${w.aasta > 1800 && w.aasta <= new Date().getFullYear() ? `, puuritud ${w.aasta}` : ''}.`", "`Well ${meeter(w.pohi)} deep${w.aasta > 1800 && w.aasta <= new Date().getFullYear() ? `, drilled in ${w.aasta}` : ''}.`"],
    ["<b>${meeter(P[i][3])} sügav kaev</b>", "<b>Well ${meeter(P[i][3])} deep</b>"],
  ],
  [AVA + 'yhis/ehitus.js']: [
    ['/** Tehnilised andmed lihtsamate', `const EHR_SONAD = { 'puit': 'wood', 'tellis': 'brick', 'metall': 'metal', 'looduslik kivi': 'natural stone', 'monoliitne raudbetoon': 'cast concrete', 'monteeritav raudbetoon': 'precast concrete', 'plokk': 'blocks', 'betoon': 'concrete', 'krohv': 'plaster', 'fassaadiplaat': 'cladding panels', 'keraamiline tellis': 'brick', 'silikaattellis': 'sand-lime brick', 'päikesekollektor': 'solar collector', 'mitmekihiline raudbetoonpaneel': 'concrete panels', 'plekk': 'sheet metal', 'katusekivi': 'roof tiles', 'eterniit': 'fibre cement', 'laast, laud': 'shingles', 'kaugküte': 'district heating', 'katel': 'boiler', 'ahi, kamin, pliit': 'stove or fireplace', 'õhk-õhk soojuspump': 'air-to-air heat pump', 'õhk-vesi soojuspump': 'air-to-water heat pump', 'maasoojuspump': 'ground source heat pump', 'soojuspump': 'heat pump', 'elektriküte': 'electric heating', 'elekter': 'electric heating', 'gaas': 'gas' };
const inglise = s => EHR_SONAD[s] || (/^bituumen/.test(s) ? 'bitumen or PVC' : s);
/** Tehnilised andmed lihtsamate`],
    ["t !== 'muu' && t !== 'puudub'))]", "t !== 'muu' && t !== 'puudub').map(inglise))]"],
    ["[[/kolme või enama korteriga|^korter(maja|elamu)/i, 'Kortermaja'], [/^Kahe korteriga/, 'Kahe korteriga maja'], [/^Üksikelamu|^uus üksikelamu/i, 'Eramu'], [/abihoone$/i, 'Kuur või abihoone'], [/^Kirik/, 'Kirik või palvemaja'], [/^Suvila/, 'Suvila'], [/^Muu põllu/, 'Põllumajandushoone'], [/^Lasteho/, 'Lasteaed'], [/^Põhikooli või g/, 'Kool'], [/^Energeetika/, 'Alajaam või muu tehnohoone']]", "[[/kolme või enama korteriga|^korter(maja|elamu)/i, 'Block of flats'], [/kahe korteriga/i, 'House with two flats'], [/üksikelamu/i, 'Private house'], [/abihoone$/i, 'Shed or outbuilding'], [/^Kirik/, 'Church or prayer house'], [/suvila/i, 'Summer cottage'], [/^Kaksikelamu/, 'Semi-detached house'], [/^Ridaelamu/, 'Terraced house'], [/hulgiladu|terminal|laohoone|hoidla/i, 'Warehouse'], [/garaaž|parkimismaja/i, 'Garage'], [/büroo|ärihoone/i, 'Office building'], [/loomakasvatus/i, 'Livestock building'], [/põllumajandusmasin/i, 'Farm machinery shed'], [/põllu-|teravili|teravilja/i, 'Farm building'], [/kohvik|restoran|toitlustus/i, 'Café or restaurant'], [/hotell|hostel|majutus|puhke|külaliste/i, 'Hotel or guest house'], [/kaubandus|kiosk|turu-/i, 'Shop'], [/lasteaed|lasteasutus|lasteaia|lastehoi/i, 'Nursery school'], [/ülikooli|kutseõppe/i, 'University or college'], [/kooli |koolkodu/i, 'School'], [/teadus|haridus|õppe/i, 'Education or research building'], [/raamatukogu/i, 'Library'], [/muuseum/i, 'Museum or gallery'], [/teater|kino/i, 'Theatre, cinema or concert hall'], [/klubi|rahvamaja|meelelahutus|tantsusaal|kasiino/i, 'Club or community centre'], [/spordi|võimla|ujula|maneež|lasketiir/i, 'Sports building'], [/haigla|arstiabi|tervishoiu|sanatoorium/i, 'Hospital or clinic'], [/veterinaar/i, 'Veterinary clinic'], [/ühiselamu/i, 'Hall of residence'], [/hooldekodu|lastekodu|tugikodu|noortekodu|varjupaik|päevakeskus|rehabilitatsiooni/i, 'Care home or social centre'], [/katlamaja|energeetika|alajaam/i, 'Boiler house or energy building'], [/kaevumaja|veepuhast/i, 'Water supply building'], [/reovee|jäätme/i, 'Waste or sewage building'], [/bensiinijaam/i, 'Petrol station'], [/sõidukite/i, 'Vehicle service building'], [/bussijaam|lennujaam|sadama|transpordi/i, 'Transport building'], [/side|raadio/i, 'Communications building'], [/tööstus|kaevandamise/i, 'Industrial building'], [/pääste/i, 'Rescue service building'], [/ajalooline|muinsus/i, 'Historic building'], [/ilu- ja|teenindus/i, 'Service building']]"],
    ["`praegu on samal kohal ${p.n[0].toLocaleLowerCase('et') + p.n.slice(1)}${p.a ? `, registri järgi aastast ${p.a}` : ''}`", "`now on the same site: ${p.n[0].toLowerCase() + p.n.slice(1)}${p.a ? `, from ${p.a} according to the register` : ''}`"],
    ["if (n) return n[1]; t = t.replace(/^Muu /, '');", "if (n) return n[1]; return t ? 'Special building' : 'Building';"],
  ],
  [AVA + 'majad/leht.js']: [
    ["`${v}. aasta`", "`${v}`"],
    ["TULEKUL = ['', 'ehitamisel', 'plaanis']", "TULEKUL = ['', 'under construction', 'planned']"], ["[LOPP, 'tulevik']", "[LOPP, 'future']"],
    ["`Kuni 1 km kaugusel on pooleli ${arvud(E, 'maja', 'maja')} ja plaanis ${nf(P)}.` : E ? `Kuni 1 km kaugusel on pooleli ${arvud(E, 'maja', 'maja')}.` : P ? `Kuni 1 km kaugusel on plaanis ${arvud(P, 'maja', 'maja')}.`", "`Within 1 km: ${nf(E)} under construction, ${nf(P)} planned.` : E ? `Within 1 km: ${nf(E)} under construction.` : P ? `Within 1 km: ${nf(P)} planned.`"],
    ["`Registri järgi on maja aadressil ${esc(h.t)} alles ${TULEKUL[h.tulev]}.`", "`The register says the house at ${esc(h.t)} is still ${TULEKUL[h.tulev]}.`"],
    ["Kokku on registris tulekul ${nf(r.tulemas.length)} maja. Lohista aeg tulevikku, siis on need kaardil.", "The register lists ${nf(r.tulemas.length)} upcoming buildings here. Drag time into the future to see them on the map."],
    ["`registris ${v.reg}, aga see on ilmselt vale: sama aasta on väga paljudel naabritel`", "`${v.reg} in the register, but that is probably wrong: a great many neighbours have the same year`"],
    ["`Pooled ${siin.naide ? 'Tartu kesklinna' : 'siinsed'} majad on ehitatud enne ${r.pool}. aastat.`", "`Half of the houses ${siin.naide ? 'in central Tartu' : 'here'} were built before ${r.pool}.`"],
    ["const kelle = siin.naide ? 'Tartu kesklinna' : 'siinseid'; return a === ALGUS ? `Enamik ${kelle} maju on ehitatud enne ${b + 10}. aastat.` : `Enamik ${kelle} maju on aastatest ${umbes(a, b)}.`;", "const kelle = siin.naide ? 'in central Tartu' : 'here'; return a === ALGUS ? `Most houses ${kelle} were built before ${b + 10}.` : `Most houses ${kelle} date from ${umbes(a, b)}.`;"],
    ["`${aeg}. aastaks oli valmis ${arvud(n, 'maja', 'maja')}.`", "`By ${aeg}, ${arvud(n, 'house was', 'houses were')} standing.`"],
    ["`Registris on aadressil ${esc(h.t)} aasta ${h.reg}, aga sama aasta on seal väga paljudel naabritel. Tegelik vanus on ilmselt teine.` : `Maja aadressil ${esc(h.t)} vanust registris ei ole.`", "`The register gives ${h.reg} for ${esc(h.t)}, but a great many neighbours have the same year there. The real age is probably different.` : `The register does not give the age of the house at ${esc(h.t)}.`"],
    ["Kuni 1 km kaugusel on ${arvud(n, 'hoone', 'hoonet')}. Usutav ehitusaasta on registris ${arvud(r.A.length, 'hoonel', 'hoonel')}${", "There ${arvud(n, 'building', 'buildings').replace(/^/, n === 1 ? 'is ' : 'are ')} within 1 km. The building register gives a plausible year for ${nf(r.A.length)} of them${"],
    ["` ja neist ${osa}% on sellest ajast`", "`, and ${osa}% of them are from that time`"],
    ["' ja vastus käib nende kohta'", "', and the answer is about them'"],
    ["` Aasta puudub registris ${nf(teadmata - r.kahtlasi)} hoonel, enamasti on need kuurid ja abihooned.`", "` For ${nf(teadmata - r.kahtlasi)} the register gives no year; these are mostly sheds and outbuildings.`"],
    ["` ${arvud(r.kahtlasi, 'hoonel', 'hoonel')} on aasta kirjas, aga see on ilmselt vale${r.sama[0][1] > 9 ? `: näiteks ${r.sama[0][0]} on siin korraga ${nf(r.sama[0][1])} majal` : ''}.", "` For ${nf(r.kahtlasi)} the register gives a year that is probably wrong${r.sama[0][1] > 9 ? `: ${r.sama[0][0]}, for example, appears here for ${nf(r.sama[0][1])} houses at once` : ''}."],
  ],
  [AVA + 'matk/leht.js']: [
    ["<span>algus</span>", "<span>start</span>"],
    ["`<p class=\"mut\">Ja veel ${T.length - 12}. Vaata kaardilt.</p>`", "`<p class=\"mut\">And ${T.length - 12} more. See the map.</p>`"],
    ["', laudteega' : '')", "', with boardwalk' : '')"],
    ["`${L.length} rada, ${", "`${L.length} trails, ${"],
    ["SONA = ['kuiv', 'enamasti kuiv', 'kohati märg', 'suures osas märg']", "SONA = ['dry', 'mostly dry', 'wet in places', 'mostly wet']"],
    ["['kuiv', 'võib olla märg', 'laudtee'][Q[i][1]]", "['dry', 'may be wet', 'boardwalk'][Q[i][1]]"],
    ["' : 'Lähim'} rada on ${vm(v.d)} kaugusel.", "' : 'The nearest'} trail is ${vm(v.d)} away."],
  ],
  [AVA + 'oo/taevas.js']: [
    ["return m ? `${h}.${String(m).padStart(2, '0')}` : `${h}`; }, taistund = t => String(osad(Math.round(t / TUND) * TUND)[0]);", "return `${h}:${String(m).padStart(2, '0')}`; }, taistund = t => osad(Math.round(t / TUND) * TUND)[0] + ':00';"],
  ],
  [AVA + 'oo/leht.js']: [
    ["['pime', 'Linnutee", "['dark', 'Linnutee"],
    ["['hele', 'Linnuteed", "['bright', 'Linnuteed"],
    ["${V.t}: umbes ${umbes(vaade ? n2 : n)} tähte. ${", "${V.t}: about ${umbes(vaade ? n2 : n)} stars. ${"],
    ["Aste ${vi + 1} kuuest, kus kuues on kõige pimedam.", "Level ${vi + 1} of six, where six is the darkest."],
    ["`Praegu on ööd valged. Nii paistab taevas ${paev(A.t)}${/i$/.test(paev(A.t)) ? 'l' : 'il'}`", "`The nights are light at the moment. This is how the sky will look on ${paev(A.t)}`"],
    ["Nii paistab taevas ${Math.abs(A.t - Date.now()) < 6e4 ? 'praegu' : 'täna kell ' + kell(A.t)}", "This is how the sky looks ${Math.abs(A.t - Date.now()) < 6e4 ? 'now' : 'today at ' + kell(A.t)}"],
    ["`Tuled teevad taeva pea kohal umbes ${nf(Math.round(z * 20) * 5)}% heledamaks.`", "`Overhead, lights make the sky about ${nf(Math.round(z * 20) * 5)}% brighter.`"],
    ["`Siit ${nf(koht2.km)} km. Seal näeb umbes ${umbes(n2)} tähte${", "`It is ${nf(koht2.km)} km away. There you can see about ${umbes(n2)} stars${"],
    ["${paev(p.algus)}${/i$/.test(paev(p.algus)) ? 'st' : 'ist'}.", "${paev(p.algus)}."],
    ["`Kuust on valge ${nf(k.osa * 100)}%, see ${M.length ? M.map(x => `${x.touseb ? 'tõuseb' : 'loojub'} kell ${kell(x.t)}`).join(' ja ') :", "`The moon is ${nf(k.osa * 100)}% lit and ${M.length ? M.map(x => `${x.touseb ? 'rises' : 'sets'} at ${kell(x.t)}`).join(' and ') :"],
    ["`Pime on kell ${kell(D.algus)}", "`It is dark ${kell(D.algus)}"],
    ["`kell ${taistund(j[0].t)}–${taistund(j.at(-1).t).replace(/^0$/, '24')}` : `kell ${taistund(j[0].t)} paiku`", "`${taistund(j[0].t)}–${taistund(j.at(-1).t)}` : `around ${taistund(j[0].t)}`"],
  ],
  [AVA + 'paike/leht.js']: [
    [".join(', ') + ' ja ' + L.at(-1)", ".join(', ') + ' and ' + L.at(-1)"],
    ["`Kell ${kell(minut)}. ${", "`${kell(minut)}. ${"],
    ["tekst: v => 'Kell ' + kell(v)", "tekst: v => kell(v)"],
    ["}.${kaks(t % 60)}`; }, kestus", "}:${kaks(t % 60)}`; }, kestus"],
    ["KUUL = KUUD.map(k => k + 'l')", "KUUL = KUUD"],
    ["return `${p}. ${KUUL[k - 1]}`;", "return `${p} ${KUUL[k - 1]}`;"],
    ["`${millal} paistab päike siia umbes ${kestus(aeg)}` : puudeta ? `${millal} on siin terve päeva puude vari` : `${millal} päike siia ei paista`", "`${millal}: about ${kestus(aeg)} of sun here` : puudeta ? `${millal}: in the shade of trees all day` : `${millal}: no sun here`"],
    ["`Kella ${kell(viis(V[0][0]))} ja ${kell(viis(V.at(-1)[1]))} vahel, mitmes osas. `", "`Between ${kell(viis(V[0][0]))} and ${kell(viis(V.at(-1)[1]))}, with breaks. `"],
    ["`Kella ${L.length > 1 ?", "`${L.length > 1 ?"],
    ["`Ilma puudeta paistaks päike siia umbes ${kestus(puudeta)}. ${", "`Without the trees it would be about ${kestus(puudeta)}. ${"],
    ["'aria-label', `21. ${KUUD[k]}`)", "'aria-label', `21 ${KUUD[k]}`)"],
    ["'aria-label', `21. ${KUUD[k]}: ${", "'aria-label', `21 ${KUUD[k]}: ${"],
  ],
  [AVA + 'tulevik/leht.js']: [
    ["${L.join(' ja ')} praegu ei vasta", "${L.join(' and ')} praegu ei vasta"],
    ["<a href=\"https://livekluster.ehr.ee/ui/ehr/v1/detailsearch/PLANNINGS_SEARCH\" target=\"_blank\" rel=\"noopener\">ehitisregistrist</a> või küsi vallast.</p>", "<a href=\"https://livekluster.ehr.ee/ui/ehr/v1/detailsearch/PLANNINGS_SEARCH\" target=\"_blank\" rel=\"noopener\">the Building Register</a> või küsi vallast.</p>"],
    ["rel=\"noopener\">ehitisregistrist</a> või küsi vallast või linnast.</p>", "rel=\"noopener\">the Building Register</a> või küsi vallast või linnast.</p>"],
    [" Paljud neist on juba valmis ehitatud.</p>`", " Many of them have already been built.</p>`"],
    ["const R = 1000, RAIE_R = 2000;", "const JARK = { Algatamisel: 'Being initiated', Koostamisel: 'Being drafted', 'Eskiis avalikustamisel': 'Sketch on public display', Avalikustamisel: 'On public display', Kehtestamisel: 'Being adopted', Kehtib: 'In force' }, AVALIK = t => /arutelu/i.test(t) ? 'Public discussion' : 'Public display';\nconst R = 1000, RAIE_R = 2000;"],
    ["`${a.av}: ${millal(a)}`", "`${AVALIK(a.av)}: ${millal(a)}`"],
    ["`${a.s.toLowerCase()}, ${paev(a.aeg)}`", "`${(JARK[a.s] || a.s).toLowerCase()}, ${paev(a.aeg)}`"],
    ["}>${t}</li>`).join('')}</ol>`;", "}>${JARK[t] || t}</li>`).join('')}</ol>`;"],
    ["<strong>${esc(a.av)} ${", "<strong>${AVALIK(a.av)} ${"],
    ["` kell ${a.algab.slice(11, 16).replace(':', '.')}`", "` at ${a.algab.slice(11, 16)}`"],
    ["paev(a.algab) : `kuni ${paev(a.lopeb)}`;", "paev(a.algab) : `until ${paev(a.lopeb)}`;"], ["` : `kuni ${paev(a.lopeb)}`}", "` : `until ${paev(a.lopeb)}`}"],
    ["`${K === 1 ? 'Ühe planeeringu kohta' : `${K} planeeringu kohta`} saad veel arvamust avaldada.`", "`You can still have your say about ${K === 1 ? 'one plan' : `${K} plans`}.`"],
    ["${arv(A.vanu.length, 'planeering', 'planeeringut')}, mis on enamasti tehtud enne 2015. aastat.", "${arv(A.vanu.length, 'plan', 'plans')}, mostly from before 2015."],
    ["`Kuni 1 km kaugusel on pooleli ${arv(M, 'maja', 'maja')} ja plaanis ${nf(P)}.` : M ? `Kuni 1 km kaugusel on pooleli ${arv(M, 'maja', 'maja')}.` : P ? `Kuni 1 km kaugusel on plaanis ${arv(P, 'maja', 'maja')}.`", "`Within 1 km ${arv(M, 'building is', 'buildings are')} under construction and ${nf(P)} planned.` : M ? `Within 1 km ${arv(M, 'building is', 'buildings are')} under construction.` : P ? `Within 1 km ${arv(P, 'building is', 'buildings are')} planned.`"],
    ["<strong>${nf(raieE.ha)} hektarit</strong> metsa nii, et vana mets kaob. Seis ${kp(raieE.seis)}.", "<strong>${nf(raieE.ha)} hectares</strong> of forest in ways that remove the old forest. As of ${kp(raieE.seis)}."],
    ["` Selle koha peal seisab juba ${a.h} m kõrgune hoone.`", "` A building ${a.h} m high already stands here.`"],
  ],
  [AVA + 'vaade/leht.js']: [
    ["[t, l, lon, lat, k] = s.split('|'); return { t, l,", "[t, l, lon, lat, k] = s.split('|'); return { t: { 'Pihkva järv': 'Lake Pskov', 'Peipsi järv': 'Lake Peipus', 'Võrtsjärv': 'Lake Võrtsjärv' }[t] || t, l,"],
    ["join(', ') + ' ja ' + L", "join(', ') + ' and ' + L"],
    [": 'Selge ilmaga näed'} kuni ${km(kuni)} kaugusele", ": 'In clear weather you can see'} up to ${km(kuni)} away"],
    ["`Üksikud kõrgemad kohad ${ilm(kuhupoole)[1]} paistavad ka ${km(kaugus)} kaugusel. ` : `Kõige kaugemale ulatub vaade ${ilm(kuhupoole)[0]}. `", "`Some higher places in the ${ilm(kuhupoole)[1]} can be seen even ${km(kaugus)} away. ` : `The view reaches furthest to the ${ilm(kuhupoole)[0]}. `"],
    ["Helsingi kõrghooned|", "Helsinki high-rises|"],
    ["Suure Munamäe torn|t", "Suur Munamägi tower|t"],
    ["Koeru telemast", "Koeru TV mast"],
    ["Valgjärve telemast", "Valgjärve TV mast"],
    ["Kohtla-Nõmme mast", "Kohtla-Nõmme mast"],
    ["Eesti elektrijaama korstnad", "Eesti Power Plant chimneys"],
    ["Balti elektrijaama korstnad", "Balti Power Plant chimneys"],
    ["Iru elektrijaama korsten", "Iru Power Plant chimney"],
    ["Pärnu telemast", "Pärnu TV mast"],
    ["Tartu telemast", "Tartu TV mast"],
    ["Orissaare mast|", "Orissaare mast|"],
    ["Oleviste kirik|", "St Olaf’s Church|"],
    ["Kõpu tuletorn|t|", "Kõpu lighthouse|t|"],
    ["Sõrve tuletorn|t|", "Sõrve lighthouse|t|"],
    ["Pakri tuletorn|t|", "Pakri lighthouse|t|"],
    ["Porkkala, Soome", "Porkkala, Finland"],
    ["Hanko, Soome", "Hanko, Finland"],
    ["Kolka neem, Läti", "Cape Kolka, Latvia"],
    ["Miķeļtornis, Läti", "Miķeļtornis, Latvia"],
    ["Dēliņkalns, Läti", "Dēliņkalns, Latvia"],
    ["Petseri|", "Pechory|"],
    ["Pihkva|l", "Pskov|l"],
    ["Slantsõ|", "Slantsy|"],
    ["Oudova|", "Gdov|"],
    ["Jaanilinn|", "Ivangorod|"],
  ],
  [AVA + 'virmalised/leht.js']: [
    ["tekst: v => 'kell ' + kell(", "tekst: v => kell("],
    ["[['ei', 'Ei'],", "[['ei', 'No'],"],
    ["'Ei tea'", "'Not known'"],
    ["M.push([0, 'praegu'])", "M.push([0, 'now'])"],
    ["'ööl vastu ' + VASTU", "'in the night before ' + VASTU"],
    ["(o.v ? 'näeb virmalisi' : 'virmalisi ei näe') : ['täna virmalisi ei näe', 'näeb täna virmalisi', 'täna näeb virmalisi'][o.v]}", "(o.v ? 'they can be seen' : 'northern lights') : ['northern lights tonight', 'northern lights tonight', 'they can be seen tonight'][o.v]}"],
    ["`kell\\u00a0${taistund(o.alg)}–${taistund(o.lpp).replace(/^0$/, '24')}` : `kell\\u00a0${taistund(o.alg)} paiku`", "`${taistund(o.alg)}–${taistund(o.lpp)}` : `around\\u00a0${taistund(o.alg)}`"],
    ["'Kell ' + taistund(h.t)} ulatub virmaliste riba umbes ${kuhu(serv)}.", "'At ' + taistund(h.t)} the aurora band reaches as far as ${kuhu(serv)}."],
    ["`kell ${taistund(a.t)} paiku` : `kell ${taistund(S[x].t)}", "`around ${taistund(a.t)}` : `at ${taistund(S[x].t)}"],
    ["${nf(kc)}% taevast.`", "${nf(kc)}%.`"],
    ["Kell ${taistund(s.t)} on seal pilvi umbes ${nf(s.c)}%.", "At ${taistund(s.t)} cloud cover there is about ${nf(s.c)}%."],
    ["'Siit ' + nf(s.km) + ' km'}", "nf(s.km) + ' km away'}"],
    ["${paev(p.algus)}${/i$/.test(paev(p.algus)) ? \"\" : \"i\"} paiku.`", "${paev(p.algus)}.`"],
    ["'loojub'} kell ${kell(x.t)}`).join(' ja ') : o.pooleli ? 'paistab hommikuni' : 'paistab terve öö'; return `Kuust on valge ${nf(k.osa * 100)}%, see ${millal}.", "'sets'} at ${kell(x.t)}`).join(' and ') : o.pooleli ? 'is up until morning' : 'is up all night'; return `The moon is ${nf(k.osa * 100)}% lit and ${millal}."],
    ["`Kell ${kell(t)}: ` + ", "`${kell(t)}: ` + "],
    ["`pilvi ${nf(c)}%`", "`clouds ${nf(c)}%`"],
  ],
  [AVA + 'yhis/kohad.js']: [
    // Kohanimed jäävad eesti keelde, tõlgime ainult liigi
    ["`Kuni ${raadius} km kaugusel on ${nf(sees)} ${", "`Within ${raadius} km: ${nf(sees)} ${"], ["`Kuni ${raadius} km kaugusel ei ole ühtegi.`", "`Within ${raadius} km: none.`"],
    ['noopener">Mälestis nr ${d.m} registris<', 'noopener">Monument no. ${d.m} in the registry<'],
    ["tolgi = s => s,", "tolgi = s => { const t = String(s ?? ''), E = {\"Kivikalme\": \"Stone grave\", \"Kultusekivi\": \"Cup-marked stone\", \"Lohukivi\": \"Cup-marked stone\", \"Kääbas\": \"Burial mound\", \"Asulakoht\": \"Settlement site\", \"Kalmistu\": \"Burial ground\", \"Muistsed põllud\": \"Ancient fields\", \"Kabelimägi\": \"Chapel hill\", \"Ohvrikivi\": \"Offering stone\", \"Hundikangur\": \"Hundikangur stone grave\", \"Surnumägi\": \"Surnumägi burial hill\", \"Kultuse- ja ohvrikivi\": \"Cup-marked offering stone\", \"Kiviaja asulakoht\": \"Stone Age settlement\", \"Kiviaja kalmistu\": \"Stone Age burial ground\", \"Kiviaja kalme\": \"Stone Age grave\", \"Kiviaja asukoht\": \"Stone Age settlement\", \"Kiviaja kohad\": \"Stone Age sites\", \"Kiviaja esemete leiukoht\": \"Stone Age finds\", \"Pakri vana tuletorn\": \"Old Pakri lighthouse\", \"Rauasulatuskoht\": \"Iron smelting site\", \"Kirikuase\": \"Church site\", \"Kabeliase\": \"Chapel site\", \"Kirikumägi\": \"Church hill\", \"Arheoloogiline leiukoht\": \"Archaeological find\", \"Pelgupaik\": \"Refuge\", \"Linnus\": \"Hillfort\", \"Linnamägi\": \"Hillfort\", \"Kalmeväli\": \"Burial field\", \"Zalnik\": \"Zhalnik burial ground\", \"Ohvriallikas\": \"Offering spring\", \"Ohvrikoht\": \"Offering site\", \"Ohvripuu\": \"Offering tree\", \"Kääbaskalmistu\": \"Barrow cemetery\", \"Kindlustatud asula\": \"Fortified settlement\", \"Hukkamispaik\": \"Execution site\", \"Lahingupaik\": \"Battle site\", \"Rahvapärimustega seotud kivi\": \"Stone with folk tales\", \"Liukivi\": \"Sliding stone\", \"Asulakoht ja rauasulatuskoht\": \"Settlement and iron smelting site\", \"Kultuse- ja liukivi\": \"Cup-marked sliding stone\", \"Laevavrakk\": \"Shipwreck\", \"Purjelaev\": \"Sailing ship\", \"Allveelaev\": \"Submarine\", \"Miinitraaler\": \"Minesweeper\", \"Kaubaaurik\": \"Cargo steamer\", \"Hävitaja\": \"Destroyer\", \"Torpeedopaat\": \"Torpedo boat\", \"Aurulaev\": \"Steamship\", \"Liinilaev\": \"Ship of the line\", \"Kaubalaev\": \"Cargo ship\", \"Brigantiin\": \"Brigantine\", \"Kahvelkuunar\": \"Gaff schooner\", \"Valvelaev\": \"Guard ship\", \"Kergeristleja\": \"Light cruiser\", \"Miiniveeskja\": \"Minelayer\", \"Miiniristleja\": \"Torpedo cruiser\", \"Suurtükilaev\": \"Gunboat\", \"Suurtükipaat-miinitraaler\": \"Gunboat and minesweeper\", \"Soomuslaev\": \"Ironclad\", \"Transpordilaev\": \"Transport ship\", \"Vahilaev\": \"Patrol ship\", \"Fregatt\": \"Frigate\", \"Jahtlaev\": \"Yacht\", \"Jäämurdja\": \"Icebreaker\", \"Päästelaev\": \"Rescue ship\", \"Hüdrograafialaev\": \"Survey ship\", \"Prikk\": \"Brig\", \"Mootorkuunar\": \"Motor schooner\", \"Raudteesild\": \"Railway bridge\", \"Raudtee sild\": \"Railway bridge\", \"Raudteetamm\": \"Railway embankment\", \"Raudteevahi maja\": \"Crossing keeper's house\", \"Raudteetööliste majad\": \"Railway workers' houses\", \"Kitsarööpmeline raudteeharu\": \"Narrow-gauge branch line\", \"Kitsarööpmeline raudtee\": \"Narrow-gauge railway\", \"Metsaveo raudtee\": \"Timber railway\", \"Metsa väljaveo raudtee\": \"Timber railway\", \"Väliraudtee\": \"Field railway\", \"Pumbajaam\": \"Pump house\", \"Raudteetruup\": \"Railway culvert\"}, K = { küla: 'village', alevik: 'small town', alev: 'town', linn: 'town', linnaosa: 'city district', vald: 'municipality', tuletorn: 'lighthouse', karjamõis: 'cattle manor', kõrvalmõis: 'side manor', kirikumõis: 'parsonage', riigimõis: 'crown manor', poolmõis: 'half-manor', linnamõis: 'town manor', mõis: 'manor', raudteejaam: 'railway station', kivikalme: 'stone grave', linnus: 'hillfort', linnamägi: 'hillfort', kalmistu: 'burial ground', kraater: 'crater', jaanuar: 'January', veebruar: 'February', märts: 'March', aprill: 'April', mai: 'May', juuni: 'June', juuli: 'July', august: 'August', september: 'September', oktoober: 'October', november: 'November', detsember: 'December' }; if (E[t]) return E[t]; const y = t.match(/^(\\d+)\\. (\\S+) (\\d{4})$/); if (y) return `${y[1]} ${K[y[2]]} ${y[3]}`; for (const k of Object.keys(E).sort((a, b) => b.length - a.length)) if (t.startsWith(k + ' ') || t.startsWith(k + ',')) return E[k] + t.slice(k.length).replace(/,.*$/, ''); return t.split(', ').map(o => o.replace(/ (\\S+)$/, (a, k) => K[k] ? ' ' + K[k] : a)).join(', '); },"],
  ],
  [AVA + 'yhis/viki.js']: [
    ["b.textContent = 'Laen …'", "b.textContent = 'Loading …'"],
    ["'autor teadmata'", "'author unknown'"],
    ["'vabaks kasutamiseks'", "'public domain'"],
  ],
  [AVA + 'yhis/inimesed.js']: [
    ["Foto: <a href=\"https://commons", "Photo: <a href=\"https://commons"],
    ["jutuke = x => x[2]", "jutuke = x => x[3]"],
  ],
  [AVA + 'rahvastik/leht.js']: [
    ["`${y.n} Harjumaal` : `${y.n} mujal Eestis`", "`${y.n}, Harju County` : `${y.n}, rest of Estonia`"],
    ["`${R.indexOf(i) + 1}. kohal ${R.length}-st`", "`${R.indexOf(i) + 1} of ${R.length}`"], ["<small>Eestis ${arv(q, e)}</small>", "<small>Estonia: ${arv(q, e)}</small>"], ["`${MAAK[D.mk[i]]} maakond, ${nf", "`${MAAK[D.mk[i]]} County, ${nf"],
  ],
  [AVA + 'yhis/vallad.js']: [
    ["<h3>${m} maakond</h3>", "<h3>${m} County</h3>"], ["pikk: MAAK[D.mk[i]] + ' maakond'", "pikk: MAAK[D.mk[i]] + ' County'"],
  ],
  [AVA + 'palgakodu/leht.js']: [
    ["i < 0 ? 'Eesti' : D.ov[i];", "i < 0 ? 'Estonia' : D.ov[i];"], ["i < 0 ? 'Eestis' : { Tallinn: 'Tallinnas', 'Tartu linn': 'Tartus' }[D.ov[i]] || D.ov[i].replace(/ vald$/, ' vallas').replace(/ linn$/, ' linnas')", "'in ' + (i < 0 ? 'Estonia' : D.ov[i].replace(/ linn$/, ''))"],
    ["`${suur(kus(minu))} müüdi <i>liiga vähe kortereid</i>, et hinda näidata`", "`Too <i>few flats</i> were sold ${kus(minu)} to show a price`"],
    ["`${suur(kus(minu))} saab aastapalgaga ${minu < 0 ? 'keskmiselt ' : ''}<i>${m2(b)} korterit</i>`", "`${suur(kus(minu))} one year’s pay buys <i>${m2(b)} of a flat</i>${minu < 0 ? ' on average' : ''}`"],
    ["`${suur(kus(minu))} saab aastapalgaga <i>${korda(q)}\\u00a0korda suurema korteri</i> kui ${kus(teine)}`", "`${suur(kus(minu))} one year’s pay buys a flat <i>${korda(q)}\\u00a0times the size</i> of one ${kus(teine)}`"],
    ["`${suur(kus(minu))} saab aastapalgaga <i>${korda(1 / q)}\\u00a0korda väiksema korteri</i> kui ${kus(teine)}`", "`${suur(kus(minu))} one year’s pay buys a flat <i>${korda(1 / q)}\\u00a0times smaller</i> than ${kus(teine)}`"],
    ["`${suur(kus(minu))} saab aastapalgaga <i>umbes sama suure korteri</i> nagu ${kus(teine)}`", "`${suur(kus(minu))} one year’s pay buys a flat of <i>about the same size</i> as ${kus(teine)}`"],
    ["[`${KORTER}\\u00a0m² korter`,", "[`${KORTER}\\u00a0m² flat`,"], ["`${esc(D.ov[minu])}: ${koht}. kohal ${R.length}-st`", "`${esc(D.ov[minu])}: ${koht} of ${R.length}`"],
    ["`<p class=\"mut\">Puudu on ${puudu} valda, kus müüdi aastaga alla kümne korteri: ${", "`<p class=\"mut\">Not shown: ${puudu} municipalities where fewer than ten flats were sold in a year: ${"],
  ],
  [AVA + 'nimed/leht.js']: [
    ["'jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'", "'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'"],
    ["${m === 1 ? 'mees' : 'meest'}`", "${m === 1 ? 'man' : 'men'}`"],
    ["${n === 1 ? 'naine' : 'naist'}`].filter(Boolean).join(' ja ')", "${n === 1 ? 'woman' : 'women'}`].filter(Boolean).join(' and ')"],
    ["['Keskmine vanus', `${kesk} aastat`]", "['Average age', `${kesk}`]"],
    ["['Nimepäev', pv]", "['Name day', pv.replace(/^(\\d+)\\. (\\S+)/, (x, a, b) => a + ' ' + ({ jaanuar: 'January', veebruar: 'February', märts: 'March', aprill: 'April', mai: 'May', juuni: 'June', juuli: 'July', oktoober: 'October', november: 'November', detsember: 'December', august: 'August', september: 'September' }[b] || b))]"],
    ["${m > 0 && w > 0 ? 'inimest' : m > 0 ? 'meest' : 'naist'}", "${m > 0 && w > 0 ? 'people' : m > 0 ? 'men' : 'women'}"],
    ["Nime „${esc(s)}“ meie loendis ei ole. See võib olla haruldane.", "“${esc(s)}” is not on our list. It may be rare."],
    [">Vaata Statistikaameti lehelt<", ">Look it up at Statistics Estonia<"],
    ["'<p>Otsin …</p>'", "'<p>Searching …</p>'"],
    ["`eesnimi ${nf(e)}`", "`first name ${nf(e)}`"], ["`perekonnanimi ${nf(p)}`", "`surname ${nf(p)}`"],
    ["`${nf(a)}. ${e ? 'mehenimi' : 'kohal meestel'}`", "`no. ${nf(a)} ${e ? 'for men' : 'among men'}`"],
    ["`${nf(b)}. ${e ? 'naisenimi' : 'kohal naistel'}`].filter(Boolean).join(' ja ')", "`no. ${nf(b)} ${e ? 'for women' : 'among women'}`].filter(Boolean).join(' and ')"],
    ["`Levinumate seas ${koht}.`", "`By popularity: ${koht}.`"],
    ["i === 17 ? `enne ${PRAEGU - 85}. aastat` : `aastatel ${", "i === 17 ? `before ${PRAEGU - 85}` : `in ${"],
    ["i === 17 ? `enne ${PRAEGU - 85}` :", "i === 17 ? `before ${PRAEGU - 85}` :"],
    ["`${esc(n)} on iga ${nf(Math.round((E.rahvas[0] + E.rahvas[1]) / s))}. inimene Eestis. ${", "`One in ${nf(Math.round((E.rahvas[0] + E.rahvas[1]) / s))} people in Estonia is called ${esc(n)}. ${"],
    ["`Kõik koos täidaksid nad ${nf(Math.ceil(s / 50))} bussi.`", "`Together they would fill ${nf(Math.ceil(s / 50))} buses.`"],
    ["${arv === 1 ? 'ühest inimesest' : `${nf(arv)} inimesest`}, kelle ${e ? 'eesnimi' : 'perekonnanimi'} on ${esc(n)}.", "${arv === 1 ? 'one person' : `${nf(arv)} people`} whose ${e ? 'first name' : 'surname'} is ${esc(n)}."],
    ["Vikipeedias on artikkel ", "Estonian Wikipedia has articles on "],
    ["Kõige tihedamalt ${MK[top]}maal: <b>${nf(max, 1)}</b> inimest 10\\u00a0000 elaniku kohta.", "Most common in ${MK[top]} County: <b>${nf(max, 1)}</b> people per 10,000 residents."],
    ["Eesti kaart: ${esc(n)} maakondade kaupa", "Map of Estonia: ${esc(n)} by county"],
    ["[k + 'maa', mk[i]]", "[k + ' County', mk[i]]"],
    ["Kõige levinum ${synnid(top)} sündinute seas: <b>${nf(max, 1)}</b> inimest iga 10\\u00a0000 kohta.", "Most common among people born ${synnid(top)}: <b>${nf(max, 1)}</b> in every 10,000."],
    ["Sünniaastad: ${esc(n)}", "Birth years: ${esc(n)}"],
    ["`${MK[x.dataset.m]}maa: ${v ? `<b>${nf(v, 1)}</b> inimest 10\\u00a0000 elaniku kohta.` : 'nii vähe, et arvu ei avaldata.'}` : `Sündinud ${synnid(+x.dataset.a)}: ${v ? `<b>${nf(v, 1)}</b> inimest iga 10\\u00a0000 kohta.` : 'nii vähe, et arvu ei avaldata.'}`", "`${MK[x.dataset.m]} County: ${v ? `<b>${nf(v, 1)}</b> people per 10,000 residents.` : 'too few to publish.'}` : `Born ${synnid(+x.dataset.a)}: ${v ? `<b>${nf(v, 1)}</b> in every 10,000.` : 'too few to publish.'}`"],
    ["`${esc(n)} on ${e ? 'eesnimi' : 'perekonnanimi'} ${nf(mitu(r))} inimesel.`", "`${esc(n)} is the ${e ? 'first name' : 'surname'} of ${nf(mitu(r))} people.`"],
    ["Vaata, kas ${esc(S.join(' '))} jõudis sada aastat tagasi lehte.", "See whether ${esc(S.join(' '))} made the papers a hundred years ago."],
    ["<h2>Tuntud ${esc(S.join(' '))}</h2>", "<h2>Well known: ${esc(S.join(' '))}</h2>"],
    ["`${nf(paar[k][1])} inimest`", "`${nf(paar[k][1])} people`"], ["<small>${nf(v)} inimest</small>", "<small>${nf(v)} people</small>"],
    ["<span>rohkem</span>", "<span>more</span>"],
    ["`${jarjest} õiget järjest.`", "`${jarjest} right in a row.`"],
    ["Foto: <a href=\"${esc(f[2])}\"", "Photo: <a href=\"${esc(f[2])}\""],
  ],
  [AVA + 'ajaleht/otsing.js']: [
    ["aria-label=\"${a}. aastad: ${A[a] || 0}\"", "aria-label=\"${a}s: ${A[a] || 0}\""],
    ["<b>Ei leidnud.</b>", "<b>Nothing found.</b>"],
    ["n === 1 ? '1 ajalehenumbrist' : `${pakk(n)} ajalehenumbrist`", "n === 1 ? '1 newspaper issue' : `${pakk(n)} newspaper issues`"],
    ["n.toLocaleString('et-EE')", "n.toLocaleString('en-GB')"],
  ],
  [AVA + 'ajaleht/leht.js']: [
    ["<h3>Eestis</h3>", "<h3>In Estonia</h3>"],
    ["'jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'", "'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'"],
    ["'Pühapäev', 'Esmaspäev', 'Teisipäev', 'Kolmapäev', 'Neljapäev', 'Reede', 'Laupäev'", "'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'"],
    ["`${p}. ${KUUD[k - 1]} ${a}`", "`${p} ${KUUD[k - 1]} ${a}`"],
    ["n === 1 ? '1 aasta' : `${n} aastat`", "n === 1 ? '1 year' : `${n} years`"],
    ["`Sellest on täpselt ${aastat(taisi)}.`", "`Exactly ${aastat(taisi)} ago.`"],
    ["`Sellest on üle ${taisi} aasta.`", "`More than ${aastat(taisi)} ago.`"],
    ["` Siis kehtis vana kalender, praeguse järgi oli see ${kpv(g)}.`", "` The old calendar was in use then; by today’s calendar it was ${kpv(g)}.`"],
    ["${puudu}. aasta lehti siin ei ole. Näitame sama päeva ${d[0]}. aastal.", "There are no papers from ${puudu} here. Showing the same day in ${d[0]}."],
    [">Ainult ${esc(LEHED[ainult][0])}<", ">Only ${esc(LEHED[ainult][0])}<"],
    ["n === 1 ? '1 lehekülg' : `${n} lehekülge`", "n === 1 ? '1 page' : `${n} pages`"],
    ["esc([l[4] || l[1], lk(n)]", "esc([l[4] ? (l[4][0] === 'v' ? 'in Russian and German' : 'in German') : l[1], lk(n)]"],
    ["`${nimi}, ${i + 1}. lehekülg`", "`${nimi}, page ${i + 1}`"],
    ["Selle päeva lehte siin ei ole. Lähim on <b>${kpv(p)}</b>.", "There is no paper from this day here. The nearest is from <b>${kpv(p)}</b>."],
    ["`<h2>Mis sel päeval juhtus</h2>", "`<h2>What happened on this day</h2><p class=\"mut\">These texts are in Estonian.</p>"],
    ["<summary>Näita veel (", "<summary>Show more ("],
    ["`${d[0]}. aasta lehti siin ei ole, on ${VANIM}–${UUSIM}. Vaata sama päeva sellel aastal.`", "`No papers from ${d[0]} here, only ${VANIM}–${UUSIM}. See the same day in this year.`"],
  ],
  [AVA + 'ajaleht/index.html']: [
    [">24. veebruar 1918<", ">24 February 1918<"],
  ],
  [AVA + 'raudteed/leht.js']: [
    [">Loe Vikipeediast<", " lang=\"en\">Read on Wikipedia (in Estonian)<"],
    ["`${l.n} raudtee`", "`${l.n} railway`"],
    ["'Hästi säilinud', 'Suurem osa on alles', 'Osaliselt alles', 'Vähe on alles', 'Näha on ainult jäljed', 'Hävinud, jälgi ei ole näha'", "'Well preserved', 'Mostly preserved', 'Partly preserved', 'Little remains', 'Only traces remain', 'Destroyed, no traces visible'"],
    ["['kuni 1997', 14", "['until 1997', 14"],
    ["['1896 kuni umbes 2001', 49", "['1896 to about 2001', 49"],
    ["`Nii kaugel oli kunagi ${liiniNimi(l)} (${LUGU[l.n][0]}).`", "`The ${liiniNimi(l)} (${LUGU[l.n][0]}) once ran this far away.`"],
    ["<div class=\"kiibid\"><button type=\"button\" data-l=\"${LIINID.indexOf(l)}\">Vaata seda raudteed<", "<div class=\"kiibid\"><button type=\"button\" data-l=\"${LIINID.indexOf(l)}\">See this railway<"],
    ["['raudteega seotud koht', 'raudteega seotud kohta']", "['railway place', 'railway places']"],
  ],
  [AVA + 'muistne/leht.js']: [
    ["['muistne koht', 'muistset kohta']", "['ancient place', 'ancient places']"],
  ],
  [AVA + 'moisad/leht.js']: [
    ["['mõis', 'mõisat']", "['manor', 'manors']"],
    [", vana nimi ${esc(", ", old name ${esc("],
  ],
  [AVA + 'vrakid/leht.js']: [
    ["'Allveelaev', '#17181a'", "'Submarine', '#17181a'"],
    ["['vrakk', 'vrakki']", "['wreck', 'wrecks']"],
  ],
  [AVA + 'vabadussoda/leht.js']: [
    ["['mälestuskoht', 'mälestuskohta']", "['memorial site', 'memorial sites']"],
  ],
  [AVA + 'tuletornid/leht.js']: [
    ["nimi(K[i]).replace(/ tuletorn$/, '')", "nimi(K[i]).replace(/ (tuletorn|lighthouse)$/i, '')"],
    ["['tuletorn', 'tuletorni']", "['lighthouse', 'lighthouses']"],
    ["`, valmis ${a.q ? 'umbes ' : ''}${a.a}`", "`, built in ${a.q ? 'about ' : ''}${a.a}`"],
    ["d.q ? 'umbes ' : ''", "d.q ? 'around ' : ''"],
  ],
  [AVA + 'varinad/leht.js']: [
    ["`${nf(d.M, 1)} magnituudi`)", "`magnitude ${nf(d.M, 1)}`)"], ["d.t.replace(':', '.')", "d.t"],
    ["['maavärin või kraater', 'maavärinat või kraatrit']", "['earthquake or crater', 'earthquakes or craters']"],
    ["T.length === 1 ? 'Üks maavärin' : `${T.length} maavärinat`", "T.length === 1 ? 'One earthquake' : `${T.length} earthquakes`"],
    ["${K.filter(r => r[5].d).length} meteoriidikraatrit.", "${K.filter(r => r[5].d).length} meteorite craters."],
    ["Eesti tugevaim maavärin oli 1976. aastal Osmussaare juures, siit ${vm(d)} kaugusel.", "The strongest earthquake in Estonia was near Osmussaar in 1976, ${vm(d)} from here."],
    ["<dd>${nf(d.M, 1)} magnituudi", "<dd>magnitude ${nf(d.M, 1)}"],
    ["kuni ${d.r} km", "up to ${d.r} km away"],
  ],
  [AVA + 'kohanimed/leht.js']: [
    ["<p class=\"mut\">Kaardil on ${nf(D.length)} kohta: kõik Eesti külad, alevikud, alevid ja linnad peale Tallinna ja Kohtla-Järve.</p>", "<p class=\"mut\">The map has ${nf(D.length)} places: every Estonian village and town except Tallinn and Kohtla-Järve.</p>"],
    ["const LOPUD = ['-vere', '-ste', '-la', '-küla', '-mäe', '-metsa', '-saare', '-nurme'];", "const LOPUD = ['-vere', '-ste', '-la', '-küla', '-mäe', '-metsa', '-saare', '-nurme'];"],
    ["  '-vere': 'Selle lõpu algus ei ole kindel. Ühe arvamuse järgi tuleb see sõnast „veer“ ja tähendas kunagi metsa, metsast küngast või kallast, teise järgi taraga piiratud maad.',", "  '-vere': 'The origin of this ending is not certain. One view is that it comes from the word “veer” and once meant a forest, a wooded hill or a bank, another that it meant fenced land.',"],
    ["  '-ste': 'Enamasti peetakse neid nimesid inimeste nimedest tulnuks: küla sai nime seal elanud suguvõsa järgi.',", "  '-ste': 'These names are mostly thought to come from people’s names: the village was named after the family that lived there.',"],
    ["  '-la': 'See on vana kohta näitav lõpp. Nime algus on sageli olnud inimese nimi.',", "  '-la': 'This is an old ending that marks a place. The first part of the name was often a person’s name.',"],
    ["  '-küla': 'Nime lõpus on lihtsalt sõna „küla“. Vahel on see hiljem -la lõpuks lühenenud.',", "  '-küla': 'The ending is simply the word “küla”, village. Sometimes it was later shortened to -la.',"],
    ["  '-mäe': 'Tuleb sõnast „mägi“. Vahel sai küla selle lõpu alles hiljem, naabrite eeskujul.',", "  '-mäe': 'From the word “mägi”, hill. Sometimes a village got this ending only later, following its neighbours.',"],
    ["  '-metsa': 'Tuleb sõnast „mets“.',", "  '-metsa': 'From the word “mets”, forest.',"],
    ["  '-saare': 'Tuleb sõnast „saar“. Saareks kutsuti ka kuivemat kohta soos ja metsatukka lagedal, seega leidub neid nimesid ka merest kaugel.',", "  '-saare': 'From the word “saar”, island. A drier spot in a bog or a grove in open land was also called an island, so these names are found far from the sea too.',"],
    ["  '-nurme': 'Tuleb sõnast „nurm“, mis tähendab põldu või niitu.',", "  '-nurme': 'From the word “nurm”, which means a field or meadow.',"],
    ["const MAAL = { Harju: 'Harjumaal', Hiiu: 'Hiiumaal', 'Ida-Viru': 'Ida-Virumaal', Jõgeva: 'Jõgevamaal', Järva: 'Järvamaal', Lääne: 'Läänemaal', 'Lääne-Viru': 'Lääne-Virumaal', Põlva: 'Põlvamaal', Pärnu: 'Pärnumaal', Rapla: 'Raplamaal', Saare: 'Saaremaal', Tartu: 'Tartumaal', Valga: 'Valgamaal', Viljandi: 'Viljandimaal', Võru: 'Võrumaal' };", "const MAAL = { Harju: 'Harju County', Hiiu: 'Hiiu County', 'Ida-Viru': 'Ida-Viru County', Jõgeva: 'Jõgeva County', Järva: 'Järva County', Lääne: 'Lääne County', 'Lääne-Viru': 'Lääne-Viru County', Põlva: 'Põlva County', Pärnu: 'Pärnu County', Rapla: 'Rapla County', Saare: 'Saare County', Tartu: 'Tartu County', Valga: 'Valga County', Viljandi: 'Viljandi County', Võru: 'Võru County' };"],
    ["!(v === '-la' && k.q.endsWith('küla'))", "!(v === '-la' && k.q.endsWith('küla'))"],
    ["k => `${k.vald}, ${k.mk} maakond`, liik = k => k.q.endsWith(k.liik) ? '' : k.liik;", "k => `${k.vald}, ${k.mk} County`, liik = k => ({ 'küla': 'village', 'alevik': 'small town', 'alev': 'town', 'linn': 'town' })[k.liik] || k.liik;"],
    ["`Nimed, mille lõpus on -${n}`", "`Names ending in -${n}`"],
    ["`Nimed, mille alguses on ${suur(n)}`", "`Names starting with ${suur(n)}`"],
    ["`${nimi} on ${nf(L.length)} koha nime ${lopp ? 'lõpus' : 'alguses'}`", "`${nf(L.length)} place names ${lopp ? 'end in' : 'start with'} ${nimi}`"],
    ["`Kõige rohkem on neid ${MAAL[R[0][0]]}: ${nf(mx)}.`", "`Most of them are in ${MAAL[R[0][0]]}: ${nf(mx)}.`"],
    ["`Need kõik on ${MAAL[R[0][0]]}.`", "`All of them are in ${MAAL[R[0][0]]}.`"],
    ["MAAL[k].slice(0, -1)", "MAAL[k].replace(' County', '')"],
    ["<h2>Mida tähendab -${lopp.slice(1)}?</h2>", "<h2>What does ${lopp} mean?</h2>"],
    ["\">Näita kõiki, mille lõpus on ${lopp}", "\">Show all names ending in ${lopp}"],
    ["\">Loe kogu lugu<", "\">Read the whole story<"],
  ],
  [AVA + 'bussiga/leht.js']: [
    ["`${lubatud} minutiga jõuad kuni ${kmt(f.km)} kaugusele` : `${lubatud} minutiga ei jõua siit kuhugi`", "`In ${lubatud} minutes you get up to ${kmt(f.km)} away` : `In ${lubatud} minutes you get nowhere from here`"],
    ["`${k.naide ? 'Näide: lähed Tartu bussijaamast' : 'Lähed välja'} kell ${kell(algus)}. Kõige kaugem peatus on ${S.P[f.p][2]}.`", "`${k.naide ? 'Example: you leave Tartu bus station' : 'You leave'} at ${kell(algus)}. The farthest stop is ${S.P[f.p][2]}.`"],
    ["`Linnad, kuhu jõuad ${lubatud} minutiga` : 'Siia linna jõuad kõige kiiremini'", "`Towns you reach in ${lubatud} minutes` : 'The town you reach fastest'"],
    ["Sama aeg, ${lubatud} minutit, ja sama kellaaeg. Kaugus on linnulennult.", "The same ${lubatud} minutes and the same start time. The distance is in a straight line."],
    ["/ 1000)} linnulennult</small>", "/ 1000)} in a straight line</small>"],
    ["`${kmt(r.km)} linnulennult, lähed välja kell ${kell(algus)}, kohal kell ${kell(Math.ceil(R.A[p]))}.`", "`${kmt(r.km)} in a straight line. You leave at ${kell(algus)} and arrive at ${kell(Math.ceil(R.A[p]))}.`"],
    ["<b>Kõnni ${vm(o.d * 1.25)}</b>", "<b>Walk ${vm(o.d * 1.25)}</b>"],
    ["min, peatusesse ${esc", "min, to the stop ${esc"],
    ["<small>kell ${kell(o.valja)}", "<small>${kell(o.valja)}"],
    ["`Kuni ${a} minutit`", "`Up to ${a} minutes`"],
  ],
  [AVA + 'joulud/leht.js']: [
    ["`${a}. aastal oli jõululaupäeval lund ${V.length === L.length ? `kõigis ${L.length} ilmajaamas` : `${V.length} ilmajaamas ${L.length}-st`}. Kõige paksem oli lumi ${P.n} jaamas: ${cm(lund(P, a))}.` : `${a}. aastal ei olnud jõululaupäeval lund üheski ilmajaamas.`", "`On Christmas Eve ${a} there was snow at ${V.length === L.length ? `all ${L.length} weather stations` : `${V.length} of ${L.length} weather stations`}. It was deepest at ${P.n}: ${cm(lund(P, a))}.` : `On Christmas Eve ${a} there was no snow at any weather station.`"],
    ["`Jõulud olid valged ${n} aastal ${M}-st`", "`Christmas was white in ${n} of ${M} years`"],
    ["`Nii mõõtis ${j.n} ilmajaam aastatel ${A0}–${A1}.` : `Nii mõõtis aastatel ${A0}–${A1} lähim ilmajaam ${j.n}, mis on ${vm(d)} kaugusel.`", "`Measured at the ${j.n} weather station, ${A0}–${A1}.` : `Measured ${A0}–${A1} at the nearest weather station, ${j.n}, ${vm(d)} away.`"],
    ["cm(v) + ' lund'", "cm(v) + ' of snow'"],
    ["${valgeid(j, A0, pool)} aastal ${pool - A0 + 1}-st", "${valgeid(j, A0, pool)} of ${pool - A0 + 1} years"],
    ["${valgeid(j, pool + 1, A1)} aastal ${A1 - pool}-st", "${valgeid(j, pool + 1, A1)} of ${A1 - pool} years"],
    ["`${aasta}. aastal selles jaamas lund ei mõõdetud.` : v >= 1 ? `${aasta}. aastal oli seal jõululaupäeval lund ${cm(v)}.` : `${aasta}. aastal ei olnud seal jõululaupäeval lund.`", "`In ${aasta} snow was not measured at this station.` : v >= 1 ? `On Christmas Eve ${aasta} there was ${cm(v)} of snow.` : `On Christmas Eve ${aasta} there was no snow.`"],
    ["['punkt lumine',", "['punkt lumine',"],
  ],
  [AVA + 'oopaev/leht.js']: [
    ["[['bussi, trammi', 'buss, tramm'], ['rongi', 'rong'], ['laeva', 'laev']]", "[['buses, trams', 'bus, tram'], ['trains', 'train'], ['ferries', 'ferry']]"],
    ["n === 1 ? 'sõiduk' : 'sõidukit'", "n === 1 ? 'vehicle' : 'vehicles'"],
    [">Kõige rohkem ${kell(tipp)}</button>", ">Most ${kell(tipp)}</button>"],
    [">Kõige vähem ${kell(vaikne)}</button>", ">Fewest ${kell(vaikne)}</button>"],
    ["`Kell ${kell(t)}. Järgmine peatus on ${S.P[b.l.p[i]][2]}, kell ${kell(b.a + b.l.m[i])}.`", "`${kell(t)}. The next stop is ${S.P[b.l.p[i]][2]} at ${kell(b.a + b.l.m[i])}.`"],
    ["`Kell ${kell(t)} on teel ${hulk(teel(n))}`", "`${hulk(teel(n))} on the move at ${kell(t)}`"],
    ["Ajad on tööpäeva sõiduplaanist (${kp(S.paev)}). Koht kaardil on arvutatud, tegelik ${LIIK[b.l.liik].toLowerCase()} võib olla mujal.", "Times are from the working day timetable (${kp(S.paev)}). The position on the map is calculated, the real ${LIIK[b.l.liik].toLowerCase()} may be elsewhere."],
    ["[[0, '0.00'], [360, '6.00'], [720, '12.00'], [1080, '18.00'], [1439, '24.00']]", "[[0, '0:00'], [360, '6:00'], [720, '12:00'], [1080, '18:00'], [1439, '24:00']]"], [">Praegu ${kell(nyyd)}<", ">Now ${kell(nyyd)}<"], ["VARV[2], 'Laev'", "VARV[2], 'Ferry'"],
  ],
  [AVA + 'vihmapiisk/leht.js']: [
    ["const MERED = [['Soome laht', 'jõuab piisk Soome lahte', 'Soome lahte', '#4a97f2'], ['Väinameri', 'jõuab piisk Väinamerre', 'Väinamerre', '#3fbf86'], ['Liivi laht', 'jõuab piisk Liivi lahte', 'Liivi lahte', '#e07fb8'], ['Läänemeri', 'jõuab piisk Läänemerre', 'otse Läänemerre', '#d9a52e'], ['Liivi laht', 'jõuab piisk Lätti ja sealt Liivi lahte', 'Läti kaudu Liivi lahte', '#e07fb8'], ['Ülemiste järv', 'jõuab piisk Ülemiste järve, Tallinna joogivette', 'Ülemiste järve', '#cfe2ff'], ['', 'kaob piisk maa alla või jääb järve', '', '#8089c4']];", "const MERED = [['Gulf of Finland', 'the drop reaches the Gulf of Finland', 'the Gulf of Finland', '#4a97f2'], ['Väinameri Sea', 'the drop reaches the Väinameri Sea', 'the Väinameri Sea', '#3fbf86'], ['Gulf of Riga', 'the drop reaches the Gulf of Riga', 'the Gulf of Riga', '#e07fb8'], ['Baltic Sea', 'the drop reaches the open Baltic Sea', 'the open Baltic Sea', '#d9a52e'], ['Gulf of Riga', 'the drop reaches Latvia and then the Gulf of Riga', 'the Gulf of Riga through Latvia', '#e07fb8'], ['Lake Ülemiste', 'the drop reaches Lake Ülemiste, Tallinn’s drinking water', 'Lake Ülemiste', '#cfe2ff'], ['', 'the drop goes underground or stays in a lake', '', '#8089c4']];"],
    ["[['Emumägi',", "[['Emumägi',"],
    ["n: r.k === 1 ? 'Peipsi järv' : 'Võrtsjärv'", "n: r.k === 1 ? 'Lake Peipus' : 'Lake Võrtsjärv'"],
    ["r.k === 1 ? 'Narva jõgi' : 'Emajõgi'", "r.k === 1 ? 'Narva jõgi' : 'Emajõgi'"],
    ["`Meri on kohe siin: ${kmTekst(t.km)} pärast ${lause}.` : `${kmTekst(t.km)} pärast ${lause}.`", "`The sea is right here: after ${kmTekst(t.km)} ${lause}.` : `After ${kmTekst(t.km)} ${lause}.`"],
    ["`Piisa tee mööda ${nf(jogesid)} jõge ja oja`", "`The drop’s way along ${nf(jogesid)} rivers and streams`"],
    ["${kmTekst(pikim.km)} mereni.", "${kmTekst(pikim.km)} to the sea."],
  ],
  [AVA + 'yhis/soiduplaan.js']: [
    ["{ b: 'Buss', t: 'Tramm', k: 'Troll', r: 'Rong', l: 'Laev' }", "{ b: 'Bus', t: 'Tram', k: 'Trolleybus', r: 'Train', l: 'Ferry' }"],
    ["% 24}.${String(", "% 24}:${String("],
  ],
  [AVA + 'emo/leht.js']: [
    ["`Lapsi võtab vastu ${esc(h.n)}, seal käis ${nf(h.kokku)} patsienti.`", "`Children go to ${esc(h.n)}, which saw ${nf(h.kokku)} patients.`"], ["`Erakorraline vastuvõtt on ka siin: ${esc(h.n)}, ${nf(h.kokku)} patsienti.`", "`There is also an urgent care unit at ${esc(h.n)}: ${nf(h.kokku)} patients.`"],
    ["${nf(h.kokku)} erakorralist patsienti ${aasta}. aastal", "${nf(h.kokku)} emergency patients in ${aasta}"],
    ["Erakorralisi patsiente ${aasta}. aastal.", "Emergency patients in ${aasta}."],
    ["`Lähim EMO on ${vm(d)} kaugusel`", "`The nearest emergency department is ${vm(d)} away`"],
    ["Veel lähemal, ${vm(muu[0])} kaugusel, on ${esc(muu[1].n)}. Seal on erakorraline vastuvõtt, aga mitte EMO.", "Even closer, ${vm(muu[0])} away, is ${esc(muu[1].n)}. It takes urgent patients, but is not an emergency department."],
    ["`${nf(h.sisse)} ehk ${", "`${nf(h.sisse)} or ${"],
  ],
  [AVA + 'synnitus/leht.js']: [
    ["'Alates 1. juulist 2026 võtab Hiiumaa haigla vastu ainult erakorralisi sünnitusi.'", "'Since 1 July 2026, Hiiumaa Hospital handles only emergency births.'"],
    ["lapsi = v => `${nf(v)} last`", "lapsi = v => `${nf(v)} ${v === 1 ? 'baby' : 'babies'}`"],
    ["`Lähim sünnitushaigla on ${vm(d)} kaugusel`", "`The nearest maternity hospital is ${vm(d)} away`"],
    ["`${aasta}. aastal sündis Eestis ${lapsi(kokku)}. Sünnitada sai ${n} haiglas.${kodus ? ` Planeeritult kodus sündis ${lapsi(kodus)}.` : ''}`", "`${lapsi(kokku)} were born in Estonia in ${aasta}, in ${n} hospitals.${kodus ? ` ${lapsi(kodus)} were born in planned home births.` : ''}`"],
    ["${A1}. aastal sündis seal ${lapsi(arv(s, A1))}", "${lapsi(arv(s, A1))} born there in ${A1}"],
    ["`${A1}. aastal sündis siin ${lapsi(arv(s, A1))}.` : `Viimane aasta, kui siin sündis vähemalt 10 last, oli ${v}.`", "`${lapsi(arv(s, A1))} were born here in ${A1}.` : `The last year with at least 10 births here was ${v}.`"],
    ["`kuni ${viimane(s)}`", "`until ${viimane(s)}`"],
  ],
  [AVA + 'gripp/leht.js']: [
    ["vanus = 'Kõik'", "vanus = 'K\\u00f5ik'"],
    ["[['Kõik', 'Kõik', 'inimestest'], ['Kuni 9', 'Kuni 9', 'kuni 9-aastastest lastest'], ['10–19', '10–19', '10–19-aastastest'], ['20–39', '20–39', '20–39-aastastest'], ['40–64', '40–64', '40–64-aastastest'], ['65+', '65+', '65-aastastest ja vanematest']]", "[['K\\u00f5ik', 'All', 'people'], ['Kuni 9', 'Under 10', 'children under 10'], ['10–19', '10–19', 'people aged 10–19'], ['20–39', '20–39', 'people aged 20–39'], ['40–64', '40–64', 'people aged 40–64'], ['65+', '65+', 'people aged 65 and over']]"],
    ["`${MAAKOND[MKD.mk[siin]]}l on vaktsineeritud ${pr(osa(M))}`", "`${pr(osa(M))} vaccinated in ${MAAKOND[MKD.mk[siin]]}`"],
    ["`Nii suur osa ${kes()} on sel talvel gripi vastu vaktsineeritud. Eestis kokku ${pr(osa(E))}.` : `Sel talvel ${pr(osa(E))} ${kes()}. See on ${nf(E[0])} inimest.`", "`This share of ${kes()} has had a flu vaccine this winter. In all of Estonia it is ${pr(osa(E))}.` : `${pr(osa(E))} of ${kes()} this winter. That is ${nf(E[0])} people.`"],
    ["`${koht}. koht 15-st`", "`${koht} of 15`"],
  ],
  [AVA + 'puugid/leht.js']: [
    ["['Borrelioos', 'puukborrelioosi', 'Seda ravitakse antibiootikumiga. Sageli on esimene märk nahal laienev punane laik.'], e: ['Entsefaliit', 'puukentsefaliiti', 'See on viirushaigus, mis võib põhjustada ajupõletiku. Selle vastu saab end vaktsineerida.']", "['Lyme disease', 'Lyme disease', 'It is treated with antibiotics. The first sign is often a red patch on the skin that keeps growing.'], e: ['Encephalitis', 'tick-borne encephalitis', 'A viral disease that can cause inflammation of the brain. There is a vaccine against it.']"],
    ["`${MAAKOND[MKD.mk[siin]]}l jäi aastas haigeks ${arv(V[siin])} inimest 100 000-st`", "`${MAAKOND[MKD.mk[siin]]}: ${arv(V[siin])} in 100,000 people fell ill each year`"],
    ["`Nii oli see ${NIMI[haigus][1]} puhul keskmiselt aastatel ${KESK[0]}–${KESK[1]}.` : `${KUNI}. aastal jäi Eestis ${NIMI[haigus][1]} ${nf(n)} inimest. Alates ${ALGUS}. aastast on neid kõige rohkem olnud ${ALGUS + riik.indexOf(mx)}. aastal.`", "`This is the average for ${NIMI[haigus][1]} in ${KESK[0]}–${KESK[1]}.` : `In ${KUNI}, ${nf(n)} people in Estonia fell ill with ${NIMI[haigus][1]}. The highest year since ${ALGUS} was ${ALGUS + riik.indexOf(mx)}.`"],
    ["Mitu inimest 100 000-st jäi aastas haigeks, aastate ${KESK[0]}–${KESK[1]} keskmine.", "People in 100,000 who fell ill in a year, average for ${KESK[0]}–${KESK[1]}."],
    ["loe: v => `${nf(v)} inimest`", "loe: v => `${nf(v)} people`"],
  ],
  [AVA + 'veri/leht.js']: [
    ["['peaaegu täis', 'hea', 'keskmine', 'väike', 'väga väike']", "['almost full', 'good', 'medium', 'low', 'very low']"],
    ["`${new Date(d + 'T12:00').toLocaleDateString('et-EE', { weekday: 'short' })} ${+d.slice(8)}.${+d.slice(5, 7)}`", "new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })"],
    ["${kp(KUNI.slice(0, 10))} kell ${KUNI.slice(11, 16).replace(/^0/, '').replace(':', '.')}", "${kp(KUNI.slice(0, 10))}, ${KUNI.slice(11, 16).replace(/^0/, '')}"],
    [".join(', ')} ja ${A.at(-1)}", ".join(', ')} and ${A.at(-1)}"],
    ["`${ml(grupp)} varu on ${sona(VARU[grupp][0])}`", "`The ${ml(grupp)} stock is ${sona(VARU[grupp][0])}`"],
    ["`Kõige väiksem on varu praegu veregrupil ${veerand(vahe)}. `}Seis: ${seis()}.", "`The lowest stock right now is ${veerand(vahe)}. `}As of ${seis()}."],
    ["</small> ${esc(koht)}`, k])", "</small> ${esc(koht)}`, k.replaceAll('.', ':')])"],
  ],
  [AVA + 'eluiga/leht.js']: [
    ["tekst: v => `${v} aastat`", "tekst: v => `${v} years`"],
    ["[['k', 'Kõik', 'inimesel'], ['n', 'Naised', 'naisel'], ['m', 'Mehed', 'mehel']]", "[['k', 'All', 'person'], ['n', 'Women', 'woman'], ['m', 'Men', 'man']]"],
    ["`${komaga(v)} aastat`", "`${komaga(v)} years`"],
    ["`${vanus}-aastasel ${kes} on ees keskmiselt ${aastat(n)}` : `Vastsündinu elab keskmiselt ${aastat(n)}`", "`${/^(8|11$|18$)/.test(vanus) ? 'An' : 'A'} ${vanus}-year-old ${kes} has ${aastat(n)} ahead on average` : `A newborn lives ${aastat(n)} on average`"],
    ["`${EEL}. aastal oli see arv ${komaga(v)}. Liiguta riba ja vali oma vanus.`", "`In ${EEL} it was ${komaga(v)}. Move the slider to pick your age.`"],
    ["vanus ? `Naisel vanuses ${vanus}` : 'Vastsündinud tüdrukul'", "vanus ? `A woman aged ${vanus}` : 'A newborn girl'"], ["vanus ? `Mehel vanuses ${vanus}` : 'Vastsündinud poisil'", "vanus ? `A man aged ${vanus}` : 'A newborn boy'"], ["`Muutus võrreldes ${EEL}. aastaga`", "`Change since ${EEL}`"],
    ["Mitu aastat elaks sel aastal sündinud laps, kui suremus jääks samaks. Alates 1989. aastast oli see kõige madalam ${EEL}. aastal.", "How long a child born that year would live if death rates stayed the same. Since 1989 it was lowest in ${EEL}."],
    ["`Rada sajast tulest. ${vanus}-aastasel ${kes} on ees keskmiselt ${aastat(n)}, ${EEL}. aastal ${aastat(v)}.`", "`A path of a hundred lights. At age ${vanus} there are ${aastat(n)} ahead on average; in ${EEL} it was ${aastat(v)}.`"],
    ["`${vanus}-aastane`", "`aged ${vanus}`"], ["`keskmine, ${A1}`", "`average, ${A1}`"], ["laius(`keskmine, ${EEL}`", "laius(`average, ${EEL}`"], ["silt(`keskmine, ${EEL}`", "silt(`average, ${EEL}`"],
  ],
  [AVA + 'synnikaal/leht.js']: [
    ["['alla 2,5', '2,5–3', '3–3,5', '3,5–4', '4–4,5', '4,5–5', 'üle 5']", "['under 2.5', '2.5–3', '3–3.5', '3.5–4', '4–4.5', '4.5–5', 'over 5']"],
    ["`${aasta}. aastal sündis ${nf(n)} last, kes kaalusid ${RYHMAD[r]} kg. Sinu kaal on ${komaga(kg)} kg.`", "`In ${aasta}, ${nf(n)} babies weighed ${RYHMAD[r]} kg. Your weight is ${komaga(kg)} kg.`"],
    ["`${aasta}. aastal sündinud lapsed kaalu järgi: ", "`Babies born in ${aasta} by weight: "],
  ],
  [AVA + 'soeluuring/leht.js']: [
    ["sugu === 'n' ? 'naised' : 'mehed'", "sugu === 'n' ? 'Women' : 'Men'"], ["' (naistele)'", "' (women)'"],
    ["`${synd}. aastal sündinud ${kes} ${n ? `${nyyd ? 'kutsutakse' : 'kutsuti'} ${['', 'ühele uuringule', 'kahele uuringule', 'kolmele uuringule'][n]}` : nyyd ? 'ei ole tänavu nimekirjas' : 'ei olnud nimekirjas'}`", "`${kes} born in ${synd} ${n ? `${nyyd ? 'are invited' : 'were invited'} ${['', 'to one test', 'to two tests', 'to three tests'][n]}` : nyyd ? 'are not on this year’s list' : 'were not on the list'}`"],
    ["`Nii ${nyyd ? 'on' : 'oli'} see ${AASTA}. aastal.${n ? '' : ' Kord võib tulla mõnel teisel aastal.'}${nyyd ? '' : ` ${AASTA + 1}. aasta nimekirja meil veel ei ole.`}`", "`This is the ${AASTA} list.${n ? '' : ' Your turn may come in another year.'}${nyyd ? '' : ` We do not have the ${AASTA + 1} list yet.`}`"],
    ["Kui paljud ${q.H}. aastal käisid?", "How many came in ${q.H}?"],
    ["${NIMI[uuring][1]} käis ${pr(riik(uuring))} nendest ${sugu === 'n' ? 'naistest' : 'meestest'}, kelle kord oli.", "${pr(riik(uuring))} of the ${sugu === 'n' ? 'women' : 'men'} whose turn it was came to ${NIMI[uuring][1]}."],
    ["`${NIMI[uuring][1]} käinute osa aastate kaupa`", "`Share who came to ${NIMI[uuring][1]}, by year`"],
    ["`Sünniaastad, mis olid ${AASTA}. aastal nimekirjas. ", "`Birth years on the ${AASTA} list. "],
  ],
  [AVA + 'vigastused/leht.js']: [
    ["vanus = 'Kõik'", "vanus = 'K\\u00f5ik'"],
    ["'Kukkumine', 'Kukkumine', 560", "'Kukkumine', 'Fall', 560"], ["'Eluta mehhaanilise jõu toime', 'Löök, lõige või muljumine'", "'Eluta mehhaanilise jõu toime', 'Blow, cut or crush'"], ["'Elusolendi mehhaanilise jõu toime', 'Loom või teine inimene'", "'Elusolendi mehhaanilise jõu toime', 'Animal or another person'"], ["'Kokkupuude kuumuse ja tuliste esemetega', 'Kuum vesi, toit või pliit'", "'Kokkupuude kuumuse ja tuliste esemetega', 'Hot water, food or stove'"], ["'Juhuslik mürgistus', 'Mürgistus'", "'Juhuslik mürgistus', 'Poisoning'"], ["'Kokkupuude mürgiste loomade ja taimedega', 'Herilane, rästik või mürgine taim'", "'Kokkupuude mürgiste loomade ja taimedega', 'Wasp, adder or toxic plant'"], ["'Suitsu, tule ja leekide toime', 'Tuli ja suits'", "'Suitsu, tule ja leekide toime', 'Fire and smoke'"], ["'Elektrivoolu, kiirguse, temperatuuri ja rõhu toime', 'Elekter, kiirgus või rõhk'", "'Elektrivoolu, kiirguse, temperatuuri ja rõhu toime', 'Electricity, radiation or pressure'"],
    ["[['Kõik', 'Kõik', 'Kodus'], ['0', 'Alla 1', 'Alla üheaastastel lastel'], ['1-4', '1–4', '1–4-aastastel lastel'], ['5-14', '5–14', '5–14-aastastel lastel'], ['15-24', '15–24', '15–24-aastastel'], ['25-34', '25–34', '25–34-aastastel'], ['35-44', '35–44', '35–44-aastastel'], ['45-54', '45–54', '45–54-aastastel'], ['55-64', '55–64', '55–64-aastastel'], ['65-74', '65–74', '65–74-aastastel'], ['75-84', '75–84', '75–84-aastastel'], ['85 ja vanemad', '85+', '85-aastastel ja vanematel']]", "[['K\\u00f5ik', 'All', ''], ['0', 'Under 1', 'under age 1'], ['1-4', '1–4', 'at age 1–4'], ['5-14', '5–14', 'at age 5–14'], ['15-24', '15–24', 'at age 15–24'], ['25-34', '25–34', 'at age 25–34'], ['35-44', '35–44', 'at age 35–44'], ['45-54', '45–54', 'at age 45–54'], ['55-64', '55–64', 'at age 55–64'], ['65-74', '65–74', 'at age 65–74'], ['75-84', '75–84', 'at age 75–84'], ['85 ja vanemad', '85+', 'at age 85 and over']]"],
    ["v === 1 ? 'vigastus' : 'vigastust'", "v === 1 ? 'injury' : 'injuries'"], ["'alla 1'", "'under 1'"],
    ["`${kes} oli kodus ${kordi(kokku)}`", "`${kordi(kokku)} at home ${kes}`"],
    ["`${KUNI}. aastal käidi arsti juures ${nf(kokku)} kodus saadud vigastusega.` : `Nii palju käidi arsti juures ${KUNI}. aastal.`} Kõige sagedasem põhjus: ${", "`In ${KUNI} people went to a doctor with ${nf(kokku)} injuries from home.` : `That is how many went to a doctor in ${KUNI}.`} The most common cause: ${"],
    ["Kõigist vigastustest märgiti kohaks kodu ${Math.round(kokku / KOIK * 100)}%. Osal juhtudel ei ole koht teada. Liiklusõnnetusi siin ei ole.", "In ${Math.round(kokku / KOIK * 100)}% of all injuries the home was marked as the place. In some cases the place is not known. Traffic accidents are not included."],
  ],
  [AVA + 'ravimid/leht.js']: [
    ["let R, KUNI, on = 0, L;", `let R, KUNI, on = 0, L;
const RYHM = { 'Vererõhk': 'Blood pressure', Kolesterool: 'Cholesterol', 'Valu ja põletik': 'Pain and inflammation', Diabeet: 'Diabetes', 'Vere vedeldamine': 'Blood thinning', Maohape: 'Stomach acid', 'Nohu ja allergia': 'Cold and allergy', Depressioon: 'Depression', 'Uni ja rahustid': 'Sleep and calming', Astma: 'Asthma', 'Kilpnääre': 'Thyroid', Antibiootikumid: 'Antibiotics' }, AINE = { ramipriil: 'ramipril', metoprolool: 'metoprolol', amlodipiin: 'amlodipine', rosuvastatiin: 'rosuvastatin', atorvastatiin: 'atorvastatin', esetimiib: 'ezetimibe', ibuprofeen: 'ibuprofen', paratsetamool: 'paracetamol', etorikoksiib: 'etoricoxib', semaglutiid: 'semaglutide', metformiin: 'metformin', dapagliflosiin: 'dapagliflozin', 'atsetüülsalitsüülhape': 'acetylsalicylic acid', magneesiumoksiid: 'magnesium oxide', apiksabaan: 'apixaban', rivaroksabaan: 'rivaroxaban', omeprasool: 'omeprazole', esomeprasool: 'esomeprazole', pantoprasool: 'pantoprazole', 'ksülometasoliin': 'xylometazoline', tsetirisiin: 'cetirizine', mometasoon: 'mometasone', sertraliin: 'sertraline', estsitalopraam: 'escitalopram', venlafaksiin: 'venlafaxine', zopikloon: 'zopiclone', diasepaam: 'diazepam', zolpideem: 'zolpidem', formoterool: 'formoterol', budesoniid: 'budesonide', vilanterool: 'vilanterol', flutikasoonfuroaat: 'fluticasone furoate', beklometasoon: 'beclometasone', 'naatriumlevotüroksiin': 'levothyroxine sodium', tiamasool: 'thiamazole', 'propüültiouratsiil': 'propylthiouracil', amoksitsilliin: 'amoxicillin', klavulaanhape: 'clavulanic acid', 'klaritromütsiin': 'clarithromycin' };`],
    ["R = a.read.sort(", "R = a.read.map(([n, v, T]) => [RYHM[n] || n, v, T.map(([q, w]) => [q.split('+').map(s => AINE[s] || s).join('+'), w])]).sort("],
    ["`Nii palju kasutatakse neid ravimeid iga päev 1000 inimese kohta, ${KUNI}. aasta keskmine.`", "`That is how much of these medicines is used per 1,000 people every day, average for ${KUNI}.`"],
  ],
  [AVA + 'apteegid/leht.js']: [
    ["[5e3, '#7df0b2', 'kuni 5 km']", "[5e3, '#7df0b2', 'up to 5 km']"], ["'#ff6f61', 'üle 20 km']]", "'#ff6f61', 'over 20 km']]"], ["KLASS[3][1], 'üle 20 km']", "KLASS[3][1], 'over 20 km']"],
    ["`Haruapteek, ${a.asula}` : a.n, asub = a => a.haru ? a.n : a.asula", "`Branch pharmacy, ${ilma(a.asula)}` : a.n, asub = a => a.haru ? a.n : ilma(a.asula)"], ["const nimi = a =>", "const ilma = t => t.replace(/ (linn|alevik|alev|k\\u00fcla)$/, ''), nimi = a =>"],
    ["`Lähim apteek on ${vm(d)} kaugusel`", "`The nearest pharmacy is ${vm(d)} away`"],
  ],
  [AVA + 'ohk/leht.js']: [
    ["{ 'Tallinn, Õismäe': 'Õismäel', 'Tallinn, Liivalaia': 'Tallinna kesklinnas', Tartu: 'Tartus', Narva: 'Narvas', 'Kohtla-Järve': 'Kohtla-Järvel', Lahemaa: 'Lahemaal', Vilsandi: 'Vilsandil', 'Saarejärve': 'Saarejärvel' }", "{ 'Tallinn, Õismäe': 'Õismäe', 'Tallinn, Liivalaia': 'central Tallinn', Tartu: 'Tartu', Narva: 'Narva', 'Kohtla-Järve': 'Kohtla-Järve', Lahemaa: 'Lahemaa', Vilsandi: 'Vilsandi', 'Saarejärve': 'Saarejärve' }"],
    ["[[10, 'väga hea', 'alla 10', '#5fd39a'], [15, 'hea', '10–15', '#b5d95c'], [25, 'keskmine', '15–25', '#ffd166'], [50, 'halb', '25–50', '#ff9a5c'], [1 / 0, 'väga halb', '50 või rohkem', '#ff5a5a']]", "[[10, 'very good', 'under 10', '#5fd39a'], [15, 'good', '10–15', '#b5d95c'], [25, 'fair', '15–25', '#ffd166'], [50, 'bad', '25–50', '#ff9a5c'], [1 / 0, 'very bad', '50 or more', '#ff5a5a']]"],
    ["`${d.getUTCHours()}.00`", "`${d.getUTCHours()}:00`"],
    ["`Õhk ${KUS[jaam]}: ${hinne(n)[1]}`", "`Air in ${KUS[jaam]}: ${hinne(n)[1]}`"],
    ["`Kuupmeetris õhus on ${komaga(n)} mikrogrammi eriti peeneid osakesi. Seis: ${paev(aeg)} kell ${kell(aeg)}.", "`There are ${komaga(n)} micrograms of very fine particles in a cubic metre of air. As of ${paev(aeg)}, ${kell(aeg)}."],
    ["`${paev(tund(k)).replace(/\\.\\d{4}$/, '')} kell ${kell(tund(k))}`", "`${paev(tund(k)).replace(/ \\d{4}$/, '')}, ${kell(tund(k))}`"],
  ],
  [AVA + 'tolm/leht.js']: [
    ["[['Lepp', 'lepa', '#ffb86b', 10, 100], ['Kask', 'kase', '#ffe27a', 10, 100], ['Kõrrelised', 'kõrreliste', '#a9e88a', 10, 30], ['Puju', 'puju', '#d6b4ff', 10, 30]]", "[['Alder', 'alder', '#ffb86b', 10, 100], ['Birch', 'birch', '#ffe27a', 10, 100], ['Grasses', 'grass', '#a9e88a', 10, 30], ['Mugwort', 'mugwort', '#d6b4ff', 10, 30]]"],
    ["['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril'], KUUD = [['veebr', 17], ['apr', 76], ['juuni', 137], ['aug', 198], ['okt', 259]]", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'], KUUD = [['Feb', 17], ['Apr', 76], ['Jun', 137], ['Aug', 198], ['Oct', 259]]"],
    ["`${q.getUTCDate()}. ${KUUL[q.getUTCMonth()]}`", "`${q.getUTCDate()} ${KUUL[q.getUTCMonth()]}`"],
    ["v < 1 ? 'ei ole' : v < TAIM[k][3] ? 'vähe' : v < TAIM[k][4] ? 'keskmiselt' : 'palju'", "v < 1 ? 'none' : v < TAIM[k][3] ? 'low' : v < TAIM[k][4] ? 'medium' : 'high'"],
    ["`${nf(v)} tera, `", "`${nf(v)} grains, `"],
    ["d === TANA ? 'Täna õietolmu õhus ei ole' : `${sona(d)} õietolmu ${d > TANA && TANA >= 0 ? 'oodata ei ole' : 'õhus ei olnud'}` : d === TANA ? `Täna on kõige rohkem ${TAIM[i][1]} õietolmu` : d > TANA && TANA >= 0 ? `${sona(d)} tuleb kõige rohkem ${TAIM[i][1]} õietolmu` : `${sona(d)} oli kõige rohkem ${TAIM[i][1]} õietolmu`", "d === TANA ? 'No pollen in the air today' : `No pollen ${d > TANA && TANA >= 0 ? 'expected ' : ''}on ${sona(d)}` : d === TANA ? `Today ${TAIM[i][1]} pollen is highest` : d > TANA && TANA >= 0 ? `On ${sona(d)}, ${TAIM[i][1]} pollen will be highest` : `On ${sona(d)}, ${TAIM[i][1]} pollen was highest`"],
    ["`${nf(v)} tera kuupmeetris õhus, ööpäeva keskmine. `}${linn}, ${aasta}. aasta.`", "`${nf(v)} grains per cubic metre of air, daily average. `}${linn}, ${aasta}.`"],
    ["<h2>Õietolm ${sona(d)}</h2>", "<h2>Pollen on ${sona(d)}</h2>"], ["linn, 'Linn')", "linn, 'Town')"],
  ],
  [AVA + 'helkur/leht.js']: [
    ["ryhm = 'Mehed ja naised'", "ryhm = 'Mehed ja naised'"], ["'inimest', Mehed: 'meest', Naised: 'naist' }", "'people', Mehed: 'men', Naised: 'women' }"],
    ["`Peaaegu alati kannab helkurit ${n[0]} ${KES[ryhm] || 'inimest'} sajast`", "`${n[0]} in 100 ${KES[ryhm] || 'people'} almost always wear a reflector`"],
    ["`Nii vastasid ${vanus}-aastased ${aasta}. aastal.${aasta === A0 ? '' : ` ${A0}. aastal oli neid sajast ${e[0]}.`}`", "`This is what people aged ${vanus} said in ${aasta}.${aasta === A0 ? '' : ` In ${A0} it was ${e[0]} in 100.`}`"],
    ["`${n[i]} sajast`", "`${n[i]} in 100`"], ["? 'Kõik' : kriips(k)]", "? 'All' : { Mehed: 'Men', Naised: 'Women' }[k] || kriips(k)]"],
    ["`Sada inimest pimedal teel, ${aasta}. aasta: ", "`A hundred people on a dark road, ${aasta}: "],
  ],
  [AVA + 'suits/leht.js']: [
    ["ryhm = 'Mehed ja naised'", "ryhm = 'Mehed ja naised'"], ["[['Mehed ja naised', 'Kõik', 'inimestest'], ['Mehed', 'Mehed', 'meestest'], ['Naised', 'Naised', 'naistest']]", "[['Mehed ja naised', 'All', 'people'], ['M\\u0065hed', 'Men', 'men'], ['N\\u0061ised', 'Women', 'women']]"],
    ["`Iga päev suitsetas ${pros(q[1])} ${kes}`", "`${pros(q[1])} of ${kes} smoked every day`"],
    ["`Nii vastasid 16–64-aastased ${aasta}. aastal. ${mx[0] === aasta ? 'See on kõige suurem osa alates 1990. aastast.' : `Kõige rohkem oli neid ${mx[0]}. aastal: ${pros(mx[1])}.`}`", "`This is what people aged 16–64 said in ${aasta}. ${mx[0] === aasta ? 'It is the highest share since 1990.' : `The highest share was in ${mx[0]}: ${pros(mx[1])}.`}`"],
    ["<h2>${aasta}. aasta vastused</h2>", "<h2>Answers in ${aasta}</h2>"], ["${aasta}. aastal suitsetas iga päev ${pros(q[1])} ${kes}.`", "In ${aasta}, ${pros(q[1])} of ${kes} smoked every day.`"],
  ],
  [AVA + 'uni/leht.js']: [
    ["[['k', 'Kõik', 'last'], ['m', 'Poisid', 'poissi'], ['n', 'Tüdrukud', 'tüdrukut']]", "[['k', 'All', 'children'], ['m', 'Boys', 'boys'], ['n', 'Girls', 'girls']]"],
    ["{ 11: ['8', '8–9,5'], 13: ['7,5', '7,5–9'], 15: ['7,5', '7,5–9'] }", "{ 11: ['8', '8–9.5'], 13: ['7.5', '7.5–9'], 15: ['7.5', '7.5–9'] }"],
    ["`Liiga vähe magab ${n} ${kes} sajast`", "`${n} in 100 ${kes} sleep too little`"],
    ["`Nii vastasid ${vanus}-aastased õppeaastal ${KUNI} koolipäevade une kohta. Uuringu järgi on selles vanuses liiga vähe alla ${alla} tunni.`", "`Answers about sleep on school days at age ${vanus}, school year ${KUNI}. The survey counts under ${alla} hours as too little at this age.`"],
    ["`${v}-aastased`", "`Age ${v}`"], ["`Alla ${alla} tunni`", "`Under ${alla} hours`"], ["`${hea} tundi`", "`${hea} hours`"], ["`Üle ${hea.split('–')[1]} tunni`", "`Over ${hea.split('–')[1]} hours`"],
    ["`Öine maja saja aknaga. Valgus põleb ${n} aknas: nii mitu ${kes} sajast magab liiga vähe.`", "`A house at night with a hundred windows. The light is on in ${n}: that is how many in 100 ${kes} sleep too little.`"],
  ],
  [AVA + 'opid/leht.js']: [
    ["korda = v => `${nf(v)} korda`", "korda = v => `${nf(v)} times`"],
    ["['Silmad', 'Silmi', 'Hallkae operatsioon'", "['Eyes', 'eye', 'Cataract surgery'"], ["['Kõht ja seedeelundid', 'Kõhtu ja seedeelundeid', 'Songa operatsioon'", "['Abdomen and digestion', 'abdominal', 'Hernia surgery'"], ["['Luud ja liigesed', 'Luid ja liigeseid', 'Tehisliigese paigaldamine'", "['Bones and joints', 'bone or joint', 'Joint replacement'"],
    ["['Nahk', 'Nahka'", "['Skin', 'skin'"], ["['Naissuguelundid', 'Naissuguelundeid', 'Emaka operatsioon'", "['Female genital organs', 'gynaecological', 'Uterus surgery'"], ["['Sünnitusabi', '', 'Keisrilõige'", "['Childbirth', '', 'Caesarean section'"],
    ["['Suu ja kurk', 'Suud ja kurku', 'Mandlite eemaldamine'", "['Mouth and throat', 'mouth or throat', 'Tonsil removal'"], ["['Süda', 'Südant', 'Pärgarterite operatsioon'", "['Heart', 'heart', 'Coronary artery surgery'"], ["['Kuseteed ja meessuguelundid', 'Kuseteid ja meessuguelundeid'", "['Urinary tract and male genital organs', 'urinary tract or male genital'"],
    ["['Kõrv, nina ja kõri', 'Kõrvu, nina ja kõri', 'Nina operatsioon'", "['Ear, nose and larynx', 'ear, nose or larynx', 'Nose surgery'"], ["['Närvid ja selg', 'Närve ja selga', 'Pea- ja seljaaju operatsioon'", "['Nerves and spine', 'nerve or spine', 'Brain and spinal cord surgery'"], ["['Veresooned', 'Veresooni', 'Veenide operatsioon'", "['Blood vessels', 'blood vessel', 'Vein surgery'"],
    ["`${q.mida} opereeriti ${nf(q.v)} korral` : `Sünnitusabi operatsioon tehti ${nf(q.v)} korral`", "`${q.mida[0].toUpperCase() + q.mida.slice(1)} surgery: ${nf(q.v)} cases` : `Surgery in childbirth: ${nf(q.v)} cases`"],
    ["`Nii mitu korda käidi Eestis sellisel operatsioonil ${KUNI}. aastal. ${EEL}. aastal oli see arv ${nf(q.e)}.`", "`That is the number of such cases in Estonia in ${KUNI}. In ${EEL} it was ${nf(q.e)}.`"],
    ["[[`${KUNI}. aastal`, korda(q.osa[1])], [`${EEL}. aastal`,", "[[`In ${KUNI}`, korda(q.osa[1])], [`In ${EEL}`,"],
    ["=== 'Emaka operatsioon'", "=== 'Uterus surgery'"], ["Siin on sees ka abordid. Neid oli ${EEL}. aastal ${nf(ABORT[1])} ja ${KUNI}. aastal ${nf(ABORT[0])}.", "This includes abortions: ${nf(ABORT[1])} in ${EEL} and ${nf(ABORT[0])} in ${KUNI}."],
    ["Vali kehaosa. Kokku käidi operatsioonil ${korda(KOKKU[0])}, ${EEL}. aastal ${nf(KOKKU[1])}. Loetelus on ${O.length} rühma, koguarvus on ka ülejäänud.", "Pick a body part. There were ${nf(KOKKU[0])} cases of surgery in total; in ${EEL} there were ${nf(KOKKU[1])}. The list shows ${O.length} groups; the total includes the rest."],
    ["`Inimese keha, millel on ${O.length} ringi. ", "`A human body with ${O.length} circles. "],
  ],
  [AVA + 'arstid/index.html']: [
    ["novembris <b id=\"kuu\"></b> Eesti tervishoiuasutustes. Kui inimene töötab mitmes kohas, loetakse teda üks kord.", "novembris <b id=\"kuu\"></b>. A person who works in several places is counted once."],
  ],
  [AVA + 'arstid/leht.js']: [
    ["amet = 'Arstid'", "amet = 'Arstid'"],
    ["{ Arstid: ['Arstid', 'arstidest', 'arsti'], Perearst: ['Perearstid', 'perearstidest', 'perearsti'], Hambaarstid: ['Hambaarstid', 'hambaarstidest', 'hambaarsti'], 'Õed': ['Õed', 'õdedest', 'õde'], 'Ämmaemandad': ['Ämmaemandad', 'ämmaemandatest', 'ämmaemandat'], Hooldajad: ['Hooldajad', 'hooldajatest', 'hooldajat'] }", "{ Arstid: ['Doctors', 'doctors'], Perearst: ['Family doctors', 'family doctors'], Hambaarstid: ['Dentists', 'dentists'], 'Õed': ['Nurses', 'nurses'], 'Ämmaemandad': ['Midwives', 'midwives'], Hooldajad: ['Care workers', 'care workers'] }"],
    ["[, kellest, keda] = AMET[amet]", "[, kes] = AMET[amet]"],
    ["`${pros(vanad(q))} ${kellest} on vähemalt 65-aastased`", "`${pros(vanad(q))} of ${kes} are 65 or older`"],
    ["`${KUNI}. aastal töötas Eesti tervishoiuasutustes ${nf(q.kokku)} ${keda}. Nende keskmine vanus oli ${komaga(q.keskmine)} aastat.`", "`In ${KUNI}, ${nf(q.kokku)} ${kes} worked in Estonian healthcare institutions. Their average age was ${komaga(q.keskmine)}.`"],
    ["<h2>Vähemalt 65-aastaseid, ${KUNI}</h2>", "<h2>Share aged 65 or older, ${KUNI}</h2>"], ["<h2>${AMET[amet][0]} vanuse järgi</h2>", "<h2>${AMET[amet][0]} by age</h2>"],
    ["iga kuju ${u === 1 ? 'üks inimene' : `${u} inimest`}.</p>", "iga kuju ${u === 1 ? 'one person' : `${u} people`}.</p>"], ["`${AMET[amet][0]} vanuse järgi, iga kuju on ${u === 1 ? 'üks inimene' : `${u} inimest`}. ", "`${AMET[amet][0]} by age, each figure is ${u === 1 ? 'one person' : `${u} people`}. "],
    ["'kuni 24'", "'under 25'"],
  ],
  [AVA + 'nakkus/leht.js']: [
    ["haigus = 'Sarlakid'", "haigus = 'Scarlet fever'"],
    ["{ Sarlakid: ['sarlakitesse', '#ff7b72', 0], 'Tuulerõuged': ['tuulerõugetesse', '#c9a4ff', 0], Punetised: ['punetistesse', '#7fe0c4', 1], 'B-viirushepatiit': ['ägedasse B-viirushepatiiti', '#ffb35c', 1] }", "{ 'Scarlet fever': ['scarlet fever', '#ff7b72', 0], Chickenpox: ['chickenpox', '#c9a4ff', 0], Rubella: ['rubella', '#7fe0c4', 1], 'Hepatitis B': ['acute hepatitis B', '#ffb35c', 1] }, IK = { Punetised: 'Rubella', 'B-viirushepatiit': 'Hepatitis B', Sarlakid: 'Scarlet fever', 'Tuulerõuged': 'Chickenpox' }"],
    ["v === 1 ? '1 inimene' : `${nf(v)} inimest`", "v === 1 ? '1 person' : `${nf(v)} people`"], ["v === 1 ? '1 juht' : `${nf(v)} juhtu`", "v === 1 ? '1 case' : `${nf(v)} cases`"],
    ["`${aasta}. aastal haigestus ${kuhu} ${inimest(n)}` : `${aasta}. aastal ei haigestunud ${kuhu} keegi`", "`In ${aasta}, ${inimest(n)} caught ${kuhu}` : `In ${aasta}, nobody caught ${kuhu}`"],
    ["`${n ? 'Nii palju juhte registreeriti Eestis.' : 'Eestis ei registreeritud ühtegi juhtu.'} Alates ${A0}. aastast oli neid kõige rohkem ${A0 + V.indexOf(mx)}. aastal: ${nf(mx)}.`", "`${n ? 'These are the cases registered in Estonia.' : 'No cases were registered in Estonia.'} The highest number since ${A0} was in ${A0 + V.indexOf(mx)}: ${nf(mx)}.`"],
    ["<h2>${haigus} aastate kaupa</h2>", "<h2>${haigus} by year</h2>"], ["nimi: `${haigus} aastate kaupa`", "nimi: `${haigus} by year`"], ["`Klaastass täppidega. ${haigus}, ${aasta}. aasta: ", "`A glass dish with dots. ${haigus}, ${aasta}: "],
    ["Object.fromEntries(a.read)", "Object.fromEntries(a.read.map(([k, v]) => [IK[k] || k, v]))"],
  ],
  [AVA + 'emad/leht.js']: [
    ["`${komaga(v)} aastat`", "`${komaga(v)} years`"], ["['kuni 19',", "['up to 19',"], ["['40 ja vanem',", "['40 or older',"],
    ["`Esimene laps saadi keskmiselt ${komaga(esmas)}-aastaselt`", "`The average age at first birth was ${komaga(esmas)}`"],
    ["`Nii oli see ${aasta}. aastal.${aasta === A0 ? '' : ` ${A0}. aastal oli esmasünnitaja keskmiselt ${komaga(e.esmas)}-aastane.`}`", "`That was in ${aasta}.${aasta === A0 ? '' : ` In ${A0} the average was ${komaga(e.esmas)}.`}`"],
    ["<h2>Sünnitajaid vanuse järgi, ${aasta}</h2>", "<h2>Women who gave birth, by age, ${aasta}</h2>"], ["<h2>Sünnitaja keskmine vanus, ${aasta}</h2>", "<h2>Average age at birth, ${aasta}</h2>"],
    ["`Lained aastatest ${A0}–${A1}: sünnitajate vanus. ${aasta}. aastal saadi esimene laps keskmiselt ${komaga(esmas)}-aastaselt.`", "`Waves for ${A0}–${A1}: age of women giving birth. In ${aasta} the average age at first birth was ${komaga(esmas)}.`"],
    ["'sünnitaja vanus aastates'", "'mother’s age in years'"],
  ],
  [AVA + 'vaktsiin/leht.js']: [
    ["haigus = 'Leetrid'", "haigus = 'Leetrid'"],
    ["['Leetrid', 'leetritesse',", "['Measles', 'measles',"],
    ["['Mumps', 'mumpsi',", "['Mumps', 'mumps',"],
    ["['Difteeria', 'difteeriasse',", "['Diphtheria', 'diphtheria',"],
    ["['Laste&shy;halvatus', 'lastehalvatusse',", "['Polio', 'polio',"],
    ["['Läkaköha', 'läkaköhasse',", "['Whooping cough', 'whooping cough',"],
    ["v === 1 ? '1 inimene' : `${nf(v)} inimest`", "v === 1 ? '1 person' : `${nf(v)} people`"],
    ["v === 1 ? '1 haige' : `${nf(v)} haiget`", "v === 1 ? '1 case' : `${nf(v)} cases`"],
    ["`${nimi}: enne vaktsiini ${nf(q.enne)} haiget aastas, nüüd ${q.nyyd ? nf(q.nyyd) : 'mitte ühtegi'}`", "`${nimi}: ${nf(q.enne)} cases a year before the vaccine, ${q.nyyd ? nf(q.nyyd) : 'none'} now`"],
    ["`Keskmiselt nii palju inimesi haigestus Eestis ${kuhu} aastatel ${q.y0}–${q.y1} ja ${A1 - 9}–${A1}.`", "`This is how many people a year caught ${kuhu} in Estonia, on average, in ${q.y0}–${q.y1} and in ${A1 - 9}–${A1}.`"],
    ["<h2>${nimi} Eestis</h2>", "<h2>${nimi} in Estonia</h2>"],
    ["['Lapsi hakati vaktsineerima', `${q.algus}. aastal`]", "['Vaccination of children began', `in ${q.algus}`]"],
    ["[`Haigestus ${A1}. aastal`, n ? inimest(n) : 'mitte keegi']", "[`Fell ill in ${A1}`, n ? inimest(n) : 'nobody']"],
    ["[`Vaktsineeritud kaheaastasi ${HOLM}. aastal`, `${nf(q.holm)} sajast`]", "[`Two-year-olds vaccinated in ${HOLM}`, `${nf(q.holm)} in 100`]"],
    ["<h2>Haigeid aastas alates ${A0}. aastast</h2>", "<h2>Cases per year since ${A0}</h2>"],
    ["`${puhas} aastate kaupa`", "`${puhas} by year`"],
    ["`Kaks täppidest ketast. ${puhas}: enne vaktsiini ${haiget(q.enne)} aastas, nüüd ${haiget(q.nyyd)}.`", "`Two discs made of dots. ${puhas}: ${haiget(q.enne)} a year before the vaccine, ${haiget(q.nyyd)} now.`"],
    ["`aastas, ${a}–${b}`", "`a year, ${a}–${b}`"],
  ],
  [AVA + 'imikud/leht.js']: [
    ["q ? `${aasta}. aastal sai tuhandest lapsest aastaseks ${aastaseks(aasta)}` : `${aasta}. aasta kohta andmeid ei ole`; $('alapealkiri')", "q ? `In ${aasta}, ${aastaseks(aasta)} children in a thousand reached their first birthday` : `There are no data for ${aasta}`; $('alapealkiri')"],
    ["`Eesti elanikele sündis sel aastal ${nf(q[2])} last ja ${nf(q[1])} last suri enne esimest sünnipäeva. `", "`That year ${nf(q[2])} children were born to residents of Estonia and ${nf(q[1])} died before their first birthday. `"],
    ["${teine}. aastal sai tuhandest aastaseks ${aastaseks(teine)}.`", "In ${teine} it was ${aastaseks(teine)} in a thousand.`"],
    ["`${komaga(v)} last tuhandest`", "`${komaga(v)} in a thousand`"],
    ["[`${y}. aastal`, laps(T[y][0])]", "[`${y}`, laps(T[y][0])]"],
    ["`Tuhat last. ${aasta}. aastal sai aastaseks ${aastaseks(aasta)}, ${1000 - aastaseks(aasta)} kohta on tühjad.` : `${aasta}. aasta kohta andmeid ei ole`", "`A thousand children. In ${aasta}, ${aastaseks(aasta)} reached their first birthday; ${1000 - aastaseks(aasta)} places are empty.` : `There are no data for ${aasta}`"],
  ],
  [AVA + 'lastevahk/leht.js']: [
    ["['Kõik vähid', 'vähk',", "['All cancers', 'cancer',"],
    ["['Verevähk', 'verevähk',", "['Leukaemia', 'leukaemia',"],
    ["['Lümfisõlmed', 'lümfisõlmede vähk',", "['Lymphoma', 'lymphoma',"],
    ["['Aju', 'aju- või seljaajuvähk',", "['Brain', 'brain or spinal cord cancer',"],
    ["`${arv(nr)} last sajast oli viis aastat hiljem elus`", "`${arv(nr)} children in a hundred were alive five years later`"],
    ["`Eesti lapsed vanuses 0–14, kellel leiti ${mis} aastatel ${PER[nr]}. Aastatel ${PER[teine]} oli neid sajast ${arv(teine)}.`", "`Children in Estonia aged 0–14 whose ${mis} was found in ${PER[nr]}. In ${PER[teine]} it was ${arv(teine)} in a hundred.`"],
    ["'Mis vähk'", "'Type of cancer'"],
    ["`${Math.round(a)}–${Math.round(b)} sajast`", "`${Math.round(a)}–${Math.round(b)} in 100`"],
    ["`Sada last. Aastatel ${PER[nr]} oli viis aastat hiljem elus ${arv(nr)}.`", "`A hundred children. In ${PER[nr]}, ${arv(nr)} were alive five years later.`"],
    ["nimi: 'Ajavahemik'", "nimi: 'Period'"],
  ],
  [AVA + 'lahjendus/leht.js']: [
    ["[[1e18, 'miljonit triljonit'], [1e12, 'triljonit'], [1e9, 'miljardit'], [1e6, 'miljonit']]", "[[1e18, 'million trillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]"],
    ["`${Math.round(1 / alles(12))} ja ${2 * (n - 12)} nulli`", "`${Math.round(1 / alles(12))} with ${2 * (n - 12)} zeros`"],
    ["on ? `${nr}. klaasis on suhkrut alles umbes ${sonaga(v)} molekuli` : `${nr}. klaasis ei ole arvutuse järgi enam ühtegi suhkru molekuli`", "on ? `Glass ${nr} still has about ${sonaga(v)} sugar molecules` : `By our calculation, glass ${nr} has no sugar molecules left`"],
    ["`Alguses on vees ${G} grammi suhkrut. Iga järgmine klaas saab eelmisest ühe sajandiku, ülejäänu on puhas vesi.`", "`At the start there are ${G} grams of sugar in the water. Each glass gets one hundredth of the one before; the rest is pure water.`"],
    ["<h2>${nr}. klaas</h2>${faktid([['Tähis homöopaatias',", "<h2>Glass ${nr}</h2>${faktid([['Name in homeopathy',"],
    ["['Lahjendatud kokku', nr < 4 ? `${nf(100 ** nr)} korda` : `1 ja ${2 * nr} nulli korda`]", "['Times diluted in total', nr < 4 ? nf(100 ** nr) : `1 with ${2 * nr} zeros`]"],
    ["['Suhkru molekule alles', on ? `umbes ${sonaga(v)}` : 'alla ühe']", "['Sugar molecules left', on ? `about ${sonaga(v)}` : 'less than one']"],
    ["'Võimalus, et üks on siiski alles'", "'Chance that one is still left'"],
    ["`Kolmkümmend klaasi. ${nr}. klaas: ${on ? `suhkru molekule umbes ${sonaga(v)}` : 'suhkru molekule alla ühe'}.`", "`Thirty glasses. Glass ${nr}: ${on ? `about ${sonaga(v)} sugar molecules` : 'less than one sugar molecule'}.`"],
    ["nimi: 'Mitmes klaas', tekst: v => `${v}. klaas`", "nimi: 'Which glass', tekst: v => `Glass ${v}`"],
  ],
  [AVA + 'autism/leht.js']: [
    ["['Taani 2019', 657461,", "['Denmark 2019', 657461,"],
    ["['Taani 2002', 537303,", "['Denmark 2002', 537303,"],
    ["[['Vaktsineeritud', .93,", "[['Vaccinated', .93,"],
    ["[['Vaktsineeritud', .92,", "[['Vaccinated', .92,"],
    ["`${nf(q[1])} lapse uuring: vaktsiin autismi riski ei suurendanud` : `Väide sai alguse ${LAPSI} lapse uuringust`", "`Study of ${nf(q[1])} children: the vaccine did not increase the risk of autism` : `The claim began with a study of ${LAPSI} children`"],
    ["`1998. aastal kirjeldasid Londoni arstid ${LAPSI} last. Kaheksa lapse vanemad seostasid muutusi lapse käitumises leetrite, mumpsi ja punetiste vaktsiiniga.`", "`In 1998, doctors in London described ${LAPSI} children. The parents of eight of them linked changes in the child’s behaviour to the measles, mumps and rubella vaccine.`"],
    ["[VAIDE, 'Esimene väide 1998']], uuring, 'Uuring')", "[VAIDE, 'First claim 1998']], uuring, 'Study')"],
    ["[100, 'Vaktsineerimata', '100']", "[100, 'Unvaccinated', '100']"],
    ["r[0] + ': tegelik arv on tõenäoliselt' : 'Tegelik arv on tõenäoliselt'", "r[0] + ': the true number is probably' : 'The true number is probably'"],
    ["${q[3].length > 1 ? 'Mõlemas vahemikus on' : 'Vahemikus on'} ka 100, seega vaktsineeritud ja vaktsineerimata laste vahel kindlat vahet ei leitud.", "${q[3].length > 1 ? 'Both ranges include' : 'The range includes'} 100, so no clear difference was found between vaccinated and unvaccinated children."],
    ["[['Esimene väide 1998', LAPSI],", "[['First claim 1998', LAPSI],"],
    ["`Täppidest kettad, iga täpp on sada last. ${Object.values(T).map(r => `${r[0]}: ${nf(r[1])}`).join(', ')}. Esimene väide 1998: ${LAPSI} last.`", "`Discs made of dots, each dot is a hundred children. ${Object.values(T).map(r => `${r[0]}: ${nf(r[1])}`).join(', ')}. First claim 1998: ${LAPSI} children.`"],
    ["silt(`${LAPSI} last`,", "silt(`${LAPSI} children`,"],
  ],
  [AVA + 'hinnad/leht.js']: [
    ["['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri']", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']"],
    ["Kokku: ['Kõik kokku', [", "Kokku: ['Everything', ["],
    ["joogid': ['Toit', [", "joogid': ['Food', ["],
    ["['Alkohol ja tubakas', [", "['Alcohol and tobacco', ["],
    ["['Riided ja jalatsid', [", "['Clothes and shoes', ["],
    ["['Kodu ja küte', [", "['Home and heating', ["],
    ["['Kodukaubad', [", "['Household goods', ["],
    ["['Tervis', [", "['Health', ["],
    ["['Sõitmine', [", "['Transport', ["],
    ["['Telefon ja arvuti', [", "['Phone and computer', ["],
    ["aeg': ['Vaba aeg', [", "aeg': ['Leisure', ["],
    ["['Söögikohad', [", "['Eating out', ["],
    ["`kasvanud ${kord(k)} korda`", "`grown ${kord(k)} times`"],
    ["`tõusnud ${nf((k - 1) * 100)}%`", "`risen by ${nf((k - 1) * 100)}%`"],
    ["'jäänud samaks'", "'stayed the same'"],
    ["`langenud ${nf((1 - k) * 100)}%`", "`fallen by ${nf((1 - k) * 100)}%`"],
    ["`Saja asja asemel saab nüüd ${n} asja`", "`Instead of a hundred things you now get ${n}`"],
    ["`${nimi}: hinnad on ${aasta}. aasta ${KUUD[KUU - 1]}st ${A1}. aasta ${KUUD[KUU - 1]}ni ${muutus(k)}. Mis maksis 10 eurot, maksab nüüd ${eur(10 * k)} eurot.`", "`${nimi}: from ${KUUD[KUU - 1]} ${aasta} to ${KUUD[KUU - 1]} ${A1} prices have ${muutus(k)}. What cost 10 euros now costs ${eur(10 * k)} euros.`"],
    ["Mitu korda on hinnad kasvanud?", "How many times have prices grown?"],
    ["Alates ${aasta}. aastast. Vali rida ja vaata riiulit.", "Since ${aasta}. Choose a row and look at the shelf."],
    ["1,0 tähendab, et hinnad on samad. Väiksem arv tähendab, et hinnad on langenud.", "1.0 means that prices are the same. A smaller number means that prices have fallen."],
    ["`Riiul saja kohaga. ${nimi}: raha, millega ${aasta}. aastal sai sada asja, jätkub nüüd ${n} asja jaoks.`", "`A shelf with a hundred places. ${nimi}: money that bought a hundred things in ${aasta} now buys ${n}.`"],
    ["' Riiulile mahub ainult sada asja, ülejäänuid ei ole näha.'", "' The shelf only holds a hundred things, the rest are not shown.'"],
    ["'Aasta, millega võrdleme'", "'Year to compare with'"],
  ],
  [AVA + 'riigiraha/leht.js']: [
    ["['Pensionid ja toetused', 'Pensionid, toetused', 'Pensionid', { '10.1': 'Haigus ja puue', '10.2': 'Vanadus', '10.3': 'Toitja kaotus', '10.4': 'Pere ja lapsed', '10.5': 'Töötus' }]", "['Pensions and benefits', 'Pensions, benefits', 'Pensions', { '10.1': 'Sickness and disability', '10.2': 'Old age', '10.3': 'Loss of a provider', '10.4': 'Family and children', '10.5': 'Unemployment' }]"],
    ["['Tervishoid', 'Tervis', 'Tervis', { '07.1': 'Ravimid ja abivahendid', '07.2': 'Ravi väljaspool haiglat', '07.3': 'Haiglad' }]", "['Health care', 'Health', 'Health', { '07.1': 'Medicines and aids', '07.2': 'Care outside hospital', '07.3': 'Hospitals' }]"],
    ["['Haridus', 'Haridus', 'Haridus', { '09.1': 'Lasteaed ja algkool', '09.2': 'Põhikool ja keskharidus', '09.4': 'Kõrgharidus' }]", "['Education', 'Education', 'Education', { '09.1': 'Kindergarten and primary school', '09.2': 'Secondary education', '09.4': 'Higher education' }]"],
    ["['Teed ja majandus', 'Teed, majandus', 'Teed', { '04.2': 'Põllumajandus, mets ja kala', '04.3': 'Kütus ja energia', '04.5': 'Transport ja teed' }]", "['Roads and economy', 'Roads, economy', 'Roads', { '04.2': 'Farming, forests and fish', '04.3': 'Fuel and energy', '04.5': 'Transport and roads' }]"],
    ["['Riigikaitse', 'Riigikaitse', 'Kaitse', { '02.1': 'Sõjaline riigikaitse', '02.3': 'Sõjaline välisabi' }]", "['Defence', 'Defence', 'Defence', { '02.1': 'Military defence', '02.3': 'Military aid abroad' }]"],
    ["['Riigi juhtimine', 'Juhtimine', 'Juhtimine', { '01.1': 'Riigikogu, valitsus ja ametid', '01.3': 'Üldised teenused', '01.4': 'Alusuuringud', '01.7': 'Riigivõla intressid' }]", "['Running the state', 'Government', 'State', { '01.1': 'Parliament, government and agencies', '01.3': 'General services', '01.4': 'Basic research', '01.7': 'Interest on public debt' }]"],
    ["['Politsei ja päästjad', 'Turvalisus', 'Politsei', { '03.1': 'Politsei', '03.2': 'Päästjad', '03.3': 'Kohtud', '03.4': 'Vanglad' }]", "['Police and rescue', 'Safety', 'Police', { '03.1': 'Police', '03.2': 'Rescue service', '03.3': 'Courts', '03.4': 'Prisons' }]"],
    ["['Kultuur ja sport', 'Kultuur, sport', 'Kultuur', { '08.1': 'Sport ja vaba aeg', '08.2': 'Kultuur', '08.3': 'Rahvusringhääling ja kirjastamine' }]", "['Culture and sport', 'Culture, sport', 'Culture', { '08.1': 'Sport and leisure', '08.2': 'Culture', '08.3': 'Public broadcasting and publishing' }]"],
    ["['Keskkond', 'Keskkond', 'Keskkond', { '05.1': 'Jäätmed', '05.2': 'Reovesi', '05.4': 'Looduskaitse' }]", "['Environment', 'Environment', 'Nature', { '05.1': 'Waste', '05.2': 'Waste water', '05.4': 'Nature protection' }]"],
    ["['Elamud ja tänavavalgus', 'Elamud', 'Elamud', { '06.1': 'Elamud', '06.3': 'Veevarustus', '06.4': 'Tänavavalgustus' }]", "['Housing and street lights', 'Housing', 'Housing', { '06.1': 'Housing', '06.3': 'Water supply', '06.4': 'Street lighting' }]"],
    ["`${nimi}: ${n} ${n === 1 ? 'euro' : 'eurot'} sajast`", "`${nimi}: ${n} ${n === 1 ? 'euro' : 'euros'} in a hundred`"],
    ["`Nii palju kulus selleks ${aasta}. aastal igast sajast riigi eurost. Kokku kulutati ${k1(KOKKU[aasta - A0] / 1000)} miljardit eurot.`", "`This much of every hundred euros of public money went to it in ${aasta}. Total spending was ${k1(KOKKU[aasta - A0] / 1000)} billion euros.`"],
    ["[muu, 'Muu']", "[muu, 'Other']"],
    ["<h2>Sajast eurost, ${aasta}</h2>", "<h2>Out of a hundred euros, ${aasta}</h2>"],
    ["Vali rida või vajuta purgile.", "Choose a row or tap a jar."],
    ["<h2>${nimi}, täpsemalt</h2>", "<h2>${nimi} in detail</h2>"],
    ["Eurot igast sajast riigi eurost, ${aasta}. aasta.", "Euros out of every hundred euros of public money, ${aasta}."],
    ["`Kümme purki müntidega, ${aasta}. aasta. ", "`Ten jars with coins, ${aasta}. "],
  ],
  [AVA + 'ametid/leht.js']: [
    ["lyhike = n => n.replace('Koristajad ja abilised kontoris, hotellis jms asutustes', 'Koristajad').replace(/, mujal liigitamata$/, ' (muud)').replace(/^Õenduse tippspetsialistid$/, 'Õed').replace('Põhikooli (1.–9. klass) õpetajad', 'Põhikooli õpetajad').replace('Koolieelse lasteasutuse õpetajad', 'Lasteaiaõpetajad'), nimi = q => lyhike(q[0])", "lyhike = n => n.replace('Cleaners and helpers in offices, hotels and other establishments', 'Cleaners').replace(/ not elsewhere classified$/, ' (other)').replace(/^Nursing professionals$/, 'Nurses').replace('Information and communications technology', 'IT'), nimi = q => lyhike(q[5])"],
    [": 'Õpetaja',", ": 'Teacher',"],
    [": 'Õde',", ": 'Nurse',"],
    [": 'Veoautojuht',", ": 'Lorry driver',"],
    [": 'Müüja',", ": 'Shop assistant',"],
    [": 'Kokk',", ": 'Cook',"],
    [": 'Politseinik' }", ": 'Police officer' }"],
    ["`${nimi(q)}: ${euro(q[1])} eurot tunnis`;", "`${nimi(q)}: ${euro(q[1])} euros an hour`;"],
    ["`Keskmine tunnitasu enne maksude mahaarvamist ${KUNI}. aasta oktoobris. Vähem teeniti ${T.filter(r => r[1] < q[1]).length} ametis, rohkem ${T.filter(r => r[1] > q[1]).length} ametis.`", "`Average hourly pay before taxes in October ${KUNI}. ${T.filter(r => r[1] < q[1]).length} occupations earned less and ${T.filter(r => r[1] > q[1]).length} earned more.`"],
    ["Leia amet<select", "Find an occupation<select"],
    ["'Tuntud ametid'", "'Well-known occupations'"],
    ["['Mehed', `${euro(q[2])} € tunnis`]", "['Men', `${euro(q[2])} € an hour`]"],
    ["['Naised', `${euro(q[3])} € tunnis`]", "['Women', `${euro(q[3])} € an hour`]"],
    ["'Palgatöötajaid Eestis'", "'People on a payroll in Estonia'"],
    ["`${TUNDE} töötunni eest (meie arvutus)`", "`For ${TUNDE} hours of work (our calculation)`"],
    ["Peaaegu sama tunnitasu", "Almost the same hourly pay"],
    ["`Ametid ridadena, üks münt on üks euro tunnis. ${nimi(q)}: ${euro(q[1])} eurot tunnis.`", "`Occupations in rows, one coin is one euro an hour. ${nimi(q)}: ${euro(q[1])} euros an hour.`"],
    ["1 münt = 1 euro tunnis", "1 coin = 1 euro an hour"],
    ["localeCompare(b[0], 'et')", "localeCompare(b[0], 'en')"],
    ["`Praegu on uusim ${KUNI}. aasta uuring, praegused palgad on teistsugused.`", "`The latest survey is from ${KUNI}, so pay is different now.`"],
    ["'Amet tunnitasu järgi'", "'Occupation by hourly pay'"],
  ],
  [AVA + 'kodulaen/leht.js']: [
    ["['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUUS = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris']", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']"],
    ["`Kõrgeim alates ${aasta(0)}`", "`Highest since ${aasta(0)}`"],
    ["`Madalaim alates ${aasta(0)}`", "`Lowest since ${aasta(0)}`"],
    ["'Aasta varem'", "'A year earlier'"],
    ["'Viimane kuu'", "'Latest month'"],
    ["`${nf(summa)}-eurose laenu kuumakse oleks ${nf(Math.round(m))} eurot`", "`A loan of ${nf(summa)} euros would cost ${nf(Math.round(m))} euros a month`"],
    ["`${aasta(i)}. aasta ${KUUS[i % 12]} oli uute kodulaenude keskmine intress Eestis ${pros(v)} aastas. Kuumakse arvutasime ${aastaid}-aastase laenu kohta.`", "`In ${aeg(i)} the average interest rate of new home loans in Estonia was ${pros(v)} a year. We calculated the payment for a loan of ${aastaid} years.`"],
    ["<h2>Laenu summa</h2>", "<h2>Loan amount</h2>"],
    ["summa, 'Laenu summa', true", "summa, 'Loan amount', true"],
    ["Mitme aastaga maksad tagasi?", "How many years to pay it back?"],
    ["`${y} aastat`", "`${y} years`"],
    ["'Laenu pikkus'", "'Length of the loan'"],
    ["Sama laen eri aegadel, eurot kuus", "The same loan at different times, euros a month"],
    ["<h2>Näide: ${aeg(i)}</h2>", "<h2>Example: ${aeg(i)}</h2>"],
    ["'Intress aastas'", "'Interest rate a year'"],
    ["'Kuumakse'", "'Monthly payment'"],
    ["'Sellest intress esimesel kuul'", "'Interest in the first month'"],
    ["`Intress kokku ${aastaid} aastaga`", "`Interest in all over ${aastaid} years`"],
    ["Eurod on meie arvutus, mitte laenunõu.", "The euros are our own calculation, not loan advice."],
    ["`Maja paadis intressi lainel. ${aeg(i)}: keskmine intress ${pros(v)}, kuumakse ${euro(m)}.`", "`A house in a boat on a wave of interest rates. ${aeg(i)}: average interest rate ${pros(v)}, monthly payment ${euro(m)}.`"],
  ],
  [AVA + 'kytus/leht.js']: [
    ["KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUUL = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'];", "KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUUL = KUUD;"],
    ["{ 1: ['Bensiin', 'bensiini'], 2: ['Diislikütus', 'diislikütust'] }", "{ 1: ['Petrol', 'petrol'], 2: ['Diesel', 'diesel'] }"],
    ["`${d}. ${KUUL[m - 1]} ${y}`", "`${d} ${KUUL[m - 1]} ${y}`"],
    ["`${d}. ${KUUD[m - 1]} ${y}`", "`${d} ${KUUD[m - 1]} ${y}`"],
    ["`${PAAK} liitrit ${LIIK[liik][1]} maksis ${arv(h * PAAK / 1000)} eurot`", "`${PAAK} litres of ${LIIK[liik][1]} cost ${arv(h * PAAK / 1000)} euros`"],
    ["`${paev(q[0])} oli liitri keskmine hind Eesti tanklates ${arv(h / 1000)} eurot.`", "`On ${paev(q[0])} the average price of a litre at Estonian filling stations was ${arv(h / 1000)} euros.`"],
    ["liik, 'Kütus', true", "liik, 'Fuel', true"],
    ["Mille eest paagitäis raha läks?", "What did the full tank pay for?"],
    ["'Kütus ja müüja'", "'Fuel and seller'"],
    ["'Maksud'", "'Taxes'"],
    ["<h2>${PAAK} liitrit eri aegadel</h2>", "<h2>${PAAK} litres at different times</h2>"],
    ["`Kõige kallim alates ${T[0][0].slice(0, 4)}`", "`Most expensive since ${T[0][0].slice(0, 4)}`"],
    ["'Aasta varem'", "'A year earlier'"],
    ["'Viimane hind'", "'Latest price'"],
    ["`Kõige odavam alates ${T[0][0].slice(0, 4)}`", "`Cheapest since ${T[0][0].slice(0, 4)}`"],
    ["`Auto sõidab teel, mille kõrgus on kütuse hind. ${paev(q[0])}: ${LIIK[liik][0]} ${arv(h / 1000)} eurot liiter.`", "`A car drives on a road whose height is the price of fuel. ${paev(q[0])}: ${LIIK[liik][0]} ${arv(h / 1000)} euros a litre.`"],
    ["`${arv(T[i][liik] / 1000)} € liiter`", "`${arv(T[i][liik] / 1000)} € a litre`"],
    ["'Nädal'", "'Week'"],
  ],
  [AVA + 'maksud/leht.js']: [
    ["Hulgi: ['Kaubandus',", "Hulgi: ['Trade',"],
    ["['Transport ja laod',", "['Transport and storage',"],
    ["['Pangad ja raha',", "['Banks and finance',"],
    ["['Side ja tarkvara',", "['Telecoms and software',"],
    ["'Töötlev': ['Tööstus ja energia',", "'Töötlev': ['Industry and energy',"],
    ["Elektri: ['Tööstus ja energia',", "Elektri: ['Industry and energy',"],
    ["['Muud alad',", "['Other fields',"],
    ["['', 'märts', 'juuni', 'september', 'detsember']", "['', 'March', 'June', 'September', 'December']"],
    ["['', 'jaanuar–märts', 'aprill–juuni', 'juuli–september', 'oktoober–detsember']", "['', 'January–March', 'April–June', 'July–September', 'October–December']"],
    ["`${mln(v)} mln €`", "`€${mln(v)}m`"],
    ["'Pensioni- keskus'", "'Pensioni- keskus'"],
    ["'Tallinna Linna- transport'", "'Tallinna Linna- transport'"],
    ["'Hoolekande- teenused'", "'Hoolekande- teenused'"],
    ["'Ida- Tallinna Kesk- haigla'", "'Ida- Tallinna Kesk- haigla'"],
    ["'Lääne- Tallinna Kesk- haigla'", "'Lääne- Tallinna Kesk- haigla'"],
    ["'Elektri- levi'", "'Elektri- levi'"],
    ["'Saku Õlle- tehas'", "'Saku Õlle- tehas'"],
    ["`Kõige rohkem tasus ${on}: ${mln(q[mis])} miljonit eurot` : `${on} tasus ${mln(q[mis])} miljonit eurot`", "`${on} paid the most: ${mln(q[mis])} million euros` : `${on} paid ${mln(q[mis])} million euros`"],
    ["`${mis === 1 ? 'Kõik riiklikud maksud' : 'Ainult tööjõumaksud'}, jaanuar kuni ${KUUD[KV]} ${AASTA}.`", "`${mis === 1 ? 'All state taxes' : 'Labour taxes only'}, January to ${KUUD[KV]} ${AASTA}.`"],
    ["[1, 'Kõik maksud'], [2, 'Tööjõumaksud']", "[1, 'All taxes'], [2, 'Labour taxes']"],
    ["'Millised maksud'", "'Which taxes'"],
    ["['Koht ettevõtete seas', `${koht}.`]", "['Place among companies', koht]"],
    ["['Kõik maksud', summa(q[1])]", "['All taxes', summa(q[1])]"],
    ["['Tööjõumaksud', summa(q[2])]", "['Labour taxes', summa(q[2])]"],
    ["['Käive', summa", "['Turnover', summa"],
    ["`Töötajaid, ${KVARTAL[KV]}`", "`Employees, ${KVARTAL[KV]}`"],
    ["['Tegevusala', ala", "['Field', ala"],
    ["Esimesed kümme, miljonit eurot", "First ten, million euros"],
    ["Mida värv näitab?", "What does the colour show?"],
    ["`${N.length} planeeti, iga planeet on üks ettevõte. ${on}: ${mln(q[mis])} miljonit eurot.`", "`${N.length} planets, each planet is one company. ${on}: ${mln(q[mis])} million euros.`"],
    ["`Maksu- ja Tolliameti andmed on seisuga ${kp(a.kuupaev)}.`", "`The Tax and Customs Board data are as of ${kp(a.kuupaev)}.`"],
  ],
  [AVA + 'onnetused/leht.js']: [
    ["Array.from({ length: 24 }, (_, h) => `kell ${h}–${h + 1}`)", "Array.from({ length: 24 }, (_, h) => `${h}:00–${h + 1}:00`)"],
    ["n => n === 1 ? '1 õnnetus' : `${nf(n)} õnnetust`", "n => n === 1 ? '1 accident' : `${nf(n)} accidents`, VALD = k => k.replace(/ linn$/, '').replace(/ vald$/, ' Municipality')"],
    ["n < 3 ? 'alla 3' : nf(n)", "n < 3 ? 'fewer than 3' : nf(n)"],
    ["n < 3 ? 'Siin lähedal juhtus alla 3 õnnetuse' : `Siin lähedal juhtus ${onnetust(n)}`", "n < 3 ? 'There were fewer than 3 accidents near here' : `There were ${onnetust(n)} near here`"],
    ["`${siin.t}. ${mida}, kuni 5 km kaugusel aastatel ${vahemik(d)}.`", "`${siin.t}. ${mida} within 5 km, ${vahemik(d)}.`"],
    ["koht === 'Tallinn' ? `Tallinnas juhtus ${s} õnnetust sajast` : `Kõige rohkem õnnetusi: ${koht}, ${s} sajast`", "`${s} in 100 accidents happened in ${VALD(koht)}`"],
    ["`${mida}, oli Eestis aastatel ${vahemik(d)} kokku ${nf(d.n)}.`", "`${mida}: ${nf(d.n)} in Estonia in ${vahemik(d)}.`"],
    ["<h2>${D.kuni}. aastal</h2>", "<h2>In ${D.kuni}</h2>"],
    ["d.o.map(([k, v]) => [v, k, nf(v)])", "d.o.map(([k, v]) => [v, VALD(k), nf(v)])"],
    ["Õnnetusi linnas või vallas aastatel ${vahemik(d)}.", "Accidents in the city or municipality, ${vahemik(d)}."],
  ],
  [AVA + 'autod/leht.js']: [
    ["{ BMW: 'BMW-d', Toyota: 'Toyotad', 'Škoda': 'Škodad', Volkswagen: 'Volkswagenid', 'Mercedes-Benz': 'Mercedesed', Volvo: 'Volvod', Audi: 'Audid', Renault: 'Renault’d', Kia: 'Kiad', Peugeot: 'Peugeot’d', Ford: 'Fordid', Dacia: 'Daciad', Tesla: 'Teslad', Hyundai: 'Hyundaid', Subaru: 'Subarud', Nissan: 'Nissanid', Porsche: 'Porsched', 'Citroën': 'Citroënid', Opel: 'Opelid', Honda: 'Hondad', Mazda: 'Mazdad', Lexus: 'Lexused', BYD: 'BYD-d', MG: 'MG-d', Mini: 'Minid', Cupra: 'Cuprad' }", "{ Lexus: 'Lexuses', 'Mercedes-Benz': 'Mercedes' }"],
    ["n === 1 ? '1 auto' : `${nf(n)} autot`", "n === 1 ? '1 car' : `${nf(n)} cars`"],
    ["on === MUUD ? `Sajast autost ${mitu} olid muud margid` : MITMUS[on] ? `Sajast autost ${mitu} olid ${MITMUS[on]}` : `Sajast autost ${mitu} olid margiga ${on}`", "on === MUUD ? `${mitu} in 100 cars were other makes` : `${mitu} in 100 cars were ${MITMUS[on] || on + 's'}`"],
    ["`${aasta}. aastal võeti Eestis esimest korda arvele ${nf(n)} sõiduautot, uued ja kasutatud kokku.${kuni ? ` Andmed on seisuga ${kp(kuni)}.` : ''}`", "`${nf(n)} passenger cars, new and used, were registered in Estonia for the first time in ${aasta}.${kuni ? ` Data as of ${kp(kuni)}.` : ''}`"],
    ["`Sada autot parklas, ${aasta}. aasta. ${on}: ${mitu} autot sajast.`", "`A hundred cars in a car park, ${aasta}. ${on}: ${mitu} cars in 100.`"],
  ],
  [AVA + 'maanteed/leht.js']: [
    KELL, AJAD,
    ["n === 1 ? '1 sõiduk' : `${nf(n)} sõidukit`", "n === 1 ? '1 vehicle' : `${nf(n)} vehicles`, TEE = t => t.replace('Tallinna ringtee', 'Tallinn ring road').replace('Viljandi tee', 'Viljandi road')"],
    ["`${jaam.n}: ${soidukit(T(jaam)[h])} tunnis`", "`${jaam.n}: ${soidukit(T(jaam)[h])} an hour`"],
    ["`${mil} ${kell(h)}, mõlemad suunad kokku. Maantee nr ${jaam.nr}, ${jaam.tee}.`", "`${mil}, ${kell(h)}, both directions together. Road no. ${jaam.nr}, ${TEE(jaam.tee)}.`"],
    ["h === vaikne ? `Kõige vaiksem on ${kell(h)}` : korda < 2 ? `Kell ${h}–${h + 1} on maanteedel vaikne` : `Kell ${h}–${h + 1} sõidab ${korda < 3 ? komaga(korda) : Math.round(korda)} korda rohkem autosid kui kõige vaiksemal tunnil`", "h === vaikne ? `The quietest hour is ${kell(h)}` : korda < 2 ? `The roads are quiet at ${kell(h)}` : `${korda < 3 ? komaga(korda) : Math.round(korda)} times more cars at ${kell(h)} than in the quietest hour`"],
    ["`${mil}. Kõige rohkem sõidetakse ${kell(tipp)}.` : `${mil}, võrreldes kõige vaiksema tunniga (${kell(vaikne)}). Kõige rohkem sõidetakse ${kell(tipp)}.`", "`${mil}. The busiest hour is ${kell(tipp)}.` : `${mil}, compared with the quietest hour (${kell(vaikne)}). The busiest hour is ${kell(tipp)}.`"],
    ["<h2>Kõige rohkem ${kell(h)}</h2>", "<h2>Busiest at ${kell(h)}</h2>"],
    ["kiri(`kell ${h}`,", "kiri(`${h}:00`,"],
  ],
  [AVA + 'kiirus/leht.js']: [
    KELL, AJAD,
    ["['kuni 89', 0,", "['up to 89', 0,"],
    ["['130 ja üle', 10,", "['130+', 10,"],
    ["{ 'Kose-Risti': 'Kose-Ristil', Aruvalla: 'Aruvallas', Viitna: 'Viitnal', Kanama: 'Kanamas', Pikknurme: 'Pikknurmes', 'Kärevere': 'Käreveres', Are: 'Ares' }, TEE = { 1: 'Tallinna–Narva', 2: 'Tallinna–Tartu', 4: 'Tallinna–Pärnu' }", "{ 'Kose-Risti': 'Kose-Risti', Aruvalla: 'Aruvalla', Viitna: 'Viitna', Kanama: 'Kanama', Pikknurme: 'Pikknurme', 'Kärevere': 'Kärevere', Are: 'Are' }, TEE = { 1: 'Tallinn–Narva', 2: 'Tallinn–Tartu', 4: 'Tallinn–Pärnu' }"],
    ["u ? `Vähemalt 120\\u00a0km/h sõitis ${u} ${u === 1 ? 'auto' : 'autot'} sajast` : 'Vähemalt 120\\u00a0km/h sõitis alla ühe auto sajast'", "u ? `${u} in 100 cars drove at 120\u00a0km/h or faster` : 'Fewer than 1 in 100 cars drove at 120\u00a0km/h or faster'"],
    ["`${KUS[asub]} ${kell(h)}. See loendur on ${TEE[r[1]]} maantee ${r[2]}. kilomeetril.`", "`${KUS[asub]}, ${kell(h)}. This counter is at kilometre ${r[2]} of the ${TEE[r[1]]} road.`"],
    ["Kõige rohkem ${kell(mt)}: ${pros(T[mt])}.", "Highest at ${kell(mt)}: ${pros(T[mt])}."],
    ["`Sada autot kuues reas kiiruse järgi. ${asub}, ${kell(h)}: vähemalt 120 km/h sõitis ${u} ${u === 1 ? 'auto' : 'autot'} sajast.`", "`A hundred cars in six lanes by speed. ${asub}, ${kell(h)}: ${u} in 100 cars drove at 120 km/h or faster.`"],
    ["k === 1 ? '1 auto' : k ? `${k} autot` : 'alla ühe'", "k === 1 ? '1 car' : k ? `${k} cars` : 'fewer than 1'"],
  ],
  [AVA + 'lennud/leht.js']: [
    ["`Veel ${veel.length === 1 ? '1 riik' : `${veel.length} riiki`}`", "`${veel.length} more ${veel.length === 1 ? 'country' : 'countries'}`"],
    ["KUUS = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris']", "NIMED = { Belgia: 'Belgium', Bulgaaria: 'Bulgaria', Horvaatia: 'Croatia', 'Küpros': 'Cyprus', Taani: 'Denmark', Eesti: 'Estonia', Soome: 'Finland', Prantsusmaa: 'France', Saksamaa: 'Germany', Kreeka: 'Greece', Iirimaa: 'Ireland', Itaalia: 'Italy', 'Läti': 'Latvia', Leedu: 'Lithuania', Holland: 'Netherlands', Norra: 'Norway', Poola: 'Poland', Hispaania: 'Spain', Rootsi: 'Sweden', 'Šveits': 'Switzerland', 'Türgi': 'Türkiye', 'Muud riigid': 'Other countries' }, ingl = n => NIMED[n] || n"],
    ["const OMA = { 'Küpros': 'Küprose', Holland: 'Hollandi', Portugal: 'Portugali', 'Šveits': 'Šveitsi', 'Türgi': 'Türgi' }, omastav = n => OMA[n] || n, ", "const omastav = n => n === 'Netherlands' ? 'the Netherlands' : n, "],
    ["n === null ? 'andmeid ei ole' : n === 1 ? '1 reisija' : `${nf(n)} reisijat`", "n === null ? 'no data' : n === 1 ? '1 passenger' : `${nf(n)} passengers`"],
    ["k = KUUS[kuuNr(i) % 12], eesti = D.read.find(q => q[0] === 'Eesti')", "eesti = D.read.find(q => q[0] === 'Estonia')"],
    ["valitud ? `${omastav(on)} lendudel oli ${reisijat(n(r))}` : `Kõige rohkem reisijaid oli ${omastav(on)} lendudel`", "valitud ? `${reisijat(n(r))} flew to or from ${omastav(on)}` : `Most passengers flew to or from ${omastav(on)}`"],
    ["`${aastaNr(i)}. aasta ${k} käis Tallinna lennujaamast läbi ${reisijat(D.kokku[i])}, saabujad ja lahkujad kokku.`", "`${reisijat(D.kokku[i])} went through Tallinn Airport in ${kuu(i)}, arrivals and departures together.`"],
    ["<h2>${on}, reisijaid iga kuu</h2>", "<h2>${on}, passengers each month</h2>"],
    ["nimi: `${on}, reisijaid iga kuu`", "nimi: `${on}, passengers each month`"],
    ["`Euroopa kaart, kaared Tallinnast. ${kuu(i)}, ${on}: ${reisijat(n(r))}.`", "`Map of Europe with arcs from Tallinn. ${kuu(i)}, ${on}: ${reisijat(n(r))}.`"],
    ["n === 'Soome' ? [[x,", "n === 'Finland' ? [[x,"],
    ["  E = e; maa = new Path2D();", "  for (const r of a.read) r[0] = ingl(r[0]); e.koht = Object.fromEntries(Object.entries(e.koht).map(([n, k]) => [ingl(n), k])); E = e; maa = new Path2D();"],
    ["!e.koht[r[0]] && r[0] !== 'Eesti'", "!e.koht[r[0]] && r[0] !== 'Estonia'"],
  ],
  [AVA + 'tahed/leht.js']: [
    ["'Maa'", "'Ma\\u0061'"],
    ["`${e.getUTCHours()}.${String(e", "`${e.getUTCHours()}:${String(e"],
    ["f = d => `${d.getUTCDate()}. ${KUUD", "f = d => `${d.getUTCDate()} ${KUUD"],
    ["`${a.getUTCDate()}.–${f(b)}`", "`${a.getUTCDate()}–${f(b)}`"],
    ["r === 1 ? '1 rusikas' : `${r} rusikat`", "r === 1 ? '1 fist' : `${r} fists`"],
    ["'tõuseb kell'", "'rises at'"], ["'loojub kell'", "'sets at'"], ["'on terve öö taevas'", "'up all night'"], ["'ei paista sel ööl'", "'not visible tonight'"],
    ["f < 180 ? 'kasvav kuu' : 'kahanev kuu'", "f < 180 ? 'waxing moon' : 'waning moon'"],
    ["`Kell ${aeg} on taevas veel liiga hele` : `Kell ${aeg} on taevas juba liiga hele`", "`The sky is still too bright at ${aeg}` : `The sky is already too bright at ${aeg}`"],
    ["`Kell ${aeg} paistavad ${NN.slice(0, -1).join(', ')} ja ${NN.at(-1)}` : N.length ? `Kell ${aeg} paistab ${NN[0]}` : `Kell ${aeg} planeete ei paista`", "`${NN.slice(0, -1).join(', ')} and ${NN.at(-1)} are up at ${aeg}` : N.length ? `${NN[0]} is up at ${aeg}` : `No planets in sight at ${aeg}`"],
    ["`Selge ilmaga ööl ${OO}. Lohista taevast või vali ilmakaar.`", "`On a clear night, ${OO}. Drag the sky or choose a direction.`"],
    ["[`Kuu, ${kus(", "[`Moon, ${kus("], ["<h2>Kuu</h2>", "<h2>Moon</h2>"], ["<h2>Kui kõrgel? Siruta käsi ja loe rusikaid</h2>", "<h2>How high? Stretch out your arm and count fists</h2>"],
    ["pisisilt('Kuu', q[0] + (m", "pisisilt('Moon', q[0] + (m"], ["pisisilt('Kuu', q[0], q[1]", "pisisilt('Moon', q[0], q[1]"],
    ["`Tähistaevas Tartus. ${", "`The night sky in Tartu. ${"], ["tekst = v => `kell ${", "tekst = v => `${"],
  ],
  [AVA + 'triibud/leht.js']: [
    ["aasta: ['Kogu aasta', 0, 'aasta', '10 aasta'], talv: ['Talv', 1, 'talv', '10 talve'], suvi: ['Suvi', 2, 'suvi', '10 suve']", "aasta: ['Whole year', 0, 'year', '10 years'], talv: ['Winter', 1, 'winter', '10 winters'], suvi: ['Summer', 2, 'summer', '10 summers']"],
    ["{ Tallinn: 'Tallinnas', Tartu: 'Tartus' }", "{ Tallinn: 'Tallinn', Tartu: 'Tartu' }"],
    ["{ aasta: 'ilm', talv: 'talved', suvi: 'suved' }", "{ aasta: 'The weather', talv: 'Winters', suvi: 'Summers' }"],
    ["`${aasta}. aasta kohta andmed puuduvad`", "`No data for ${aasta}`"],
    ["`${aasta}. aasta keskmine oli ${kus} ${kraad(v / 10)}`", "`The ${aasta} average in ${kus} was ${kraad(v / 10)}`"],
    ["`${aasta}. aasta talve keskmine oli ${kus} ${kraad(v / 10)}`", "`Winter ${aasta} averaged ${kraad(v / 10)} in ${kus}`"],
    ["`${aasta}. aasta suve keskmine oli ${kus} ${kraad(v / 10)}`", "`Summer ${aasta} averaged ${kraad(v / 10)} in ${kus}`"],
    ["`Pärast ${aasta}. aastat on ${mis} ${kus} jäänud sama soojaks`", "`${mis} in ${kus} ${aeg === 'aasta' ? 'is' : 'are'} as warm as around ${aasta}`"],
    ["`Pärast ${aasta}. aastat on ${mis} ${kus} läinud ${palju} ${vahe > 0 ? 'soojemaks' : 'külmemaks'}`", "`${mis} in ${kus} ${aeg === 'aasta' ? 'has' : 'have'} become ${palju} ${vahe > 0 ? 'warmer' : 'colder'} since ${aasta}`"],
    ["`Aastatel ${aasta - 9}–${aasta} oli keskmine ${kraad(vana)}, aastatel ${lopp - 9}–${lopp} aga ${kraad(uus)}. Vali oma sünniaasta.`", "`The average was ${kraad(vana)} in ${aasta - 9}–${aasta} and ${kraad(uus)} in ${lopp - 9}–${lopp}. Choose your year of birth.`"],
    ["`Muutuse nägemiseks vali aasta enne ${lopp - 9}. aastat.`", "`To see the change, choose a year before ${lopp - 9}.`"],
    ["{ aasta: `${aasta}. aasta`, talv: `${aasta}. aasta talv`, suvi: `${aasta}. aasta suvi` }", "{ aasta: `${aasta}`, talv: `Winter ${aasta}`, suvi: `Summer ${aasta}` }"],
    ["['Koht soojuse järgi', `${koht}. koht ${R.length} aasta seas`]", "['Rank by warmth', `${koht} of ${R.length} years`]"],
    ["Iga triip on üks ${uks}: sinine on külmem, punane soojem ja hall puudub. Valge joon on ${kumme} keskmine: iga punkt võtab kokku selle ja üheksa eelmist.", "Each stripe is one ${uks}: blue is colder, red is warmer and grey is missing. The white line is the average of ${kumme}: that one and the nine before it."],
    ["`Triibud aastatest ${a0}–${lopp}, ${kus}. ${", "`Stripes for ${a0}–${lopp}, ${kus}. ${"],
  ],
  [AVA + 'ookylm/leht.js']: [
    ["[[14, '15.04'], [44, '15.05'], [75, '15.06']]", "[[14, '15 Apr'], [44, '15 May'], [75, '15 Jun']]"],
    ["KUUL = { 3: 'aprillil', 4: 'mail', 5: 'juunil' }", "KUUL = { 3: 'April', 4: 'May', 5: 'June' }"],
    ["kuup = d => `${pv(d).getUTCDate()}.\\u00a0${", "kuup = d => `${pv(d).getUTCDate()}\\u00a0${"], ["kuupL = d => `${pv(d).getUTCDate()}.\\u00a0${", "kuupL = d => `${pv(d).getUTCDate()}\\u00a0${"],
    ["`${kohas(on.n)} tuli ${kuupL(paev)} või hiljem öökülma ${k} aastal ${n}-st` : `${kohas(on.n)} ei ole ${kuupL(paev)} ega hiljem öökülma olnud`", "`${on.n} had frost on or after ${kuupL(paev)} in ${k} of ${n} years` : `${on.n} has had no frost on or after ${kuupL(paev)}`"],
    ["`Kevaded ${A0}–${A1}. Mida suurem on lumehelves, seda sagedamini öökülma veel tuleb.`", "`Springs ${A0}–${A1}. The bigger the snowflake, the more often frost still comes.`"],
    ["<h2>Viimane öökülm: ${on.n}</h2>", "<h2>Last frost: ${on.n}</h2>"], ["[`Tavaline aeg, ${A0}–", "[`Usual date, ${A0}–"], ["[`Tavaline aeg, ${A0 + pool}–", "[`Usual date, ${A0 + pool}–"], ["[`${A1}. aastal`", "[`In ${A1}`"],
    ["`Eesti kaart: kui sageli tuleb ${kuupL(paev)} või hiljem öökülma. ${", "`Map of Estonia: how often frost comes on or after ${kuupL(paev)}. ${"],
  ],
  [AVA + 'tuul/leht.js']: [
    ["['põhjast', 'kirdest', 'idast', 'kagust', 'lõunast', 'edelast', 'läänest', 'loodest']", "['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']"],
    ["['Jaanuaris', 'Veebruaris', 'Märtsis', 'Aprillis', 'Mais', 'Juunis', 'Juulis', 'Augustis', 'Septembris', 'Oktoobris', 'Novembris', 'Detsembris']", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']"],
    ["`${kohas(on.n)} puhub tuul kõige sagedamini ${KUST[i]}` : `${KUUS[kuu - 1]} puhub ${kohas(on.n)} tuul kõige sagedamini ${KUST[i]}`", "`At ${on.n} the wind blows most often from the ${KUST[i]}` : `In ${KUUS[kuu - 1]} the wind at ${on.n} blows most often from the ${KUST[i]}`"],
    ["`Nii oli ${pros(K[i])} tundidest aastatel ${A0}–${A1}. Pikem õieleht tähendab sagedasemat tuult.`", "`This was the case for ${pros(K[i])} of hours in ${A0}–${A1}. A longer petal means more frequent wind.`"],
    ["`${KUST[i]}, ${pros(K[i])} ajast`", "`${KUST[i]}, ${pros(K[i])} of the time`"], ["`${KUST[j]}, ${pros(K[j])} ajast`", "`${KUST[j]}, ${pros(K[j])} of the time`"], ["`${pros(O[16])} ajast`", "`${pros(O[16])} of the time`"],
    ["Koht on ${T.length} mõõtejaama seas. Vajuta pildil mõnele teisele õiele ja näed seal puhuvaid tuuli.", "Ranked among ${T.length} measuring stations. Tap another flower in the picture to see its winds."],
    ["`Eesti kaart tuuleroosidega, ${", "`Map of Estonia with wind roses, ${"], ["nimi: 'Kuu', tekst", "nimi: 'Month', tekst"],
  ],
  [AVA + 'meri/latid.js']: [
    ["['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril']", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']"],
    ["`${e.p}. ${KUUD[e.k]} kell ${e.t}.00`", "`${e.p} ${KUUD[e.k]} at ${e.t}:00`"],
    ["`${kohas(nimi)} selle tunni näitu ei ole` : v ? `${kohas(nimi)} oli meri ${cm(v)}` : `${kohas(nimi)} oli meri täpselt nullis`", "`${nimi} has no reading for this hour` : v ? `The sea at ${nimi} was ${cm(v)}` : `The sea at ${nimi} was exactly at zero`"],
    ["`${e.p}. ${KUUL[e.k]} ${e.a} kell ${e.t}.00. ${", "`${e.p} ${KUUL[e.k]} ${e.a} at ${e.t}:00. ${"],
    ["`Vesi oli ${Math.abs(vahe)}\\u00a0cm ${vahe > 0 ? 'kõrgemal' : 'madalamal'} kui ${N0}. aastal keskmiselt.`", "`The water was ${Math.abs(vahe)}\\u00a0cm ${vahe > 0 ? 'above' : 'below'} the ${N0} average.`"],
    ["[`${N0}. aasta keskmine`", "[`${N0} average`"], ["`Viimane mõõtmine: ${", "`Latest reading: ${"], ["`Vigaseid näite jätsime sellest ajast välja: ${valjas}.`", "`Faulty readings left out of this period: ${valjas}.`"],
    ["`Mõõtepostid mööda Eesti rannikut Narva-Jõesuust Häädemeesteni. ${", "`Water gauges along the Estonian coast from Narva-Jõesuu to Häädemeeste. ${"],
    ["`${aeg(i).p}.${String(aeg(i).k + 1).padStart(2, '0')}`", "`${aeg(i).p} ${KUUD[aeg(i).k].slice(0, 3)}`"], [": 'null', W - 5", ": 'zero', W - 5"],
    ["`${kohas(J[on][0])} oli vesi nii kõrgel ${e.p}. ${KUUL[e.k]} ${e.a} kell ${e.t}.00.`", "`The water at ${J[on][0]} was this high on ${e.p} ${KUUL[e.k]} ${e.a} at ${e.t}:00.`"],
  ],
  [AVA + 'meri/leht.js']: [
    ["` Lähimas mõõtejaamas ${LATID.kohas(j[0])} tõusis vesi 2015. aasta tormis ${nf(j[2] / 100, 1)}\\u00a0m üle nulli.`", "` At the nearest gauge, ${j[0]}, the water rose ${nf(j[2] / 100, 1)}\\u00a0m above zero in the 2015 storm.`"],
    ["`${LATID.kohas(v.nimi)}: meri ${nf(Math.abs(t), 1)}\\u00a0m ${t < 0 ? 'alla' : 'üle'} nulli`", "`${v.nimi}: sea ${nf(Math.abs(t), 1)}\\u00a0m ${t < 0 ? 'below' : 'above'} zero`"],
  ],
  [AVA + 'jarved/leht.js']: [
    ["`Vähemalt ${nf(sygav, 1)} meetrit sügav on ainult üks veekogu` : `Vähemalt ${nf(sygav, 1)} ${sygav === 1 ? 'meeter' : 'meetrit'} sügav on ${n} veekogu`", "`Only one lake is at least ${nf(sygav, 1)} metres deep` : `${n} lakes are at least ${nf(sygav, 1)} ${sygav === 1 ? 'metre' : 'metres'} deep`"],
    ["`Loetud on ${D.sygavused.length} Eesti järve, paisjärve ja tehisjärve, mille sügavus on teada.`", "`Out of ${D.sygavused.length} lakes, reservoirs and man-made lakes in Estonia whose depth is known.`"],
    ["`${v} m` : 'pind'", "`${v} m` : '0 m'"], ["`${korrust} korrust`", "`${korrust} floors`"], ["`${nf(v, 1)} meetrit`", "`${nf(v, 1)} metres`"],
  ],
  [AVA + 'mets/leht.js']: [
    ["['Mänd', 'männikutest'", "['Pine', 'pine forest'"], ["['Kask', 'kaasikutest'", "['Birch', 'birch forest'"], ["['Kuusk', 'kuusikutest'", "['Spruce', 'spruce forest'"], ["['Hall lepp', 'hall-lepikutest'", "['Grey alder', 'grey alder forest'"],
    ["['Haab', 'haavikutest'", "['Aspen', 'aspen forest'"], ["['Sanglepp', 'sanglepikutest'", "['Black alder', 'black alder forest'"], ["['Muu', 'muudest metsadest'", "['Other', 'other forest'"],
    ["liik < 0 ? 'Eesti metsast' : LIIK", "liik < 0 ? 'Estonian forest' : LIIK"],
    ["`Üle ${vanus} aasta vana on ${pros(vanad(aasta))} ${mis}`", "`${pros(vanad(aasta))} of ${mis} is over ${vanus} years old`"], ["'Siin on kogu Eesti mets'", "'This is all of Estonia’s forest'"],
    ["`Heledad puud on ${pros(summa(M[liik]) / kokku * 100)} Eesti metsast`", "`The bright trees are ${pros(summa(M[liik]) / kokku * 100)} of Estonian forest`"],
    ["`${aasta}. aasta hinnang. Iga puu pildil on üks protsent metsa pindalast. Heledad on valitud vanusest vanemad.`", "`Estimate for ${aasta}. Each tree is one per cent of the forest area. Bright trees are older than the chosen age.`"],
    ["${liik < 0 ? 'Kogu mets' : LIIK[liik][0]}: üle ${vanus} aasta vana</h2>", "${liik < 0 ? 'All forest' : LIIK[liik][0]}: over ${vanus} years old</h2>"], ["[`${a}. aastal`", "[`In ${a}`"],
    ["Metsa oli ${aasta}. aastal ${nf(kokku / 1000, 2)} miljonit hektarit.", "There were ${nf(kokku / 1000, 2)} million hectares of forest in ${aasta}."],
    ["`Sada puud, heledad on üle ${vanus} aasta vanad. ${", "`A hundred trees, the bright ones over ${vanus} years old. ${"], ["tekst: v => `üle ${v} aasta`", "tekst: v => `over ${v} years`"], ["silt: v => v ? `üle ${v} aasta` : 'kõik'", "silt: v => v ? `over ${v} years` : 'all'"], ["`${v} a` : 'kõik'", "`${v} y` : 'all'"],
  ],
  // Uued lehed: toita
  [AVA + 'pollud/leht.js']: [
    ["['Nisu', '#e8b440'], ['Oder', '#f2dfa0'], ['Kaer, rukis, tritikale', '#c08850'], ['Raps', '#ffe64f'], ['Hernes ja uba', '#8fd9a0'], ['Hein ja rohumaa', '#2e8b72'], ['Kartul, köögivili, marjad', '#ff8276'], ['Mais ja muu',", "['Wheat', '#e8b440'], ['Barley', '#f2dfa0'], ['Oats, rye, triticale', '#c08850'], ['Rapeseed', '#ffe64f'], ['Peas and beans', '#8fd9a0'], ['Grass and hay', '#2e8b72'], ['Potatoes, veg, berries', '#ff8276'], ['Maize and other',"],
    ["[['teravilja', 'Teravilja', [0, 1, 2]], ['heina', 'Heina ja rohumaa', [5]], ['rapsi', 'Rapsi', [3]], ['hernest ja uba', 'Herne ja oa', [4]], ['kartulit, köögivilja ja marju', 'Kartuli, köögivilja ja marjade', [6]], ['maisi ja muid kultuure', 'Maisi ja muude kultuuride', [7]]], VILI = ['nisu', 'otra', 'kaera, rukist ja tritikalet']", "[['cereals', 'Cereals cover', [0, 1, 2]], ['grass and hay', 'Grass and hay cover', [5]], ['rapeseed', 'Rapeseed covers', [3]], ['peas and beans', 'Peas and beans cover', [4]], ['potatoes, vegetables and berries', 'Potatoes, vegetables and berries cover', [6]], ['maize and other crops', 'Maize and other crops cover', [7]]], VILI = ['wheat', 'barley', 'oats, rye and triticale']"],
    ["`${esc(n)} on ${esc(vallas(k.kov))}. `", "`${esc(n)} is in ${esc(k.kov)}. `"],
    ["onVilja && !ainultHein ? `Teraviljadest kasvab kõige rohkem ${VILI[vili[1]]}.` : 'Teravilja siin ei kasva.'", "onVilja && !ainultHein ? `The main cereal is ${VILI[vili[1]]}.` : 'No cereals grow here.'"],
    ["`${n}: põlde peaaegu ei ole` : ainultHein ? `${n}: ainult hein ja rohumaa` : `${n}: ${e[1][0].toLowerCase() + e[1].slice(1)} all on ${p}% põldudest`", "`${n}: hardly any fields` : ainultHein ? `${n}: only grass and hay` : `${n}: ${e[0]} on ${p}% of the farmland`"],
    ["'Näide on Tartu. '", "'Tartu is the example. '"],
    ["'Kuni 10 km kaugusel on alla 10 hektari põldu.' : `Kuni 10 km kaugusel on umbes ${kymme(S)} hektarit põldu. ${mille}`", "'There are less than 10 hectares of fields within 10 km.' : `There are about ${kymme(S)} hectares of fields within 10 km. ${mille}`"],
    ["' Kirjuta aadress või puuduta kaarti ja vali oma koht.'", "' Type an address or tap the map to pick your own place.'"],
    ["[['eesti', 'Terve Eesti'], ['lahi', 'Lähemalt']], vaade, 'Kaardi vaade'", "[['eesti', 'All of Estonia'], ['lahi', 'Closer']], vaade, 'Map view'"],
    ["Kuni 10 km kaugusel, hektarit (umbes)", "Within 10 km, hectares (approx.)"], ["'alla 10' : kymme(h)", "'under 10' : kymme(h)"], ["Vajuta reale ja näed kaardil ainult seda kultuuri.", "Tap a row to see only that crop on the map."],
    ["Kogu Eesti, hektarit", "All of Estonia, hectares"], ["['Põldu kokku', A", "['All fields', A"], ["['Hein ja rohumaa', E", "['Grass and hay', E"], ["['Teravili kokku', E", "['All cereals', E"], ["['Kartul, köögivili, marjad', E", "['Potatoes, veg, berries', E"],
    ["Iga lapp kaardil on ${`${lapp()} × ${lapp()}`} km maad: mida suurem lapp, seda rohkem põldu, ja värvid näitavad, mis seal kasvab. Põllud, millele küsiti ${A.aasta}. aastal toetust, seisuga ${kp(A.kuni)}. Rühmad ja summad on meie arvutus.", "Each patch on the map is ${`${lapp()} × ${lapp()}`} km of land: the larger the patch, the more fields there are, and the colours show what grows there. Fields for which support was applied for in ${A.aasta}, as of ${kp(A.kuni)}. The groups and totals are our calculation."],
    ["`Eesti kaart: mis põldudel kasvab. ${", "`Map of Estonia: what grows in the fields. ${"],
  ],
  [AVA + 'seened/leht.js']: [
    ["['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'], kuus = i => KUU_G[i] + 's'", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], kuus = i => KUU_G[i]"],
    ["'Kukeseen', 'Kukeseene', 'Kukeseent'", "'Chanterelle', 'chanterelle', 'Chanterelles'"], ["'Lehter-kukeseen', 'Lehter-kukeseene', 'Lehter-kukeseent'", "'Funnel chanterelle', 'funnel chanterelle', 'Funnel chanterelles'"], ["'Võitatik', 'Võitatiku', 'Võitatikku'", "'Slippery jack', 'slippery jack', 'Slippery jacks'"], ["'Kitsemampel', 'Kitsemampli', 'Kitsemamplit', 'kübar'", "'Gypsy mushroom', 'gypsy mushroom', 'Gypsy mushrooms', 'kubar'"],
    ["'Kivipuravik', 'Kivipuraviku', 'Kivipuravikku'", "'Penny bun', 'penny bun', 'Penny buns'"], ["'Kasepuravik', 'Kasepuraviku', 'Kasepuravikku'", "'Birch bolete', 'birch bolete', 'Birch boletes'"], ["'Haavapuravik', 'Haavapuraviku', 'Haavapuravikku'", "'Orange bolete', 'orange bolete', 'Orange boletes'"], ["'Kuuseriisikas', 'Kuuseriisika', 'Kuuseriisikat'", "'False\\u00a0saffron milkcap', 'false saffron milkcap', 'False saffron milkcaps'"],
    ["'Valge kärbseseen', 'Surmavalt mürgine.', 'surmav', 'kübar'", "'Destroying angel', 'Deadly poisonous.', 'deadly', 'kubar'"], ["'Roheline kärbseseen', 'Surmavalt mürgine.', 'surmav', 'kübar'", "'Death cap', 'Deadly poisonous.', 'deadly', 'kubar'"], ["'Punane kärbseseen', 'Mürgine.', 'mürgine', 'täpiline'", "'Fly agaric', 'Poisonous.', 'poisonous', 'tapiline'"], ["'Kevadkogrits', 'Mürgine, võib tappa.', 'mürgine'", "'False morel', 'Poisonous, can kill.', 'poisonous'"],
    ["`${kuus(s.a)} ja ${kuus(s.b)}` : `${KUU_G[s.a]}st ${KUU_G[s.b]}ni`", "`${kuus(s.a)} and ${kuus(s.b)}` : `${KUU_G[s.a]} to ${KUU_G[s.b]}`"],
    ["`Ära korja: ${s.n.toLowerCase()}` : `${s.g} leide on tehtud kõige rohkem ${kuud(s)}`", "`Do not pick: ${s.n.toLowerCase()}` : `Most ${s.g} finds are from ${kuud(s)}`"],
    ["Teda on Eestis leitud ${KUU_G[s.a]}st ${KUU_G[s.b]}ni, aga mürgine on ta alati.", "It has been found in Estonia from ${KUU_G[s.a]} to ${KUU_G[s.b]}, but it is poisonous all year round."],
    ["`${s.o} on Eestis kirja pandud ${s.N} eri päeval, neist ${s.S} ${kuud(s)}.`", "`${s.o} have been recorded in Estonia on ${s.N} different days, ${s.S} of them in ${kuud(s)}.`"],
    ["${suurt(kuus(kuu))} on ${s.o.toLowerCase()} leitud ${v} ${v === 1 ? 'päeval' : 'eri päeval'}.", "${s.o} have been found in ${kuus(kuu)} on ${v} ${v === 1 ? 'day' : 'different days'}."],
    ["<h2>Vali seen</h2>", "<h2>Pick a mushroom</h2>"], ["[...'JVMAMJJASOND'].map((t, i) => `<i", "[...'JFMAMJJASOND'].map((t, i) => `<i"], ["[...'JVMAMJJASOND'].map((t, i) => [i, t])", "[...'JFMAMJJASOND'].map((t, i) => [i, t])"], ["Ära korja: mürgised seened", "Do not pick: poisonous mushrooms"], ["q.silt === 'surmav' ? 'surmavalt mürgine' : 'mürgine'", "q.silt === 'deadly' ? 'deadly poisonous' : 'poisonous'"],
    ["Mida heledam ruut, seda rohkematel päevadel on seent sel kuul leitud. Kõik aastad on koos, päevad lugesime kokku ise. Andmed seisuga ${kp(seis)}.", "The brighter the square, the more days the mushroom was found in that month. All years together; we counted the days ourselves. Data as of ${kp(seis)}."],
    ["`Kaksteist seent metsas, ${KUU[kuu]}. Neli alumist on mürgised. ${", "`Twelve mushrooms in a forest, ${KUU[kuu]}. The bottom four are poisonous. ${"],
    ["if (l === 'täpiline')", "if (l === 'tapiline')"],
    ["Korja ainult seeni, mida kindlalt tunned. See leht ei aita seent ära tunda.", "Pick only mushrooms you know for certain. This page cannot help you identify a mushroom."],
    
  ],
  [AVA + 'marjad/leht.js']: [
    ["['Mustikas', 'mustikametsa', '#4f6be0', '#26358f', 'mustikamets', 40], p: ['Pohl', 'pohlametsa', '#f0473a', '#96180f', 'pohlamets', 10], j: ['Jõhvikas', 'rabametsa', '#c22a50', '#6a0f2c', 'rabamets', 10]", "['Bilberry', 'bilberry forest', '#4f6be0', '#26358f', 'bilberry forest', 40], p: ['Lingonberry', 'lingonberry forest', '#f0473a', '#96180f', 'lingonberry forest', 10], j: ['Cranberry', 'bog forest', '#c22a50', '#6a0f2c', 'bog forest', 10]"],
    ["kus = n => n === 'Tallinn' ? 'Tallinnas' : n.replace(/ vald$/, ' vallas').replace(/ linn$/, ' linnas')", "kus = n => n"],
    ["' Lage raba, kus jõhvikas samuti kasvab, siin arvus ei ole.'", "' Open bog, where cranberries also grow, is not included.'"],
    ["`Suurim osa metsast on ${mets} ${seal}: ${p}%` : `${suurt(seal)} on ${mets} ${p}% metsast` : koht === 1 ? `Kõige rohkem on ${mida} ${seal}` : `${suurt(seal)} on ${mida} ${km(q[mari])} ruutkilomeetrit`", "`${seal} has the largest share of ${mets}: ${p}%` : `${seal}: ${mets} is ${p}% of its forest` : koht === 1 ? `${seal} has the most ${mida}` : `${seal} has ${km(q[mari])} square kilometres of ${mida}`"],
    ["`Seal on ${km(q[mari])} ruutkilomeetrit ${mida}.` : koht === 1 ? `Seal on ${km(q[mari])} ruutkilomeetrit ${mida}, ${p}% sealsest metsast.` : `See on ${p}% sealsest metsast.`} Eestis on seda kokku ${nf(kokku, 0)} ruutkilomeetrit.${lage} Puuduta kaardil oma valda.`", "`It has ${km(q[mari])} square kilometres of ${mida}.` : koht === 1 ? `That is ${km(q[mari])} square kilometres, ${p}% of the forest there.` : `That is ${p}% of the forest there.`} Estonia has ${nf(kokku, 0)} square kilometres in all.${lage} Tap your municipality on the map.`"],
    ["mari, 'Mari')", "mari, 'Berry')"], ["[['km', 'Ruutkilomeetrid'], ['osa', 'Osa metsast']], viis, 'Mida võrdleme'", "[['km', 'Square kilometres'], ['osa', 'Share of forest']], viis, 'What to compare'"], ["o ? 'Suurim osa metsast' : 'Kõige rohkem, ruutkilomeetrit'", "o ? 'Largest share of forest' : 'Most, square kilometres'"],
    ["'Koht omavalitsuste seas', o && q.M < 10 ? '–' : koht + '.'", "'Rank among municipalities', o && q.M < 10 ? '–' : koht"], ["'Mustikametsa', km", "'Bilberry forest', km"], ["'Pohlametsa', km", "'Lingonberry forest', km"], ["'Rabametsa', km", "'Bog forest', km"], ["'Metsa kokku', km", "'All forest', km"],
    ["Iga suur mari kaardil on ${suurus} ruutkilomeetrit metsa. See näitab, kus mari kasvada saab, mitte saaki. ${o ? 'Järjestuses on need, kus on vähemalt 10 ruutkilomeetrit metsa. ' : ''}Metsaregister seisuga ${kp(seis)}, summad ja osad on meie arvutus.", "Each large berry on the map is ${suurus} square kilometres of forest. It shows where the berry can grow, not the crop. ${o ? 'The ranking covers municipalities with at least 10 square kilometres of forest. ' : ''}Forest register as of ${kp(seis)}; the totals and shares are our calculation."],
    ["`Eesti valdade kaart, iga mari on ${suurus} ruutkilomeetrit metsa. ${", "`Map of Estonian municipalities, each berry is ${suurus} square kilometres of forest. ${"],
  ],
  [AVA + 'kala/leht.js']: [
    ["['räime', '#bc", "['Baltic herring', '#bc"], ["['kilu', '#7f", "['sprat', '#7f"], ["['ahvenat',", "['perch',"], ["['koha', '#ec", "['pikeperch', '#ec"], ["['latikat',", "['bream',"], ["['haugi',", "['pike',"], ["['nurgu ja särge',", "['silver bream and roach',"], ["['tinti',", "['smelt',"], ["['turska',", "['cod',"], ["['angerjat',", "['eel',"], ["['lesta',", "['flounder',"], ["['tuulehaugi',", "['garfish',"], ["['krevetti',", "['shrimp',"], ["['Atlandi turska',", "['Atlantic cod',"], ["['karelesta',", "['American plaice',"], ["['meriahvenat',", "['redfish',"], ["['süvalesta',", "['Greenland halibut',"],
    ["['pikksaba',", "['roughhead grenadier',"], ["['kalmaari',", "['squid',"], ["['raid',", "['skate',"], ["['rääbist',", "['vendace',"], ["['stauriidi',", "['horse mackerel',"], ["['putassuud',", "['blue whiting',"], ["['sardinelli',", "['sardinella',"], ["['sardiini',", "['sardine',"], ["['lutsu',", "['burbot',"], ["['siiga',", "['Peipus whitefish',"], ["['makrelli',", "['mackerel',"], ["['kaheksajalgu',", "['octopus',"], ["['kalju-tömppeakala', '#9a", "['roundnose grenadier', '#9a"], ["['hõbeheiki',", "['silver hake',"], ["['ruske-soomuslesta',", "['yellowtail flounder',"], ["['muud kala',", "['other fish',"],
    ["{ meri: ['Läänemeri', 'Läänemerest'], peipsi: ['Peipsi', 'Peipsist'], vorts: ['Võrtsjärv', 'Võrtsjärvest'], ookean: ['Ookean', 'Ookeanist'] }", "{ meri: ['Baltic', 'the Baltic Sea'], peipsi: ['Peipus', 'Lake Peipus'], vorts: ['Võrtsjärv', 'Lake Võrtsjärv'], ookean: ['Ocean', 'the ocean'] }"],
    ["MUU = 'Muu kala'", "MUU = 'Muu k\\u0061la'"],
    ["k === 'Nurg / Särg' ? 'Nurg ja särg' : k === MUU && veekogu === 'ookean' ? 'Muu saak' : k;", "k === MUU && veekogu === 'ookean' ? 'Other catch' : LIIK[k][0][0].toUpperCase() + LIIK[k][0].slice(1);"],
    ["`${kust} ${mitu ? 'liigi järgi ' : ''}kõige rohkem ${LIIK[e[0]][0]}: ${e[1]}% saagist`", "`${e[1]}% of the catch from ${kust} is ${LIIK[e[0]][0]}`"],
    ["`${aasta}. aastal püüdsid Eesti kalurid ${veekogu === 'ookean' ? 'ookeanist' : kust} ${nf(kokku, 0)} tonni kala. Iga kala pildil on 1% saagist.${mitu ? ` ${Math.round(liigita / kokku * 100)}% saagist on kirjas liigita.` : ''}`", "`In ${aasta}, Estonian fishers caught ${nf(kokku, 0)} tonnes in ${kust}. Each fish in the picture is 1% of the catch.${mitu ? ` For ${Math.round(liigita / kokku * 100)}% of the catch, no species is recorded.` : ''}`"],
    ["veekogu, 'Kust', 1)", "veekogu, 'Where from', 1)"], ["Osa saagist, ${aasta}", "Share of the catch, ${aasta}"], ["Saak kokku, tonni aastas", "Total catch, tonnes a year"], ["`Suurim saak, ${parim}`, nf(B[parim].kokku, 0) + ' tonni'", "`Largest catch, ${parim}`, nf(B[parim].kokku, 0) + ' tonnes'"],
    ["'Saak aastate kaupa, tonni'", "'Catch by year, tonnes'"], ["loe: v => nf(v, 0) + ' tonni'", "loe: v => nf(v, 0) + ' tonnes'"], ["`Sada kala vees, iga kala on 1% saagist. ${", "`A hundred fish in the water, each is 1% of the catch. ${"],
  ],
  [AVA + 'piim/leht.js']: [
    ["`Üks lehm ${praegu ? 'annab' : 'andis'} päevas ${n} liitrit piima`", "`One cow ${praegu ? 'gives' : 'gave'} ${n} litres of milk a day`"],
    ["`Iga pudel on üks liiter. See on ${aasta}. aasta Eesti keskmine.${aasta === A0 ? '' : ` ${A0}. aastal oli see ${n0} liitrit.`}`", "`Each bottle is one litre. This is the Estonian average for ${aasta}.${aasta === A0 ? '' : ` In ${A0} it was ${n0} litres.`}`"],
    ["<h2>Liitrit päevas ühelt lehmalt</h2>", "<h2>Litres a day from one cow</h2>"], ["<h2>Lüpsilehmi Eestis</h2>", "<h2>Dairy cows in Estonia</h2>"], ["`${a}. aasta lõpus`", "`End of ${a}`"], ["Maakonnad ${MKA}, liitrit päevas ühelt lehmalt", "Counties in ${MKA}, litres a day from one cow"],
    ["'Liitrit päevas ühelt lehmalt aastate kaupa'", "'Litres a day from one cow, by year'"], ["nf(v, 0) + ' liitrit'", "nf(v, 0) + ' litres'"], ["`Lehm ja riiulil piimapudelid, iga pudel on üks liiter. ${", "`A cow and milk bottles on a shelf, each bottle is one litre. ${"],
  ],
  // Uued lehed: toitb
  [AVA + 'mesilased/index.html']: [['Mesilad on <span id="seis"></span> seisuga.', 'The apiary figures are as of <span id="seis"></span>.']],
  [AVA + 'omatoit/leht.js']: [
    ["vili: ['Nisu', 'Nisu',", "vili: ['Wheat', 'wheat',"], ["kartul: ['Kartul', 'Kartulit',", "kartul: ['Potatoes', 'potatoes',"], ["koogivili: ['Köögivili', 'Köögivilja',", "koogivili: ['Vegetables', 'vegetables',"], ["puuvili: ['Puuvili, marjad', 'Puuvilja ja marju', 'oun', 'Puuvili']", "puuvili: ['Fruit, berries', 'fruit and berries', 'oun', 'Fruit']"],
    ["siga: ['Sealiha', 'Sealiha',", "siga: ['Pork', 'pork',"], ["lind: ['Linnuliha', 'Linnuliha',", "lind: ['Poultry', 'poultry meat',"], ["veis: ['Veiseliha', 'Veiseliha',", "veis: ['Beef', 'beef',"], ["muna: ['Munad', 'Mune',", "muna: ['Eggs', 'eggs',"],
    ["piim: ['Piim, keefir, jogurt', 'Piima ja värskeid piimatooteid', 'klaas', 'Piim', 1]", "piim: ['Milk, kefir, yoghurt', 'milk and fresh dairy products', 'klaas', 'Milk', 1]"], ["juust: ['Juust, kohupiim', 'Juustu ja kohupiima', 'juust', 'Juust', 1]", "juust: ['Cheese, curd', 'cheese and curd', 'juust', 'Cheese', 1]"], ["voi: ['Või', 'Võid',", "voi: ['Butter', 'butter',"], ["mesi: ['Mesi', 'Mett',", "mesi: ['Honey', 'honey',"],
    ["`${nf(v)} tonni`", "`${nf(v)} tonnes`"], ["`${k1(v / 1000)} tuhat tonni`", "`${k1(v / 1000)} thousand tonnes`"],
    ["`${mida} ${oli ? 'toodeti' : 'toodetakse'} Eestis ${s >= 150 ? `${k1(s / 100)} korda nii palju, kui vaja ${oli ? 'läks' : 'läheb'}` : s >= 99.5 ? `nii palju, kui vaja ${oli ? 'läks' : 'läheb'}` : `${pros(s)} sellest, mida vaja ${oli ? 'läks' : 'läheb'}`}`", "`Estonia ${oli ? 'produced' : 'produces'} ${s >= 150 ? `${k1(s / 100)} times` : s >= 99.5 ? 'all' : `${pros(s)} of`} the ${mida} it ${oli ? 'needed' : 'needs'}`"],
    ["`Arvud on ${l}.\\u00a0${saak ? 'aasta saagi' : 'aasta'} kohta. Kaheteistkümnest toidust ${oli ? 'toodeti' : 'toodetakse'} Eestis piisavalt ${yle}. Osa toidust viiakse välja, osa tuuakse sisse.${toit === 'vili' ? ' Vaja läheb nisu ka loomasöödaks ja seemneks.' : ''}`", "`The figures are for ${saak ? `the ${l} harvest` : l}. Of the twelve foods, Estonia ${oli ? 'produced' : 'produces'} enough of ${yle}. Some food is exported, some is imported.${toit === 'vili' ? ' Wheat is also needed for animal feed and seed.' : ''}`"],
    ["`${nf(soob[1])} muna`", "`${nf(soob[1])} eggs`"], ["`${TOIT[k][0]}: viimane aasta on ${rida(k)[0]}, sest hilisemat veel ei ole.`", "`${TOIT[k][0]}: the last year is ${rida(k)[0]}, because later figures are not out yet.`"],
  ],
  [AVA + 'muna/leht.js']: [
    ["[['Mahemuna', 'mahekana', 'Kana elab mahetalus, saab õue ja sööb mahesööta.'], ['Vabapidamine', 'vabalt peetav kana', 'Kana pääseb õue.'], ['Õrrekana', 'õrrekana', 'Kana elab laudas lahtiselt, aga õue ei saa.'], ['Puurikana', 'puurikana', 'Kana elab laudas, täiustatud puuris.']]", "[['Organic', 'an organic hen', 'The hen lives on an organic farm, can go outdoors and eats organic feed.'], ['Free range', 'a free-range hen', 'The hen can go outdoors.'], ['Barn', 'a barn hen', 'The hen lives loose in a barn but cannot go outdoors.'], ['Cage', 'a caged hen', 'The hen lives indoors in an enriched cage.']]"],
    ["{ EE: 'Eestist', LV: 'Lätist', LT: 'Leedust', FI: 'Soomest', SE: 'Rootsist', PL: 'Poolast', DE: 'Saksamaalt', NL: 'Hollandist', DK: 'Taanist', AT: 'Austriast', BE: 'Belgiast', BG: 'Bulgaariast', HR: 'Horvaatiast', CY: 'Küproselt', CZ: 'Tšehhist', FR: 'Prantsusmaalt', EL: 'Kreekast', GR: 'Kreekast', HU: 'Ungarist', IE: 'Iirimaalt', IT: 'Itaaliast', LU: 'Luksemburgist', MT: 'Maltalt', PT: 'Portugalist', RO: 'Rumeeniast', SK: 'Slovakkiast', SI: 'Sloveeniast', ES: 'Hispaaniast', UA: 'Ukrainast', NO: 'Norrast', UK: 'Ühendkuningriigist', GB: 'Ühendkuningriigist' }", "{ EE: 'Estonia', LV: 'Latvia', LT: 'Lithuania', FI: 'Finland', SE: 'Sweden', PL: 'Poland', DE: 'Germany', NL: 'the Netherlands', DK: 'Denmark', AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', FR: 'France', EL: 'Greece', GR: 'Greece', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LU: 'Luxembourg', MT: 'Malta', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', UA: 'Ukraine', NO: 'Norway', UK: 'the United Kingdom', GB: 'the United Kingdom' }"],
    ["vale ? 'Sellist koodi ei ole' : `${liik} tähendab: ${kes}`", "vale ? 'There is no such code' : `${liik} means ${kes}`"],
    ["'Munakood algab numbriga 0, 1, 2 või 3. Edasi tulevad riigi kaks tähte ja tootja number. Vaata muna pealt uuesti.' : `${kuidas}${teada ? ` Muna on ${RIIK[r]}.` : ''} Eesti farmides on selliseid kanakohti ${KOHTI[liik]} sajast (${D.kuni}).`", "'An egg code starts with 0, 1, 2 or 3. Then come the two letters of the country and the number of the producer. Look at the egg again.' : `${kuidas}${teada ? ` The egg is from ${RIIK[r]}.` : ''} On Estonian farms ${KOHTI[liik]} of every 100 hen places are like this (${D.kuni}).`"],
    ["`Muna, millel on kood ${vale ? kood : `${liik}${r || 'EE'}`}, ja sada kana. ${", "`An egg with the code ${vale ? kood : `${liik}${r || 'EE'}`}, and a hundred hens. ${"],
    ["`${nf(m1)} muna`", "`${nf(m1)} eggs`"], ["`${nf(m0)} muna`", "`${nf(m0)} eggs`"], ["`${nf(D.soob[1])} muna`", "`${nf(D.soob[1])} eggs`"],
  ],
  [AVA + 'mesilased/leht.js']: [
    ["'ei ole mesilaid' : n < 3 ? 'on alla 3 mesila' : `on umbes ${nf(n)} mesilat`", "'no apiaries' : n < 3 ? 'fewer than 3 apiaries' : `about ${nf(n)} apiaries`"], ["`${kohanimi()}: kuni ${raadius}\\u00a0km kaugusel ${mitu}`", "`${kohanimi()}: ${mitu} within ${raadius}\\u00a0km`"],
    ["`Mesila on koht, kus tarud seisavad. Eestis on neid registris ${nf(D.kokku)}. ${siin.naide ? 'Siin on näiteks Tartu. ' : ''}Puuduta kaarti ja vali oma koht.`", "`An apiary is a place where beehives stand. The Estonian register lists ${nf(D.kokku)} of them. ${siin.naide ? 'Tartu is shown as an example. ' : ''}Tap the map and choose your own place.`"], ["`${nf(kokku)} tonni`", "`${nf(kokku)} tonnes`"],
  ],
  [AVA + 'talud/leht.js']: [
    ["['5–9 hektarit',", "['5–9 hectares',"], ["['10–19 hektarit',", "['10–19 hectares',"], ["['20–49 hektarit',", "['20–49 hectares',"], ["['50–99 hektarit',", "['50–99 hectares',"],
    ["`${sajast} hektarit sajast ${nr < AA.length - 1 ? 'oli' : 'on'} suurte tootjate käes`", "`Large producers ${nr < AA.length - 1 ? 'held' : 'hold'} ${sajast} of every 100 hectares`"],
    ["`Tootja on siin nii talu kui ka ettevõte. ${y}.\\u00a0aastal oli suuri, vähemalt 100 hektariga tootjaid ${nf(Q[4][0])}. Vähemalt 5 hektariga tootjaid oli kokku ${nr ? `${kokku}, ${y0}.\\u00a0aastal ${nf(summa(T[y0][0], 0))}` : kokku}.`", "`Producers here are both family farms and companies. In ${y} there were ${nf(Q[4][0])} large producers with at least 100 hectares. Producers with at least 5 hectares numbered ${nr ? `${kokku}, compared with ${nf(summa(T[y0][0], 0))} in ${y0}` : kokku}.`"],
  ],
  [AVA + 'kari/leht.js']: [
    ["{ veis: ['Kõik veised', 'veist'], piim: ['Lüpsilehmad', 'lüpsilehma'] }", "{ veis: ['All cattle', 'cattle'], piim: ['Dairy cows', 'dairy cows'] }"], ["nimi = `${MKN[mk]}l`", "nimi = MKN[mk]"],
    ["`${nimi} on saja inimese kohta ${Math.round(sajale(mk))} ${mida}` : `${nimi} oli ${arv(v)} ${mida}`", "`${nimi} has ${Math.round(sajale(mk))} ${mida} per 100 people` : `${nimi} had ${arv(v)} ${mida}`"],
    ["`${arv(v)} looma ja ${nf(RAHVAS[mk])} inimest ${aasta}.\\u00a0aasta lõpus. ${liik === 'veis' ? 'Veised on lehmad, pullid ja vasikad kokku.' : 'Lüpsilehm on piima andev lehm.'} Puuduta oma maakonda.` : `Nii oli ${aasta}.\\u00a0aasta lõpus. Kogu Eestis oli neid ${arv(kokku)}.`", "`${arv(v)} animals and ${nf(RAHVAS[mk])} people at the end of ${aasta}. ${liik === 'veis' ? 'Cattle are cows, bulls and calves together.' : 'A dairy cow is a cow that gives milk.'} Tap your county.` : `This was at the end of ${aasta}. All of Estonia had ${arv(kokku)}.`"],
    ["valik('l', Object.entries(LIIK).map(([k, q]) => [k, q[0]]), liik, 'Loomad')", "valik('l', Object.entries(LIIK).map(([k, q]) => [k, q[0]]), liik, 'Animals')"], ["<h2>Maakonnad, ${aasta}. aasta lõpp</h2>", "<h2>Counties, end of ${aasta}</h2>"], ["<h2>Saja inimese kohta, ${aasta}</h2>", "<h2>Per 100 people, ${aasta}</h2>"], 
  ],
  // Uued lehed: koola
  [AVA + 'murded/leht.js']: [
  [
   "['Sipelgas', 'sipelga', 'Sipelgas oli Lõuna\\u2011Eestis kusikuklane, Saaremaal siplane', 'Narblane, raudlane ja rusklane olid ainult teatud sipelgad, näiteks väikesed punased.']",
   "['Ant', 'ant', 'An ant was kusikuklane in southern Estonia and siplane on Saaremaa', 'Narblane, raudlane and rusklane meant only certain ants, such as small red ones.']"
  ],
  [
   "['Kartul', 'kartuli', 'Kartul oli saartel tuhlis, Kagu\\u2011Eestis kartohk', 'Lõuna-Eestis öeldi ubin nii õuna kui ka kartuli kohta. Sõnastik ei näita, kus kumba, seepärast seda sõna kaardil ei ole.']",
   "['Potato', 'potato', 'A potato was tuhlis on the islands and kartohk in the south-east', 'In southern Estonia ubin meant both an apple and a potato. The dictionary does not show which one was meant where, so the word is not on the map.']"
  ],
  [
   "['Lepatriinu', 'lepatriinu', 'Lepatriinu oli Lõuna\\u2011Eestis käokirjas, Hiiumaal lambrine', 'Osa sõnu tähendas mitut asja: lepalind oli enamasti lind ja lambrine lambakarjane. Selliseid sõnu näitame ainult seal, kus need olid kindlalt lepatriinu.']",
   "['Ladybird', 'ladybird', 'A ladybird was käokirjas in southern Estonia and lambrine on Hiiumaa', 'Some words had several meanings: lepalind was mostly a bird and lambrine a shepherd. We show such words only where they certainly meant a ladybird.']"
  ],
  [
   "['Vikerkaar', 'vikerkaare', 'Vikerkaar oli Võrumaal vikakaar, Hiiumaal vesikaar']",
   "['Rainbow', 'rainbow', 'A rainbow was vikakaar in Võrumaa and vesikaar on Hiiumaa']"
  ],
  [
   "['Nahkhiir', 'nahkhiire', 'Nahkhiir oli Saaremaal nahklapp, Hiiumaal nahknäär']",
   "['Bat', 'bat', 'A bat was nahklapp on Saaremaa and nahknäär on Hiiumaa']"
  ],
  [
   "'muud sõnad'",
   "'other words'"
  ],
  [
   "`${S.slice(0, -1).join(', ')} ja ${S.at(-1)}`",
   "`${S.slice(0, -1).join(', ')} and ${S.at(-1)}`"
  ],
  [
   "n === 'Setumaa' ? 'Setumaal' : `${n} kihelkonnas`",
   "n === 'Setumaa' ? 'In Setumaa' : `In ${n} parish`"
  ],
  [
   "n === 'Setumaa' ? 'Setumaalt' : `${n} kihelkonnast`",
   "n === 'Setumaa' ? 'Setumaa' : `${n} parish`"
  ],
  [
   "n === 'Setumaa' ? n : `${n} kihelkond`",
   "n === 'Setumaa' ? n : `${n} parish`"
  ],
  [
   "`${kust(k.n)} ei ole ${om} kohta teadet`",
   "`No old word for “${om}” is recorded in ${kust(k.n)}`"
  ],
  [
   "'Allpool on teised sõnad, mis siit on kirjas. Võid puudutada ka naaberkihelkonda.'",
   "'Other words recorded here are below. You can also tap a neighbouring parish.'"
  ],
  [
   "`${kus(k.n)} öeldi ka vanasti „${A[0][0]}”` : `${kus(k.n)} öeldi ${om} kohta ${loend(S.slice(0, 3).map(j => `„${A[j][0]}”`))}`",
   "`${kus(k.n)} the old word for “${om}” was the same as today: “${A[0][0]}”` : `${kus(k.n)} ${/^a/.test(om) ? 'an' : 'a'} ${om} was called ${loend(S.slice(0, 3).map(j => `“${A[j][0]}”`))}`"
  ],
  [
   "'Sinu koht jääb umbkaudu sellesse kihelkonda. '",
   "'Your place is roughly in this parish. '"
  ],
  [
   "`Kirjas on ka ${",
   "`Also recorded: ${"
  ],
  [
   "'Mujalt seda sõna kirjas ei ole.'",
   "'The word is not recorded anywhere else.'"
  ],
  [
   "`${uks ? 'Sama sõna' : 'Samu sõnu'} öeldi veel ${veel} kihelkonnas, need on kaardil värvilised.`",
   "`${uks ? 'The same word was' : 'The same words were'} used in ${veel} more ${veel === 1 ? 'parish' : 'parishes'}, coloured on the map.`"
  ],
  [
   "`Haruldasi sõnu on kirjas ${A[sona][1].length} kihelkonnast` : `„${A[sona][0]}” on kirjas ${A[sona][1].length} kihelkonnast`",
   "`Rare words are recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}` : `“${A[sona][0]}” is recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}`"
  ],
  [
   "`Nii öeldi ${om} kohta. Kõik sõnad saad tagasi, kui vajutad sama rida uuesti.`",
   "`This is what people called ${/^a/.test(om) ? 'an' : 'a'} ${om}. Press the same row again to see all the words.`"
  ],
  [
   "`Puuduta kaardil oma kanti ja näed, kuidas seal öeldi. Sõnastikes on ${om} jaoks vähemalt ${n} sõna.`",
   "`Tap your area on the map to see what people said there. The dictionaries have at least ${n} words for “${om}”; the standard Estonian word is ${asi}.`"
  ],
  [
   "${kus(k.n)} öeldi</h2>",
   "${kus(k.n)} people said</h2>"
  ],
  [
   "'teadet ei ole'}</b>",
   "'no record'}</b>"
  ],
  [
   "tagasiNool('Kogu Eesti')",
   "tagasiNool('All of Estonia')"
  ],
  [
   "Vali sõna",
   "Choose a word"
  ],
  [
   "Mitmes kihelkonnas mida öeldi",
   "How many parishes used each word"
  ],
  [
   "`Muud sõnad: ${",
   "`Other words: ${"
  ],
  [
   "`Eesti kaart kihelkondade kaupa, ${",
   "`Map of Estonia by parish, ${"
  ],
  [
   "A[S[0]][0] : 'teadet ei ole'",
   "A[S[0]][0] : 'no record'"
  ]
 ],
  [AVA + 'eurovisioon/leht.js']: [
  [
   "const RIIK = { AL: 'Albaania', AM: 'Armeenia', AU: 'Austraalia', AT: 'Austria', AZ: 'Aserbaidžaan', BY: 'Valgevene', BE: 'Belgia', BA: 'Bosnia ja Hertsegoviina', BG: 'Bulgaaria', HR: 'Horvaatia', CY: 'Küpros', CZ: 'Tšehhi', DK: 'Taani', FI: 'Soome', FR: 'Prantsusmaa', GE: 'Gruusia', DE: 'Saksamaa', EL: 'Kreeka', HU: 'Ungari', IS: 'Island', IE: 'Iirimaa', IL: 'Iisrael', IT: 'Itaalia', LV: 'Läti', LT: 'Leedu', LU: 'Luksemburg', MK: 'Põhja-Makedoonia', MT: 'Malta', MD: 'Moldova', ME: 'Montenegro', NL: 'Holland', NO: 'Norra', PL: 'Poola', PT: 'Portugal', XX: 'Muu maailm', RO: 'Rumeenia', RU: 'Venemaa', SM: 'San Marino', RS: 'Serbia', SK: 'Slovakkia', SI: 'Sloveenia', ES: 'Hispaania', SE: 'Rootsi', CH: 'Šveits', TR: 'Türgi', UA: 'Ukraina', UK: 'Suurbritannia' };",
   "const RIIK = { AL: 'Albania', AM: 'Armenia', AU: 'Australia', AT: 'Austria', AZ: 'Azerbaijan', BY: 'Belarus', BE: 'Belgium', BA: 'Bosnia and Herzegovina', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', FI: 'Finland', FR: 'France', GE: 'Georgia', DE: 'Germany', EL: 'Greece', HU: 'Hungary', IS: 'Iceland', IE: 'Ireland', IL: 'Israel', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MK: 'North Macedonia', MT: 'Malta', MD: 'Moldova', ME: 'Montenegro', NL: 'Netherlands', NO: 'Norway', PL: 'Poland', PT: 'Portugal', XX: 'Rest of the World', RO: 'Romania', RU: 'Russia', SM: 'San Marino', RS: 'Serbia', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden', CH: 'Switzerland', TR: 'Turkey', UA: 'Ukraine', UK: 'United Kingdom' };"
  ],
  [
   "${v === 1 ? 'punkt' : 'punkti'}",
   "${v === 1 ? 'point' : 'points'}"
  ],
  [
   "map(r => RIIK[r[0]])",
   "map(r => RIIK[r[0]].replace(/^(?=Neth|United|Rest)/, 'the '))"
  ],
  [
   "`${esi.length} riiki`",
   "`${esi.length} countries`"
  ],
  [
   "} ja ${esi.at(-1)}`",
   "} and ${esi.at(-1)}`"
  ],
  [
   "`igaüks ${mx}`",
   "`${mx} each`"
  ],
  [
   "`${y}. aastal ${mitu ? 'andsid' : 'andis'} Eestile kõige rohkem punkte ${kes}: ${arv}` : `Eestile on kõige rohkem punkte andnud ${kes}: ${arv}`",
   "`In ${y}, Estonia got the most points from ${kes}: ${arv}` : `Estonia has received the most points from ${kes}: ${arv}`"
  ],
  [
   "`${y}. aastal ${mitu ? 'said' : 'sai'} Eestilt kõige rohkem punkte ${kes}: ${arv}` : `Eestilt on kõige rohkem punkte saanud ${kes}: ${arv}`",
   "`In ${y}, Estonia gave the most points to ${kes}: ${arv}` : `Estonia has given the most points to ${kes}: ${arv}`"
  ],
  [
   "`${y}. aasta finaalis sai Eesti kokku ${punkti(su)}.` : `Kõik ${A.length} finaali, kus Eesti aastatel ${A[0]}–${A.at(-1)} laulis. Kokku sai Eesti ${punkti(su)}.`",
   "`Estonia got ${punkti(su)} in total in the ${y} final.` : `All ${A.length} finals in which Estonia sang, ${A[0]}–${A.at(-1)}. Estonia got ${punkti(su)} in total.`"
  ],
  [
   "`Nii jagas Eesti punkte ${y}. aasta finaalis.` : `Kõik ${A.length} finaali aastatel ${A[0]}–${A.at(-1)}, kus Eesti punkte andis, ka siis, kui Eesti ise finaalis ei laulnud.`",
   "`How Estonia shared out its points in the ${y} final.` : `All ${A.length} finals in which Estonia gave points, ${A[0]}–${A.at(-1)}, including those in which Estonia did not sing.`"
  ],
  [
   "<h2>${n}: ${T.length} finaali, kus Eesti laulis</h2>",
   "<h2>${n}: the ${T.length} finals in which Estonia sang</h2>"
  ],
  [
   "`${n} andis Eestile`",
   "`${n} gave Estonia`"
  ],
  [
   "'Eesti andis samades finaalides'",
   "'Estonia gave in the same finals'"
  ],
  [
   "<h2>Kõik ${B.length} finaali, kus Eesti punkte jagas</h2>",
   "<h2>All ${B.length} finals in which Estonia gave points</h2>"
  ],
  [
   "`${n} sai Eestilt`",
   "`${n} got from Estonia`"
  ],
  [
   "[['to', 'Eestile'], ['by', 'Eestilt']], suund, 'Kelle punktid'",
   "[['to', 'To Estonia'], ['by', 'From Estonia']], suund, 'Whose points'"
  ],
  [
   "${to ? 'Kes andis Eestile' : 'Kellele Eesti andis'}, ${y || 'kõik aastad'}",
   "${to ? 'Who gave to Estonia' : 'Who Estonia gave to'}, ${y || 'all years'}"
  ],
  [
   "Vajuta riigile ja näed, kui palju punkte on Eesti ja see riik teineteisele andnud.",
   "Press a country to see how many points it and Estonia have given each other."
  ],
  [
   "Euroopa kaart, riikide peal on punktid.",
   "Map of Europe with points on the countries."
  ],
  [
   "nimi: 'Aasta', tekst: v => v ? `${A[v - 1]}` : 'kõik aastad', margid: [[0, 'kõik']",
   "nimi: 'Year', tekst: v => v ? `${A[v - 1]}` : 'all years', margid: [[0, 'all']"
  ],
  [
   "silt('Eesti', ex",
   "silt('Estonia', ex"
  ],
  [
   "laius('Eesti', ek",
   "laius('Estonia', ek"
  ]
 ],
  [AVA + 'trenn/leht.js']: [
  [
   "  'Kulturism ja fitness': ['jõusaal', 'saal', '#343b5e', 'käiakse|jõusaalis']",
   "  'Kulturism ja fitness': ['gym', 'saal', '#343b5e']"
  ],
  [
   "  'Jalgpall': ['jalg­pall', 'jalg', '#3f7f58', 'mängitakse|jalgpalli']",
   "  'Jalgpall': ['foot­ball', 'jalg', '#3f7f58']"
  ],
  [
   "  'Ujumine': ['ujumine', 'ujula', '#2f7fb0', 'käiakse|ujumas']",
   "  'Ujumine': ['swim­ming', 'ujula', '#2f7fb0']"
  ],
  [
   "  'Aeroobika ja rühmatreeningud': ['rühma­treening', 'ryhm', '#6b5795', 'käiakse|rühmatreeningus']",
   "  'Aeroobika ja rühmatreeningud': ['group classes', 'ryhm', '#6b5795']"
  ],
  [
   "  'Kergejõustik': ['kerge­jõustik', 'rada', '#b1583f']",
   "  'Kergejõustik': ['ath­letics', 'rada', '#b1583f']"
  ],
  [
   "  'Korvpall': ['korv­pall', 'korv', '#b98049']",
   "  'Korvpall': ['basket­ball', 'korv', '#b98049']"
  ],
  [
   "  'Võrkpall': ['võrk­pall', 'vork', '#2f6d85']",
   "  'Võrkpall': ['volley­ball', 'vork', '#2f6d85']"
  ],
  [
   "  'Muud sportlikud tantsud': ['muu tants', 'tants', '#8a4f86']",
   "  'Muud sportlikud tantsud': ['other dance', 'tants', '#8a4f86']"
  ],
  [
   "  'Harrastusvõimlemine': ['harrastus­võimlemine', 'vahvel', '#4f8a9c']",
   "  'Harrastusvõimlemine': ['leisure gym­nastics', 'vahvel', '#4f8a9c']"
  ],
  [
   "  'Sulgpall': ['sulg­pall', 'sulg', '#33755f']",
   "  'Sulgpall': ['bad­minton', 'sulg', '#33755f']"
  ],
  [
   "  'Ilu- ja rühmvõimlemine': ['ilu­võimlemine', 'lint', '#7c86c4']",
   "  'Ilu- ja rühmvõimlemine': ['rhythmic gym­nastics', 'lint', '#7c86c4']"
  ],
  [
   "  'Võistlustants': ['võistlus­tants', 'tants', '#a8803f']",
   "  'Võistlustants': ['competitive dance', 'tants', '#a8803f']"
  ],
  [
   "  'Male': ['male', 'male', '#7a6250']",
   "  'Male': ['chess', 'male', '#7a6250']"
  ],
  [
   "  'Orienteerumisjooks': ['orien­teerumine', 'kaart', '#cf9f55']",
   "  'Orienteerumisjooks': ['orien­teering', 'kaart', '#cf9f55']"
  ],
  [
   "  'Murdmaasuusatamine': ['suusa­tamine', 'suusk', '#c3d0e6']",
   "  'Murdmaasuusatamine': ['skiing', 'suusk', '#c3d0e6']"
  ],
  [
   "  'Maastikusõit': ['maastiku­ratas', 'tee', '#5b7a4c']",
   "  'Maastikusõit': ['mountain biking', 'tee', '#5b7a4c']"
  ],
  [
   "  'Kiiljahipurjetamine': ['purje­tamine', 'meri', '#2c6796']",
   "  'Kiiljahipurjetamine': ['sailing', 'meri', '#2c6796']"
  ],
  [
   "  'Praktikal laskmine': ['praktiline laskmine', 'lask', '#555c78']",
   "  'Praktikal laskmine': ['practical shooting', 'lask', '#555c78']"
  ],
  [
   "  'Laskmine': ['laskmine', 'lask', '#4d5a70']",
   "  'Laskmine': ['shooting', 'lask', '#4d5a70']"
  ],
  [
   "  'Muay Thai': ['tai poks', 'ring', '#3f4d86']",
   "  'Muay Thai': ['Thai boxing', 'ring', '#3f4d86']"
  ],
  [
   "  'Jäähoki': ['jäähoki', 'jaa', '#bcd3e6']",
   "  'Jäähoki': ['ice hockey', 'jaa', '#bcd3e6']"
  ],
  [
   "  'Vesiaeroobika': ['vesi­aeroobika', 'meri', '#3a92a8']",
   "  'Vesiaeroobika': ['water aerobics', 'meri', '#3a92a8']"
  ],
  [
   "  'Akrobaatiline võimlemine': ['akro­baatika', 'vahvel', '#5570b8']",
   "  'Akrobaatiline võimlemine': ['acro­batics', 'vahvel', '#5570b8']"
  ],
  [
   "  'Käsipall': ['käsi­pall', 'kasi', '#c39a4c']",
   "  'Käsipall': ['hand­ball', 'kasi', '#c39a4c']"
  ],
  [
   "  'Kreeka-Rooma maadlus': ['maadlus', 'matt', '#b98a3a']",
   "  'Kreeka-Rooma maadlus': ['wrestling', 'matt', '#b98a3a']"
  ],
  [
   "  'Maanteesõit': ['maantee­ratas', 'tee', '#56774f']",
   "  'Maanteesõit': ['road cycling', 'tee', '#56774f']"
  ],
  [
   "  'Tervisejooks ja -kõnd': ['tervise­jooks', 'tee', '#4d7d58']",
   "  'Tervisejooks ja -kõnd': ['running, walking', 'tee', '#4d7d58']"
  ],
  [
   "  'Iluuisutamine': ['ilu­uisutamine', 'jaa', '#c5d8ea']",
   "  'Iluuisutamine': ['figure skating', 'jaa', '#c5d8ea']"
  ],
  [
   "{ k: ['Kõik', 'treenijat'], n: ['Lapsed ja noored', 'kuni 19-aastast treenijat'], t: ['Täiskasvanud', 'täiskasvanud treenijat'], N: ['Naised', 'naist ja tüdrukut'], M: ['Mehed', 'meest ja poissi'] }",
   "{ k: ['Everyone', 'participants'], n: ['Children and young people', 'participants aged 19 or under'], t: ['Adults', 'adult participants'], N: ['Women', 'women and girls'], M: ['Men', 'men and boys'] }"
  ],
  [
   "`${kes}: ${nf(n)} treenijat` : `${ryhm === 'k' ? 'Kõige rohkem' : `${rn}: kõige rohkem`} ${lause ? `${lause[0]} ${lause[1]}` : yl}, ${nf(n)} treenijat`",
   "`${kes}: ${nf(n)} participants` : `${suur} is the most popular${ryhm === 'k' ? '' : ` among ${rn.toLowerCase()}`}: ${nf(n)} participants`"
  ],
  [
   "`${aasta}. aasta lõpus oli spordiklubides ja spordikoolides ${nf(J.kokku[ryhm][j])} ${keda}. Kes käib mitmes klubis, on arvus mitu korda. Üks kuju on ${KUJU} treenijat.`",
   "`At the end of ${aasta}, sports clubs and sports schools had ${nf(J.kokku[ryhm][j])} ${keda}. Anyone who trains at several clubs is counted several times. One figure is ${KUJU} participants.`"
  ],
  [
   "[['Lapsed ja noored, kuni 19-aastased', osa(R.n[j])], ['Täiskasvanud', osa(R.t[j])], ['Naised', osa(R.N[j])], ['Mehed', osa(R.M[j])]]",
   "[['Children and young people, 19 or under', osa(R.n[j])], ['Adults', osa(R.t[j])], ['Women', osa(R.N[j])], ['Men', osa(R.M[j])]]"
  ],
  [
   "[`${A0}. aastal`, v0 ? `${nf(v0)} treenijat` : 'andmeid ei ole']",
   "[`In ${A0}`, v0 ? `${nf(v0)} participants` : 'no data']"
  ],
  [
   "'Kes treenib'",
   "'Who trains'"
  ],
  [
   "${ryhm === 'k' ? 'Suurimad alad' : `${rn}: suurimad alad`}",
   "${ryhm === 'k' ? 'Largest sports' : `${rn}: largest sports`}"
  ],
  [
   "Vajuta väljakule või reale ja näed üht ala eraldi.",
   "Press a court or a row to see one sport on its own."
  ],
  [
   "Spordiväljakud, suurem väljak tähendab rohkem treenijaid.",
   "Sports grounds: a larger one means more participants."
  ]
 ],
  [AVA + 'keeled/leht.js']: [
  [
   "{ ENG: ['inglise', 'Hello!', '#7fb2ec'], RUS: ['vene', 'Привет!', '#f0a068'], GER: ['saksa', 'Hallo!', '#e9c46a'], FRE: ['prantsuse', 'Salut!', '#b58be0'], SPA: ['hispaania', '¡Hola!', '#e07a94'], FIN: ['soome', 'Moi!', '#63b7a4'], SWE: ['rootsi', 'Hej!', '#a7c66b'] }",
   "{ ENG: ['English', 'Hello!', '#7fb2ec'], RUS: ['Russian', 'Привет!', '#f0a068'], GER: ['German', 'Hallo!', '#e9c46a'], FRE: ['French', 'Salut!', '#b58be0'], SPA: ['Spanish', '¡Hola!', '#e07a94'], FIN: ['Finnish', 'Moi!', '#63b7a4'], SWE: ['Swedish', 'Hej!', '#a7c66b'] }"
  ],
  [
   "{ EE: ['Eesti', 'Eesti'], LV: ['Läti', 'Läti'], LT: ['Leedu', 'Leedu'], FI: ['Soome', 'Soome'], SE: ['Rootsi', 'Rootsi'], EU27_2020: ['Euroopa Liit', 'Euroopa Liidu'] }",
   "{ EE: ['Estonia', 'Estonia'], LV: ['Latvia', 'Latvia'], LT: ['Lithuania', 'Lithuania'], FI: ['Finland', 'Finland'], SE: ['Sweden', 'Sweden'], EU27_2020: ['European Union', 'the European Union'] }"
  ],
  [
   "v < 1 ? 'alla 1 õpilase' : Math.round(v) === 1 ? '1 õpilane' : `${Math.round(v)} õpilast`",
   "v < 1 ? 'Fewer than 1 student in 100 learns' : Math.round(v) === 1 ? '1 student in 100 learns' : `${Math.round(v)} students in 100 learn`"
  ],
  [
   "`${suur(KEEL[keel][0])} keelt õpib ${opilast(on[1])} sajast` : `${suur(KEEL[a[0]][0])} keelt õpib ${Math.round(a[1])} ja ${KEEL[b[0]][0]} keelt ${opilast(b[1])} sajast`",
   "`${opilast(on[1])} ${KEEL[keel][0]}` : `${opilast(a[1])} ${KEEL[a[0]][0]} and ${b[1] < 1 ? 'fewer than 1 learns' : Math.round(b[1]) === 1 ? '1 learns' : `${Math.round(b[1])} learn`} ${KEEL[b[0]][0]}`"
  ],
  [
   "`${MAA[maa][1]} põhikoolide ${maa === 'EE' ? '7.–9. klass' : 'vanemad klassid'}, ${oppeaasta(y)}. õppeaasta.${vana ? ' Uuemat arvu selle piirkonna kohta veel ei ole.' : ''}${on && v0 !== null && y > A0 ? ` ${oppeaasta(A0)}. õppeaastal oli neid ${v0 < 1 ? 'alla ühe' : Math.round(v0)} sajast.` : ''}`",
   "`${maa === 'EE' ? 'Years 7–9' : 'Lower secondary school'} in ${MAA[maa][1]}, school year ${oppeaasta(y)}.${vana ? ' There is no newer figure for this region yet.' : ''}${on && v0 !== null && y > A0 ? ` In ${oppeaasta(A0)} it was ${v0 < 1 ? 'fewer than 1' : Math.round(v0)} in 100.` : ''}`"
  ],
  [
   "'Rootsi keel on Soome teine riigikeel.'",
   "'Swedish is the second official language of Finland.'"
  ],
  [
   "'Soome keele õppijaid rootsikeelsetes koolides siin ei ole.'",
   "'Students who learn Finnish in Swedish-language schools are not included.'"
  ],
  [
   "'Eesti keelt teise keelena siin ei ole.'",
   "'Estonian as a second language is not included.'"
  ],
  [
   "`Eurostat märgib, et alates ${oppeaasta(M[0])}. õppeaastast on ${MAA[maa][1]} õpilasi loetud teistmoodi kui varem. Võrdle neid arve varasemaga ettevaatlikult.`",
   "`Eurostat notes that since ${oppeaasta(M[0])} students in ${MAA[maa][1]} have been counted differently than before. Compare these figures with earlier ones with care.`"
  ],
  [
   "maa, 'Riik')",
   "maa, 'Country')"
  ],
  [
   "<h2>Mitu õpilast sajast õpib?</h2>",
   "<h2>How many students in 100 learn it?</h2>"
  ],
  [
   "</em>${KEEL[k][0]} keel`",
   "</em>${KEEL[k][0]}`"
  ],
  [
   "Vajuta jutumullile või reale ja näed üht keelt eraldi.",
   "Press a speech bubble or a row to see one language on its own."
  ],
  [
   "`Jutumullid eri keeltes. ${S.map(([k, v]) => `${suur(KEEL[k][0])} keel: ${arv(v)}`)",
   "`Speech bubbles in different languages. ${S.map(([k, v]) => `${KEEL[k][0]}: ${arv(v)}`)"
  ],
  [
   "nimi: 'Õppeaasta'",
   "nimi: 'School year'"
  ]
 ],
  [AVA + 'riigieksam/leht.js']: [
  [
   "{ l: ['Lai matemaatika', 'Laia matemaatika eksamil'], k: ['Kitsas matemaatika', 'Kitsa matemaatika eksamil'], e: ['Eesti keel', 'Eesti keele eksamil'], t: ['Eesti keel teise keelena', 'Eesti keele teise keelena eksamil'] }",
   "{ l: ['Advanced maths', 'advanced maths'], k: ['Standard maths', 'standard maths'], e: ['Estonian', 'Estonian'], t: ['Estonian as a second language', 'Estonian as a second language'] }"
  ],
  [
   "${p === 1 ? 'punkt' : 'punkti'}",
   "${p === 1 ? 'point' : 'points'}"
  ],
  [
   "${n === 1 ? 'õpilane' : 'õpilast'}",
   "${n === 1 ? 'student' : 'students'}"
  ],
  [
   "`${AINE[aine][1]} ${alla === 0 ? `ei saanud keegi alla ${Math.max(1, punkte)} punkti` : `sai alla ${punkte} punkti ${alla < .5 ? 'vähem kui 1 õpilane' : alla > 99.5 ? 'üle 99 õpilase' : opilast(q)} sajast`}`",
   "`${punkti(punkte)} in ${AINE[aine][1]}: ${alla === 0 ? 'nobody scored lower' : `${alla < .5 ? 'fewer than 1 student' : alla > 99.5 ? 'more than 99 students' : opilast(q)} in 100 scored lower`}`"
  ],
  [
   "`${J.aasta}. aasta eksam. Loetud on kõik ${nf(n)} eksamitegijat. Lohista ja vaata, mitu õpilast jäi sinu tulemusest allapoole.`",
   "`The ${J.aasta} exam, with all ${nf(n)} people who took it. Drag to see how many students scored lower than you.`"
  ],
  [
   "aine, 'Eksam')",
   "aine, 'Exam')"
  ],
  [
   "<h2>${J.aasta}. aasta eksam</h2>",
   "<h2>The ${J.aasta} exam</h2>"
  ],
  [
   "`Täpselt ${punkti(punkte)} sai`",
   "`Scored exactly ${punkti(punkte)}`"
  ],
  [
   "'Pooled said vähemalt'",
   "'Half scored at least'"
  ],
  [
   "'Täpselt 100 punkti sai'",
   "'Scored exactly 100 points'"
  ],
  [
   "'Alla 20 punkti sai'",
   "'Scored below 20 points'"
  ],
  [
   "<h2>Keskmine tulemus</h2>",
   "<h2>Average score</h2>"
  ],
  [
   "`${J.algus + i}. aastal${J.algus + i === J.esialgne ? ', esialgne' : ''}`, `${nf(v, 1)} punkti`",
   "`In ${J.algus + i}${J.algus + i === J.esialgne ? ', preliminary' : ''}`, `${nf(v, 1)} points`"
  ],
  [
   "${J.algus + K.length - 1}. aastal oli keskmine tulemus ${Math.abs(d) < 1 ? 'eelmise aastaga peaaegu sama' : `eelmisest aastast ${nf(Math.abs(d), 1)} punkti ${d > 0 ? 'kõrgem' : 'madalam'}`}.",
   "In ${J.algus + K.length - 1}, the average score was ${Math.abs(d) < 1 ? 'almost the same as the year before' : `${nf(Math.abs(d), 1)} points ${d > 0 ? 'higher' : 'lower'} than the year before`}."
  ],
  [
   "Trepp saja õpilasega, kõrgemal astmel on parem tulemus.",
   "Stairs with a hundred students; a higher step means a better score."
  ],
  [
   "nimi: 'Tulemus punktides'",
   "nimi: 'Score in points'"
  ]
 ],
  // Uued lehed: koolb
  [AVA + 'koolid/leht.js']: [
    ["SAMAS = 'samas kohas'", "SAMAS = 'same place'"],
    ["`${n} ${n === 1 ? 'kool' : 'kooli'}`", "`${n} ${n === 1 ? 'school' : 'schools'}`"],
    ["`Lähim kool on ${k.n}`", "`The nearest school is ${k.n}`"],
    ["`${kui(d) === SAMAS ? 'See kool on samas kohas' : `${vm(d)} linnulennult`}. Valitud koht: ${siin.t}.`", "`${kui(d) === SAMAS ? 'This school is right here' : `${vm(d)} as the crow flies`}. Chosen place: ${siin.t}.`"],
    ["`Eestis on ${koole(n)}, ${SUURIM[0]}. aastal oli ${SUURIM[1]}` : `${y}. aastal oli Eestis ${koole(n)}`", "`Estonia has ${koole(n)}; in ${SUURIM[0]} it had ${SUURIM[1]}` : `In ${y} Estonia had ${koole(n)}`"],
    ["'Teised on suletud või teise kooliga liidetud. Kaardil on ainult praegused koolid, vajuta kaardile ja näed lähimaid.'", "'The others have closed or been merged with another school. The map shows only today’s schools; tap it to see the nearest ones.'"],
    ["`${n === nn ? 'Sama palju' : n > nn ? `${n - nn} rohkem` : `${nn - n} vähem`} kui ${A1}. aastal. Kaardil on ainult praegused koolid.`", "`${n === nn ? 'As many as' : n > nn ? `${n - nn} more than` : `${nn - n} fewer than`} in ${A1}. The map shows only today’s schools.`"],
    ["<h2>Lähimad koolid sellele kohale</h2>", "<h2>Schools nearest to this place</h2>"],
    ["Kaugus on linnulennult, meie arvutus.", "Distance as the crow flies, our own calculation."],
    ["Sinu asukoht on umbkaudne, eksimus kuni ${vm(siin.umbes)}.", "Your location is approximate, accurate to within ${vm(siin.umbes)}."],
    ["<h2>Kus vähenes koolide arv kõige rohkem, ${J.mkalgus}–${A1}</h2>", "<h2>Where the number of schools fell most, ${J.mkalgus}–${A1}</h2>"],
    ["<h2>Pikem lugu</h2>", "<h2>The longer story</h2>"],
    ["`${y}. aastal koole`", "`Schools in ${y}`"],
    ["<h2>Kõige vähem õpilasi, ${J.opilased}</h2>", "<h2>Fewest pupils, ${J.opilased}</h2>"],
    ["`${n} õpilast`", "`${n} pupils`"],
    ["Koolide arv on ${A1}. aasta sügise kohta, koolide aadressid on ${kp(K.seis)} seisuga.", "The number of schools is for autumn ${A1}, the school addresses are as of ${kp(K.seis)}."],
    ["`Eesti kaart praeguste koolidega ja majade rida ${R[0][0]}–${A1}. ${$('pealkiri').textContent}.`", "`Map of Estonia with today’s schools and a row of houses for ${R[0][0]}–${A1}. ${$('pealkiri').textContent}.`"],
    ["Laen koole …", "Loading schools …"],
  ],
  [AVA + 'laulupeod/leht.js']: [
    ["`${y}. aastal esines ${nf(n)} inimest${kah ? ', kui arv õige on' : ''}`", "`${nf(n)} people performed in ${y}${kah ? ', if the figure is right' : ''}`"],
    ["`${j + 1}. laulupidu oli ${tartus ? 'Tartus' : 'Tallinnas'}. ${j ? `Esimesel laulupeol ${e[0]}. aastal oli esinejaid ${nf(e[3])}, ${korda < 2 ? 'peaaegu sama palju' : `see on ${nf(korda)} korda vähem`}.` : `Sellest ajast on peetud ${P.length} üldlaulupidu.`}${kah ? ' Laulupeo sihtasutus hoiatab, et selle aasta arv võib olla propaganda pärast liiga suur.' : ''}`", "`Song festival no. ${j + 1} was held in ${tartus ? 'Tartu' : 'Tallinn'}. ${j ? `The first one, in ${e[0]}, had ${nf(e[3])} performers, ${korda < 2 ? 'almost as many' : `${nf(korda)} times fewer`}.` : `${P.length} national song festivals have been held since then, including this one.`}${kah ? ' The song festival foundation warns that this year’s figure may be inflated for propaganda.' : ''}`"],
    ["<h2>Esinejaid igal laulupeol</h2>", "<h2>Performers at every festival</h2>"],
    ["<h2>${y}. aasta laulupidu</h2>", "<h2>The ${y} festival</h2>"],
    ["['Kes esines', `${nf(q)} koori ja orkestrit`], ['Keskmiselt ühes', `${nf(n / q)} inimest`]", "['Who performed', `${nf(q)} choirs and orchestras`], ['Average size', `${nf(n / q)} people`]"],
    ["<h2>Kõige rohkem esinejaid</h2>", "<h2>Most performers</h2>"],
    ["`${l[0]}. aasta`, nf(l[3])", "`${l[0]}`, nf(l[3])"],
    ["Iga kuju pildil on ${KUJU} esinejat. Tuhmid tulbad on ${KAHTLASED.slice(0, -1).map(a => a + '.').join(', ')} ja ${KAHTLASED.at(-1)}. aasta, mille arvud võivad olla liiga suured.", "Each figure in the picture is ${KUJU} performers. The faded bars are ${KAHTLASED.slice(0, -1).join(', ')} and ${KAHTLASED.at(-1)}, whose figures may be too high."],
    ["nimi: 'Esinejaid igal laulupeol'", "nimi: 'Performers at every festival'"],
    ["`${nf(v)} esinejat`", "`${nf(v)} performers`"],
    ["`Laululava kaar, mille all on ${nf(n / KUJU)} kuju. ${$('pealkiri').textContent}.`", "`The arch of the song festival stage with ${nf(n / KUJU)} figures under it. ${$('pealkiri').textContent}.`"],
    ["'arv võib olla liiga suur'", "'the figure may be too high'"],
    ["nimi: 'Laulupidu', tekst: v => `${P[v][0]}. aasta`", "nimi: 'Song festival', tekst: v => `${P[v][0]}`"],
  ],
  [AVA + 'kino/leht.js']: [
    ["TEINE = {}", "TEINE = { 'Avatar 2': 'Avatar: The Way of Water', 'Jääaeg 3': 'Ice Age: Dawn of the Dinosaurs', 'Jääaeg 4': 'Ice Age: Continental Drift', 'Käsilased': 'Minions' }"],
    ["['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember']", "['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']"],
    ["`${+p}. ${KUUD[k - 1]} ${y}`", "`${+p} ${KUUD[k - 1]} ${y}`"],
    ["`${koht1 > 1 ? `${koht1}. koht: ` : ''}${film(e)}, ${nf(e[2])} vaatajat`", "`${koht1 > 1 ? `No. ${koht1}: ` : ''}${film(e)}, ${nf(e[2])} viewers`"],
    ["`${eesti ? 'Eesti filmide edetabel' : 'Kõigi filmide edetabel Eesti kinodes'} 1990. aastatest saadik. Film jõudis kinno ${e[1]}. aastal. Üks koht saalis on 1000 vaatajat, täis on ${nf(e[2] / KOHT)} kohta.`", "`${eesti ? 'The chart of Estonian films' : 'The chart of all films in Estonian cinemas'} since the 1990s. Released in ${e[1]}. One seat in the hall is 1000 viewers, ${nf(e[2] / KOHT)} seats are taken.`"],
    ["[['ee', 'Eesti filmid'], ['koik', 'Kõik filmid']], mis, 'Edetabel'", "[['ee', 'Estonian films'], ['koik', 'All films']], mis, 'Chart'"],
    ["${eesti ? 'Eesti filmid' : 'Kõik filmid'}, vaatajaid", "${eesti ? 'Estonian films' : 'All films'}, viewers"],
    ["Vaatajad on kinopiletite arv, üks inimene võis käia mitu korda. Tabeli seis: ${kuu(eesti ? D.kuni : D.koikseis)}.", "Viewers means cinema tickets; one person may have gone several times. Estonian films are listed under their Estonian titles. Chart as of ${kuu(eesti ? D.kuni : D.koikseis)}."],
    ["<h2>Kinoskäik Eestis, ${D.aasta}</h2>", "<h2>Going to the cinema in Estonia, ${D.aasta}</h2>"],
    ["['Kinos käidi', `${k1(D.kylastusi / 1000)} mln korda`], ['Elaniku kohta', `${k1(D.sajale / 100)} korda`], ['Keskmine pilet', `", "['Cinema visits', `${k1(D.kylastusi / 1000)} million`], ['Per resident', `${k1(D.sajale / 100)} visits`], ['Average ticket', `€"],
    ["maximumFractionDigits: 2 })} €`]", "maximumFractionDigits: 2 })}`]"],
    ["['Eesti filme kinodes', ", "['Estonian films in cinemas', "],
    ["`Kinosaal, kus on 300 kohast täis ${nf(e[2] / KOHT)}. Ekraanil: ${film(e)}.`", "`A cinema hall with ${nf(e[2] / KOHT)} of 300 seats taken. On the screen: ${film(e)}.`"],
    ["silt(`${nf(e[2])} vaatajat, ${e[1]}`", "silt(`${nf(e[2])} viewers, ${e[1]}`"],
    ["nimi: 'Koht edetabelis', tekst: v => `${v}. koht, ", "nimi: 'Place in the chart', tekst: v => `No. ${v}, "],
    ["[[1, '1. koht'], [n / 2, `${n / 2}.`], [n, `${n}.`]]", "[[1, 'No. 1'], [n / 2, `${n / 2}`], [n, `${n}`]]"],
  ],
  [AVA + 'muuseumid/leht.js']: [
    ["`${t} ${t === '1' ? 'külastus' : 'külastust'} elaniku kohta`", "`${t} ${t === '1' ? 'visit' : 'visits'} per resident`"],
    ["`${mitmes === 1 ? 'Kõige rohkem Eestis' : `${mitmes}. koht ${S.length} maakonna seas`}, ${aasta}. aasta. Kogu Eesti keskmine oli ${k1(e[3] / 1000)}. Loetud on kõik külastused, ka turistide ja teiste maakondade omad.`", "`${mitmes === 1 ? 'The most in Estonia' : `No. ${mitmes} of ${S.length} counties`} in ${aasta}. The Estonian average was ${k1(e[3] / 1000)}. All visits are counted, including those by tourists and people from other counties.`"],
    ["<h2>Külastusi elaniku kohta, ${aasta}</h2>", "<h2>Visits per resident, ${aasta}</h2>"],
    ["['Muuseume', q[0]", "['Museums', q[0]"],
    ["['Külastusi', q[2]", "['Visits', q[2]"],
    ["['Esemeid kogudes', q[1]", "['Items in collections', q[1]"],
    ["`${k1(q[1] / 1000)} mln`", "`${k1(q[1] / 1000)} million`"],
    ["`${nf(q[1])} tuhat`", "`${nf(q[1])} thousand`"],
    ["<h2>Kogu Eesti, ${aasta}</h2>${faktid([['Muuseume', nf(e[0])], ['Külastusi', `${k1(e[2] / 1000)} mln`]])}", "<h2>All of Estonia, ${aasta}</h2>${faktid([['Museums', nf(e[0])], ['Visits', `${k1(e[2] / 1000)} million`]])}"],
    ["Külastused elaniku kohta on meie arvutus.", "Visits per resident are our own calculation."],
    ["`Näitusesein, kus iga maakond on raamitud pilt. ${aasta}. aasta, elaniku kohta: ", "`A gallery wall where every county is a framed picture. ${aasta}, visits per resident: "],
    ["let n = NIMED[i], k = k0;", "let n = m ? NIMED[i].replace(/ County$/, '') : NIMED[i], k = k0;"],
  ],
  [AVA + 'raamatukogud/leht.js']: [
    ["['Laenutusi', 'Kõige rohkem laenutusi', 'laenutust elaniku kohta', 'Laenutusi elaniku kohta', ", "['Loans', 'The most loans', 'loans per resident', 'Loans per resident', "],
    ["['Lugejaid', 'Kõige rohkem lugejaid', 'lugejat 100 elaniku kohta', 'Lugejaid 100 elaniku kohta', ", "['Readers', 'The most readers', 'readers per 100 residents', 'Readers per 100 residents', "],
    ["['Teavikuid', 'Kõige rohkem raamatuid ja muid teavikuid', 'teavikut elaniku kohta', 'Teavikuid elaniku kohta', ", "['Items', 'The most books and other items', 'items per resident', 'Items per resident', "],
    ["`${mitmes === 1 ? kysimus : `${mitmes}. koht`} ${R.length} linna ja valla seas, ${y}. aasta. Kogu Eesti keskmine on ${arv(f([0, ...D.eesti]))}. Iga raamat virnas on ${raamatus() > 1 ? viis : yks}.${q[0] === 'Jõhvi vald' ? ' Jõhvi ja Toila vald on nüüd üks vald, nende arvud on siin kokku.' : ''}`", "`${mitmes === 1 ? kysimus : `No. ${mitmes}`} among ${R.length} towns and municipalities, ${y}. The Estonian average is ${arv(f([0, ...D.eesti]))}. Each book in a pile is ${raamatus() > 1 ? viis : yks}.${q[0] === 'Jõhvi vald' ? ' Jõhvi and Toila are now one municipality, their figures are added together here.' : ''}`"],
    ["'Mida kaart näitab'", "'What the map shows'"],
    ["Vali linn või vald, siit või kaardilt<select", "Choose a town or municipality here or on the map<select"],
    ["['Rahvaraamatukogusid', nf(q[1])], ['Lugejaid', nf(q[3])], ['Laenutusi', nf(q[4])], ['Raamatuid ja muid teavikuid', nf(q[2])], ['Elanikke, aasta keskmine', nf(q[5])]", "['Public libraries', nf(q[1])], ['Readers', nf(q[3])], ['Loans', nf(q[4])], ['Books and other items', nf(q[2])], ['Residents, average for the year', nf(q[5])]"],
    ["<h2>${esi}, esikümme</h2>", "<h2>${esi}, top ten</h2>"],
    ["<h2>Rahvaraamatukogud Eestis</h2>", "<h2>Public libraries in Estonia</h2>"],
    ["`${y}. aastal`, nf(n)", "`In ${y}`, nf(n)"],
    ["'üks laenutus elaniku kohta', '5 laenutust elaniku kohta'", "'one loan per resident', '5 loans per resident'"],
    ["'üks lugeja 100 elaniku kohta', '5 lugejat 100 elaniku kohta'", "'one reader per 100 residents', '5 readers per 100 residents'"],
    ["'üks teavik elaniku kohta', '5 teavikut elaniku kohta'", "'one item per resident', '5 items per resident'"],
    ["Teavik on raamat, ajakiri, plaat või muu asi, mida raamatukogu laenutab. Arvud elaniku kohta on meie arvutus.", "An item is a book, magazine, record or anything else a library lends. Figures per resident are our own calculation."],
    ["`Eesti kaart valdade ja linnade kaupa: ${esi.toLowerCase()}, ${y}. aasta. ${$('pealkiri').textContent}.`", "`Map of Estonia by town and municipality: ${esi.toLowerCase()}, ${y}. ${$('pealkiri').textContent}.`"],
  ],
  // LOPP uued
};
