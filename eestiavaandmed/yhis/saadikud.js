// Riigikogu lõpphääletuste lehtede (riigikogu, saadik, fraktsioonid) ühine osa: andmed, kuupäevad ja istekohad poolkaares. Vajab alus.js, lava.js, kujud.js ja riik.js.
// Fail riigikogu.json (tooriistad/avaandmed/riik.py): read = [kuupäev, eelnõu nimi, nimi inglise keeles, [poolt, vastu, erapooletu, kohal, puudus], tulemuse põhjus 1–4]; fraktsioonid = [ametlik nimi, nimi lehel, ametlik nimi inglise keeles]; saadikud = [nimi, [[mitmendast hääletusest alates, fraktsiooni number]], häälte rida 0–4 samas järjekorras, tühik = ei olnud siis saadik]
// Saadiku hääl on avalik teave. Näitame seda erapooletult: edetabelit ei ole, fraktsioonid on alati suuruse järgi ja erakondade värve ei kasuta.
var INGLISE = document.documentElement.lang === 'en';
const KOHTI = 101, HAALEVARV = ['#7fe0b8', '#ff8a66', '#c9a4ff', '#7486d6', '#39437f'], HAALEKIRI = [...HAALEVARV.slice(0, 3), '#a9b8f0', '#c3cdea'];
const KUUNIMI = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], kuunimi = (k, lopp = '') => INGLISE ? new Date(Date.UTC(2026, k, 1)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }) : lopp ? KUUNIMI[k].replace(/i?$/, 'i').replace(/beri$/, 'bri') + lopp : KUUNIMI[k];
/** „17. detsember“; lõpp „l“, „st“ või „ni“ annab „17. detsembril“, „detsembrist“, „detsembrini“. */
const paev = (d, lopp) => `${+d.slice(8)}${INGLISE ? '' : '.'}\u00a0${kuunimi(+d.slice(5, 7) - 1, lopp)}`;
const eelnou = q => INGLISE ? q[2] || `“${q[1]}”` : q[1], lyhem = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[ ,]+\S*$/, '') + ' …', haali = s => s[0] + s[1] + s[2];
/** Eelnõu nimi inimese keeles: [mida hääletati, täpsustus]. „Alkoholiseaduse ja teiste seaduste muutmise seadus (bürokraatia vähendamine)“ → „Bürokraatia vähendamine“ ja „Alkoholiseaduse ja teiste seaduste muutmine“. Ametlik nimi on eelnou(q). */
const lihtne = q => {
  let n = eelnou(q), teema = ''; const m = n.match(/ \(([^()]{6,})\)$/); if (m && !m[1].startsWith('RT I') && !(INGLISE && / and [A-Z]/.test(m[1]))) { teema = m[1][0].toUpperCase() + m[1].slice(1); n = n.slice(0, m.index); }
  n = INGLISE ? n.replace(/^Act amending /, 'Changes to ').replace(/^Act supplementing /, 'Additions to ').replace(/^Act ([a-z]+ing) /, (_, s) => s[0].toUpperCase() + s.slice(1) + ' ')
    : n.replace(/ muutmise ning (.+) kehtetuks tunnistamise seadus$/, ' muutmine ning $1 kehtetuks tunnistamine').replace(/ muutmise (?:ja|ning) sell\S+ (?:seonduvalt|tulenevalt|seoses) teiste seaduste muutmise seadus$/, ' ja teiste seaduste muutmine').replace(/(muut|täienda|ratifitseeri|heakskiit|kehtetuks tunnista)mise seadus$/, '$1mine').replace(/^Riigikogu otsuse (.+) muutmine$/, 'Riigikogu otsuse muutmine: $1').replace(' Eesti riigi rahvusvaheliste kohustuste täitmisel', '');
  return teema ? [teema, n] : [n, ''];
};

