// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Seaduse sõna: mäng, kus tuleb ära arvata, mis sõna seadus seletab, ja sõnastik seadustes seletatud sõnadest. Sõnastik on failis sonad.json (tooriistad/avaandmed/seadusesonad.py)
/** Mängu küsimused: õige sõna, kolm valet, seletus sõna-sõnalt seadusest (… näitab, et seletust on lühendatud), seadus, paragrahv. */
const K = [
  ['Balloon', 'Kite', 'Windsurf board', 'Plastic bag', 'a bag made of light non-porous material that can be filled with air or gas and is used to decorate parties or as a children’s toy …', 'Waste Act', 25],
  ['Passing', 'Overtaking', 'Pulling around', 'Manoeuvre', 'getting ahead of one or more moving vehicles without leaving your own lane', 'Road Traffic Act', 2],
  ['Spacecraft', 'Aeroplane', 'Drone', 'Satellite', 'a crewed vehicle designed to operate more than 100 kilometres above sea level', 'Radiation Act', 97],
  ['Trolleybus', 'Tram', 'Bus', 'Train', 'a motor vehicle for carrying passengers that is connected to an overhead electric line and has more than eight seats besides the driver’s', 'Road Traffic Act', 2],
  ['Young person', 'Child', 'Pupil', 'Minor', 'a natural person aged seven to twenty-six', 'Youth Work Act', 3],
  ['Lockout', 'Strike', 'Redundancy', 'Day off', 'a stoppage of work started by an employer or an association of employers to win concessions from employees, or from their association, on lawful demands about work', 'Collective Labour Dispute Resolution Act', 2],
  ['Jet ski', 'Motorboat', 'Windsurf board', 'Rubber dinghy', 'a water jet vehicle without a cockpit, up to 4 metres long, with an inboard engine, steered while sitting, kneeling or standing', 'Maritime Safety Act', 2],
  ['Building clearance', 'Building plot', 'Land cover unit', 'Dividing strip', 'the smallest permitted distance between buildings, set by a legal act', 'Spatial Planning Act', 6],
  ['Treasure', 'Lost property', 'Inheritance', 'Stolen goods', 'money or valuables such as gems, pearls or precious metals, buried in the ground or hidden in another way, whose owner cannot be found', 'Law of Property Act', 103],
  ['Chimney', 'Fan', 'Engine', 'Oven', 'a structure with one or more flues that carry gases into the outside air', 'Industrial Emissions Act', 14],
  ['Traffic light', 'Speed camera', 'Reflector', 'Road sign', 'an electric device used on roads to control traffic with light signals', 'Road Traffic Act', 2],
  ['Self-balancing vehicle', 'Scooter', 'Mini moped', 'Mobile machinery', 'a self-balancing electric vehicle with one axle, made to carry one person', 'Road Traffic Act', 2],
  ['Lorry with a trailer', 'Tractor-trailer', 'Convoy', 'Lorry', 'a combination of one or more towing vehicles and one or more trailers or towed devices', 'Road Traffic Act', 2],
  ['Animal', 'Game animal', 'Pet', 'Living being', 'a mammal, bird, reptile, amphibian, fish or invertebrate', 'Animal Protection Act', 2],
  ['Core of a place name', 'Type word of a place name', 'Nickname', 'Surname', 'a place name without its type word and any added qualifier', 'Place Names Act', 3],
  ['Type word of a place name', 'Core of a place name', 'Nickname', 'Address', 'the part of a place name that shows what kind of place it is', 'Place Names Act', 3],
  ['Unsuccessful call', 'Call attempt', 'Voicemail', 'Emergency call', 'a case where a connection was made but not answered, or where no connection was made because of how the network is managed', 'Electronic Communications Act', 2],
  ['Call attempt', 'Unsuccessful call', 'Voicemail', 'Short number', 'a call where no connection was made', 'Electronic Communications Act', 2],
  ['Driver training area', 'Car park', 'Ice road', 'Home zone', 'a surfaced road or area adapted for this purpose and closed to other traffic', 'Road Traffic Act', 2],
  ['Pressure equipment', 'Water pipe', 'Chimney', 'Thermometer', 'a vessel or other device in which pressure is meant to build up', 'Equipment Safety Act', 3],
  ['Ownership', 'Possession', 'Pledge', 'Rent', 'a person’s full legal power over a thing', 'Law of Property Act', 68],
  ['Shipowner', 'Captain', 'Pilot', 'Sailor', 'the owner of a ship, or a charterer without crew, who possesses the ship and uses it in their own name', 'Merchant Shipping Act', 2],
  ['Household', 'Family', 'Apartment association', 'Extended family', 'people who live together and share a common home economy', 'Official Statistics Act', 24],
  ['Convoy', 'Lorry with a trailer', 'Traffic jam', 'Tractor-trailer', 'two or more vehicles moving one after another in an organised way', 'Road Traffic Act', 2],
  ['Laden mass', 'Unladen mass', 'Axle load', 'Own weight', 'the largest mass of a fully equipped vehicle with its driver, passengers and load, as set by the manufacturer', 'Road Traffic Act', 2],
  ['Fishing day', 'Day off', 'Closed season', 'Weekday', 'a calendar day when a fishing vessel is in waters where fishing is regulated, whether or not any fish are actually caught', 'Fishing Act', 42],
  ['Recipient of waste water', 'Swimming spot', 'Settling pond', 'Well', 'a water body, a part of one, or a part of the ground into which waste water or pollutants are led', 'Water Act', 19],
  ['Land cover unit', 'Building plot', 'Built-up area', 'Building clearance', 'a part of a land plot with uniform use and/or natural condition that is not marked with boundary marks', 'Land Cadastre Act', 2],
  ['Building plot', 'Building clearance', 'Land cover unit', 'Farm', 'an area set by a detailed spatial plan that comes with the right to build', 'Spatial Planning Act', 6],
  ['Bus', 'Passenger car', 'Tram', 'Lorry with a trailer', 'a motor vehicle for carrying passengers with more than eight seats besides the driver’s', 'Road Traffic Act', 2],
  ['Parking', 'Stopping', 'Emergency stop', 'Manoeuvre', 'deliberately leaving a vehicle standing for longer than is needed to let passengers in or out or to load goods', 'Road Traffic Act', 2],
  ['Emergency stop', 'Stopping', 'Parking', 'Pulling around', 'leaving a vehicle standing, or its coming to a stop, when driving on is dangerous or technically impossible', 'Road Traffic Act', 2],
  ['Pulling around', 'Overtaking', 'U-turn', 'Stopping', 'passing one or more vehicles standing on the road, or another obstacle, by leaving the lane you are using', 'Road Traffic Act', 2],
  ['Will', 'Gift agreement', 'Marital property contract', 'Power of attorney', 'a unilateral transaction by which a person gives instructions about their estate in case of their death', 'Law of Succession Act', 19],
  ['Traffic hazard', 'Road accident', 'Traffic jam', 'Manoeuvre', 'a situation that forces a road user to change direction or speed sharply, or to stop, to avoid danger', 'Road Traffic Act', 2],
  ['Axle load', 'Laden mass', 'Unladen mass', 'Tyre pressure', 'the part of a vehicle’s mass that presses on the road through an axle', 'Road Traffic Act', 2],
  ['Number plate light', 'Brake light', 'Fog light', 'Indicator', 'a light that illuminates the rear registration plate of a vehicle', 'Road Traffic Act', 2],
  ['Specimen', 'Subspecies', 'Community of species', 'Fossil', 'an animal, plant or fungus at any stage of development, or a recognisable part of one', 'Nature Conservation Act', 47],
  ['Street', 'Highway', 'Square', 'Home zone', 'a road in a city, town or small town', 'Building Code', 92],
  ['Procuration', 'Promissory note', 'Will', 'Lease', 'an authorisation that lets a company’s representative (procurator) act for it in all transactions of its business', 'Commercial Code', 16],
  ['Hours of darkness', 'Night-time peace', 'Polar night', 'Winter time', 'the time from dusk to dawn when visibility is under 300 metres because there is too little natural light', 'Road Traffic Act', 2],
  ['Zero pollution', 'Silence', 'Calm', 'Crisp weather', 'a level of air quality that is no longer considered harmful to health or natural ecosystems', 'Atmospheric Air Protection Act', 14],
  ['Epidemic', 'Outbreak', 'Quarantine', 'Allergy', 'an outbreak of an infectious disease that calls for wide-ranging control measures', 'Communicable Diseases Prevention and Control Act', 2],
  ['Safety vest', 'Lifebuoy', 'Uniform', 'Seat belt', 'a piece of clothing that makes a road user easier to see', 'Road Traffic Act', 2],
  ['Manure', 'Compost', 'Waste water', 'Soil', 'animal droppings, or a mix of droppings and bedding, also when processed', 'Water Act', 157]
];
const MITU = 10, algus = s => s[0].toUpperCase() + s.slice(1), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [R[i], R[j]] = [R[j], R[i]]; } return R; };
let vaade = 'mang', pakk = [K[0], ...sega(K.slice(1))], J = [], nr = 0, tehtud = [], valitud = null, VALIK = [], D, sona = null, L, kirjuta = () => {}, sisse = 0;
const uusMang = () => { if (pakk.length < MITU) pakk = [...pakk, ...sega(K.filter(q => !pakk.includes(q)))]; J = pakk.splice(0, MITU); nr = 0; tehtud = []; kysi(); }, kysi = () => { valitud = null; VALIK = sega(J[nr].slice(0, 4)); sisse = performance.now(); }, oigeid = () => tehtud.filter(Boolean).length, vaated = () => valik('v', [['mang', 'Quiz'], ['sonad', 'Dictionary']], vaade, 'What to show');
const TULEMUS = n => n === MITU ? 'All ten were right!' : n >= 7 ? 'You know your laws well.' : n >= 4 ? 'You already know about half of the laws.' : 'The language of law can be surprising.';
/** Mäng: nupud jäävad pärast vastust samale kohale, nii ei hüppa paneelis midagi. */
function naitaMangu() {
  document.querySelector('.kohaotsi')?.setAttribute('hidden', ''); const labi = nr >= MITU, q = J[nr]; $('pealkiri').textContent = labi ? `You got ${oigeid()} out of ten right` : 'Which word does the law define this way?'; $('alapealkiri').textContent = labi ? TULEMUS(oigeid()) : `Question ${nr + 1} of ${MITU}. Right answers: ${oigeid()}.`;
  if (labi) sisuks(`<div class="tulemus"><button type="button" class="nupp" data-uus>Play again</button></div>${vaated()}<h2>The words in this game</h2><dl class="sonad">${J.map((k, i) => `<div class="${tehtud[i] ? 'oige' : 'vale'}"><dt>${esc(k[0])}</dt><dd>${esc(k[4])}<small>${esc(k[5])}, § ${k[6]}</small></dd></div>`).join('')}</dl>`);
  else sisuks(`<p class="peidus">${esc(k4(q))}</p><div class="vastused" role="group" aria-label="Choose a word">${VALIK.map((s, i) => `<button type="button" data-s="${i}"${valitud !== null ? ` disabled class="${s === q[0] ? 'oige' : i === valitud ? 'vale' : 'muu'}"` : ''}>${esc(s)}</button>`).join('')}</div><div class="tulemus" aria-live="polite">${valitud === null ? '<span>Choose the word that fits the gap.</span>' : `<span><b>${tehtud[nr] ? 'Right!' : 'Wrong.'}</b> ${esc(q[5])}, § ${q[6]}</span><button type="button" class="nupp" data-edasi>${nr + 1 < MITU ? 'Next' : 'Result'}</button>`}</div>${vaated()}`);
  L?.nimi(labi ? `The game is over. ${$('pealkiri').textContent}.` : `A page of the law says: ${k4(q)}. ${valitud === null ? 'The word is missing.' : `The word is ${q[0]}.`}`); L?.uuesti();
}
const k4 = q => `… is ${q[4]}`;
/** Sõnastik: otsing, näited ja ühe sõna kõik seletused. */
async function naitaSonu() {
  document.querySelector('.sisu').scrollTop = 0;
  $('pealkiri').textContent = sona ? algus(sona) : 'What do words mean in law?'; if (!D) { $('alapealkiri').textContent = 'Loading the dictionary …'; sisuks(vaated()); try { D = await hangi('sonad.json'); } catch (e) { return viga($('info'), e); } if (vaade !== 'sonad') return; }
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
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#1d1b45', '#43325f'], 60); const labi = vaade === 'mang' && nr >= MITU, w = Math.min(r.w - (m ? 14 : 90), m ? 400 : 760), h = Math.min(r.h - (m ? 16 : 60), m ? 300 : 560), u = rahulik.matches ? 1 : Math.min(1, (performance.now() - sisse) / 380), e = 1 - (1 - u) ** 3, x = r.x + (r.w - w) / 2, y = r.y + (r.h - h) / 2 + (1 - e) * 18, s = m ? 18 : 40;
  if (u < 1) L.uuesti(); paber(x, y, w, h, -.032, '#c9b994'); paber(x, y, w, h, .021, '#ddd0ae'); c.globalAlpha = .35 + .65 * e; paber(x, y, w, h, 0, '#f6edd8'); c.globalAlpha = 1; c.save(); c.beginPath(); c.roundRect(x, y, w, h, m ? 12 : 18); c.clip(); c.textAlign = 'right'; c.font = `800 ${h * 1.1}px Bricolage, system-ui, sans-serif`; c.fillStyle = 'rgba(122,90,43,.09)'; c.fillText('§', x + w * 1.02, y + h * .93); c.textAlign = 'left'; c.restore();
  const tume = '#2a2140', kahv = '#7a5a2b', punkt = (i, X, Y) => ketas(X, Y, m ? 3.6 : 5.5, i < tehtud.length ? tehtud[i] ? '#2c8f5d' : '#c0453a' : i === nr ? kahv : 'rgba(122,90,43,.28)');
  if (labi) { const veerge = 2, k0 = Math.min(m ? 16 : 27, (h - s * 2) / 5 / 1.7), rida = (h - s * 2) / 5; J.forEach((q, i) => { const X = x + s + (i / 5 | 0) * (w - s * 2) / veerge, Y = y + s + (i % 5 + .5) * rida, v = tehtud[i] ? '#2c8f5d' : '#c0453a'; let k = k0; while (laius(q[0], k, 750) > (w - s * 2) / veerge - k0 * 1.7 && k > 9) k -= .5; ketas(X + k0 * .5, Y, k0 * .5, v); kriips('#fff', k0 * .13, () => { const a = X + k0 * .5, b = k0 * .2; if (tehtud[i]) { c.moveTo(a - b, Y); c.lineTo(a - b * .25, Y + b * .75); c.lineTo(a + b * 1.05, Y - b * .8); } else { c.moveTo(a - b, Y - b); c.lineTo(a + b, Y + b); c.moveTo(a + b, Y - b); c.lineTo(a - b, Y + b); } }); silt(q[0], X + k0 * 1.4, Y + k * .35, { k, p: 750, j: 'left', v: tume, l: 0 }); }); return; }
  const q = vaade === 'mang' ? J[nr] : null, R = !q && D && (D.r.find(r => r[0] === (sona || 'kuja')) || D.r[0]); if (!q && !R) return; const nimi = q ? valitud === null ? '' : q[0] : algus(R[0]), tekst = q ? q[4] : R[1], viide = q ? valitud === null ? '' : `${q[5]}, § ${q[6]}` : `${D.s[R[2]]}, § ${R[3]}`;
  const ala = h - s * 2 - (m ? 18 : 34); let k = m ? 24 : 40, T, kn; for (; k > 9; k -= .5) { kn = Math.min(k * 1.5, m ? 30 : 58); while (laius(nimi, kn, 800) > w - s * 2 && kn > 12) kn -= 1; T = read(`${q ? 'is' : 'on'} ${tekst}${/[….]$/.test(tekst) ? '' : '.'}`, k, w - s * 2); if (kn * 1.35 + T.length * k * 1.28 <= ala) break; }
  let Y = y + s + kn * .82; if (nimi) silt(nimi, x + s, Y, { k: kn, p: 800, j: 'left', v: q ? '#23794d' : kahv, l: 0 }); else { const z = Math.min(w - s * 2, m ? 170 : 300); kast(x + s, Y + kn * .1, z, m ? 3 : 5, 2, kahv); c.globalAlpha = .5; silt('?', x + s + z / 2, Y - kn * .02, { k: kn * .8, p: 800, v: kahv, l: 0 }); c.globalAlpha = 1; }
  Y += kn * .45; for (const a of T) { Y += k * 1.28; silt(a, x + s, Y - k * .22, { k, p: 600, j: 'left', v: tume, l: 0 }); } const kv = m ? 11 : 17; if (viide) { let z = kv; while (laius(viide, z, 650) > w - s * 2 - (q ? (m ? 110 : 190) : 0) && z > 7) z -= .5; silt(viide, x + s, y + h - s * .62, { k: z, p: 650, j: 'left', v: kahv, l: 0 }); } if (q) for (let i = 0; i < MITU; i++) punkt(i, x + w - s - (MITU - 1 - i) * (m ? 10.5 : 17), y + h - s * .75);
}
(() => {
  L = lava(joonista, { elav: false }); uusMang();
  $('info').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const { v, s, sona: uus } = b.dataset; if (v) { vaade = v; sona = null; sisse = performance.now(); kirjuta(''); return naita(); }
    if (s !== undefined) { valitud = +s; tehtud[nr] = VALIK[valitud] === J[nr][0]; naita(); $('info').querySelector('[data-edasi]').focus({ preventScroll: true }); } else if ('edasi' in b.dataset) { nr++; if (nr < MITU) kysi(); naita(); $('info').querySelector('.vastused button, [data-uus]')?.focus({ preventScroll: true }); } else if ('uus' in b.dataset) { uusMang(); naita(); } else if (uus) { sona = uus; sisse = performance.now(); kirjuta(algus(uus)); naita(); } else if (b.classList.contains('tagasi')) { sona = null; kirjuta(''); naita(); }
  };
  naita();
})();
