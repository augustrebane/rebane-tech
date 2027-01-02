// Tõsi või vale: kaheksa kaarti lausetega, mille lohistad paremale või vasakule. Laused koostame failist mangud.json, seepärast on neid iga kord uued
let D; const KROON = 15.6466, KILOTOIT = { leib: 'Kilo leiba', sai: 'Kilo saia', voi: 'Kilo võid', juust: 'Kilo juustu', kana: 'Kilo kana', siga: 'Kilo sealiha', oun: 'Kilo õunu', munad: 'Kümme muna', suhkur: 'Kilo suhkrut' };
const yks1 = (v, n = 1) => nf(v, v < 100 ? n : 0), viimane = k => D.aastaread[k][1].at(-1), aasta1 = k => D.aastaread[k][0] + D.aastaread[k][1].length - 1, ymmargune = v => { const p = 10 ** Math.floor(Math.log10(v)); return Math.round(v / p * 2) / 2 * p; };
/** Kaks asja samast loendist, mille vahe ei ole liiga väike ega liiga suur: suurem ees. */
function paar(L) { for (let i = 0; i < 500; i++) { const a = L[juhuslik(L.length)], b = L[juhuslik(L.length)], q = a[1] / b[1]; if (q > 1.25 && q < 3.5) return [a, b]; } return [...L].sort((a, b) => b[1] - a[1]).slice(0, 2); }
/** Paarilause: [võti, lause, arv sõnadega, selgituse lõpp, leht]. */
const PAARID = [
  ['linn', (a, b) => `${a} on elanike arvult suurem linn kui ${b}.`, v => nf(v), () => `Nii palju inimesi elas seal ${D.jaeg.linn}. aastal.`, ['linnarahvas', 'Linnade rahvas']],
  ['saar', (a, b) => `${a} on suurem saar kui ${b}.`, v => `${yks1(v)} km²`, () => 'See on saare pindala.', ['saared', 'Saared']],
  ['jarv', (a, b) => `${a} on sügavam kui ${b}.`, v => `${yks1(v)} m`, () => 'Nii sügav on järve kõige sügavam koht.', ['jarved', 'Järved']],
  ['film', (a, b) => `Filmi „${a}“ vaatas kinos rohkem inimesi kui filmi „${b}“.`, v => nf(v), () => 'Nii palju kordi käidi filmi Eesti kinodes vaatamas.', ['kino', 'Kino']],
  ['trenn', (a, b) => `Alal „${nimetus(a)}“ on Eestis rohkem harrastajaid kui alal „${nimetus(b)}“.`, v => nf(v), () => `Nii palju inimesi käis ${D.jaeg.trenn}. aastal selles trennis.`, ['trenn', 'Trenn'], nimetus],
  ['auto', (a, b) => `${D.jaeg.auto}. aastal võeti Eestis arvele rohkem ${a} kui ${b} autosid.`, v => nf(v), () => 'Nii palju selle margi autosid võeti Eestis esimest korda arvele.', ['autod', 'Autod']],
  ['valdkm', (a, b) => `${a} on pindalalt suurem kui ${b}.`, v => `${nf(v)} km²`, () => 'See on maa pindala.', ['rahvastik', 'Eesti arvudes']],
  ['vald', (a, b) => `${a} on elanike arvult suurem kui ${b}.`, v => nf(v), () => `Nii palju inimesi elas seal ${D.jaeg.vald}. aasta algul.`, ['rahvastik', 'Eesti arvudes']],
  ['riik', (a, b) => `${D.jaeg.riik}. aastal ööbis Eestis rohkem inimesi ${RIIGIST[a]} kui ${RIIGIST[b]}.`, v => nf(v), () => 'Nii palju inimesi ööbis Eesti majutuskohtades.', ['turistid', 'Turistid'], k => RIIGID[k]]];