/** Hääletused R, saadikud S tähestiku järjekorras ja fraktsioonid F suuruse järgi (viimase hääletuse ajal), fraktsiooni mittekuuluvad lõpus. */
let HA; async function laeHaaled() {
  let D = await andmed('riigikogu'); if (!D.saadikud) D = await hangi('../andmed/riigikogu.json'); /* värskes failis ei pruugi nimelisi hääli veel olla */ const R = D.read, vorrelda = new Intl.Collator(INGLISE ? 'en' : 'et').compare, voti = n => n.replace(/^(.*) (\S+)$/, '$2 $1');
  const S = D.saadikud.map(([n, fr, v]) => ({ n, fr, v })).sort((a, b) => vorrelda(voti(a.n), voti(b.n))); HA = { D, R, S, arv: [] };
  HA.F = D.fraktsioonid.map(([a, n, e], i) => ({ i, et: n, n: INGLISE ? e.replace(/^Estonian | Parliamentary Group$/g, '') : n, taisnimi: INGLISE ? e : a, tahis: { Keskerakond: INGLISE ? 'Centre' : 'Kesk', Sotsiaaldemokraadid: 'SDE', EKRE: 'EKRE', Fraktsioonita: INGLISE ? 'Non-affiliated' : 'Fraktsioonita', Reformierakond: 'Reform' }[n] || (INGLISE ? e.replace(/^Estonian | (Party )?Parliamentary Group$/g, '') : n), muud: a.startsWith('Fraktsiooni mitte'), kohti: fraktsiooniArv(R.length - 1, i).reduce((x, y) => x + y, 0) }));
  HA.F.sort((a, b) => a.muud - b.muud || b.kohti - a.kohti || vorrelda(a.n, b.n)); return HA;
}
/** Fraktsiooni nimi ühe inimese juures. */
const liikmeKohta = f => f.muud ? INGLISE ? 'non-affiliated' : 'fraktsioonita' : f.n;
/** Saadiku hääl hääletusel `i`: 0–4, -1 = ei olnud siis saadik. */
const haal = (s, i) => { const k = s.v[i]; return k === undefined || k === ' ' ? -1 : +k; };
/** Fraktsiooni number hääletuse `i` ajal. */
const fraktsioonis = (s, i) => { let f = s.fr[0][1]; for (const [a, b] of s.fr) if (a <= i) f = b; return f; };
/** Fraktsiooni `f` hääled hääletusel `i`: [poolt, vastu, erapooletu, kohal, puudus]. */
const fraktsiooniArv = (i, f) => { const A = HA.arv[i] ??= HA.S.reduce((A, s) => { const z = haal(s, i); if (z >= 0) (A[fraktsioonis(s, i)] ??= [0, 0, 0, 0, 0])[z]++; return A; }, {}); return A[f] || [0, 0, 0, 0, 0]; };
/** Fraktsiooni enamus: hääl, mille andis üle poole hääletanud liikmetest. Kui hääletas alla kolme liikme või üle poole ei ole, siis -1. */
const enamus = (i, f) => { const a = fraktsiooniArv(i, f), n = haali(a); return n < 3 ? -1 : [0, 1, 2].findIndex(k => a[k] * 2 > n); };
/** Hääletused, mille ajal ta oli Riigikogu liige. */
const omad = s => HA.R.map((_, i) => i).filter(i => haal(s, i) >= 0), viimati = s => fraktsioonis(s, s.v.trimEnd().length - 1), fraktsioon = i => HA.F.find(f => f.i === i);
/** Mitu korda andis ta sama hääle mis fraktsiooni enamus: [sama, võrreldud]. */
const sama = s => omad(s).reduce((q, i) => { const z = haal(s, i), f = fraktsioonis(s, i), e = z > 2 || fraktsioon(f).muud ? -1 : enamus(i, f); return e < 0 ? q : [q[0] + (e === z), q[1] + 1]; }, [0, 0]);
/** Hääletuse koht aadressis: kuupäev ja mitmes hääletus sel päeval. */
const haaletuseTunnus = i => `${HA.R[i][0]}|${i - HA.R.findIndex(q => q[0] === HA.R[i][0]) + 1}`, haaletusTunnusest = t => { const m = t.match(/^(\d{4}-\d\d-\d\d)(?:\|(\d+))?$/), i = m ? HA.R.findIndex(q => q[0] === m[1]) + (+m[2] || 1) - 1 : -1; return m && HA.R[i]?.[0] === m[1] ? i : -1; };
const leheLink = (leht, t) => `../${leht}/${INGLISE ? 'en.html' : ''}#${encodeURIComponent(t)}`, haaletuseLink = i => leheLink('riigikogu', haaletuseTunnus(i)), saadikuLink = s => leheLink('saadik', s.n);

