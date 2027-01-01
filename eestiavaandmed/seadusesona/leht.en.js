// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sõnad seaduses: mäng, kus tuleb ära arvata, mis sõna seadus seletab, ja sõnastik seadustes seletatud sõnadest. Sõnastik on failis sonad.json (tooriistad/avaandmed/seadusesonad.py)
/** Mängu küsimused viies tasemes, iga järgmine on raskem: õige sõna, kolm valet, seletus sõna-sõnalt seadusest, seadus, paragrahv. */
const K = [
  [
    ['Street', 'Highway', 'Home zone', 'Square', 'a road in a city, town or small town', 'Building Code', 92],
    ['Parking', 'Stopping', 'Emergency stop', 'Manoeuvre', 'deliberately leaving a vehicle standing for longer than is needed to let passengers in or out or to load goods', 'Road Traffic Act', 2],
    ['Passenger', 'Driver', 'Road user', 'Pedestrian', 'a person who uses a vehicle to travel but does not drive it', 'Road Traffic Act', 2],
    ['Household', 'Family', 'Apartment association', 'Extended family', 'people who live together and share a common home economy', 'Official Statistics Act', 24],
    ['Jet ski', 'Motorboat', 'Windsurf board', 'Rubber dinghy', 'a water jet vehicle without a cockpit, up to 4 metres long, with an inboard engine, steered while sitting, kneeling or standing', 'Maritime Safety Act', 2],
    ['Highway', 'Motorway', 'Street', 'Footpath', 'a road outside cities, towns and small towns for vehicles and pedestrians', 'Building Code', 92],
    ['Epidemic', 'Outbreak', 'Pandemic', 'Quarantine', 'an outbreak of an infectious disease that calls for wide-ranging control measures', 'Communicable Diseases Prevention and Control Act', 2],
    ['Hours of darkness', 'Night-time peace', 'Polar night', 'Winter time', 'the time from dusk to dawn when visibility is under 300 metres because there is too little natural light', 'Road Traffic Act', 2],
    ['Animal', 'Game animal', 'Pet', 'Living being', 'a mammal, bird, reptile, amphibian, fish or invertebrate', 'Animal Protection Act', 2],
    ['Green space', 'Park', 'Home zone', 'Natural grassland', 'an area with natural or man-made plant cover in a city, a town, a small town or the densely populated part of a village', 'Spatial Planning Act', 6],
    ['Ambulance service', 'Emergency care', 'Day care', 'Family doctor care', 'an out-patient health service for the first diagnosis and treatment of a life-threatening illness, injury or poisoning and, if needed, for taking the person to hospital', 'Health Services Organisation Act', 16],
    ['Patient', 'Infected person', 'Person in need', 'Insured person', 'a natural person who has asked for or is receiving a health service', 'Health Services Organisation Act', 3]
  ],
  [
    ['Passing', 'Overtaking', 'Pulling around', 'Manoeuvre', 'getting ahead of one or more moving vehicles without leaving your own lane', 'Road Traffic Act', 2],
    ['Pulling around', 'Overtaking', 'Passing', 'Manoeuvre', 'passing one or more vehicles standing on the road, or another obstacle, by leaving the lane you are using', 'Road Traffic Act', 2],
    ['Emergency stop', 'Stopping', 'Parking', 'Pulling around', 'leaving a vehicle standing, or its coming to a stop, when driving on is dangerous or technically impossible', 'Road Traffic Act', 2],
    ['Convoy', 'Lorry with a trailer', 'Traffic jam', 'Tractor-trailer', 'two or more vehicles moving one after another in an organised way', 'Road Traffic Act', 2],
    ['Lorry with a trailer', 'Tractor-trailer', 'Convoy', 'Lorry', 'a combination of one or more towing vehicles and one or more trailers or towed devices', 'Road Traffic Act', 2],
    ['Laden mass', 'Unladen mass', 'Axle load', 'Registered mass', 'the largest mass of a fully equipped vehicle with its driver, passengers and load, as set by the manufacturer', 'Road Traffic Act', 2],
    ['Large islands', 'Small islands', 'Island municipalities', 'Western Estonia', 'Saaremaa, Hiiumaa and Muhu', 'Permanently Inhabited Small Islands Act', 2],
    ['Day off', 'Leave', 'Public holiday', 'Weekend', '24 hours without a break that are free from work and that an employee or crew member uses for rest in a place of their own choice', 'Seafarers’ Employment Act', 72],
    ['Emergency care', 'Ambulance service', 'Specialist care', 'Nursing care', 'a health service given by a health worker when delaying or not giving help could cause death or lasting harm to health', 'Health Services Organisation Act', 5],
    ['Specimen', 'Subspecies', 'Community of species', 'Fossil', 'an animal, plant or fungus at any stage of development, or a recognisable part of one', 'Nature Conservation Act', 47],
    ['Lockout', 'Strike', 'Redundancy', 'Work stoppage', 'a stoppage of work started by an employer or an association of employers to win concessions from employees, or from their association, on lawful demands about work', 'Collective Labour Dispute Resolution Act', 2],
    ['Footpath', 'Pavement', 'Cycle path', 'Home zone', 'a separate road for pedestrians, delivery robots and light vehicles that may be marked with a traffic sign', 'Road Traffic Act', 2],
    ['Traffic controller', 'Pilot', 'Driving instructor', 'Traffic planner', 'a person with the authority to direct or stop road users', 'Road Traffic Act', 2]
  ],
  [
    ['Building clearance', 'Building plot', 'Land cover unit', 'Dividing strip', 'the smallest permitted distance between buildings, set by a legal act', 'Spatial Planning Act', 6],
    ['Term', 'Due date', 'Limitation period', 'Delay', 'a set period of time that has legal consequences', 'General Part of the Civil Code Act', 134],
    ['Ownership', 'Possession', 'Pledge', 'Usufruct', 'a person’s full legal power over a thing', 'Law of Property Act', 68],
    ['Building plot', 'Cadastral unit', 'Land cover unit', 'Building clearance', 'an area set by a detailed spatial plan that comes with the right to build', 'Spatial Planning Act', 6],
    ['Unsuccessful call', 'Call attempt', 'Voicemail', 'Emergency call', 'a case where a connection was made but not answered, or where no connection was made because of how the network is managed', 'Electronic Communications Act', 2],
    ['Shipowner', 'Captain', 'Ship’s agent', 'Harbour master', 'the owner of a ship, or a charterer without crew, who possesses the ship and uses it in their own name', 'Merchant Shipping Act', 2],
    ['Catchment area', 'River basin district', 'Recipient of waste water', 'Flood area', 'an area of land from which all surface run-off flows through rivers, streams, reservoirs, main ditches, canals or lakes into the sea at a single river mouth', 'Water Act', 26],
    ['Museum object', 'Exhibit', 'Cultural monument', 'Archival record', 'a thing of cultural value registered by a museum and recorded under international museum documentation principles', 'Museums Act', 2],
    ['Composition', 'Reorganisation', 'Bankruptcy', 'Debt advice', 'an agreement between a debtor and the creditors on paying the debts, in which the debts are reduced or the time for paying them is extended', 'Bankruptcy Act', 178],
    ['Prisoner', 'Remand prisoner', 'Detained person', 'Accused person', 'a convicted offender serving a sentence in prison', 'Imprisonment Act', 2],
    ['General partnership', 'Private limited company', 'Limited partnership', 'Commercial association', 'a company in which two or more partners operate under a common business name and are jointly liable for its obligations with all their assets', 'Commercial Code', 79],
    ['Foundation', 'Non-profit association', 'Limited partnership', 'State agency', 'a legal person in private law that has no members and is set up to manage and use assets for the aims in its articles', 'Sihtasutuste seadus', 1],
    ['Privatisation', 'Restitution', 'Nationalisation', 'Compensation', 'transferring state or municipal property to other persons, for a fee or free of charge, during the ownership reform, so that the property gets a new owner', 'Principles of Ownership Reform Act', 32]
  ],
  [
    ['Recipient of waste water', 'Catchment area', 'Settling pond', 'Storage tank', 'a water body, a part of one, or a part of the ground into which waste water or pollutants are led', 'Water Act', 19],
    ['Land cover unit', 'Building plot', 'Building clearance', 'Registered property', 'a part of a land plot with uniform use and/or natural condition that is not marked with boundary marks', 'Land Cadastre Act', 2],
    ['Compliance notice', 'Administrative contract', 'General order', 'Fine', 'an administrative act that obliges a person to do what is required or to refrain from what is forbidden', 'Substitutional Performance and Non-Compliance Levies Act', 4],
    ['High seas', 'Territorial sea', 'Economic zone', 'Internal waters', 'the sea and the seabed beyond the low-water mark of ordinary or mean tides', 'Waste Act', 7],
    ['Short voyage', 'Coastal voyage', 'Regular voyage', 'Long voyage', 'sailing on the Baltic Sea without entering the Kiel Canal', 'Maritime Safety Act', 2],
    ['Acquired gains', 'Joint property', 'Separate property', 'Estate', 'the amount by which a spouse’s total assets exceed the assets they had at the start', 'Family Law Act', 47],
    ['Emission', 'Pollution', 'Waste', 'Waste water', 'a substance, vibration, heat or noise released directly or indirectly into the air, water or soil', 'Industrial Emissions Act', 5],
    ['Heap', 'Landfill', 'Quarry', 'Settling pond', 'an engineered facility for depositing solid waste on the surface', 'Waste Act', 35],
    ['Audit', 'Verification', 'Inspection', 'Supervision', 'a technical check to find out whether a device is in working order and safe to use as intended, and whether it has major faults', 'Equipment Safety Act', 8],
    ['Security', 'Power of attorney', 'Receipt', 'Waybill', 'any document tied to a property right in such a way that the right cannot be exercised without the document', 'Law of Obligations Act', 917],
    ['Direct coercion', 'Self-defence', 'Detention', 'Penalty payment', 'acting on a person, an animal or a thing with physical force, a firearm, an electric shock, cut-and-thrust or gas weapon, special equipment or a means of self-defence', 'Kaitseliidu seadus', 73],
    ['Recipient', 'Donor', 'Transplant provider', 'Patient', 'a person who is given a blood transfusion', 'Blood Act', 7],
    ['Bunkering', 'Loading', 'Mooring', 'Unloading', 'supplying a ship with engine fuel or oils, including alternative and renewable fuels', 'Maritime Safety Act', 2]
  ],
  [
    ['Undercover person', 'Spy', 'Reservist', 'Holder of information', 'a person working for the Defence Forces who helps to keep an activity secret by hiding that link or using a changed identity', 'Estonian Defence Forces Organisation Act', 37],
    ['Fluid', 'Aerosol', 'Solution', 'Chemical', 'a gas, liquid or vapour in a pure phase or a mixture of these, which may also contain solid particles', 'Equipment Safety Act', 3],
    ['Testamentary obligation', 'Testamentary endowment', 'Legacy', 'Compulsory portion', 'an instruction in a will or succession contract that puts a duty on an heir or legatee without giving anyone a matching right', 'Law of Succession Act', 73],
    ['Testamentary endowment', 'Testamentary obligation', 'Compulsory portion', 'Advancement', 'an instruction in a will or succession contract that obliges an heir or legatee to use the estate or a legacy for a set purpose', 'Law of Succession Act', 76],
    ['Auxiliary collection', 'Sub-collection', 'Museum collection', 'Private collection', 'a collection set up to support the work of a museum, in which the items are not museum objects', 'Museums Act', 2],
    ['General order', 'Regulation', 'Administrative contract', 'Compliance notice', 'an administrative act aimed at persons defined by general features or at changing the public law status of a thing', 'Haldusmenetluse seadus', 51],
    ['Specific emission', 'Emission', 'Limit value', 'Pollution charge', 'the amount of a pollutant released into the air per unit of raw material or product', 'Atmospheric Air Protection Act', 4],
    ['Background level', 'Limit value', 'Threshold value', 'Zero level', 'the pollutant content or indicator value in a groundwater body whose chemical make-up people have not changed or have changed very little', 'Water Act', 77],
    ['River basin district', 'Water intake', 'Recipient of waste water', 'Coastal waters', 'an area of land and sea made up of one or more neighbouring catchment areas with their groundwater and coastal waters, the main unit for managing water use and protection', 'Water Act', 26],
    ['Value date', 'Settlement day', 'Payment due date', 'Banking day', 'the day on which a payment provider debits the payer’s account or credits the payee’s account and from which interest on the money is counted', 'Law of Obligations Act', 709],
    ['Equity', 'Share capital of a private company', 'Share capital of a public company', 'Fixed assets', 'what is left of an accounting entity’s assets after all its liabilities are deducted', 'Raamatupidamise seadus', 3],
    ['Distinguishing addition', 'Type word of a place name', 'Core of a place name', 'Parallel name', 'an extra part of a place name that tells repeated place names apart', 'Place Names Act', 3],
    ['Repertoire', 'Performance schedule', 'Record collection', 'Database', 'works or objects of related rights whose rights are managed by a collective management organisation', 'Copyright Act', 76]
  ]
];
/** Näide esilehe plaadil ja jagamispildil: sõna koos seletusega. Mängus seda sõna ei ole. */
const NAIDE = ['Young person', 'a natural person aged seven to twenty-six', 'Youth Work Act', 3]; let pildil = 0; window.pildiks = kast => { pildil = kast ? 2 : 1; L.uuesti(); };
const MITU = 10, TASE = K.length, algus = s => s[0].toUpperCase() + s.slice(1), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [R[i], R[j]] = [R[j], R[i]]; } return R; };
let vaade = 'mang', tase = 0, pakk = K.map(L => sega(L)), skoor = [], J = [], nr = 0, tehtud = [], valitud = null, VALIK = [], D, sona = null, L, kirjuta = () => {}, sisse = 0;
const uusMang = t => { tase = t; const P = pakk[t]; if (P.length < MITU) P.push(...sega(K[t].filter(q => !P.includes(q)))); J = P.splice(0, MITU); nr = 0; tehtud = []; kysi(); }, kysi = () => { valitud = null; VALIK = sega(J[nr].slice(0, 4)); sisse = performance.now(); }, oigeid = () => tehtud.filter(Boolean).length, vaated = () => valik('v', [['mang', 'Quiz'], ['sonad', 'Dictionary']], vaade, 'What to show');
/** Lause taseme lõpus: mis tuleb edasi või mitu vastust oli kõigi tasemete peale kokku õige. */
const TULEMUS = () => tase + 1 < TASE ? `That was level ${tase + 1}. The next one is harder.` : skoor.filter(n => n >= 0).length === TASE ? `You have done every level: ${skoor.reduce((a, b) => a + b, 0)} right answers out of ${TASE * MITU}.` : 'That was the hardest level.';
const tasemed = () => `<h2>Choose a level <small>${TASE} is the hardest</small></h2><div class="tasemed">${valik('t', K.map((_, i) => [i, i + 1]), tase, 'Level')}</div>`;
/** Mäng: nupud jäävad pärast vastust samale kohale, nii ei hüppa paneelis midagi. */
function naitaMangu() {
  document.querySelector('.kohaotsi')?.setAttribute('hidden', ''); const labi = nr >= MITU, q = J[nr]; $('pealkiri').textContent = labi ? `You got ${oigeid()} out of ten right` : 'Guess what this is'; $('alapealkiri').textContent = labi ? TULEMUS() : `Level ${tase + 1}. Question ${nr + 1} of ${MITU}. Right: ${oigeid()}.`;
  if (labi) sisuks(`<div class="tulemus"><button type="button" class="nupp" data-uus>${tase + 1 < TASE ? `On to level ${tase + 2}` : 'Start again'}</button></div>${tasemed()}${vaated()}<h2>The words in this game</h2><dl class="sonad">${J.map((k, i) => `<div class="${tehtud[i] ? 'oige' : 'vale'}"><dt>${esc(k[0])}</dt><dd>${esc(k[4])}<small>${esc(k[5])}, § ${k[6]}</small></dd></div>`).join('')}</dl>`);
  else sisuks(`<p class="peidus" id="ss-kysimus">${esc(k4(q))}</p><div class="vastused" role="group" aria-label="Choose a word" aria-describedby="ss-kysimus">${VALIK.map((s, i) => `<button type="button" data-s="${i}"${valitud !== null ? ` disabled class="${s === q[0] ? 'oige' : i === valitud ? 'vale' : 'muu'}"` : ''}>${esc(s)}</button>`).join('')}</div><div class="tulemus" aria-live="polite">${valitud === null ? '<span>Choose the right word.</span>' : `<span id="ss-tulemus"><b>${tehtud[nr] ? 'Right!' : 'Wrong.'}</b> <span class="peidus">The right word is ${esc(q[0])}. </span>${esc(q[5])}, § ${q[6]}</span><button type="button" class="nupp" data-edasi aria-describedby="ss-tulemus">${nr + 1 < MITU ? 'Next' : 'Result'}</button>`}</div>${tasemed()}${vaated()}`);
  L?.nimi(labi ? `The game is over. ${$('pealkiri').textContent}.` : `A page of the law says: ${k4(q)}. ${valitud === null ? 'The word is missing.' : `The word is ${q[0]}.`}`); L?.uuesti();
}
const k4 = q => `… is ${q[4]}`;
/** Sõnastik: otsing, näited ja ühe sõna kõik seletused. */
async function naitaSonu() {
  document.querySelector('.sisu').scrollTop = 0;
  $('pealkiri').textContent = sona ? algus(sona) : 'What does a word mean in law?'; if (!D) { $('alapealkiri').textContent = 'Loading the dictionary …'; sisuks(vaated()); try { D = await hangi('sonad.json'); } catch (e) { return viga($('info'), e); } if (vaade !== 'sonad') return; }
  if (!document.querySelector('.kohaotsi')) kirjuta = loendiotsing('sona', 'Type an Estonian word, e.g. puue', 'Word search', leia, q => { sona = q.s; naitaSonu(); }, () => { sona = null; naitaSonu(); }); document.querySelector('.kohaotsi').removeAttribute('hidden');
  const R = sona ? D.r.filter(r => r[0] === sona) : [], M = new Map(); for (const r of D.r) M.set(r[0], (M.get(r[0]) || 0) + 1); const mitu = [...M].filter(r => r[1] > 2).sort((a, b) => b[1] - a[1]);
  $('alapealkiri').textContent = sona ? R.length > 1 ? `${R.length} laws define this word differently.` : `Defined in ${D.s[R[0][2]]}, § ${R[0][3]}.` : `${nf(M.size)} Estonian words from ${D.s.length} laws, as of ${kp(D.seis)}.`; const nupud = L => `<div class="kiibid">${L.map(s => `<button type="button" data-sona="${esc(s)}">${esc(algus(s))}</button>`).join('')}</div>`;
  sisuks(sona ? `${tagasiNool('All words')}<dl class="sonad">${R.map(r => `<div><dt>${esc(D.s[r[2]])}, § ${r[3]}</dt><dd>${esc(algus(r[1]))}.</dd></div>`).join('')}</dl><h2>See also</h2>${nupud(lahedal(sona))}` : `${vaated()}<h2>Surprising words</h2>${nupud(['kuja', 'peitvara', 'jett', 'variisik', 'isend', 'suubla', 'jäätee', 'pimeda aeg'].filter(s => M.has(s)))}<h2>One word, many meanings <small>How many laws define the word in their own way</small></h2>${tulbaread(mitu.map(([s, n]) => [n, algus(s), `${n}`, s]), 'sona')}`);
  L?.nimi(sona ? `${algus(sona)}: ${R.map(r => r[1]).join('; ')}` : `Dictionary. ${$('alapealkiri').textContent}`); L?.uuesti();
}
/** Neli sõna, mis on tähestikus kõrval. */
const lahedal = s => { const S = [...new Set(D.r.map(r => r[0]))], i = S.indexOf(s); return [i - 2, i - 1, i + 1, i + 2].map(j => S[(j + S.length) % S.length]); };
function leia(t) { const o = norm(t).trim(), S = [...new Set(D.r.map(r => r[0]))].map(s => [s, norm(s)]), R = o ? S.filter(q => q[1].includes(o)).sort((a, b) => b[1].startsWith(o) - a[1].startsWith(o) || a[1].length - b[1].length).slice(0, 7).map(([s]) => ({ t: algus(s), pikk: D.s[D.r.find(r => r[0] === s)[2]], s })) : []; if (!R.length) R.teade = 'No law defines this word separately. Try another word.'; return R; }
const naita = () => vaade === 'mang' ? naitaMangu() : naitaSonu();

