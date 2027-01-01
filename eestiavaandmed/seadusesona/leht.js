// Sõnad seaduses: mäng, kus tuleb ära arvata, mis sõna seadus seletab, ja sõnastik seadustes seletatud sõnadest. Sõnastik on failis sonad.json (tooriistad/avaandmed/seadusesonad.py)
/** Mängu küsimused viies tasemes, iga järgmine on raskem: õige sõna, kolm valet, seletus sõna-sõnalt seadusest, seadus, paragrahv. */
const K = [
  [
    ['Tänav', 'Maantee', 'Õueala', 'Väljak', 'linnas, alevis või alevikus paiknev tee', 'Ehitusseadustik', 92],
    ['Parkimine', 'Peatumine', 'Hädapeatamine', 'Manööver', 'sõiduki ettekavatsetud seismajätmine kauemaks, kui seda on vaja sõitjate peale- või mahaminekuks või veose laadimiseks', 'Liiklusseadus', 2],
    ['Sõitja', 'Juht', 'Liikleja', 'Jalakäija', 'isik, kes kasutab liiklemiseks sõidukit, kuid ei juhi seda', 'Liiklusseadus', 2],
    ['Leibkond', 'Perekond', 'Korteriühistu', 'Suguvõsa', 'koos elavad isikud, keda seob ühine kodune majapidamine', 'Riikliku statistika seadus', 24],
    ['Jett', 'Mootorpaat', 'Purjelaud', 'Kummipaat', 'kokpitita, statsionaarmootoriga vesiturbiinsõiduk kogupikkusega kuni 4 meetrit, mida juhitakse istudes, põlvili või seistes', 'Meresõiduohutuse seadus', 2],
    ['Maantee', 'Kiirtee', 'Tänav', 'Jalgtee', 'väljaspool linnu, aleveid ja alevikke paiknev tee sõidukite ja jalakäijate liiklemiseks', 'Ehitusseadustik', 92],
    ['Epideemia', 'Haiguspuhang', 'Pandeemia', 'Karantiin', 'nakkushaiguse puhang, mis nõuab nakkustõrje meetmete laiaulatuslikku rakendamist', 'Nakkushaiguste ennetamise ja tõrje seadus', 2],
    ['Pimeda aeg', 'Öörahu', 'Polaaröö', 'Talveaeg', 'ajavahemik ehast koiduni, kui loodusliku valguse vähesuse tõttu on nähtavus alla 300 meetri', 'Liiklusseadus', 2],
    ['Loom', 'Uluk', 'Lemmikloom', 'Elusolend', 'imetaja, lind, roomaja, kahepaikne, kala või selgrootu', 'Loomakaitseseadus', 2],
    ['Roheala', 'Park', 'Õueala', 'Looduslik rohumaa', 'loodusliku või inimtekkelise päritoluga taimkattega ala linnas kui asustusüksuses, alevis ja alevikus ning küla tiheasustusega alal', 'Planeerimisseadus', 6],
    ['Kiirabi', 'Vältimatu abi', 'Päevaravi', 'Perearstiabi', 'ambulatoorne tervishoiuteenus eluohtliku haigestumise, vigastuse või mürgistuse esmaseks diagnoosimiseks ja raviks ning vajaduse korral abivajaja transpordiks haiglasse', 'Tervishoiuteenuste korraldamise seadus', 16],
    ['Patsient', 'Nakkushaige', 'Abivajaja', 'Ravikindlustatu', 'füüsiline isik, kes on avaldanud soovi saada või kes saab tervishoiuteenust', 'Tervishoiuteenuste korraldamise seadus', 3]
  ],
  [
    ['Möödumine', 'Möödasõit', 'Ümberpõige', 'Manööver', 'ühest või mitmest sõitvast sõidukist ettejõudmine oma sõidurajalt välja sõitmata', 'Liiklusseadus', 2],
    ['Ümberpõige', 'Möödasõit', 'Möödumine', 'Manööver', 'möödumine sõiduteel seisvast ühest või mitmest sõidukist või muust takistusest kasutatavalt sõidurajalt välja sõites', 'Liiklusseadus', 2],
    ['Hädapeatamine', 'Peatumine', 'Parkimine', 'Ümberpõige', 'sõiduki seismajätmine või -jäämine, kui sõidu jätkamine on ohtlik või tehniliselt võimatu', 'Liiklusseadus', 2],
    ['Sõidukite kolonn', 'Autorong', 'Ummik', 'Masinrong', 'kaks või enam üksteise järel organiseeritult liikuvat sõidukit', 'Liiklusseadus', 2],
    ['Autorong', 'Masinrong', 'Sõidukite kolonn', 'Veoauto', 'ühest või enamast vedavast autost (veduk) ja ühest või enamast haagisest või pukseeritavast seadmest koosnev sõidukite ühend', 'Liiklusseadus', 2],
    ['Täismass', 'Tühimass', 'Teljekoormus', 'Registrimass', 'valmistaja määratud juhi, sõitjate ja veosega täisvarustuses sõiduki suurim mass', 'Liiklusseadus', 2],
    ['Suursaared', 'Väikesaared', 'Saarvallad', 'Lääne-Eesti', 'Saaremaa, Hiiumaa ja Muhu', 'Püsiasustusega väikesaarte seadus', 2],
    ['Puhkepäev', 'Puhkus', 'Riigipüha', 'Nädalavahetus', 'katkestuseta 24-tunnine tööst vaba aeg, mida töötaja ja laevapere liige kasutab puhkamiseks temale sobivas vabalt valitud kohas', 'Meretöö seadus', 72],
    ['Vältimatu abi', 'Kiirabi', 'Eriarstiabi', 'Õendusabi', 'tervishoiuteenus, mida tervishoiutöötaja osutab olukorras, kus abi edasilükkamine või selle andmata jätmine võib põhjustada abivajaja surma või püsiva tervisekahjustuse', 'Tervishoiuteenuste korraldamise seadus', 5],
    ['Isend', 'Alamliik', 'Kooslus', 'Fossiil', 'igas arengujärgus loom, taim või seen või looma, taime või seene äratuntav osa', 'Looduskaitseseadus', 47],
    ['Töösulg', 'Streik', 'Koondamine', 'Tööseisak', 'töökatkestus tööandja või tööandjate ühingu või liidu algatusel, saavutamaks töötajatelt või nende ühingult või liidult järeleandmisi seaduslikes tööalastes nõudmistes', 'Kollektiivse töötüli lahendamise seadus', 2],
    ['Jalgtee', 'Kõnnitee', 'Jalgrattatee', 'Õueala', 'jalakäija, robotliikuri ja kergliikuriga liiklemiseks ettenähtud omaette tee, mis võib olla tähistatud asjakohase liiklusmärgiga', 'Liiklusseadus', 2],
    ['Reguleerija', 'Loots', 'Sõiduõpetaja', 'Liikluskorraldaja', 'oma pädevuse piires liiklejaid suunav või peatav isik', 'Liiklusseadus', 2]
  ],
  [
    ['Kuja', 'Krunt', 'Kõlvik', 'Eraldusriba', 'vähim lubatud vahemaa ehitiste vahel, mis määratakse õigusakti alusel', 'Planeerimisseadus', 6],
    ['Tähtaeg', 'Tähtpäev', 'Aegumine', 'Viivitus', 'kindlaksmääratud ajavahemik, millega on seotud õiguslikud tagajärjed', 'Tsiviilseadustiku üldosa seadus', 134],
    ['Omand', 'Valdus', 'Pant', 'Kasutusvaldus', 'isiku täielik õiguslik võim asja üle', 'Asjaõigusseadus', 68],
    ['Krunt', 'Katastriüksus', 'Kõlvik', 'Kuja', 'detailplaneeringuga määratud maa-ala, millele on antud ehitusõigus', 'Planeerimisseadus', 6],
    ['Ebaõnnestunud kõne', 'Kõnekatse', 'Kõnepost', 'Hädaabikõne', 'juhtum, mille korral ühendus loodi, kuid sellele ei vastatud või ühendust ei tekkinud elektroonilise side võrgu halduse tõttu', 'Elektroonilise side seadus', 2],
    ['Reeder', 'Kapten', 'Laevaagent', 'Sadamakapten', 'laeva omanik või laeva laevapereta prahtija, kes valdab laeva ja kasutab seda oma nimel', 'Kaubandusliku meresõidu seadus', 2],
    ['Valgala', 'Vesikond', 'Suubla', 'Üleujutusala', 'maa-ala, millelt kogu äravoolav pinnavesi voolab jõgede, ojade, paisjärvede, peakraavide, kanalite või järvede kaudu ühes jõesuudmes merre', 'Veeseadus', 26],
    ['Museaal', 'Eksponaat', 'Kultuurimälestis', 'Arhivaal', 'muuseumis arvele võetud kultuuriväärtusega asi, mille üle peetakse arvestust muuseumide rahvusvahelistest dokumenteerimispõhimõtetest lähtudes', 'Muuseumiseadus', 2],
    ['Kompromiss', 'Saneerimine', 'Pankrot', 'Võlanõustamine', 'võlgniku ja võlausaldajate vaheline kokkulepe võlgade tasumise kohta, mis seisneb võlgade vähendamises või nende tasumise tähtaja pikendamises', 'Pankrotiseadus', 178],
    ['Kinnipeetav', 'Vahistatu', 'Arestialune', 'Süüdistatav', 'vanglas vangistust kandev süüdimõistetu', 'Vangistusseadus', 2],
    ['Täisühing', 'Osaühing', 'Usaldusühing', 'Tulundusühistu', 'äriühing, milles kaks või enam osanikku tegutsevad ühise ärinime all ja vastutavad ühingu kohustuste eest solidaarselt kogu oma varaga', 'Äriseadustik', 79],
    ['Sihtasutus', 'Mittetulundusühing', 'Usaldusühing', 'Riigiasutus', 'eraõiguslik juriidiline isik, millel ei ole liikmeid ning mis on loodud vara valitsemiseks ja kasutamiseks põhikirjaliste eesmärkide saavutamiseks', 'Sihtasutuste seadus', 1],
    ['Erastamine', 'Tagastamine', 'Natsionaliseerimine', 'Kompenseerimine', 'omandireformi käigus riigi- ja munitsipaalomandis oleva vara tasu eest või tasuta andmine teiste isikute omandisse, mille tulemusena muutub vara omanik', 'Eesti Vabariigi omandireformi aluste seadus', 32]
  ],
  [
    ['Suubla', 'Valgala', 'Settebassein', 'Kogumismahuti', 'veekogu, veekogu osa või maapõue osa, kuhu juhitakse heitvett või saasteaineid', 'Veeseadus', 19],
    ['Kõlvik', 'Krunt', 'Kuja', 'Kinnistu', 'ühetaolise majandusliku kasutuse ja/või loodusliku seisundiga katastriüksuse osa, mida ei piiritleta piirimärkidega', 'Maakatastriseadus', 2],
    ['Ettekirjutus', 'Haldusleping', 'Üldkorraldus', 'Rahatrahv', 'haldusakt, mis paneb isikule kohustuse teha nõutav tegu või hoiduda keelatud teost', 'Asendustäitmise ja sunniraha seadus', 4],
    ['Avameri', 'Territoriaalmeri', 'Majandusvöönd', 'Sisemeri', 'mereala ja merepõhi, mis ulatub tavaliste või keskmiste loodete madalaima veetaseme märgist kaugemale', 'Jäätmeseadus', 7],
    ['Lähisõit', 'Rannasõit', 'Regulaarreis', 'Kaugsõit', 'meresõit Läänemerel sisenemiseta Kieli kanalisse', 'Meresõiduohutuse seadus', 2],
    ['Soetisvara', 'Ühisvara', 'Lahusvara', 'Pärandvara', 'vara, mille võrra abikaasa koguvara ületab tema põhivara', 'Perekonnaseadus', 47],
    ['Heide', 'Saastatus', 'Jäätmed', 'Reovesi', 'välisõhku, vette või pinnasesse otseselt või kaudselt väljutatav aine, vibratsioon, soojus või müra', 'Tööstusheite seadus', 5],
    ['Puistang', 'Prügila', 'Karjäär', 'Settebassein', 'insenerirajatis tahkete jäätmete ladustamiseks maapinnal', 'Jäätmeseadus', 35],
    ['Audit', 'Taatlemine', 'Ülevaatus', 'Järelevalve', 'tehniline kontroll, mille eesmärk on tuvastada seadme tehniline korrasolek ning ettenähtud otstarbel ja viisil kasutamise ohutus ning võimalikud olulised puudused', 'Seadme ohutuse seadus', 8],
    ['Väärtpaber', 'Volikiri', 'Kviitung', 'Veokiri', 'iga dokument, millega on seotud mingi varaline õigus selliselt, et seda ei ole võimalik dokumendist eraldi teostada', 'Võlaõigusseadus', 917],
    ['Vahetu sund', 'Hädakaitse', 'Kinnipidamine', 'Sunniraha', 'füüsilise isiku, looma või asja mõjutamine füüsilise jõu või tuli-, elektrišoki-, külm- või gaasirelva või erivahendi või enesekaitsevahendiga', 'Kaitseliidu seadus', 73],
    ['Retsipient', 'Doonor', 'Siirdaja', 'Patsient', 'isik, kellele tehakse vereülekanne', 'Vereseadus', 7],
    ['Punkerdamine', 'Lastimine', 'Sildumine', 'Lossimine', 'laeva varustamine mootorikütuse või -õlidega, sealhulgas alternatiiv- ja taastuvkütustega', 'Meresõiduohutuse seadus', 2]
  ],
  [
    ['Variisik', 'Luuraja', 'Reservväelane', 'Teabevaldaja', 'Kaitseväega töö- või teenistussuhtes olev isik, kes töö- või teenistussuhte varjamise või muudetud identiteedi abil aitab tagada tegevuse varjatust', 'Kaitseväe korralduse seadus', 37],
    ['Fluidum', 'Aerosool', 'Lahus', 'Kemikaal', 'gaas, vedelik või aur puhta faasina või nende segu, milles võib sisalduda ka tahke aine osakesi', 'Seadme ohutuse seadus', 3],
    ['Sihtkäsund', 'Sihtmäärang', 'Annak', 'Sundosa', 'testaatori korraldus, millega ta testamendis või pärimislepingus paneb pärijale või annakusaajale kohustuse, ilma et kellelgi tekiks sellele kohustusele vastavat õigust', 'Pärimisseadus', 73],
    ['Sihtmäärang', 'Sihtkäsund', 'Sundosa', 'Eelpärand', 'testaatori korraldus, millega ta testamendis või pärimislepingus kohustab pärijat või annakusaajat kasutama pärandvara või annakut kindlal sihtotstarbel', 'Pärimisseadus', 76],
    ['Abikogu', 'Alakogu', 'Muuseumikogu', 'Erakogu', 'muuseumi ülesandeid toetaval eesmärgil moodustatud kogu, millesse arvatud asjad ei ole museaalid', 'Muuseumiseadus', 2],
    ['Üldkorraldus', 'Määrus', 'Haldusleping', 'Ettekirjutus', 'haldusakt, mis on suunatud üldiste tunnuste alusel kindlaksmääratud isikutele või asja avalik-õigusliku seisundi muutmisele', 'Haldusmenetluse seadus', 51],
    ['Eriheide', 'Heide', 'Piirväärtus', 'Saastetasu', 'välisõhku väljutatava saasteaine heitkogus tooraine või toodangu ühiku kohta', 'Atmosfääriõhu kaitse seadus', 4],
    ['Taustatase', 'Piirväärtus', 'Läviväärtus', 'Nulltase', 'saasteainesisaldus või indikaatorväärtus põhjaveekogumis, milles ei esine või esineb väga vähe selle kogumi keemilist koostist mõjutavaid inimtekkelisi muutusi', 'Veeseadus', 77],
    ['Vesikond', 'Veehaare', 'Suubla', 'Rannikumeri', 'maa- ja mereala, mis koosneb ühest või mitmest kõrvuti asetsevast valgalast koos põhjavee ja rannikuveega ning mis on vee kasutamise ja kaitse korraldamise põhiüksus', 'Veeseadus', 26],
    ['Väärtuspäev', 'Arvelduspäev', 'Maksetähtpäev', 'Pangapäev', 'päev, mil makseteenuse pakkuja debiteerib maksja kontot või krediteerib saaja kontot ja mis on aluseks kontol oleva rahasumma intressi arvutamisel', 'Võlaõigusseadus', 709],
    ['Omakapital', 'Osakapital', 'Aktsiakapital', 'Põhivara', 'jääkosalus raamatupidamiskohustuslase varades pärast tema kõigi kohustiste mahaarvamist', 'Raamatupidamise seadus', 3],
    ['Hargtäiend', 'Liigisõna', 'Nimetuum', 'Rööpnimi', 'kohanime täiendav koostisosa, mis eristab korduvaid kohanimesid', 'Kohanimeseadus', 3],
    ['Repertuaar', 'Etenduskava', 'Plaadikogu', 'Andmebaas', 'teosed või autoriõigusega kaasnevate õiguste objektid, millega seotud õigusi teostab kollektiivse esindamise organisatsioon', 'Autoriõiguse seadus', 76]
  ]
];
/** Näide esilehe plaadil ja jagamispildil: sõna koos seletusega. Mängus seda sõna ei ole. */
const NAIDE = ['Noor', 'seitsme kuni kahekümne kuue aastane füüsiline isik', 'Noorsootöö seadus', 3]; let pildil = 0; window.pildiks = kast => { pildil = kast ? 2 : 1; L.uuesti(); };
const MITU = 10, TASE = K.length, algus = s => s[0].toUpperCase() + s.slice(1), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [R[i], R[j]] = [R[j], R[i]]; } return R; };
let vaade = 'mang', tase = 0, pakk = K.map(L => sega(L)), skoor = [], J = [], nr = 0, tehtud = [], valitud = null, VALIK = [], D, sona = null, L, kirjuta = () => {}, sisse = 0;
const uusMang = t => { tase = t; const P = pakk[t]; if (P.length < MITU) P.push(...sega(K[t].filter(q => !P.includes(q)))); J = P.splice(0, MITU); nr = 0; tehtud = []; kysi(); }, kysi = () => { valitud = null; VALIK = sega(J[nr].slice(0, 4)); sisse = performance.now(); }, oigeid = () => tehtud.filter(Boolean).length, vaated = () => valik('v', [['mang', 'Mäng'], ['sonad', 'Sõnastik']], vaade, 'Mida näidata');
/** Lause taseme lõpus: mis tuleb edasi või mitu vastust oli kõigi tasemete peale kokku õige. */
const TULEMUS = () => tase + 1 < TASE ? `Tase ${tase + 1} on läbi. Järgmine on raskem.` : skoor.filter(n => n >= 0).length === TASE ? `Kõik tasemed on läbi. ${TASE * MITU} küsimusest oli õige ${skoor.reduce((a, b) => a + b, 0)}.` : 'See oli kõige raskem tase.';
const tasemed = () => `<h2>Vali tase <small>${TASE} on kõige raskem</small></h2><div class="tasemed">${valik('t', K.map((_, i) => [i, i + 1]), tase, 'Tase')}</div>`;
/** Mäng: nupud jäävad pärast vastust samale kohale, nii ei hüppa paneelis midagi. */
function naitaMangu() {
  document.querySelector('.kohaotsi')?.setAttribute('hidden', ''); const labi = nr >= MITU, q = J[nr]; $('pealkiri').textContent = labi ? `Kümnest oli õige ${oigeid()}` : 'Arva ära, mis see on'; $('alapealkiri').textContent = labi ? TULEMUS() : `Tase ${tase + 1}. Küsimus ${nr + 1} / ${MITU}. Õigeid: ${oigeid()}.`;
  if (labi) sisuks(`<div class="tulemus"><button type="button" class="nupp" data-uus>${tase + 1 < TASE ? `Edasi tasemele ${tase + 2}` : 'Alusta algusest'}</button></div>${tasemed()}${vaated()}<h2>Need sõnad olid mängus</h2><dl class="sonad">${J.map((k, i) => `<div class="${tehtud[i] ? 'oige' : 'vale'}"><dt>${esc(k[0])}</dt><dd>${esc(k[4])}<small>${esc(k[5])}, § ${k[6]}</small></dd></div>`).join('')}</dl>`);
  else sisuks(`<p class="peidus" id="ss-kysimus">${esc(k4(q))}</p><div class="vastused" role="group" aria-label="Vali sõna" aria-describedby="ss-kysimus">${VALIK.map((s, i) => `<button type="button" data-s="${i}"${valitud !== null ? ` disabled class="${s === q[0] ? 'oige' : i === valitud ? 'vale' : 'muu'}"` : ''}>${esc(s)}</button>`).join('')}</div><div class="tulemus" aria-live="polite">${valitud === null ? '<span>Vali õige sõna.</span>' : `<span id="ss-tulemus"><b>${tehtud[nr] ? 'Õige!' : 'Vale.'}</b> <span class="peidus">Õige sõna on ${esc(q[0])}. </span>${esc(q[5])}, § ${q[6]}</span><button type="button" class="nupp" data-edasi aria-describedby="ss-tulemus">${nr + 1 < MITU ? 'Edasi' : 'Tulemus'}</button>`}</div>${tasemed()}${vaated()}`);
  L?.nimi(labi ? `Mäng on läbi. ${$('pealkiri').textContent}.` : `Seaduse lehel on kirjas: ${k4(q)}. ${valitud === null ? 'Sõna on puudu.' : `Sõna on ${q[0]}.`}`); L?.uuesti();
}
const k4 = q => `… on ${q[4]}`;
/** Sõnastik: otsing, näited ja ühe sõna kõik seletused. */
async function naitaSonu() {
  document.querySelector('.sisu').scrollTop = 0;
  $('pealkiri').textContent = sona ? algus(sona) : 'Mida sõna seaduses tähendab?'; if (!D) { $('alapealkiri').textContent = 'Laen sõnastikku …'; sisuks(vaated()); try { D = await hangi('sonad.json'); } catch (e) { return viga($('info'), e); } if (vaade !== 'sonad') return; }
  if (!document.querySelector('.kohaotsi')) kirjuta = loendiotsing('sona', 'Kirjuta sõna, näiteks puue', 'Sõna otsing', leia, q => { sona = q.s; naitaSonu(); }, () => { sona = null; naitaSonu(); }); document.querySelector('.kohaotsi').removeAttribute('hidden');
  const R = sona ? D.r.filter(r => r[0] === sona) : [], M = new Map(); for (const r of D.r) M.set(r[0], (M.get(r[0]) || 0) + 1); const mitu = [...M].filter(r => r[1] > 2).sort((a, b) => b[1] - a[1]);
  $('alapealkiri').textContent = sona ? R.length > 1 ? `${R.length} seadust seletab seda sõna erinevalt.` : `Nii seletab seda sõna ${D.s[R[0][2]]}, § ${R[0][3]}.` : `${nf(M.size)} sõna ${D.s.length} seadusest, seisuga ${kp(D.seis)}.`; const nupud = L => `<div class="kiibid">${L.map(s => `<button type="button" data-sona="${esc(s)}">${esc(algus(s))}</button>`).join('')}</div>`;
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
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#1d1b45', '#43325f'], 60); const labi = !pildil && vaade === 'mang' && nr >= MITU, w = Math.min(r.w - (m ? 14 : 90), m ? 400 : 760), h = Math.min(r.h - (m ? 16 : 60), m ? 300 : 560), u = rahulik.matches ? 1 : Math.min(1, (performance.now() - sisse) / 380), e = 1 - (1 - u) ** 3, x = r.x + (r.w - w) / 2, y = r.y + (r.h - h) / 2 + (1 - e) * 18, s = m ? 18 : 40;
  if (u < 1) L.uuesti(); paber(x, y, w, h, -.032, '#c9b994'); paber(x, y, w, h, .021, '#ddd0ae'); c.globalAlpha = .35 + .65 * e; paber(x, y, w, h, 0, '#f6edd8'); c.globalAlpha = 1; c.save(); c.beginPath(); c.roundRect(x, y, w, h, m ? 12 : 18); c.clip(); c.textAlign = 'right'; c.font = `800 ${h * 1.1}px Bricolage, system-ui, sans-serif`; c.fillStyle = 'rgba(122,90,43,.09)'; c.fillText('§', x + w * 1.02, y + h * .93); c.textAlign = 'left'; c.restore();
  const tume = '#2a2140', kahv = '#7a5a2b', punkt = (i, X, Y) => ketas(X, Y, m ? 3.6 : 5.5, i < tehtud.length ? tehtud[i] ? '#2c8f5d' : '#c0453a' : i === nr ? kahv : 'rgba(122,90,43,.28)');
  if (labi) { const veerge = 2, k0 = Math.min(m ? 16 : 27, (h - s * 2) / 5 / 1.7), rida = (h - s * 2) / 5; J.forEach((q, i) => { const X = x + s + (i / 5 | 0) * (w - s * 2) / veerge, Y = y + s + (i % 5 + .5) * rida, v = tehtud[i] ? '#2c8f5d' : '#c0453a'; let k = k0; while (laius(q[0], k, 750) > (w - s * 2) / veerge - k0 * 1.7 && k > 9) k -= .5; ketas(X + k0 * .5, Y, k0 * .5, v); kriips('#fff', k0 * .13, () => { const a = X + k0 * .5, b = k0 * .2; if (tehtud[i]) { c.moveTo(a - b, Y); c.lineTo(a - b * .25, Y + b * .75); c.lineTo(a + b * 1.05, Y - b * .8); } else { c.moveTo(a - b, Y - b); c.lineTo(a + b, Y + b); c.moveTo(a + b, Y - b); c.lineTo(a - b, Y + b); } }); silt(q[0], X + k0 * 1.4, Y + k * .35, { k, p: 750, j: 'left', v: tume, l: 0 }); }); return; }
  const q = vaade === 'mang' && !pildil ? J[nr] : null, R = !q && D && (D.r.find(r => r[0] === (sona || 'kuja')) || D.r[0]); if (!q && !R && !pildil) return; const nimi = pildil ? NAIDE[0] : q ? valitud === null ? '' : q[0] : algus(R[0]), tekst = pildil ? NAIDE[1] : q ? q[4] : R[1], viide = pildil ? pildil > 1 ? '' : `${NAIDE[2]}, § ${NAIDE[3]}` : q ? valitud === null ? `Tase ${tase + 1}` : `${q[5]}, § ${q[6]}` : `${D.s[R[2]]}, § ${R[3]}`;
  const ala = h - s * 2 - (m ? 18 : 34); let k = m ? 24 : 40, T, kn; for (; k > 9; k -= .5) { kn = Math.min(k * 1.5, m ? 30 : 58); while (laius(nimi, kn, 800) > w - s * 2 && kn > 12) kn -= 1; T = read(`on ${tekst}${/[….]$/.test(tekst) ? '' : '.'}`, k, w - s * 2); if (kn * 1.35 + T.length * k * 1.28 <= ala) break; }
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