/* ---- Istekohad ---- */
/** 101 kohta kuues reas poolkaarel vasakult paremale; `L` on rühmade suurused, rühmade vahel on kitsas vahe. `vari` on ruum kaarenimedele, `alla` ruum kirjadele kaare all. P = [x, y, rühma number], kaared = rühma algus- ja lõppnurk välisringil. */
function kohad(L = [KOHTI], vari = 0, alla = 0) {
  const r = vaba(), m = MOB(), G = L.length, S = Math.min(r.w * (m ? .47 : .44) - vari, (r.h - vari - alla - (m ? 40 : 110)) * .95), cx = r.x + r.w / 2, cy = r.y + r.h / 2 + S * .5 + (vari - alla) / 2 - (m ? 4 : 20), read = Array.from({ length: 6 }, (_, i) => S * (.42 + .116 * i)), kokku = read.reduce((a, b) => a + b, 0), N = read.map(x => Math.round(KOHTI * x / kokku)), vahe = S * .045; N[5] += KOHTI - N.reduce((a, b) => a + b, 0);
  const otsad = L.map((_, g) => L.slice(0, g + 1).reduce((a, b) => a + b, 0)), kaared = L.map(() => [9, 0]);
  const P = read.flatMap((x, i) => Array.from({ length: N[i] }, (_, k) => [k / (N[i] - 1), x, i])).sort((a, b) => a[0] - b[0] || a[2] - b[2]).map(([u, x, i], n) => { const g = Math.max(0, otsad.findIndex(o => n < o)), a = Math.PI + u * (Math.PI - (G - 1) * vahe / x) + g * vahe / x; kaared[g] = [Math.min(kaared[g][0], a), Math.max(kaared[g][1], a)]; return [cx + Math.cos(a) * x, cy + Math.sin(a) * x, g]; });
  return { cx, cy, S, P, kaared, d: S * .045 };
}
/** Üks koht: värviline ring, puudujal tume ring heleda äärega. */
function iste(x, y, d, z) { if (z !== 4) return ketas(x, y, d, HAALEVARV[z] || '#aebcf3'); ketas(x, y, d, '#262d62'); c.strokeStyle = '#6470b4'; c.lineWidth = MOB() ? 1.2 : 1.8; c.beginPath(); c.arc(x, y, d - .6, 0, 7); c.stroke(); }
/** Rühmade nimed kaarega mööda ringide välisserva. */
function kaarenimed(nimed, { cx, cy, S, d, kaared }) {
  const k = MOB() ? S < 150 ? 10.5 : 12 : 15, r = S + d + (MOB() ? 6 : 9); c.font = `650 ${k}px Bricolage, system-ui, sans-serif`; c.fillStyle = '#dfe6f5'; c.textAlign = 'center'; let lopp = 0;
  nimed.forEach((L, g) => { const [a, b] = kaared[g], ruum = (b - a) * S + d * 4.4, t = L.find(t => c.measureText(t).width <= ruum); if (!t) return; let n = Math.max(lopp, (a + b) / 2 - c.measureText(t).width / 2 / r); for (const q of t) { const w = c.measureText(q).width / r; c.save(); c.translate(cx + Math.cos(n + w / 2) * r, cy + Math.sin(n + w / 2) * r); c.rotate(n + w / 2 + Math.PI / 2); c.fillText(q, 0, 0); c.restore(); n += w; } lopp = n + k * .4 / r; }); c.textAlign = 'left';
}
/** Lähim koht vajutusele: number või -1. */
const lahimKoht = ({ P, d }, x, y) => { let j = -1, k = Math.max(20, d * 1.8); P.forEach(([a, b], i) => { const u = Math.hypot(a - x, b - y); if (u < k) { k = u; j = i; } }); return j; };