const paarilause = (i, tosi) => { const [voti, lause, arv, lopp, leht, nimeks = s => s] = PAARID[i], [s, v] = paar(D.jarjed[voti].filter(q => voti !== 'vald' || q[0] !== 'Tallinn')); return { t: tosi ? lause(s[0], v[0]) : lause(v[0], s[0]), on: tosi, s: `${nimeks(s[0])}: ${arv(s[1])}. ${nimeks(v[0])}: ${arv(v[1])}. ${lopp()}`, leht, id: voti, liik: true }; };
/** Lause arvuga, mis on tegelikust veidi suurem või väiksem. */
function hinnalause(tosi) {
  const koik = Object.keys(KILOTOIT), k = koik[juhuslik(koik.length)], R = Object.fromEntries(D.hinnad.read)[k]; let a; do a = juhuslik(R.length); while (D.hinnad.arvutatud.includes(D.hinnad.algus + a)); const y = D.hinnad.algus + a, kr = y < 2011, v = kr ? Math.round(R[a] * KROON) : R[a], yle = juhuslik(2), suurem = !!yle !== tosi;
  let x = v * (suurem ? 1.45 : .65); x = kr ? Math.max(1, Math.round(x / (x > 20 ? 5 : 1)) * (x > 20 ? 5 : 1)) : Math.max(.1, Math.round(x * (x < 2 ? 10 : 2)) / (x < 2 ? 10 : 2)); const e = v => kr ? `${v} ${v === 1 ? 'kroon' : 'krooni'}` : `${Number(v).toLocaleString('et-EE', v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})} eurot`;
  return { t: `${KILOTOIT[k]} maksis ${y}. aastal ${yle ? 'üle' : 'alla'} ${kr ? x + ' krooni' : e(x).replace(/eurot$/, 'euro')}.`, on: yle ? v > x : v < x, s: `${KILOTOIT[k]} maksis siis poes keskmiselt ${e(v)}.`, leht: ['toiduhinnad', 'Hinnad läbi aja'], id: 'hind', liik: true };
}
const aastalause = (voti, lause, selgitus, leht) => tosi => { const [a0, V] = D.aastaread[voti], i = juhuslik(V.length), yle = juhuslik(2), x = ymmargune(V[i] * (!!yle !== tosi ? 1.3 : .78)); return { t: lause(a0 + i, yle ? 'üle' : 'alla', nf(x)), on: yle ? V[i] > x : V[i] < x, s: selgitus(a0 + i, nf(V[i])), leht, id: voti, liik: true }; };
const LOODUD = [hinnalause, aastalause('synnid', (a, y, x) => `${a}. aastal sündis Eestis ${y} ${x} lapse.`, (a, v) => `${a}. aastal sündis Eestis ${v} last.`, ['synnikuu', 'Sünnikuu']), aastalause('pulmad', (a, y, x) => `${a}. aastal abiellus Eestis ${y} ${x} paari.`, (a, v) => `${a}. aastal abiellus Eestis ${v} paari.`, ['pulmad', 'Pulmad'])];
/** Kindlad laused: kas tõsi, selgub iga kord andmetest. Järjekorranumber on lause tunnus andmebaasis: uue lause lisa lõppu. */
const kindlad = () => { const s = D.sada, J = Object.fromEntries(D.jarjed.jarv), sugavaim = [...D.jarjed.jarv].sort((a, b) => b[1] - a[1])[0], [l0, l1, lund, kokku] = D.lumi, H = D.rahvas['Hiiumaa vald'], maxkuu = k => D.kuud[k].indexOf(Math.max(...D.kuud[k])); return [
  { t: 'Iga kolmas Eesti elanik elab Tallinnas.', on: Math.abs(s.tallinn[1] - 33.3) < 2, s: `Tallinnas elab ${Math.round(s.tallinn[1])} inimest sajast, kokku ${nf(D.rahvas.Tallinn)}.`, leht: ['rahvastik', 'Eesti arvudes'] },
  { t: 'Eesti kõige sügavam järv on Peipsi.', on: sugavaim[0] === 'Peipsi', s: `Kõige sügavam on ${sugavaim[0]}: ${yks1(sugavaim[1])} meetrit. Peipsi kõige sügavam koht on ${yks1(J.Peipsi)} meetrit.`, leht: ['jarved', 'Järved'] },
  { t: 'Tallinnas on jõuludel alati lumi maas.', on: lund === kokku, s: `Aastatel ${l0}–${l1} oli jõululaupäeval lumi maas ${lund} korral ${kokku}-st.`, leht: ['joulud', 'Valged jõulud'] },
  { t: 'Eestis on rohkem rahvaraamatukogusid kui koole.', on: viimane('raamatukogud') > viimane('koolid'), s: `Raamatukogusid oli ${aasta1('raamatukogud')}. aastal ${nf(viimane('raamatukogud'))}, koole ${aasta1('koolid')}. aastal ${nf(viimane('koolid'))}.`, leht: ['raamatukogud', 'Raamatukogud'] },
  { t: 'Üle poole Eesti munakanadest elab puuris.', on: s.puur[1] > 50, s: `Puuris on ${Math.round(s.puur[1])} kanakohta sajast.`, leht: ['muna', 'Muna'] },
  { t: 'Üle poole Eesti inimestest peab mõnda usku omaks.', on: s.usk[1] > 50, s: `${s.usk[0]}. aasta rahvaloendusel vastas nii ${Math.round(s.usk[1])} inimest sajast. Küsiti vähemalt 15-aastastelt.`, leht: ['usk', 'Usk'] },
  { t: 'Eestis on rohkem üle 65-aastaseid kui alla 15-aastaseid.', on: s.eakad[1] > s.lapsed[1], s: `Vähemalt 65-aastaseid on ${Math.round(s.eakad[1])} inimest sajast, alla 15-aastaseid ${Math.round(s.lapsed[1])}.`, leht: ['sinuvanused', 'Sinuvanused'] },
  { t: 'Kõige rohkem metsa- ja kulutulekahjusid on juulis.', on: maxkuu('kulu') === 6, s: `Kõige rohkem on neid aprillis: kuiv vana hein süttib kevadel kergesti. Juulis on neid ${nf(Math.round(D.kuud.kulu[3] / D.kuud.kulu[6]))} korda vähem.`, leht: ['kulutuli', 'Kulutuli'], ok: maxkuu('kulu') === 3 },
  { t: 'Pooled Eesti põhikooli vanemate klasside õpilased õpivad saksa keelt.', on: s.saksa[1] > 50, s: `Saksa keelt õpib ${Math.round(s.saksa[1])} õpilast sajast, vene keelt ${Math.round(s.vene[1])}.`, leht: ['keeled', 'Keeled koolis'] },
  { t: 'Hiiumaal elab alla 10 000 inimese.', on: H < 1e4, s: `Hiiumaal elab ${nf(H)} inimest.`, leht: ['rahvastik', 'Eesti arvudes'] }].map((q, i) => ({ ...q, id: `k${i}` })).filter(q => q.ok !== false); };
