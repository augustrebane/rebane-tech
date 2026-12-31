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
