// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Valimiste lehtede ühine osa: Riigikogu valimisringkonnad ja read, millele saab vajutada. Vajab alus.js ja tervis.js; kaardiga lehel ka vallakaart.js
var INGLISE = document.documentElement.lang === 'en';      // var: sama nimi on ka failis saadikud.js ja võrdluse leht laeb mõlemad
/** Ringkondade nimed numbri järgi, esimene on number 1. */
const RINGKOND = ['Haabersti, Põhja-Tallinn and Kristiine', 'Kesklinn, Lasnamäe and Pirita', 'Mustamäe and Nõmme', 'Harju and Rapla counties', 'Hiiu, Lääne and Saare counties', 'Lääne-Viru County', 'Ida-Viru County', 'Järva and Viljandi counties', 'Jõgeva and Tartu counties', 'Tartu city', 'Võru, Valga and Põlva counties', 'Pärnu County'];
/** Mis ringkonnas on maakond; järjekord on sama mis failis yhis/maakonnad.json. */
const MAAKONNA_RINGKOND = [4, 5, 7, 9, 8, 5, 6, 11, 12, 4, 5, 9, 11, 8, 11];
/** Linna või valla ringkonna number. Tallinnas on kolm ringkonda, seal on vastus 0. */
const ringkonnas = v => v.n === 'Tallinn' ? 0 : v.n === 'Tartu linn' ? 10 : MAAKONNA_RINGKOND[v.mk];
/** Ringkonna valimine loendist; `koik`: esimese rea tekst, kui valida saab ka kogu Eesti. */
const ringkonnavalik = (on, koik) => `<label class="ametivalik">District<select id="ringkond">${koik ? `<option value="0">${koik}</option>` : ''}${RINGKOND.map((n, i) => `<option value="${i + 1}"${i + 1 === on ? ' selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></label>`;
/** Read, millele saab vajutada, ilma tulbata: [tunnus, nimi, väärtus, värv]. */
const nupuread = (L, voti, on) => `<ul class="maakonnad jaamad tervisread paljas">${L.map(([i, n, t, v]) => `<li><button type="button" data-${voti}="${i}" aria-pressed="${on(i)}"><span>${v ? `<em style="--c:${v}"></em>` : ''}${n}</span><b>${t}</b></button></li>`).join('')}</ul>`;
/** 2027. aasta tähtsad päevad, 0 on 1. jaanuar: algus, lõpp, nimi, selgitus, kas siis saab hääletada. */
const SUNDMUS = [
  [5, 5, 'Polling stations are announced', 'Municipalities decide on polling stations by this day at the latest.', 0],
  [20, 20, 'Deadline for submitting candidates', 'Candidates can be submitted until 18:00.', 0],
  [25, 25, 'Candidates are known', 'The National Electoral Committee registers the candidates by this day.', 0],
  [35, 35, 'Your electoral district is fixed', 'Your district depends on your address in the population register on this day. Later moves do not count.', 0],
  [50, 55, 'Voting abroad', 'You can vote at Estonian embassies and consulates on at least two days.', 1],
  [59, 64, 'Online voting', 'You can vote online from 9:00 on 1 March until 20:00 on 6 March, at night too.', 1],
  [59, 62, 'Advance voting', 'At least one polling station is open in every municipality. People who live elsewhere in Estonia can vote there too.', 1],
  [63, 64, 'All polling stations are open', 'Advance voting now takes place at all polling stations, but only in your own district. You can also vote at home.', 1],
  [65, 65, 'Election day', 'Polling stations are open 9:00–20:00. You can vote on paper only in your own district. Counting starts at 20:00.', 1],
  [66, 66, 'Votes are recounted', 'Municipalities and the State Electoral Office count the votes a second time.', 0]];
/** Millal saab päeval `d` hääletada: [internetis, jaoskonnas, kodus]; `ei`: tekst siis, kui ei saa. */
const haaletusajad = (d, ei) => [d === 59 ? 'from 9:00' : d === 64 ? 'until 20:00' : d > 59 && d < 64 ? 'all day and night' : ei, d === 65 ? '9:00–20:00' : d > 62 && d < 65 ? '12:00–20:00' : d > 58 && d < 63 ? 'some open, 12:00–20:00' : ei, d > 62 && d < 66 ? '9:00–20:00' : ei];
