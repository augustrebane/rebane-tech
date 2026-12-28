// Puurkaevu läbilõike tõlge lihtsasse keelde: kivimi nimi ja vanuse kood andmetest, vanused rahvusvahelisest ajaskaalast (06/2026)
const AJAD = {
  Q: { n: 'Jääaeg ja hilisem aeg', l: 'Jääaeg', v: [0, 2.58] }, D: { n: 'Devon', v: [359, 420] }, S: { n: 'Silur', v: [420, 443] }, O: { n: 'Ordoviitsium', v: [443, 487] }, C: { n: 'Kambrium', v: [487, 539] }, V: { n: 'Ediacara', v: [539, 635] }, A: { n: 'Aluskord', v: [1600, 1900] },
};
/* Eesti ladude ja kihistute ligikaudne vanus miljonites aastates */
const LADE = {
  D: { pl: 380, dg: 378, am: 382, 'šv': 383, sv: 383, gj: 384, br: 386, ar: 388, tr: 388, nr: 391, pr: 393, rz: 398, 'tž': 415, tl: 415 },
  S: { oh: 420, kg: 421, kr: 423, pd: 425, rt: 428, jg: 430, jn: 432, sk: 430, ad: 435, rk: 439, jr: 442, tm: 442, hl: 442, vr: 442 },
  O: { pr: 444, prg: 447, vr: 449, nb: 450, sn: 450, rk: 451, rg: 451, on: 452, kl: 453, kh: 454, jh: 454, hl: 455, tt: 455, id: 455, kk: 457, uh: 460, 'kõ': 460, ls: 462, 'vä': 462, as: 464, kn: 466, tl: 468, vl: 470, bl: 473, lt: 475, tb: 477, pk: 485, kr: 484, ml: 485 },
  C: { 'ül': 492, ts: 518, pr: 518, lk: 520, sr: 522, ln: 530, vs: 527, ir: 512, dm: 508, pt: 505, rh: 510 }, V: { kt: 550, gd: 555, vr: 545 },
};
const PIKK = { D: [359, 382, 393, 420], S: [420, 427, 433, 443], O: [443, 458, 471, 487] };
/** Üks vanuse kood, nt „O2ls" → { a: 'O', v: 462 }. */
function yksVanus(s, eelmine) {
  s = s.trim().replace(/^(?:Є|E(?=\d))/, 'C').replace(/^\(?E\)?\s*\(?(?:V|(?=kt|gd|vr|kr))/, 'V').replace(/^0(?=\d)/, 'O').replace(/^(cm|ca|€)/i, 'C').replace(/^(PR|PP|MP|AR|A)\b.*|^(PR|PP|AR).*/i, 'A');
  let r = /^([DSOCVA])\s*(\d)?(?:-\d)?\s*([a-zõäöüšž]{0,3})/i.exec(s), a = r?.[1].toUpperCase(), d = +r?.[2], k = (r?.[3] || '').toLowerCase().replace('in', 'ln');
  if (r && /[a-z]/.test(r[1]) && !r[2]) r = null; if (!r && eelmine) { r = /^(\d)?\s*([a-zõäöüšž]{2,3})/i.exec(s); if (r) { a = eelmine; k = r[2].toLowerCase(); } } if (!r) return null;
  if (a === 'O' && k === 'vr' && d === 1) return { a, v: 480 }; const L = LADE[a] || {}, v = L[k] ?? L[k.slice(0, 2)]; if (v) return { a, v };
  return { a, r: a === 'S' && d === 1 ? [427, 443] : a === 'S' && d ? [420, d === 2 ? 433 : 427] : a === 'O' && d ? [[471, 487], [458, 471], [443, 458]][d - 1] : a === 'D' && d ? [[393, 420], [382, 393], [359, 382]][d - 1] : AJAD[a].v };
}
/** Kihi vanus: { a: ajastu täht, v: [noorem, vanem] miljonit aastat }; `noor`: pärast jääaega. */
function vanus(kood) {
  const s = String(kood || '').trim(); if (!s) return null;
  if (/Q/i.test(s) && !/^[DSOCV]\d/.test(s) || /^[a-z, +]*\(?I+V?\b/.test(s) || /^[a-z]+I+(gl|jr\d?)?$/.test(s)) return { a: 'Q', v: [0, 2.58], noor: !/I{2,}|[23]|Q1/i.test(s) && /IV|4/i.test(s), jaa: /g/.test(s.replace(/lg|fg|gl/g, '')) || /^g|gl$|_g/.test(s) };
  const O = []; for (const t of s.split(/\s*[-–,+/;]\s*/)) { const x = yksVanus(t, O.at(-1)?.a); if (x) O.push(x); } if (!O.length) return null;
  const A = O.flatMap(x => x.v ? [x.v] : x.r), noorem = O.reduce((p, q) => (AJAD[q.a].v[0] < AJAD[p.a].v[0] ? q : p)); return { a: noorem.a, b: O.reduce((p, q) => (AJAD[q.a].v[0] > AJAD[p.a].v[0] ? q : p)).a, v: [Math.min(...A), Math.max(...A)] };
}
/* Kivimid: [tunnus, lihtne nimi, otsitav tüvi]. Loeb see, mis on nimes eespool */
const KIVI = [
  ['must', 'Must kilt', /argill?iit|dikt[üuo]+neema|kilt(?!\w)|graptoliit|dictyonema/], ['pohja', 'Graniit ja gneiss', /grani|gneis|migmat|kvartsiit|amfibol|kristall?i|aluskor|gabro|diorii|rapakivi|vilgu|p[üu]roks|metam|pegmat|tardkiv|murenemisk/], ['tuhk', 'Vulkaaniline tuhk', /bentoniit/], ['pyriit', 'Püriit', /p[üu]riit(?!i)/], ['bret', 'Kivitükkidest kivi', /bret[šs]a|impakt/], ['tyhi', 'Tühimik maa sees', /t[üu]himik|kaeve ?õõ|t[üu]he\b|kaevanduskäi|kaevandatud/],
  ['polev', 'Põlevkivi', /p[õo]levkivi|kukersii/], ['rahk', 'Paerähk', /r[äa]hk|r[äa]hast|kivipuru|paetük/], ['moreen', 'Moreen', /mo+reen/], ['mergel', 'Mergel', /merg[el]|domeriit/], ['dolo', 'Dolokivi', /dolo/], ['lubja', 'Lubjakivi', /l[iu][bv]jaki|lubajk|lubajak|lubjali|ubjaki|paekivi|paas\b|\bpae/],
  ['roheline', 'Roheline liivakivi', /glaukon/], ['liivakivi', 'Liivakivi', /l+i+[vn]aki|konglomera|oobol|fosfori|graveliit/], ['peen', 'Peen liivakivi', /aleur[oi]?lii?t|aleuro/], ['tais', 'Täitepinnas', /t[äa]ite|kultuur|asfalt|betoon|ehitus|praht|pr[üu]gi|teekate|puistepin|puistang|tehis|tootmisj|poolkoks|killustik|t[äa]ide\b/],
  ['turvas', 'Turvas', /turvas|turba|muda\b|sapropee|allikalu|j[äa]rvelu/], ['segu', 'Liiva ja savi segu', /saviliiv|liivsavi|savi-liiv|liiv-savi/], ['muld', 'Muld', /muld|mulla|mullak|huumus|kasvukiht|kasvupin/], ['kruus', 'Kruus', /kruus|kruss|veeri[sm]|munak|klibu|rahnu|kivid|kivine/], ['savi', 'Savi', /savi/], ['peenliiv', 'Peen liiv', /aleuri|m[öo]ll|tolm/], ['liiv', 'Liiv', /liiv/],
];
/** Kivimi lihtne nimi. `v` on vanuse tulemus. */
function kivim(nimi, v) {
  let s = String(nimi || '').toLowerCase().replace(/\s+/g, ' ').trim(); const m = /^(.{3,60}?) (?:vahekiht\S*|kihtidega|läätsedega|vahek\S*) (?=\S)(.*)$/.exec(s); if (m && !/^(ja|ning|ning|,|kuni)/.test(m[2]) && KIVI.some(k => k[2].test(m[2]))) s = m[2] + ' ' + m[1];
  s = s.replace(/\b(savika[st]?|savine|savise\S*|liivaka?s?|liivane|liivase\S*|kruusaka?s|kruusane|kruusase\S*|mergelja\S*|dolomiidi[ks]\S*|dolomiidistu\S*|dolomiti\S*|dolomitse\S*|dolomiitse\S*|kivine|glaukoniitne|aleuriitne|aleuriitse\S*|turbane|mullane) /g, x => (/^glauk/.test(x) ? x : ''));
  const Q = v?.a === 'Q' || !v && !/kivi|dolom|argil|mergel/.test(s); let hea = null, koht = 1e9;
  for (const k of KIVI) { const i = s.search(k[2]); if (i >= 0 && i < koht) { koht = i; hea = k; } }
  if (!hea && /kvaternaar/.test(s)) return ['segu', 'Liiv, savi ja kruus']; if (!hea) return ['muu', String(nimi || '').trim() ? 'Muu kiht' : 'Kirjeldus puudub'];
  let [t, n] = hea; if (Q && (t === 'segu' || t === 'savi' && /munak|kruus|veeri/.test(s)) && (v?.jaa || /munak|veeri/.test(s))) return ['moreen', 'Moreen'];
  if (!Q && v) {
    if (t === 'savi') return v.a === 'C' && v.v[0] >= 519 && v.v[1] <= 531 ? ['sini', 'Sinisavi'] : /glaukon/.test(s) ? ['roheline', 'Roheline savi ja liivakivi'] : v.a === 'D' ? ['dsavi', 'Punakirju savi'] : ['ksavi', 'Vana savi'];
    if (t === 'liiv' || t === 'peenliiv') return ['liivakivi', 'Pude liivakivi']; if (t === 'lubja' && /kukersii|põlevki/.test(s)) return ['lubjapolev', 'Lubjakivi põlevkiviga']; if (t === 'lubja' && v.a === 'D') return [t, n];
    if (t === 'polev' && v.a !== 'O') return ['muu', 'Muu kiht']; if (['segu', 'kruus', 'muld', 'turvas'].includes(t)) return t === 'segu' ? ['ksavi', 'Vana savi'] : t === 'kruus' ? ['liivakivi', 'Liivakivi'] : [t, n]; if (t === 'rahk') return ['lubja', 'Murenenud lubjakivi'];
  }
  if (Q && ['lubja', 'dolo', 'mergel'].includes(t)) return ['rahk', 'Paerähk']; if (Q && t === 'pohja') return ['kruus', 'Kruus ja kivid']; return [t, n];
}
/* Mõnel kaevul on vanuse kood ja kivimi nimi andmetes vahetuses */
const vahetus = (g, n) => { g = String(g || '').trim(); n = String(n || '').trim(); if (/^[a-z,+]{0,5}Q|^[DSOCV]\d[a-zõä]/.test(n) && !/^[a-z,+]{0,5}Q|^[DSOCV]\d/.test(g) && g.length > 5) [g, n] = [n, g]; return { kood: g, kiri: n, v: vanus(g) }; };
/** Läbilõige: kihid ülevalt alla, kõrvuti sama kivim samast ajastust üheks kokku. */
function koonda(read) {
  const L = read.filter(r => r.lasum != null && r.lamam > r.lasum).map(r => ({ a: +r.lasum, b: +r.lamam, ...vahetus(r.geol_vanus, r.kivim_nimetus) })).sort((p, q) => p.a - q.a || p.b - q.b), K = [];
  for (const r of L) {
    const e = K.at(-1); if (e && r.a < e.b - .05) { if (r.b <= e.b) continue; r.a = e.b; } // kattuvad read: ülemine jääb
    [r.t, r.n] = kivim(r.kiri, r.v); if (r.v?.a === 'O' && r.v.b === 'C' && /^(liivakivi|peen)$/.test(r.t)) r.v = { ...r.v, a: 'C' }; if (r.v?.a === 'O' && /^(lubja|dolo|mergel)$/.test(r.t) && r.v.v[0] > 472) r.v = { ...r.v, v: AJAD.O.v }; /* nii vana lubjakivi Eestis ei ole, kood on kirjas ligikaudu */ r.osad = [r]; if (!r.v && e && e.v) r.v = e.v.a === 'Q' && !['lubja', 'dolo', 'mergel', 'liivakivi', 'must', 'pohja', 'roheline', 'peen'].includes(r.t) ? e.v : null;
    if (e && r.a > e.b + .3) K.push({ a: e.b, b: r.a, t: 'auk', n: 'Selle osa kohta kirjeldust ei ole', v: null, osad: [] });
    const p = K.at(-1); if (p && p.t === r.t && p.v?.a === r.v?.a) { p.b = r.b; p.osad.push(r); if (r.v) p.v = { ...p.v, b: r.v.b, noor: p.v.noor && r.v.noor, v: [Math.min(p.v.v[0], r.v.v[0]), Math.max(p.v.v[1], r.v.v[1])] }; } else K.push(r);
  }
  return K;
}
if (typeof module !== 'undefined') module.exports = { vanus, kivim, koonda, AJAD };
