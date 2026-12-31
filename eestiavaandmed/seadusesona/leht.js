// Seaduse sõna: mäng, kus tuleb ära arvata, mis sõna seadus seletab, ja sõnastik seadustes seletatud sõnadest. Sõnastik on failis sonad.json (tooriistad/avaandmed/seadusesonad.py)
/** Mängu küsimused: õige sõna, kolm valet, seletus sõna-sõnalt seadusest (… näitab, et seletust on lühendatud), seadus, paragrahv. */
const K = [
  ['Õhupall', 'Tuulelohe', 'Purjelaud', 'Kilekott', 'mittepoorsest kergest materjalist kott, mida saab õhku või gaasi täis pumbata ning mida kasutatakse pidudel kaunistamiseks või laste mänguasjana …', 'Jäätmeseadus', 25],
  ['Möödumine', 'Möödasõit', 'Ümberpõige', 'Manööver', 'ühest või mitmest sõitvast sõidukist ettejõudmine oma sõidurajalt välja sõitmata', 'Liiklusseadus', 2],
  ['Kosmoselaev', 'Lennuk', 'Droon', 'Satelliit', 'mehitatud sõiduk, mis on kavandatud töötama kõrgemal kui 100 kilomeetrit merepinnast', 'Kiirgusseadus', 97],
  ['Troll', 'Tramm', 'Buss', 'Rong', 'sõitjate vedamiseks ettenähtud elektrikontaktliiniga ühendatud auto, millel on lisaks juhikohale rohkem kui kaheksa istekohta', 'Liiklusseadus', 2],
  ['Noor', 'Laps', 'Õpilane', 'Alaealine', 'seitsme kuni kahekümne kuue aastane füüsiline isik', 'Noorsootöö seadus', 3],
  ['Töösulg', 'Streik', 'Koondamine', 'Puhkepäev', 'töökatkestus tööandja või tööandjate ühingu või liidu algatusel, saavutamaks töötajatelt või nende ühingult või liidult järeleandmisi seaduslikes tööalastes nõudmistes', 'Kollektiivse töötüli lahendamise seadus', 2],
  ['Jett', 'Mootorpaat', 'Purjelaud', 'Kummipaat', 'kokpitita, statsionaarmootoriga vesiturbiinsõiduk kogupikkusega kuni 4 meetrit, mida juhitakse istudes, põlvili või seistes', 'Meresõiduohutuse seadus', 2],
  ['Kuja', 'Krunt', 'Kõlvik', 'Eraldusriba', 'vähim lubatud vahemaa ehitiste vahel, mis määratakse õigusakti alusel', 'Planeerimisseadus', 6],
  ['Peitvara', 'Leid', 'Pärandus', 'Varastatud asi', 'maasse kaevatud või muul viisil peidetud raha või väärtasi nagu kalliskivid, pärlid või väärismetallid, mille omanikku ei saa kindlaks teha', 'Asjaõigusseadus', 103],
  ['Korsten', 'Ventilaator', 'Mootor', 'Ahi', 'konstruktsioon, mis sisaldab üht või mitut lõõri gaaside väljutamiseks välisõhku', 'Tööstusheite seadus', 14],
  ['Foor', 'Kiiruskaamera', 'Helkur', 'Liiklusmärk', 'teedel kasutatav elektriline seade liikluse reguleerimiseks valgussignaalide abil', 'Liiklusseadus', 2],
  ['Tasakaaluliikur', 'Tõukeratas', 'Pisimopeed', 'Liikurmasin', 'ühe inimese vedamiseks mõeldud elektri jõul liikuv isetasakaalustuv üheteljeline sõiduk', 'Liiklusseadus', 2],
  ['Autorong', 'Masinrong', 'Sõidukite kolonn', 'Veoauto', 'ühest või enamast vedavast autost (veduk) ja ühest või enamast haagisest või pukseeritavast seadmest koosnev sõidukite ühend', 'Liiklusseadus', 2],
  ['Loom', 'Uluk', 'Lemmikloom', 'Elusolend', 'imetaja, lind, roomaja, kahepaikne, kala või selgrootu', 'Loomakaitseseadus', 2],
  ['Nimetuum', 'Liigisõna', 'Hüüdnimi', 'Perekonnanimi', 'kohanimi ilma liigisõnata ja hargtäiendita', 'Kohanimeseadus', 3],
  ['Liigisõna', 'Nimetuum', 'Hüüdnimi', 'Aadress', 'kohanime koostisosa, mis tähistab nimeobjekti liiki', 'Kohanimeseadus', 3],
  ['Ebaõnnestunud kõne', 'Kõnekatse', 'Kõnepost', 'Hädaabikõne', 'juhtum, mille korral ühendus loodi, kuid sellele ei vastatud või ühendust ei tekkinud elektroonilise side võrgu halduse tõttu', 'Elektroonilise side seadus', 2],
  ['Kõnekatse', 'Ebaõnnestunud kõne', 'Kõnepost', 'Lühinumber', 'kõne juhtum, mille korral ühendust ei loodud', 'Elektroonilise side seadus', 2],
  ['Õppesõiduväljak', 'Parkla', 'Jäätee', 'Õueala', 'selleks kohandatud ja muuks liikluseks suletud kattega tee või maa-ala', 'Liiklusseadus', 2],
  ['Surveseade', 'Vesipiip', 'Korsten', 'Termomeeter', 'anum või muu seade, milles on ette nähtud rõhu tekkimine', 'Seadme ohutuse seadus', 3],
  ['Omand', 'Valdus', 'Pant', 'Üür', 'isiku täielik õiguslik võim asja üle', 'Asjaõigusseadus', 68],
  ['Reeder', 'Kapten', 'Loots', 'Madrus', 'laeva omanik või laeva laevapereta prahtija, kes valdab laeva ja kasutab seda oma nimel', 'Kaubandusliku meresõidu seadus', 2],
  ['Leibkond', 'Perekond', 'Korteriühistu', 'Suguvõsa', 'koos elavad isikud, keda seob ühine kodune majapidamine', 'Riikliku statistika seadus', 24],
  ['Sõidukite kolonn', 'Autorong', 'Ummik', 'Masinrong', 'kaks või enam üksteise järel organiseeritult liikuvat sõidukit', 'Liiklusseadus', 2],
  ['Täismass', 'Tühimass', 'Teljekoormus', 'Omakaal', 'valmistaja määratud juhi, sõitjate ja veosega täisvarustuses sõiduki suurim mass', 'Liiklusseadus', 2],
  ['Püügipäev', 'Puhkepäev', 'Keeluaeg', 'Tööpäev', 'kalendripäev, millal kalalaev viibib veealal, kus kalapüüki reguleeritakse, sõltumata sellest, kas kala tegelikult püütakse', 'Kalapüügiseadus', 42],
  ['Suubla', 'Supluskoht', 'Settebassein', 'Kaev', 'veekogu, veekogu osa või maapõue osa, kuhu juhitakse heitvett või saasteaineid', 'Veeseadus', 19],
  ['Kõlvik', 'Krunt', 'Asula', 'Kuja', 'ühetaolise majandusliku kasutuse ja/või loodusliku seisundiga katastriüksuse osa, mida ei piiritleta piirimärkidega', 'Maakatastriseadus', 2],
  ['Krunt', 'Kuja', 'Kõlvik', 'Talu', 'detailplaneeringuga määratud maa-ala, millele on antud ehitusõigus', 'Planeerimisseadus', 6],
  ['Buss', 'Sõiduauto', 'Tramm', 'Autorong', 'sõitjate vedamiseks ettenähtud auto, milles on lisaks juhikohale rohkem kui kaheksa istekohta', 'Liiklusseadus', 2],
  ['Parkimine', 'Peatumine', 'Hädapeatamine', 'Manööver', 'sõiduki ettekavatsetud seismajätmine kauemaks, kui seda on vaja sõitjate peale- või mahaminekuks või veose laadimiseks', 'Liiklusseadus', 2],
  ['Hädapeatamine', 'Peatumine', 'Parkimine', 'Ümberpõige', 'sõiduki seismajätmine või -jäämine, kui sõidu jätkamine on ohtlik või tehniliselt võimatu', 'Liiklusseadus', 2],
  ['Ümberpõige', 'Möödasõit', 'Tagasipööre', 'Peatumine', 'möödumine sõiduteel seisvast ühest või mitmest sõidukist või muust takistusest kasutatavalt sõidurajalt välja sõites', 'Liiklusseadus', 2],
  ['Testament', 'Kinkeleping', 'Abieluleping', 'Volikiri', 'ühepoolne tehing, millega pärandaja teeb oma surma puhuks pärandi kohta korraldusi', 'Pärimisseadus', 19],
  ['Liiklusoht', 'Liiklusõnnetus', 'Ummik', 'Manööver', 'olukord, mis sunnib liiklejat ohu vältimiseks järsult muutma liikumissuunda või -kiirust või peatuma', 'Liiklusseadus', 2],
  ['Teljekoormus', 'Täismass', 'Tühimass', 'Rehvirõhk', 'osa sõiduki massist, mis telje kaudu koormab teed', 'Liiklusseadus', 2],
  ['Numbrituli', 'Pidurituli', 'Udutuli', 'Suunatuli', 'tuli, mis valgustab sõiduki tagumist registreerimismärki', 'Liiklusseadus', 2],
  ['Isend', 'Alamliik', 'Kooslus', 'Fossiil', 'igas arengujärgus loom, taim või seen või looma, taime või seene äratuntav osa', 'Looduskaitseseadus', 47],
  ['Tänav', 'Maantee', 'Väljak', 'Õueala', 'linnas, alevis või alevikus paiknev tee', 'Ehitusseadustik', 92],
  ['Prokuura', 'Võlakiri', 'Testament', 'Üürileping', 'volitus, mis annab ettevõtja esindajale (prokuristile) õiguse esindada ettevõtjat kõikide majandustegevusega seotud tehingute tegemisel', 'Äriseadustik', 16],
  ['Pimeda aeg', 'Öörahu', 'Polaaröö', 'Talveaeg', 'ajavahemik ehast koiduni, kui loodusliku valguse vähesuse tõttu on nähtavus alla 300 meetri', 'Liiklusseadus', 2],
  ['Nullsaaste', 'Vaikus', 'Tuulevaikus', 'Karge ilm', 'selline õhukvaliteedi tase, mida ei peeta enam tervisele ja looduslikele ökosüsteemidele kahjulikuks', 'Atmosfääriõhu kaitse seadus', 14],
  ['Epideemia', 'Haiguspuhang', 'Karantiin', 'Allergia', 'nakkushaiguse puhang, mis nõuab nakkustõrje meetmete laiaulatuslikku rakendamist', 'Nakkushaiguste ennetamise ja tõrje seadus', 2],
  ['Ohutusvest', 'Päästerõngas', 'Vormiriietus', 'Turvavöö', 'liikleja märgatavuse suurendamiseks ettenähtud riietusese', 'Liiklusseadus', 2],
  ['Sõnnik', 'Kompost', 'Reovesi', 'Muld', 'looma väljaheited ning looma väljaheidete ja allapanu segu, samuti töödeldult', 'Veeseadus', 157]
];
const MITU = 10, algus = s => s[0].toUpperCase() + s.slice(1), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [R[i], R[j]] = [R[j], R[i]]; } return R; };
let vaade = 'mang', pakk = [K[0], ...sega(K.slice(1))], J = [], nr = 0, tehtud = [], valitud = null, VALIK = [], D, sona = null, L, kirjuta = () => {}, sisse = 0;
const uusMang = () => { if (pakk.length < MITU) pakk = [...pakk, ...sega(K.filter(q => !pakk.includes(q)))]; J = pakk.splice(0, MITU); nr = 0; tehtud = []; kysi(); }, kysi = () => { valitud = null; VALIK = sega(J[nr].slice(0, 4)); sisse = performance.now(); }, oigeid = () => tehtud.filter(Boolean).length, vaated = () => valik('v', [['mang', 'Mäng'], ['sonad', 'Sõnastik']], vaade, 'Mida näidata');
const TULEMUS = n => n === MITU ? 'Kõik kümme olid õiged!' : n >= 7 ? 'Seadused on sul hästi teada.' : n >= 4 ? 'Pooled seadused on juba selged.' : 'Seaduse keel on vahel ootamatu.';
/** Mäng: nupud jäävad pärast vastust samale kohale, nii ei hüppa paneelis midagi. */
function naitaMangu() {
  document.querySelector('.kohaotsi')?.setAttribute('hidden', ''); const labi = nr >= MITU, q = J[nr]; $('pealkiri').textContent = labi ? `Kümnest vastusest oli õige ${oigeid()}` : 'Mis sõna seadus nii seletab?'; $('alapealkiri').textContent = labi ? TULEMUS(oigeid()) : `Küsimus ${nr + 1} / ${MITU}. Õigeid vastuseid: ${oigeid()}.`;
  if (labi) sisuks(`<div class="tulemus"><button type="button" class="nupp" data-uus>Mängi uuesti</button></div>${vaated()}<h2>Need sõnad olid mängus</h2><dl class="sonad">${J.map((k, i) => `<div class="${tehtud[i] ? 'oige' : 'vale'}"><dt>${esc(k[0])}</dt><dd>${esc(k[4])}<small>${esc(k[5])}, § ${k[6]}</small></dd></div>`).join('')}</dl>`);
  else sisuks(`<p class="peidus">${esc(k4(q))}</p><div class="vastused" role="group" aria-label="Vali sõna">${VALIK.map((s, i) => `<button type="button" data-s="${i}"${valitud !== null ? ` disabled class="${s === q[0] ? 'oige' : i === valitud ? 'vale' : 'muu'}"` : ''}>${esc(s)}</button>`).join('')}</div><div class="tulemus" aria-live="polite">${valitud === null ? '<span>Vali sõna, mis sobib lünka.</span>' : `<span><b>${tehtud[nr] ? 'Õige!' : 'Vale.'}</b> ${esc(q[5])}, § ${q[6]}</span><button type="button" class="nupp" data-edasi>${nr + 1 < MITU ? 'Edasi' : 'Tulemus'}</button>`}</div>${vaated()}`);
  L?.nimi(labi ? `Mäng on läbi. ${$('pealkiri').textContent}.` : `Seaduse lehel on kirjas: ${k4(q)}. ${valitud === null ? 'Sõna on puudu.' : `Sõna on ${q[0]}.`}`); L?.uuesti();
}
const k4 = q => `… on ${q[4]}`;
/** Sõnastik: otsing, näited ja ühe sõna kõik seletused. */
async function naitaSonu() {
  document.querySelector('.sisu').scrollTop = 0;
  $('pealkiri').textContent = sona ? algus(sona) : 'Mida sõnad seaduses tähendavad?'; if (!D) { $('alapealkiri').textContent = 'Laen sõnastikku …'; sisuks(vaated()); try { D = await hangi('sonad.json'); } catch (e) { return viga($('info'), e); } if (vaade !== 'sonad') return; }
  if (!document.querySelector('.kohaotsi')) kirjuta = loendiotsing('sona', 'Kirjuta sõna, näiteks puue', 'Sõna otsing', leia, q => { sona = q.s; naitaSonu(); }, () => { sona = null; naitaSonu(); }); document.querySelector('.kohaotsi').removeAttribute('hidden');
  const R = sona ? D.r.filter(r => r[0] === sona) : [], M = new Map(); for (const r of D.r) M.set(r[0], (M.get(r[0]) || 0) + 1); const mitu = [...M].filter(r => r[1] > 2).sort((a, b) => b[1] - a[1]);
  $('alapealkiri').textContent = sona ? R.length > 1 ? `${R.length} seadust seletavad seda sõna erinevalt.` : `Nii seletab seda sõna ${D.s[R[0][2]]}, § ${R[0][3]}.` : `${nf(M.size)} sõna ${D.s.length} seadusest, seisuga ${kp(D.seis)}.`; const nupud = L => `<div class="kiibid">${L.map(s => `<button type="button" data-sona="${esc(s)}">${esc(algus(s))}</button>`).join('')}</div>`;
  sisuks(sona ? `${tagasiNool('Kõik sõnad')}<dl class="sonad">${R.map(r => `<div><dt>${esc(D.s[r[2]])}, § ${r[3]}</dt><dd>${esc(algus(r[1]))}.</dd></div>`).join('')}</dl><h2>Vaata veel</h2>${nupud(lahedal(sona))}` : `${vaated()}<h2>Üllatavad sõnad</h2>${nupud(['kuja', 'peitvara', 'jett', 'variisik', 'isend', 'suubla', 'jäätee', 'pimeda aeg'].filter(s => M.has(s)))}<h2>Üks sõna, mitu tähendust <small>Mitu seadust seletab seda sõna omamoodi</small></h2>${tulbaread(mitu.map(([s, n]) => [n, algus(s), `${n}`, s]), 'sona')}`);
  L?.nimi(sona ? `${algus(sona)}: ${R.map(r => r[1]).join('; ')}` : `Sõnastik. ${$('alapealkiri').textContent}`); L?.uuesti();
}
/** Neli sõna, mis on tähestikus kõrval. */
const lahedal = s => { const S = [...new Set(D.r.map(r => r[0]))], i = S.indexOf(s); return [i - 2, i - 1, i + 1, i + 2].map(j => S[(j + S.length) % S.length]); };
function leia(t) { const o = norm(t).trim(), S = [...new Set(D.r.map(r => r[0]))].map(s => [s, norm(s)]), R = o ? S.filter(q => q[1].includes(o)).sort((a, b) => b[1].startsWith(o) - a[1].startsWith(o) || a[1].length - b[1].length).slice(0, 7).map(([s]) => ({ t: algus(s), pikk: D.s[D.r.find(r => r[0] === s)[2]], s })) : []; if (!R.length) R.teade = 'Seda sõna seadused eraldi ei seleta. Proovi teist sõna.'; return R; }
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
  const ala = h - s * 2 - (m ? 18 : 34); let k = m ? 24 : 40, T, kn; for (; k > 9; k -= .5) { kn = Math.min(k * 1.5, m ? 30 : 58); while (laius(nimi, kn, 800) > w - s * 2 && kn > 12) kn -= 1; T = read(`on ${tekst}${/[….]$/.test(tekst) ? '' : '.'}`, k, w - s * 2); if (kn * 1.35 + T.length * k * 1.28 <= ala) break; }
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