let kindel, lahkub = null; const kaart_ = { x: 0 };
/** Kaheksa lauset: kolm kindlat, kaks arvuga ja kolm paari, pooled neist enam-vähem tõesed. */
function uued() {
  kindel ??= pakist([...kindlad().keys()]); const K = kindlad(), A = kindel(3).map(i => K[i]), n = A.filter(q => q.on).length, soov = sega(Array.from({ length: 5 }, (_, i) => i < 4 - n)), P = pakist([...PAARID.keys()])(3), L = pakist(LOODUD)(2);
  return sega([...A, ...L.map((f, i) => f(soov[i])), ...P.map((k, i) => paarilause(k, soov[i + 2]))]);
}
const anna = (v, M) => { if (M.olek === 'k') M.vasta(v === M.q.on, v); };
/** Üks kaart. `p`: kui selgelt on tempel näha, `e`: templi löömine (1 = paigas). */
function kaart9(t, w, h, n, on, p, e = 1) {
  const m = MOB(); kast(-w / 2, -h / 2, w, h, n, '#1a1d4e'); servaga(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, n - 1, 'rgba(223,230,245,.3)', 1.5); const [k, R] = mahutatud(t, w - (m ? 40 : 84), h - (m ? 70 : 130), m ? 30 : 46, 15), y0 = -R.length * k * 1.14 / 2 + k * .8 - (m ? 10 : 12); R.forEach((s, i) => silt(s, 0, y0 + i * k * 1.14, { k, p: 800, v: '#fff', l: 0 })); if (p < .05) return;
  const s = m ? 22 : 34, sona = on ? 'TÕSI' : 'VALE', sw = laius(sona, s, 800) + s; c.save(); c.globalAlpha *= p; c.translate(on ? w / 2 - sw / 2 - 14 : -w / 2 + sw / 2 + 14, h / 2 - (m ? 26 : 40)); c.rotate(on ? -.08 : .08); c.scale(2.4 - 1.4 * e, 2.4 - 1.4 * e); kast(-sw / 2, -s * .8, sw, s * 1.6, 10, on ? '#1f7350' : '#b4460f'); silt(sona, 0, s * .36, { k: s, p: 800, l: 0 }); c.restore();
}
function joonista(t, r, M) {
  mangutaust(...TAUST); const m = MOB(), q = M.q, v = M.olek === 'v', w = Math.min(r.w - (m ? 52 : 90), m ? 340 : 560), h = Math.min(r.h - (m ? 26 : 60), w * (m ? .8 : .7)), cx = r.x + r.w / 2, cy = r.y + r.h / 2 - (m ? 4 : 0), n = m ? 18 : 26, d = m ? 7 : 12, uus = v || M.olek === 'a' ? 1 : M.hoog(320), e = v ? M.hoog(260) : 1, lahti = lahkub && !rahulik.matches ? piir(0, 1, (performance.now() - lahkub.t) / 380) : 1;
  for (let i = Math.min(2, M.Q.length - M.nr - 1); i > 0; i--) { c.save(); c.translate(cx, cy + (i + 1 - uus) * d); c.rotate((i % 2 ? 1 : -1) * .035 * (i + 1 - uus)); kast(-w / 2, -h / 2, w, h, n, segu('#3b3580', '#5a4d9c', .5 * i)); servaga(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, n - 1, 'rgba(223,230,245,.2)', 1.5); c.restore(); }
  const x = v ? kaart_.x * (1 - e) : kaart_.x; c.save(); c.translate(cx + x, cy + (1 - uus) * d); c.rotate(x / 1400 + (1 - uus) * .035); kaart9(M.olek === 'a' ? 'Lohista kaart paremale, kui lause on tõsi, ja vasakule, kui ei ole' : q.t, w, h, n, v ? q.on : x > 0, v ? Math.min(1, e * 2) : piir(0, 1, Math.abs(x) / 90), e); c.restore();
  if (lahti < 1) { M.uuesti(); c.save(); c.globalAlpha = 1 - lahti * lahti; c.translate(cx + lahkub.s * lahti * (r.w * .7 + w * .4), cy - lahti * 20); c.rotate(lahkub.s * lahti * .35); kaart9(lahkub.q.t, w, h, n, lahkub.q.on, 1); c.restore(); }
}
const TAUST = ['#1b1440', '#40306e', '#c79bff'];
manglaadija(async () => {
  D = await andmed('mangud'); let x0 = 0;
  mang({ taust: TAUST, uued, uus: M => { kaart_.x = 0; lahkub = M.nr ? { q: M.Q[M.nr - 1], t: performance.now(), s: M.P[M.nr - 1] === false ? -1 : 1 } : null; }, joonista,
    aeg: 15, tunnus: q => q.id, liik: q => !!q.liik, demo: t => { kaart_.x = Math.sin(t / 900) ** 3 * vaba().w * .15; }, vota: (d, M) => { if (d.v) anna(d.v === 'tosi', M); }, klahv: (e, M) => { const v = { ArrowRight: true, ArrowLeft: false }[e.key]; if (v === undefined) return false; anna(v, M); return true; },
    haara(x, y, f, M) { if (!f) { x0 = x; return; } kaart_.x = x - x0; if (f === 2) { if (Math.abs(kaart_.x) > Math.min(110, vaba().w * .25)) anna(kaart_.x > 0, M); else kaart_.x = 0; } },
    kysi: () => ({ juhis: true, p: 'Kas see on tõsi?', a: 'Lohista kaart paremale, kui on tõsi, ja vasakule, kui ei ole. Võid ka nuppu vajutada.', html: '<div class="kaksik"><button type="button" class="ei" data-v="vale">Vale</button><button type="button" class="jah" data-v="tosi">Tõsi</button></div>' }),
    vastus: M => ({ p: M.P[M.nr] === null ? M.q.on ? 'Aeg sai läbi, see on tõsi' : 'Aeg sai läbi, see ei ole tõsi' : M.T[M.nr] ? M.q.on ? 'Õige, see on tõsi' : 'Õige, see ei ole tõsi' : M.q.on ? 'Vale vastus, see on tõsi' : 'Vale vastus, see ei ole tõsi', a: M.q.s, leht: M.q.leht }), rida: q => [`${q.t} ${q.on ? '(tõsi)' : '(vale)'}`, q.s, q.leht] });
});