/* Joonis: seaduse leht, millel on seletus ja lünk */
const read = (t, k, w) => { const R = []; let r = ''; for (const s of t.split(' ')) { const u = r ? `${r} ${s}` : s; if (laius(u, k, 600) > w && r) { R.push(r); r = s; } else r = u; } R.push(r); return R; };
function paber(x, y, w, h, nurk, v) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(nurk); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 10; kast(-w / 2, -h / 2, w, h, MOB() ? 12 : 18, v); c.restore(); }
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#1d1b45', '#43325f'], 60); const labi = !pildil && vaade === 'mang' && nr >= MITU, w = Math.min(r.w - (m ? 14 : 90), m ? 400 : 760), h = Math.min(r.h - (m ? 16 : 60), m ? 300 : 560), u = rahulik.matches ? 1 : Math.min(1, (performance.now() - sisse) / 380), e = 1 - (1 - u) ** 3, x = r.x + (r.w - w) / 2, y = r.y + (r.h - h) / 2 + (1 - e) * 18, s = m ? 18 : 40;
  if (u < 1) L.uuesti(); paber(x, y, w, h, -.032, '#c9b994'); paber(x, y, w, h, .021, '#ddd0ae'); c.globalAlpha = .35 + .65 * e; paber(x, y, w, h, 0, '#f6edd8'); c.globalAlpha = 1; c.save(); c.beginPath(); c.roundRect(x, y, w, h, m ? 12 : 18); c.clip(); c.textAlign = 'right'; c.font = `800 ${h * 1.1}px Bricolage, system-ui, sans-serif`; c.fillStyle = 'rgba(122,90,43,.09)'; c.fillText('§', x + w * 1.02, y + h * .93); c.textAlign = 'left'; c.restore();
  const tume = '#2a2140', kahv = '#7a5a2b', punkt = (i, X, Y) => ketas(X, Y, m ? 3.6 : 5.5, i < tehtud.length ? tehtud[i] ? '#2c8f5d' : '#c0453a' : i === nr ? kahv : 'rgba(122,90,43,.28)');
  if (labi) { const veerge = 2, k0 = Math.min(m ? 16 : 27, (h - s * 2) / 5 / 1.7), rida = (h - s * 2) / 5; J.forEach((q, i) => { const X = x + s + (i / 5 | 0) * (w - s * 2) / veerge, Y = y + s + (i % 5 + .5) * rida, v = tehtud[i] ? '#2c8f5d' : '#c0453a'; let k = k0; while (laius(q[0], k, 750) > (w - s * 2) / veerge - k0 * 1.7 && k > 9) k -= .5; ketas(X + k0 * .5, Y, k0 * .5, v); kriips('#fff', k0 * .13, () => { const a = X + k0 * .5, b = k0 * .2; if (tehtud[i]) { c.moveTo(a - b, Y); c.lineTo(a - b * .25, Y + b * .75); c.lineTo(a + b * 1.05, Y - b * .8); } else { c.moveTo(a - b, Y - b); c.lineTo(a + b, Y + b); c.moveTo(a + b, Y - b); c.lineTo(a - b, Y + b); } }); silt(q[0], X + k0 * 1.4, Y + k * .35, { k, p: 750, j: 'left', v: tume, l: 0 }); }); return; }
  const q = vaade === 'mang' && !pildil ? J[nr] : null, R = !q && D && (D.r.find(r => r[0] === (sona || 'kuja')) || D.r[0]); if (!q && !R && !pildil) return; const nimi = pildil ? NAIDE[0] : q ? valitud === null ? '' : q[0] : algus(R[0]), tekst = pildil ? NAIDE[1] : q ? q[4] : R[1], viide = pildil ? pildil > 1 ? '' : `${NAIDE[2]}, § ${NAIDE[3]}` : q ? valitud === null ? `Level ${tase + 1}` : `${q[5]}, § ${q[6]}` : `${D.s[R[2]]}, § ${R[3]}`;
  const ala = h - s * 2 - (m ? 18 : 34); let k = m ? 24 : 40, T, kn; for (; k > 9; k -= .5) { kn = Math.min(k * 1.5, m ? 30 : 58); while (laius(nimi, kn, 800) > w - s * 2 && kn > 12) kn -= 1; T = read(`${q || pildil ? 'is' : 'on'} ${tekst}${/[….]$/.test(tekst) ? '' : '.'}`, k, w - s * 2); if (kn * 1.35 + T.length * k * 1.28 <= ala) break; }
  let Y = y + s + kn * .82; if (nimi) silt(nimi, x + s, Y, { k: kn, p: 800, j: 'left', v: q ? '#23794d' : kahv, l: 0 }); else { const z = Math.min(w - s * 2, m ? 170 : 300); kast(x + s, Y + kn * .1, z, m ? 3 : 5, 2, kahv); c.globalAlpha = .5; silt('?', x + s + z / 2, Y - kn * .02, { k: kn * .8, p: 800, v: kahv, l: 0 }); c.globalAlpha = 1; }
  Y += kn * .45; for (const a of T) { Y += k * 1.28; silt(a, x + s, Y - k * .22, { k, p: 600, j: 'left', v: tume, l: 0 }); } const kv = m ? 11 : 17; if (viide) { let z = kv; while (laius(viide, z, 650) > w - s * 2 - (q ? (m ? 110 : 190) : 0) && z > 7) z -= .5; silt(viide, x + s, y + h - s * .62, { k: z, p: 650, j: 'left', v: kahv, l: 0 }); } if (q) for (let i = 0; i < MITU; i++) punkt(i, x + w - s - (MITU - 1 - i) * (m ? 10.5 : 17), y + h - s * .75);
}
(() => {
  L = lava(joonista, { elav: false }); uusMang(0);
  $('info').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const { v, s, t, sona: uus } = b.dataset; const algusesse = () => { document.querySelector('.sisu').scrollTop = 0; }; if (t) { uusMang(+t); algusesse(); return naita(); } if (v) { algusesse(); vaade = v; sona = null; sisse = performance.now(); kirjuta(''); return naita(); }
    if (s !== undefined) { valitud = +s; tehtud[nr] = VALIK[valitud] === J[nr][0]; naita(); $('info').querySelector('[data-edasi]').focus({ preventScroll: true }); } else if ('edasi' in b.dataset) { nr++; if (nr < MITU) kysi(); else skoor[tase] = oigeid(); naita(); $('info').querySelector('.vastused button, [data-uus]')?.focus({ preventScroll: true }); } else if ('uus' in b.dataset) { if (tase + 1 === TASE) skoor = []; uusMang((tase + 1) % TASE); algusesse(); naita(); } else if (uus) { sona = uus; sisse = performance.now(); kirjuta(algus(uus)); naita(); } else if (b.classList.contains('tagasi')) { sona = null; kirjuta(''); naita(); }
  };
  naita();
})();
