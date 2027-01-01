// Valimiste lehtede ühine osa: Riigikogu valimisringkonnad ja read, millele saab vajutada. Vajab alus.js ja tervis.js; kaardiga lehel ka vallakaart.js
var INGLISE = document.documentElement.lang === 'en';      // var: sama nimi on ka failis saadikud.js ja võrdluse leht laeb mõlemad
/** Ringkondade nimed numbri järgi, esimene on number 1. */
const RINGKOND = ['Haabersti, Põhja-Tallinn ja Kristiine', 'Kesklinn, Lasnamäe ja Pirita', 'Mustamäe ja Nõmme', 'Harju- ja Raplamaa', 'Hiiu-, Lääne- ja Saaremaa', 'Lääne-Virumaa', 'Ida-Virumaa', 'Järva- ja Viljandimaa', 'Jõgeva- ja Tartumaa', 'Tartu linn', 'Võru-, Valga- ja Põlvamaa', 'Pärnumaa'];
/** Mis ringkonnas on maakond; järjekord on sama mis failis yhis/maakonnad.json. */
const MAAKONNA_RINGKOND = [4, 5, 7, 9, 8, 5, 6, 11, 12, 4, 5, 9, 11, 8, 11];
/** Linna või valla ringkonna number. Tallinnas on kolm ringkonda, seal on vastus 0. */
const ringkonnas = v => v.n === 'Tallinn' ? 0 : v.n === 'Tartu linn' ? 10 : MAAKONNA_RINGKOND[v.mk];
/** Ringkonna valimine loendist; `koik`: esimese rea tekst, kui valida saab ka kogu Eesti. */
const ringkonnavalik = (on, koik) => `<label class="ametivalik">Ringkond<select id="ringkond">${koik ? `<option value="0">${koik}</option>` : ''}${RINGKOND.map((n, i) => `<option value="${i + 1}"${i + 1 === on ? ' selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></label>`;
/** Read, millele saab vajutada, ilma tulbata: [tunnus, nimi, väärtus, värv]. */
const nupuread = (L, voti, on) => `<ul class="maakonnad jaamad tervisread paljas">${L.map(([i, n, t, v]) => `<li><button type="button" data-${voti}="${i}" aria-pressed="${on(i)}"><span>${v ? `<em style="--c:${v}"></em>` : ''}${n}</span><b>${t}</b></button></li>`).join('')}</ul>`;
/** 2027. aasta tähtsad päevad, 0 on 1. jaanuar: algus, lõpp, nimi, selgitus, kas siis saab hääletada. */
const SUNDMUS = [
  [5, 5, 'Selgub, kus saab hääletada', 'Vallad ja linnad määravad jaoskonnad hiljemalt sel päeval.', 0],
  [20, 20, 'Kandidaatide esitamine lõpeb', 'Kandidaate saab esitada kella 18.00-ni.', 0],
  [25, 25, 'Kandidaadid on teada', 'Vabariigi Valimiskomisjon registreerib kandidaadid hiljemalt sel päeval.', 0],
  [35, 35, 'Sinu ringkond pannakse paika', 'Ringkond sõltub aadressist, mis on sel päeval rahvastikuregistris. Hilisemat kolimist enam ei arvestata.', 0],
  [50, 55, 'Hääletamine välismaal', 'Eesti saatkondades ja konsulaatides saab hääletada vähemalt kahel päeval.', 1],
  [59, 64, 'E-hääletamine', 'Internetis saab hääletada 1. märtsi kella 9.00-st 6. märtsi kella 20.00-ni, ka öösel.', 1],
  [59, 62, 'Eelhääletamine', 'Igas vallas ja linnas on avatud vähemalt üks jaoskond. Seal saavad hääletada ka need, kes elavad mujal Eestis.', 1],
  [63, 64, 'Kõik jaoskonnad on avatud', 'Eelhääletamine käib nüüd kõigis jaoskondades, aga ainult oma ringkonnas. Hääletada saab ka kodus.', 1],
  [65, 65, 'Valimispäev', 'Jaoskonnad on avatud kell 9.00–20.00. Paberil saab hääletada ainult oma ringkonnas. Kell 20.00 algab häälte lugemine.', 1],
  [66, 66, 'Hääled loetakse üle', 'Vallad, linnad ja valimisteenistus loevad hääled teist korda.', 0]];
/** Millal saab päeval `d` hääletada: [internetis, jaoskonnas, kodus]; `ei`: tekst siis, kui ei saa. */
const haaletusajad = (d, ei) => [d === 59 ? 'alates kella 9.00-st' : d === 64 ? 'kuni kella 20.00-ni' : d > 59 && d < 64 ? 'kogu ööpäev' : ei, d === 65 ? '9.00–20.00' : d > 62 && d < 65 ? '12.00–20.00' : d > 58 && d < 63 ? 'mõned avatud, 12.00–20.00' : ei, d > 62 && d < 66 ? '9.00–20.00' : ei];
