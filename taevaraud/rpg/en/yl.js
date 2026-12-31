/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/yl.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: ülesannete mootor R.yl. Loeb R.lugu andmeid (ülesanded, dialoogid, kirjad, paigutus), hoiab seisu kangelase küljes (K.edu)
   ja täidab eesmärke mängu sündmustest. Puhas loogika, töötab Node'is; mang (juhtkood) võib puududa.

   R.yl.algus(K)               uus kangelane: algavad ülesanded, millel on alguses: 1
   R.yl.syndmus(K, e, mang)    iga sündmuse järel; tagastab muutuste loendi
   R.yl.aktiivsed(K)           käsil ülesanded, põhilugu ees: [{ id, nimi, pea, peatykk, etapp: { id, tekst, siht }, tekst, lyhi, n, vaja, siht }];
                               kui eesmärk on mõnes teises alas, siis siht = { k: 'joua', ala, algne: päris eesmärk };
                               siinsamas on siht eesmärk ise koos väljaga ala (puudub ainult siis, kui keegi ei tea, kus see on)
   R.yl.jalgitav(K) · R.yl.jalgi(K, id)   ülesanne, mis juhib teed: mängija valitud (K.edu.jalgi), muidu põhilugu
   R.yl.sihikoht(K, S, ala, q) kus on ülesande q siht siin alal: { x, y, o } (o = olend või asi) või väljapääs järgmisse paika { x, y, valju, teel: [alad sihini] };
                               null, kui kohta siin ei ole · R.yl.teekond(a, b) alad teel a → b, mõlemad otsad kaasa arvatud
   R.yl.otse(K, v)             kas siht on kaugel ja teekivi, koju minek või nael viib sinna kiiremini kui jalad: vt jaotist „Otsetee"
   R.yl.dialoog(K, npc)        mida tegelane praegu räägib (dialoog koos väljaga id) või null; pooleli jäänud jutt jätkub samast kohast
   R.yl.naidatud(K, id, mang)  dialoog räägiti lõpuni: märgib nähtuks ja täidab eesmärgi „räägi"
   R.yl.tee(K, tegu, mang)     täidab teo { lipp, alusta, lopeta, anna, nimi }; tagastab muutused (ava, lopp ja mine jäävad vestluse aknale)
   R.yl.siin(K)                paik, kus kangelane päriselt on (külalise enda loos see, kus ta võõrustajaga seisab)
   R.yl.lahkub(K, v, mang)     väljapääsu v juures: true, kui minemise asemel avanes jutt (paigutuse kirje { ala, valja: väljapääsu id, ise: 1, dialoog, kui }); nii käib iga kord, kuni sihtpaigas on käidud
   R.yl.kehtib(K, kui) · R.yl.huvi(K, npc) → 2 põhilugu, 1 midagi uut, 0 ei midagi · R.yl.paranda(K) · R.yl.uuenda(K, mang) (loo asjad ja tegelased alal)

   MUUTUS: { liik: 'uus'|'etapp'|'loendur'|'valmis', id, nimi, etapp, tekst, n, vaja, tasu: { xp, taaler, ese: [esemed] } } · { liik: 'nimi', boss, nimi }
           · { liik: 'koht', ala, id, nimi, tekst } · { k: 'korjas', mark|tooraine|ese|taaler, n } (kingitus, liides näitab nagu leidu) · { k: 'utlus', … } (boss räägib)
           Kui paneel on lahti, ootavad muutused selle sulgemist ja lähevad siis ise liidesele.
   KOOS MÄNGIDES (koos-lugu.js): Y.kylas = true külalisel, kelle ees on võõrustaja loo koopia. Seda koopiat siin ei muudeta: sündmused, jutu küsimine ja lõpetamine lähevad Y.oma'le { syndmus(e), dialoog(npc), jutt(id) },
           mis vaatab, kas see samm on käsil tema enda loos.
           Y.omas(K, E, ala, f) teeb f() ajaks K looks tema enda loo E; paik ala loeb kohal olemisena, E.ala ise ei muutu. Y.kuulab(mis, id): mida see mängija oma loos tegi ('algas' ja 'jutt' dialoog, 'kiri', 'asi').
           Y.kontrolli(K, mang) lõpetab sammud, mis on juba täidetud · Y.annab(id): kas dialoogi mõnes harus on tegu
   SEIS K.edu: yl[id] = { etapp: etapi id, n, valmis }, lipud, nimed, loetud, kasutatud[objekt], naidatud[dialoog], kohad['ala/koht'], tapetud[liik],
           bossid[id], nimega[id], kord[ala] (mitmes külastus), kaev { korrus, parim }, pooleli[npc] = { id, juur }, hoiul: [esemed, mis ei mahtunud kotti] */
(function (G) {
const R = G.RPG = G.RPG || {}, Y = R.yl = R.yl || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const LG = () => R.lugu || {}, YL = () => LG().ylesanded || {}, DL = () => LG().dialoogid || {}, PA = () => (Array.isArray(LG().paigutus) ? LG().paigutus : []), ALAD = () => (R.maailm && R.maailm.alad) || {};

/* ---------- Seis: vana, vigane või puuduv seis ei tee mängu katki ---------- */
const KUJU = { lipud: 0, yl: 0, kasutatud: 0, naidatud: 0, kohad: 0, tapetud: 0, bossid: 0, nimega: 0, kord: 0, pooleli: 0, nimed: 1, loetud: 1, hoiul: 1 }, terved = new WeakSet();
Y.kylas = false; Y.kuulab = null; Y.oma = null; let kohal = null;      // kohal: paik, kus külaline oma loo sammu ajal päriselt on
Y.siin = K => kohal || (K && K.edu && K.edu.ala) || null;
/* Saar ja kodu: maailma fail võib testis puududa, siis on üks saar */
const MA = () => R.maailm || {}, saar = id => (MA().saar ? MA().saar(id) : 1), kodu = id => (MA().kodu ? MA().kodu(id).id : 'kyla'), nahtav = (K, id) => (MA().nahtav ? MA().nahtav(K, id) : !!ALAD()[id]);
Y.omas = (K, E, ala, f) => { const vana = [K.edu, Y.kylas, kohal, Y.kuulab]; K.edu = E; Y.kylas = false; kohal = ala; Y.kuulab = null; try { return f(); } finally { [K.edu, Y.kylas, kohal, Y.kuulab] = vana; } };
/* Kodus ootavad bossijutud järjekorras: ühe külaskäigu ajal võib langeda mitu bossi */
const jargmineJutt = E => { const L = loend(E.bossiOotel); if (L.length) E.bossiJutt = L.shift(); else delete E.bossiJutt; if (L.length) E.bossiOotel = L; else delete E.bossiOotel; };
const kuulda = (mang, mis, id) => { if (mang && Y.kuulab) Y.kuulab(mis, id); };
Y.paranda = K => {
  if (!K || typeof K !== 'object') return null; if (!onObj(K.edu)) K.edu = {}; const E = K.edu;
  for (const f in KUJU) if (KUJU[f] ? !Array.isArray(E[f]) : !onObj(E[f])) E[f] = KUJU[f] ? [] : {};
  E.nimed = E.nimed.filter(q => typeof q === 'string'); E.loetud = [...new Set(E.loetud.filter(q => typeof q === 'string'))]; E.hoiul = E.hoiul.filter(onObj);
  for (const id in E.yl) {
    const q = E.yl[id], y = Object.prototype.hasOwnProperty.call(YL(), id) ? YL()[id] : null; if (!onObj(q) || (!y && id in {})) { delete E.yl[id]; continue; } q.n = Math.max(0, num(q.n)); if (!y) continue;
    const e = typeof q.etapp === 'number' ? y.etapid[q.etapp] : y.etapid.find(z => z.id === q.etapp); q.etapp = (e || (q.valmis ? y.etapid[y.etapid.length - 1] : y.etapid[0])).id;
  }
  for (const n in E.pooleli) if (!onObj(E.pooleli[n]) || !DL()[E.pooleli[n].id]) delete E.pooleli[n];
  if (E.saabus2 !== undefined) { if (num(E.saabus2) >= 1) E.saabus2 = Math.min(60, Math.floor(E.saabus2)); else delete E.saabus2; } if (!onObj(E.kaev)) E.kaev = {}; E.kaev.korrus = Math.max(1, Math.floor(num(E.kaev.korrus))); E.kaev.parim = Math.max(0, Math.floor(num(E.kaev.parim))); terved.add(E); return E;
};
const edu = K => (K.edu && terved.has(K.edu) ? K.edu : Y.paranda(K));
Y.kehtib = (K, kui) => (!kui ? true : LG().sobib ? !!LG().sobib(K, kui) : true);
/* Käsiloleva etapi kirje või null */
const etapp = (K, id) => { const q = edu(K).yl[id], y = YL()[id]; return !q || !y || q.valmis ? null : y.etapid.find(z => z.id === q.etapp) || null; };
Y.etapp = (K, id) => { const e = etapp(K, id); return e ? e.id : null; };
const kasil = K => Object.keys(edu(K).yl).filter(id => etapp(K, id));

/* ---------- Eesmärgid ---------- */
const leitud = (K, asi) => { const E = edu(K); return PA().filter(q => q.asi === asi && (q.kiri ? E.loetud.includes(q.kiri) : E.kasutatud[q.id])).length; };
/* Kas eesmärk on juba täidetud (kiri loetud, boss võidetud, alal kohal …). Rääkimine ja tapetute loendamine algavad alati nullist. */
const juba = (K, s) => {
  const E = edu(K); if (!s) return true;
  switch (s.k) {
    case 'loe': return E.loetud.includes(s.kiri);
    case 'kasuta': return !!E.kasutatud[s.obj];
    case 'nimi': return num(E.bossid[s.boss]) > 0 || !!(LG().nimeSeis && LG().nimeSeis(K, s.boss).valmis);
    case 'leia': return leitud(K, s.asi) >= (s.n || 1);
    case 'lipp': return !!E.lipud[s.lipp];
    case 'joua': return (kohal || E.ala) === s.ala && (!s.koht || !!E.kohad[s.ala + '/' + s.koht]);
    case 'tapa': return (s.n || 1) === 1 && (num(E.bossid[s.t]) > 0 || num(E.nimega[s.t]) > 0);
    default: return false;
  }
};
const tekst = (K, s) => (LG().tekst ? LG().tekst(K, s) : String(s || ''));
const saaXp = (K, n, mang) => { const S = mang && mang.S; if (S && S.lisaXp && S.K === K) S.lisaXp(n); else if (R.reeglid && R.reeglid.lisaXp) R.reeglid.lisaXp(K, n); };
/* Iga täidetud etapp annab natuke kogemust: põhilugu nagu kuus, kõrvallugu nagu kolm tapetud vastast */
const etapiXp = (K, y) => (R.reeglid && R.reeglid.koletiseXp ? Math.max(y.pea ? 45 : 20, Math.round(R.reeglid.koletiseXp(Math.max(1, num(K.tase))) * (y.pea ? 6 : 3))) : 0);
/* Järgmine etapp; viimase järel on ülesanne tehtud */
const edasi = (K, id, mang, V) => {
  const y = YL()[id], q = edu(K).yl[id]; let e = etapp(K, id); if (!e) return; const algne = e, xp = y.etapid.indexOf(e) + 1 < y.etapid.length ? etapiXp(K, y) : 0; if (xp) saaXp(K, xp, mang);
  do { const i = y.etapid.indexOf(e) + 1; q.n = 0; if (i >= y.etapid.length) return lopeta(K, id, mang, V); e = y.etapid[i]; q.etapp = e.id; } while (juba(K, e.siht));
  if (e !== algne) V.push({ liik: 'etapp', id, nimi: y.nimi, etapp: e.id, tekst: tekst(K, e.tekst), tasu: { xp } });
};
const kontrolli = (K, mang, V) => { for (const id of kasil(K)) { const e = etapp(K, id), q = edu(K).yl[id]; if (juba(K, e.siht)) edasi(K, id, mang, V); else if (e.siht.k === 'leia') { const n = leitud(K, e.siht.asi); if (n > q.n) { q.n = n; V.push({ liik: 'loendur', id, nimi: YL()[id].nimi, n, vaja: e.siht.n || 1 }); } } } };
Y.kontrolli = (K, mang) => { const V = []; if (K) kontrolli(K, mang, V); return K ? valja(K, mang, V) : V; };
const alusta = (K, id, mang, V) => {
  const E = edu(K), y = YL()[id]; if (!y || E.yl[id]) return; const e = y.etapid[0]; E.yl[id] = { etapp: e.id, n: 0 };
  V.push({ liik: 'uus', id, nimi: y.nimi, etapp: e.id, tekst: tekst(K, e.tekst) }); if (juba(K, e.siht)) edasi(K, id, mang, V);
};
const lopeta = (K, id, mang, V) => {
  const E = edu(K), y = YL()[id], q = E.yl[id] || (E.yl[id] = { n: 0 }); if (!y || q.valmis) return; q.etapp = y.etapid[y.etapid.length - 1].id; q.valmis = 1; q.n = 0; if (!y.pea) E.lipud[id + '_labi'] = 1;
  const tasu = anna(K, y.tasu, mang); V.push({ liik: 'valmis', id, nimi: y.nimi, tasu }); V.push(...kingitus(y.tasu, null));
};

/* ---------- Tasu ---------- */
const teeEse = (K, s) => { const L = R.loot; if (!L) return null; if (onObj(s)) return s; if (s === 'relv') { const r = K.varustus && K.varustus.relv; s = 'h2:' + (r ? L.liik(r) : R.reeglid.KLASS[K.klass].esimene); } try { return L.loe ? L.loe(s, { K, tase: Math.max(1, num(K.tase)) }) : null; } catch (e) { return null; } };
/* Märk ja tooraine on kogu profiili omad; ese läheb kotti, täis koti korral ootab, kuni ruumi on */
const anna = (K, t, mang) => {
  const r = {}, P = mang && mang.profiil, E = edu(K); if (!t) return r;
  if (num(t.xp) > 0) { r.xp = t.xp; saaXp(K, t.xp, mang); }
  if (num(t.taaler) > 0) { r.taaler = t.taaler; K.taaler = num(K.taaler) + t.taaler; }
  for (const s of loend(t.ese)) { const e = teeEse(K, s); if (!e) continue; (r.ese = r.ese || []).push(e); if (!(R.loot.kotti && R.loot.kotti(K, e))) E.hoiul.push(e); }
  if (t.joogid) { if (!onObj(K.joogid)) K.joogid = { elu: 0, vagi: 0 }; for (const j of ['elu', 'vagi']) if (num(K.joogid[j]) < R.reeglid.JOOKE) { K.joogid[j] = R.reeglid.JOOKE; (r.joogid = r.joogid || []).push(j); } }
  if (P && t.mark) { if (!onObj(P.marked)) P.marked = {}; P.marked[t.mark] = num(P.marked[t.mark]) + 1; } if (P && t.tooraine) { if (!onObj(P.tooraine)) P.tooraine = {}; for (const k in t.tooraine) P.tooraine[k] = num(P.tooraine[k]) + num(t.tooraine[k]); }
  if (mang) mang._ylMuutus = 1; return r;
};
const kingitus = (t, saadud) => { const V = []; if (!t) return V; if (saadud) { if (saadud.taaler) V.push({ k: 'korjas', taaler: saadud.taaler }); for (const e of saadud.ese || []) V.push({ k: 'korjas', ese: e }); for (const j of saadud.joogid || []) V.push({ k: 'korjas', jook: j }); } if (t.mark) V.push({ k: 'korjas', mark: t.mark, n: 1 }); for (const k in t.tooraine || {}) V.push({ k: 'korjas', tooraine: k, n: t.tooraine[k] }); return V; };
const hoiult = (K, V) => { const E = edu(K); for (const e of E.hoiul.slice()) if (R.loot && R.loot.kotti && R.loot.kotti(K, e)) { E.hoiul.splice(E.hoiul.indexOf(e), 1); V.push({ k: 'korjas', ese: e }); } };

/* ---------- Nimed ---------- */
const bossiNimi = (K, boss, V) => { const s = LG().nimeSeis ? LG().nimeSeis(K, boss) : null, E = edu(K); if (!s || !s.valmis || E.nimed.includes(s.nimi)) return; E.nimed.push(s.nimi); V.push({ liik: 'nimi', boss, nimi: s.nimi }); };
const saiNime = (K, n, V) => {
  const E = edu(K); if (E.nimed.includes(n)) return; E.nimed.push(n); const B = LG().bossid || {}, b = Object.keys(B).find(k => B[k].toeline === n), T = LG().seitse || {}, s = Object.keys(T).find(k => T[k].nimi === n);
  if (b && !E.bossid[b]) V.push({ liik: 'nimi', boss: b, nimi: n }); else V.push({ liik: 'koht', nimi: n, tekst: s ? 'One of the seven: ' + T[s].amet + '. Now they have a name again.' : 'Now you know who they were.' });
};

/* ---------- Teod ---------- */
Y.tee = (K, tegu, mang) => {
  const V = []; if (!K || !tegu || Y.kylas) return V; const E = edu(K); for (const l of loend(tegu.lipp)) E.lipud[l] = E.lipud[l] || 1; for (const n of loend(tegu.nimi)) saiNime(K, n, V);
  for (const id of loend(tegu.alusta)) alusta(K, id, mang, V); for (const id of loend(tegu.lopeta)) lopeta(K, id, mang, V); if (tegu.anna) { const r = anna(K, tegu.anna, mang); V.push(...kingitus(tegu.anna, r)); }
  kontrolli(K, mang, V); return valja(K, mang, V);
};

/* ---------- Dialoogid ---------- */
const valikud = (K, d) => (d.valikud || []).filter(v => Y.kehtib(K, v.kui));
/* Kas valiku taga on midagi, mis lugu muudab (tegu mõnes harus) */
const annab = (id, nahtud) => { const d = DL()[id]; if (!d || (nahtud = nahtud || new Set()).has(id)) return false; nahtud.add(id); return !!d.tegu || (d.valikud || []).some(v => v.tegu || (v.viib && annab(v.viib, nahtud))); }; Y.annab = id => annab(id);
const hargneb = (K, d) => { const v = valikud(K, d); return v.length > 0 && v.every(q => q.viib || q.tegu) && v.some(q => q.tegu || annab(q.viib)); };
Y.dialoog = (K, npc) => { if (Y.kylas) return Y.oma ? Y.oma.dialoog(npc) : null;
  if (!K || !npc) return null; const E = edu(K), D = DL(), p = E.pooleli[npc];
  if (p && D[p.id]) { const d = D[p.id], v = valikud(K, d); if (v.length === 1 && v[0].viib && D[v[0].viib] && !v[0].tegu) return Object.assign({ id: v[0].viib }, D[v[0].viib]); if (v.length) return { id: p.id, npc, tahtsus: d.tahtsus || 100, read: (d.read || []).slice(-1), valikud: d.valikud, jatk: 1 }; delete E.pooleli[npc]; }
  let b = null; for (const id in D) { const d = D[id]; if (d.npc !== npc || d.alam || (d.yks && E.naidatud[id]) || (b && num(d.tahtsus) <= num(b.tahtsus)) || !Y.kehtib(K, d.kui)) continue; b = Object.assign({ id }, d); } return b;
};
Y.huvi = (K, npc) => { const d = Y.dialoog(K, npc), t = d ? num(d.tahtsus) : 0; return t >= 100 ? 2 : t >= 40 ? 1 : 0; };
/* Kas jutust a jõuab valikute kaudu juttu b (kinni pandud jutt sama kõnelejaga ei tohi teise asja juttu enda külge võtta) */
const jouab = (a, b, nahtud) => a === b || (!(nahtud = nahtud || new Set()).has(a) && !!nahtud.add(a) && ((DL()[a] || {}).valikud || []).some(v => v.viib && jouab(v.viib, b, nahtud)));
/* Eesmärk „räägi" täitub, kui näidati dialoogi, mille tingimus käib sama etapi kohta. Valikuga jutt loeb alles siis, kui see on lõpuni räägitud. */
Y.naidatud = (K, id, mang) => {
  const V = [], d = DL()[id]; if (!K || !d) return V; if (Y.kylas) { if (Y.oma) Y.oma.jutt(id); return V; } kuulda(mang, 'jutt', id); const E = edu(K), p = E.pooleli[d.npc], juur = p && (p.id === id || (d.alam && jouab(p.juur, id))) ? p.juur : id; E.naidatud[id] = 1;
  if (hargneb(K, d)) E.pooleli[d.npc] = { id, juur };
  else { delete E.pooleli[d.npc]; if (E.bossiJutt === d.npc) jargmineJutt(E); const k = DL()[juur] && DL()[juur].kui; if (k && k.yl) { const e = etapp(K, k.yl); if (e && e.siht && e.siht.k === 'raagi' && e.siht.npc === d.npc && (k.etapp == null || loend(k.etapp).includes(e.id))) edasi(K, k.yl, mang, V); } }
  for (const q of PA()) if (q.dialoog === juur && (q.tegu === 'kasuta' || q.ise) && !q.kordub && !E.pooleli[d.npc]) E.kasutatud[q.id] = 1; kontrolli(K, mang, V); if (mang) mang._ylUuenda = 1; return valja(K, mang, V);
};

/* ---------- Põhilugu ei jää seisma ----------
   Peatükk lõpeb dialoogis, mis paneb lipu ja alustab järgmise. Kui see jäi vahele (jutt pandi kinni, vana salvestus), tehakse see siin järele. */
const valvur = (K, mang, V) => {
  if (kohal) return; const E = edu(K), P = LG().peatykid || []; let kaib = false;
  for (let i = 0; i < P.length; i++) { const q = E.yl[P[i].yl]; if (!q || !YL()[P[i].yl]) continue; kaib = true; if (!q.valmis || i + 1 >= P.length) continue; E.lipud['peatykk' + P[i].nr + '_labi'] = E.lipud['peatykk' + P[i].nr + '_labi'] || 1; if (!E.yl[P[i + 1].yl]) alusta(K, P[i + 1].yl, mang, V); }
  if (!kaib) for (const id in YL()) if (YL()[id].alguses) alusta(K, id, mang, V);
  // paadimees on pärast lõppu läinud: tema münt ootab paadisillal
  if (E.lipud.lopp && E.lipud.lopp !== 'anna' && E.ala === 'kyla' && Y.etapp(K, 'volg') === 'tagasi') { V.push({ liik: 'koht', nimi: 'The landing', tekst: 'At the end of the landing there is one coin and wet footprints. The footprints go only one way.' }); E.lipud.volg_labi = 1; lopeta(K, 'volg', mang, V); }
};
Y.algus = K => { const V = []; if (!K) return V; edu(K); for (const id in YL()) if (YL()[id].alguses) alusta(K, id, null, V); return V; };

/* ---------- Kohad ---------- */
/* Kangelane jõudis esimest korda nimega kohta. Põhjatus kaevus on igal korrusel oma lause. */
Y.koht = (K, ala, id, mang) => {
  const E = edu(K), v = ala + '/' + id, A = mang && mang.ala && mang.ala.id === ala ? mang.ala.kohad : null, M = (R.maailm && R.maailm.kohad && R.maailm.kohad[ala]) || {}, q = (A && A[id]) || (LG().kohad && LG().kohad[ala] && LG().kohad[ala][id]) || M[id]; if (E.kohad[v] && ala !== 'kaev') return null; E.kohad[v] = 1;
  return q && q.t ? { liik: 'koht', ala, id, nimi: q.n, tekst: q.t } : null;
};

/* ---------- Sündmused ---------- */
const KUULAB = {
  saabus(K, E, e, mang, V) {
    E.ala = e.ala; if (MA().saabus) MA().saabus(K, e.ala); const A = ALAD()[e.ala]; if (A && !A.sees) E.kord[e.ala] = num(E.kord[e.ala]) + 1; if (e.ala === 'kaev') { const n = (mang && mang.ala && mang.ala.korrus) || E.kaev.korrus; E.kaev.korrus = n; E.kaev.parim = Math.max(E.kaev.parim, n); }
    hoiult(K, V); if (mang) { mang._ylUuenda = 1; if (E.bossiJutt) bossiJutt(K, E.bossiJutt, mang, 1500); if (mang.ala && mang.ala.ise) iseHiljem(K, mang, 1300); }
  },
  objekt(K, E, e, mang, V) {
    if (e.id === 'suleuks') { if (e.olek === 'kinni') V.push({ k: 'teade', tekst: 'The door is shut. It was closed from the inside.' }); }
    else if (e.tegu === 'loe') { const kiri = e.kiri || (e.andmed && e.andmed.kiri), o = kiri && LG().kirjad && LG().kirjad[kiri] && LG().kirjad[kiri].nimeOsa; if (kiri) kuulda(mang, 'kiri', kiri); if (kiri && !E.loetud.includes(kiri)) E.loetud.push(kiri); if (o) { bossiNimi(K, o.boss, V); nimeOtsing(K, o.boss, mang, V); } }
    else if (e.tegu === 'kasuta') { const q = PA().find(z => z.id === e.id && z.tegu === 'kasuta'); if (q && Y.kehtib(K, q.kui)) { if (q.vari && mooda(mang, q)) { V.push({ k: 'teade', tekst: tekst(K, q.vari) }); return; } kuulda(mang, 'asi', q.id); kasutas(K, E, q, mang, V); } }
    else if (e.tegu === 'mine' && e.andmed && e.andmed.ala === 'kaev') E.kaev.korrus = 1 + 5 * Math.floor(Math.max(0, E.kaev.parim - 1) / 5);          // kaev mäletab iga viiendat korrust
  },
  /* Õlgkuju pandi maha omal maal (sim-piir.js): sama mis asja kasutamine */
  kuju(K, E, e, mang, V) { const q = PA().find(z => z.id === e.id && z.kuju); if (q && !E.kasutatud[q.id] && Y.kehtib(K, q.kui)) { kuulda(mang, 'asi', q.id); kasutas(K, E, q, mang, V); } },
  /* Mängija lõi loo kella (sim-kell.js): sama mis asja kasutamine. Vaenlase helin ei loe */
  kell(K, E, e, mang, V) { if (e.kuri || e.sober || !e.id) return; const q = PA().find(z => z.id === e.id && z.kell); if (q && !E.kasutatud[q.id] && Y.kehtib(K, q.kui)) { kuulda(mang, 'asi', q.id); kasutas(K, E, q, mang, V); } },
  surm(K, E, e, mang, V) {
    if ((e.kes && e.kes !== 'kuri') || !e.t) return; E.tapetud[e.t] = num(E.tapetud[e.t]) + 1; if (e.nid) E.nimega[e.nid] = num(E.nimega[e.nid]) + 1; if (e.boss) E.bossid[e.t] = num(E.bossid[e.t]) + 1;
    for (const id of kasil(K)) { const s = etapp(K, id).siht, q = E.yl[id]; if (!s || s.k !== 'tapa' || (s.t !== e.t && s.t !== e.nid)) continue; q.n++; if (q.n >= (s.n || 1)) edasi(K, id, mang, V); else V.push({ liik: 'loendur', id, nimi: YL()[id].nimi, n: q.n, vaja: s.n }); }
    if (e.boss && LG().bossid && LG().bossid[e.t] && e.t !== 'vanapaike' && Y.dialoog(K, e.t)) { if (E.bossiJutt && E.bossiJutt !== e.t) E.bossiOotel = loend(E.bossiOotel).filter(b => b !== e.t && b !== E.bossiJutt).concat(E.bossiJutt); E.bossiJutt = e.t; bossiJutt(K, e.t, mang, 2000); }                  // Vana Päikese lõpuvaliku avab juhtkood
  },
  paastik(K, E, e, mang, V) { const m = /^koht_([a-z0-9]+)_(.+)$/.exec(e.lipp || ''); if (m && ALAD()[m[1]]) { const v = Y.koht(K, m[1], m[2], mang); if (v) V.push(v); } else if (e.lipp) E.lipud[e.lipp] = E.lipud[e.lipp] || 1; },
  ala(K, E, e) { const v = onObj(e.valja) ? e.valja : null; if (v && v.ala === 'kaev' && num(v.korrus) > 0) E.kaev.korrus = Math.floor(v.korrus); },
  teekivi(K, E, e, mang) { const S = mang && mang.S; if (S && S.obj) for (const o of S.obj) if (o.p === 'teekivi') o.olek = 'sees'; }
};
/* Asi, mis loeb ainult varju (paigutuse väli vari: lause): kas kangelase vari langeb sellest mööda. Kes oma lugu võõrustaja kõrval edasi viib, sellel maailma ees ei ole: teda see ei peata */
const mooda = (mang, q) => { const S = mang && mang.S, o = S && S.obj && S.obj.find(z => z.id === q.id); return !!o && !!S.me && !!S.kaart && !!R.vari && !!R.vari.katab && !R.vari.katab(S, { x: o.x, y: o.y, r: .3 }, S.me); };
/* Loo asja kasutamine: jutt lahti, eesmärk täidetud. Kui jutu lõpus on tegu (nimi, lipp), loeb kasutamine alles siis, kui jutt on lõpuni loetud. */
const kasutas = (K, E, q, mang, V) => {
  const avab = !!(mang && mang.L && mang.L.ava && q.dialoog && DL()[q.dialoog]); if (!q.kordub && !(avab && annab(q.dialoog))) E.kasutatud[q.id] = 1; for (const l of loend(q.lipp)) E.lipud[l] = E.lipud[l] || 1; if (!mang) return; mang._ylUuenda = 1; const S = mang.S, o = S && S.obj && S.obj.find(z => z.id === q.id); if (o && S.fx && /kell/.test(q.id)) for (const r of [3, 6, 10]) S.fx({ k: 'laine', x: o.x, y: o.y, r, t: .5 + r * .12, varv: '#bcd6e8' });
  if (avab) mang.L.ava('dialoog', { dialoog: q.dialoog, npc: DL()[q.dialoog].npc || 'jutustaja', yks: 1 }); else if (q.tekst && mang.L && mang.L.teade) mang.L.teade(tekst(K, q.tekst));
};
/* Pärast võitu räägib boss. Valikuga jutt avaneb uuesti, kuni valik on tehtud; kui kangelane vahepeal lahkus või suri, siis järgmisel saabumisel. */
const bossiJutt = (K, boss, mang, viivitus) => {
  if (!mang || !mang.L || !mang.L.ava || typeof setTimeout !== 'function') return; const S = mang.S;
  const proovi = () => { if (mang.K !== K || mang.S !== S || mang.L.elus === false || edu(K).bossiJutt !== boss || (S && S.me && S.me.surnud)) return; if (mang.L.avatud || (mang.olek && mang.olek !== 'mang')) { setTimeout(proovi, 350); return; } const d = Y.dialoog(K, boss), E = edu(K); if (d && hargneb(K, d)) E.pooleli[boss] = E.pooleli[boss] || { id: d.id, juur: d.id }; else jargmineJutt(E); if (d) { kuulda(mang, 'algas', d.id); mang.L.ava('dialoog', { npc: boss, dialoog: d }); setTimeout(proovi, 1200); } };
  setTimeout(proovi, viivitus);
};

/* ---------- Jutt, mis avaneb ise ----------
   Paigutuse kirje { id, ala, koht, ise: 1, dialoog, kui } (kordub: 1 = ka pärast lõpuni rääkimist): avaneb, kui kangelane jõuab kohale ja tingimus kehtib, ühe külastuse jooksul üks kord. Kes jutu kinni paneb, näeb seda järgmisel korral. */
const avaJutt = (K, q, mang) => { kuulda(mang, 'algas', q.dialoog); return mang.L.ava('dialoog', { dialoog: q.dialoog, npc: DL()[q.dialoog].npc || 'jutustaja', yks: 1 }); };
const ise = (K, mang) => {
  const A = mang && mang.ala, S = mang && mang.S; if (Y.kylas || !A || !A.ise || !S || !S.me || S.me.surnud || !mang.L || !mang.L.ava || lahti(mang) || kaartOotel(mang) || (mang.olek && mang.olek !== 'mang')) return false; const E = edu(K), oli = S._ise || (S._ise = {});
  for (const z of A.ise) { if (oli[z.id] || E.kasutatud[z.id] || Math.hypot(S.me.x - z.x, S.me.y - z.y) > z.r) continue; const q = PA().find(p => p.id === z.id), d = q && DL()[q.dialoog]; if (!d || (d.yks && E.naidatud[q.dialoog]) || !Y.kehtib(K, q.kui)) continue; oli[z.id] = 1; avaJutt(K, q, mang); return true; } return false;
};
/* Kohale jõudes seisab kangelane juba paiga sees: jutt ootab, kuni laadimisekraan, uue peatüki kaart ja muud aknad on kadunud */
const iseHiljem = (K, mang, viivitus) => { if (!mang.L || !mang.L.ava || typeof setTimeout !== 'function') return; const S = mang.S, proovi = () => { if (mang.K !== K || mang.S !== S || mang.L.elus === false) return; if (lahti(mang) || kaartOotel(mang) || (mang.olek && mang.olek !== 'mang')) { setTimeout(proovi, 350); return; } ise(K, mang); }; setTimeout(proovi, viivitus); };
Y.lahkub = (K, v, mang) => {
  if (!K || !v || Y.kylas || !mang || !mang.L || !mang.L.ava) return false; const E = edu(K); if (onObj(E.kaidud) && E.kaidud[v.ala]) return false;
  const q = v.id && PA().find(z => z.ise && z.valja === v.id && z.ala === E.ala && DL()[z.dialoog] && Y.kehtib(K, z.kui)); return !!q && avaJutt(K, q, mang) !== false;
};

/* ---------- Mida bossid ja nimega koletised ütlevad ----------
   Lood on R.lugu.bossid (tekstEnne, jargud, voitluses, tekstHyyd, tahvlid, tekstParast, sona) ja R.lugu.nimegaKoletised (lause) küljes. Bossil, kelle nime teavad kõik (kutsutakse), nimi midagi ei murra: tekstHyyd on tema vastus.
   sona = { kes, tekst, kui, lipp }: bossi viimane sõna, tuleb sündmusega { k: 'sona', id: bossi id }. opetus = { kes, tekst }: hüüe, mis ütleb, mida teha, et sõna tuleks (sündmus { k: 'opetus', id }). Liidesele läheb
   { k: 'utlus', oid: olendi id simulatsioonis, kes, nimi, tekst, laad: 'algus'|'voitlus'|'hyyd'|'tahvel'|'parast'|'nimega'|'sona'|'opetus' }; kui liides seda ei kuula, siis tavaline teade. */
const oeldud = new WeakSet(); Y.juhus = Math.random;
const utle = (K, mang, V, oid, kes, nimi, t, laad) => { if (!t) return; const T = tekst(K, t); V.push(mang.L && mang.L.kuulajad && mang.L.kuulajad.utlus ? { k: 'utlus', oid, kes, nimi, tekst: T, laad } : { k: 'teade', tekst: laad === 'nimega' ? nimi + '. ' + T : T }); };
/* Kordusvõitlus: kui bossil on väli kordus (lipp) ja see on pandud, siis tulevad tekstid tekstEnne2, voitluses2 ja tekstParast2 */
const veel = (K, z, v) => (z.kordus && z[v + '2'] && edu(K).lipud[z.kordus] ? z[v + '2'] : z[v]);
const kone = (K, e, mang, V) => {
  const S = mang.S, B = LG().bossid || {}, b = S.boss, q = b && B[b.t];
  if (e.k === 'boss') {
    const z = B[e.id], oid = b ? b.id : null; if (!z) return; if (e.jark === -1 || e.lopp) { utle(K, mang, V, oid, e.id, z.nimi, veel(K, z, 'tekstParast'), 'parast'); return; }
    if (e.jark === 1) utle(K, mang, V, oid, e.id, z.nimi, veel(K, z, 'tekstEnne'), 'algus'); if (z.jargud && z.jargud[e.jark - 1]) utle(K, mang, V, oid, e.id, z.nimi, z.jargud[e.jark - 1].tekst, 'algus'); S._ylUtlus = S.aeg + 11; return;
  }
  if (e.k === 'sona') { const s = LG().sona ? LG().sona(K, e.id || (b && b.t)) : null, kes = s && s.kes; if (s) { utle(K, mang, V, kes === 'mina' ? (S.me && S.me.id) || null : ((S.olendid || []).find(z => z.npc && z.npc === kes) || {}).id || null, kes || 'jutustaja', kes === 'mina' ? K.nimi || '' : ((LG().tegelased || {})[kes] || {}).nimi || '', s.tekst, 'sona'); for (const l of loend(s.lipp)) edu(K).lipud[l] = edu(K).lipud[l] || 1; S._ylUtlus = S.aeg + 12; } return; }
  if (e.k === 'opetus') { const s = ((LG().bossid || {})[e.id] || {}).opetus; if (s) { utle(K, mang, V, s.kes === 'mina' && S.me ? S.me.id : null, s.kes, s.kes === 'mina' ? K.nimi || '' : ((LG().tegelased || {})[s.kes] || {}).nimi || '', s.tekst, 'opetus'); S._ylUtlus = S.aeg + 12; } return; }
  if (e.k === 'hyyti') { if (q && (e.ok || e.jah) && !oeldud.has(b)) { oeldud.add(b); utle(K, mang, V, b.id, b.t, q.nimi, q.tekstHyyd, 'hyyd'); S._ylUtlus = S.aeg + 12; } return; }
  if (e.k === 'objekt' && e.tegu === 'purunes' && e.p === 'nimetahvel' && q && q.tahvlid) { const n = (S.obj || []).filter(o => o.p === 'nimetahvel' && o.olek === 'katki').length; utle(K, mang, V, b.id, b.t, q.nimi, q.tahvlid[Math.min(n, q.tahvlid.length) - 1], 'tahvel'); S._ylUtlus = S.aeg + 12; return; }
  if (q && !b.surnud && S.aeg > (S._ylUtlus || (S._ylUtlus = S.aeg + 8))) { const L = veel(K, q, 'voitluses') || []; if (L.length) { let i = Math.floor(Y.juhus() * L.length) % L.length; if (i === S._ylRida) i = (i + 1) % L.length; S._ylRida = i; utle(K, mang, V, b.id, b.t, q.nimi, L[i], 'voitlus'); } S._ylUtlus = S.aeg + 10 + Y.juhus() * 5; }
  if (e.k === 'samm' || e.k === 'lyok') { const N = LG().nimegaKoletised || {}; for (const o of S.kurjad || []) if (o.nid && o.arkvel && !o.surnud && N[o.nid] && !oeldud.has(o)) { oeldud.add(o); utle(K, mang, V, o.id, o.nid, N[o.nid].nimi, N[o.nid].lause, 'nimega'); } }
};

/* ---------- Muutused liidesele ---------- */
const lahti = mang => !!(mang && mang.L && mang.L.avatud), kaartOotel = mang => !!(mang.L.ptkOotel && mang.L.ptkOotel());
/* Kui paneel on lahti, jäävad muutused ootama ja lähevad pärast sulgemist ise teele */
const valja = (K, mang, V) => {
  if (mang && mang._ylMuutus) { mang._ylMuutus = 0; if (mang.muutus) mang.muutus(); } if (!lahti(mang) || !mang.L.syndmus) return V; if (V.length) (mang._ylJarel = mang._ylJarel || []).push(...V); if ((V.length || mang._ylUuenda) && !mang._ylKell && typeof setTimeout === 'function') {
    const samm = () => { mang._ylKell = 0; if (mang.L.elus === false || mang.K !== K) { mang._ylJarel = []; return; } if (lahti(mang)) { mang._ylKell = setTimeout(samm, 120); return; } const L = votaJarel(K, mang); for (const q of L) mang.L.syndmus(Object.assign({ k: 'yl' }, q)); if (mang.salvesta) mang.salvesta(); }; mang._ylKell = setTimeout(samm, 120); }
  return [];
};
const votaJarel = (K, mang) => { const V = mang._ylJarel ? mang._ylJarel.splice(0) : []; valvur(K, mang, V); if (V.length || mang._ylUuenda) Y.uuenda(K, mang); return V; };
Y.syndmus = (K, e, mang) => { if (Y.kylas) { if (Y.oma) Y.oma.syndmus(e); const V = []; if (e && (e.k === 'sona' || e.k === 'opetus') && mang && mang.S) kone(K, e, mang, V); return V; }
  if (!K || !e) return []; let V = mang && ((mang._ylJarel && mang._ylJarel.length) || mang._ylUuenda) && !lahti(mang) ? votaJarel(K, mang) : null; if (mang && mang.S && mang.S.me) kone(K, e, mang, V = V || []); if (e.k === 'samm' && mang && mang.ala && mang.ala.ise) ise(K, mang); const f = Object.prototype.hasOwnProperty.call(KUULAB, e.k) ? KUULAB[e.k] : null; if (!f) return V || [];
  V = V || []; f(K, edu(K), e, mang, V); kontrolli(K, mang, V); if (!lahti(mang)) valvur(K, mang, V); if (mang && !lahti(mang) && (V.length || mang._ylUuenda)) Y.uuenda(K, mang); return valja(K, mang, V);
};

/* ---------- Loo asjad ja tegelased alal ----------
   Tingimusega asi ilmub või saab oma teo kohe, kui tingimus hakkab kehtima. Asi, mida mängija juba näeb, ei kao silme eest: ta kaotab ainult teo. */
Y.uuenda = (K, mang) => {
  const A = mang && mang.ala, S = mang && mang.S; if (mang) mang._ylUuenda = 0; if (!A || !S || !R.maailm || !R.maailm.looSeis) return 0; const W = R.maailm.looSeis(A.obj || [], K); let n = 0;
  for (const o of S.obj || []) { const w = W[o.id]; if (!w) continue; if (o.tegu !== w.tegu || o.silt !== w.silt) { o.tegu = w.tegu; o.silt = w.silt; n++; } if (w.naha && o.peidus) { o.peidus = 0; n++; } else if (!w.naha && !o.peidus && (S.obj || []).some(q => q !== o && W[q.id] && W[q.id].naha && (q.rym || q.id) === (o.rym || o.id))) { o.peidus = 1; n++; } }
  // uks, mis avaneb loo järgi (Seitsme sulguse viimane uks)
  for (const o of S.obj || []) if (o.avaneb && o.olek === 'kinni' && Y.kehtib(K, o.avaneb)) { o.olek = 'lahti'; o.tegu = ''; o.silt = ''; if (S.avaRuudud) S.avaRuudud(o); n++; if (S.fx) { S.fx({ k: 'raputus', v: .6 }); for (const u of [-1.6, 0, 1.6]) S.fx({ k: 'tolm', x: o.x + u, y: o.y - .8, z: .2, r: 1.1 }); } }
  // väljapääs, mille tingimus nüüd täitus: tuleb loendi lõppu, sest maa väljapääsu taga (ala.taga) loeb järjekorranumbreid
  for (const v of (A.valjadOotel || []).slice()) if (Y.kehtib(K, v.kui)) { A.valjadOotel.splice(A.valjadOotel.indexOf(v), 1); A.valjad.push(v); n++; if (S.valjad && S.valjad !== A.valjad) { const dx = v.sx === undefined ? 0 : v.x - v.sx, dy = v.sx === undefined ? 0 : v.y - v.sy, l = Math.hypot(dx, dy) || 1; const q = Object.assign({ alg: v, nr: S.valjad.length + 1, t: 0, a: dx / l, b: dy / l }, v); S.valjad.push(S._lai ? S._lai(q) : q); } }
  for (const q of A.npc || []) { if (!q.kui) continue; const o = (S.olendid || []).find(z => z.npc === q.id), p = Y.kehtib(K, q.kui) && !(q.ootab && q.ootab(S)) ? 0 : 1; if (!o || !!o.peidus === !!p) continue; o.peidus = p; n++; if (S.fx) S.fx({ k: 'udu', x: o.x, y: o.y, r: 1.3, t: 2.2, varv: '#b9c4cc' }); }
  return n;
};

/* ---------- Mida mängija teeb: jälgija ja kaart ---------- */
/* Kummal saarel selle sammu jutt käib (dialoogi kui.saar): 1, 2 või 0, kui mõlemal */
const jutuSaar = (npc, yl, e) => { let s = -1; for (const id in DL()) { const d = DL()[id], k = d.kui; if (d.npc !== npc || d.alam || !k || k.yl !== yl || (k.etapp != null && !loend(k.etapp).includes(e))) continue; const q = k.saar || 0; if (s < 0) s = q; else if (s !== q) return 0; } return Math.max(0, s); };
/* Kus tegelane praegu on. Kes seisab mõlemal saarel (Rein), on alati samal saarel kui kangelane; kui sammu jutt käib ainult ühel saarel (js), siis seal */
const npcAla = (K, npc, js) => { const t = LG().tegelased && LG().tegelased[npc], L = t && t.ala && Y.kehtib(K, t.kui) ? [t.ala] : [], s = js || saar(Y.siin(K)); for (const z of PA()) if (z.npc === npc && Y.kehtib(K, z.kui)) L.push(z.ala); return L.find(a => saar(a) === s) || L[0] || (t && t.ala) || null; };
const asjaAla = (K, f) => { const P = PA().filter(f), q = P.find(z => Y.kehtib(K, z.kui)) || P[0]; return q ? q.ala : null; };
/* Bossi nime otsimine (siht { k: 'nimi', boss }): järgmine lugemata kiri, mis annab nimele uusi tähti. Lähim enne */
const vihje = (K, boss) => {
  const E = edu(K), KI = LG().kirjad || {}, s = LG().nimeSeis ? LG().nimeSeis(K, boss) : null; if (!s) return null; let b = null, bd = 1e9;
  for (const z of PA()) { const o = z.kiri && KI[z.kiri] && KI[z.kiri].nimeOsa; if (!o || o.boss !== boss || E.loetud.includes(z.kiri) || !Y.kehtib(K, z.kui) || !nahtav(K, z.ala) || !Array.from(o.osa).some((c, i) => c !== '·' && s.mask[i] === '·')) continue; const d = z.ala === E.ala ? 0 : Y.teekond(E.ala, z.ala).length || 99; if (d < bd) { bd = d; b = z.kiri; } }
  return b;
};
/* Esimene leitud nimetükk paneb nime otsimise käima (ülesanne nimi_<boss>, kui see on olemas) */
const nimeOtsing = (K, boss, mang, V) => { const id = 'nimi_' + boss, y = YL()[id]; if (y && !edu(K).yl[id] && !juba(K, y.etapid[0].siht)) alusta(K, id, mang, V); };
const LOPP = { k: 'kasuta', obj: 'vana_paike' }, LOPP2 = { k: 'raagi', npc: 'koit' };
/* Eesmärgi ala ja täpsem eesmärk selles alas */
const suuna = (K, s, yl, etapiId) => {
  const E = edu(K), A = ALAD(); let ala = null, t = s; if (!s) return null; if (s.k === 'lipp' && s.lipp === 'lopp') t = LOPP; else if (s.k === 'lipp' && s.lipp === 'lopp2') t = LOPP2; if (t.k === 'leia') { const q = PA().find(z => z.asi === t.asi && !(z.kiri ? E.loetud.includes(z.kiri) : E.kasutatud[z.id])); if (q) t = q.kiri ? { k: 'loe', kiri: q.kiri } : { k: 'kasuta', obj: q.id }; }
  if (t.k === 'nimi') { const q = vihje(K, t.boss); if (!q) return null; t = { k: 'loe', kiri: q }; }
  if (t.k === 'joua') ala = t.ala; else if (t.k === 'raagi') ala = npcAla(K, t.npc, jutuSaar(t.npc, yl, etapiId)); else if (t.k === 'loe') ala = asjaAla(K, z => z.kiri === t.kiri); else if (t.k === 'kasuta') ala = asjaAla(K, z => z.id === t.obj);
  else if (t.k === 'tapa') { const N = LG().nimegaKoletised || {}; ala = Object.keys(A).find(a => A[a].boss === t.t) || (N[t.t] && N[t.t].ala) || ((LG().bossid || {})[t.t] || {}).ala || null; if (!ala) { const L = (R.maailm && R.maailm.LIIGID) || {}; if (L[E.ala] && L[E.ala].some(q => q[1] === t.t)) ala = E.ala; else { const V = []; for (const a in L) for (const q of L[a]) if (q[1] === t.t && A[a] && !A[a].lisa && nahtav(K, a)) V.push([a, q[0], Y.teekond(E.ala, a).length || 99]); const suurim = Math.max(...V.map(q => q[1])); V.sort((a, b) => a[2] - b[2] || b[1] - a[1]); const q = V.find(z => z[1] >= suurim * .6); if (q) ala = q[0]; } } }      // lähim paik, kus neid on palju
  return ala && ala !== E.ala ? { k: 'joua', ala, algne: s } : Object.assign(t === s ? {} : { algne: s }, t, ala ? { ala } : null);      // siinsamas olev siht ütleb samuti, mis alal ta on
};
Y.aktiivsed = K => {
  if (!K) return []; const E = edu(K), V = []; for (const id of kasil(K)) { const y = YL()[id], e = etapp(K, id), q = E.yl[id], s = e.siht || {}; V.push({ id, nimi: y.nimi, pea: y.pea ? 1 : 0, peatykk: y.peatykk, etapp: { id: e.id, tekst: tekst(K, e.tekst), siht: s }, tekst: tekst(K, e.tekst), lyhi: e.lyhi ? tekst(K, e.lyhi) : '', n: s.k === 'leia' ? leitud(K, s.asi) : q.n, vaja: s.n > 1 ? s.n : 0, siht: suuna(K, s, id, e.id) }); }
  if (E.lipud.lopp && !E.kaev.parim && ALAD().kaev) V.push({ id: 'kaev', nimi: ALAD().kaev.nimi, pea: 0, peatykk: 6, etapp: { id: 'alla', tekst: 'The village well has no bottom. Go to the well and let yourself down.', siht: { k: 'joua', ala: 'kaev' } }, tekst: 'The village well has no bottom. Go to the well and let yourself down.', lyhi: 'Go to the well and let yourself down.', n: 0, vaja: 0, siht: E.ala === 'kyla' ? { k: 'kasuta', obj: 'kaev', ala: 'kyla' } : { k: 'joua', ala: 'kyla' } });
  // viimane kirjutatud peatükk on läbi, aga saare lugu ei ole veel lõpuni kirjutatud
  { const P = LG().peatykid || [], p = P.reduce((m, q) => (!m || q.nr > m.nr ? q : m), null); if (p && p.nr > 5 && p.nr < 8 && !E.lipud.lopp2 && onObj(E.yl[p.yl]) && E.yl[p.yl].valmis) { const t = 'The next chapter is being written.'; V.push({ id: 'jargmine', nimi: ((MA().SAARED || {})[2] || {}).nimi || '', pea: 1, peatykk: p.nr + 1, ootab: 1, etapp: { id: 'ootab', tekst: t, siht: {} }, tekst: t, lyhi: '', n: 0, vaja: 0, siht: null }); } }
  return V.sort((a, b) => (b.ootab ? -1 : b.pea) - (a.ootab ? -1 : a.pea));
};

/* ---------- Teejuht: milline ülesanne juhib ja kus on tema siht ---------- */
Y.jalgitav = (K, V) => { if (!K) return null; V = V || Y.aktiivsed(K); return V.find(q => q.id === edu(K).jalgi) || V[0] || null; };
Y.jalgi = (K, id) => { const E = edu(K), V = Y.aktiivsed(K); if (V.some(q => q.id === id)) E.jalgi = id; else E.jalgi = ''; return Y.jalgitav(K, V); };      // mitte delete: külas on see väli haak, mis kirjutab enda loosse

Y.teekond = (a, b) => {
  const A = ALAD(), eel = { [a]: null }, jrk = [a]; if (!A[a] || !A[b]) return [];
  while (jrk.length) { const x = jrk.shift(); if (x === b) { const o = [b]; while (eel[o[0]] != null) o.unshift(eel[o[0]]); return o; } for (const n of A[x].naabrid || []) if (!(n in eel) && A[n]) { eel[n] = x; jrk.push(n); } } return [];
};
/* ---------- Otsetee: millal on teekivi või koju minek kiirem kui kõndimine ----------
   Y.otse(K, v) → null, kui kõige mõistlikum on jala minna, muidu { viis, kuhu, teel, kivi, voit }
     viis   'kivi' mine siinse teekivi juurde ja ränna paika kuhu · 'koju' mine koju (kivi: 1, kui sealt edasi läheb kiiremini teekiviga) · 'nael' külast tagasi naela juurde
     teel   paigad pärast hüpet kuni sihini · voit: mitu meetrit kõndimist jääb ära
     v      siin, siht: paigad · jala: tee pikkus (m) õige väljapääsuni · kivi: tee pikkus siinse teekivini (mõlemal null = ei ole või ei pääse); puudutamata kivi juurde ei saadeta kunagi · koju: 1, kui koju saab
            nael: { ala, teed: { paik: tee pikkus naela juurest sinna viiva väljapääsuni } }, kui nael ootab · praegu: eelmine soovitus
   Kõik on ühes mõõdus: kõnnitud meetrites, sekundis umbes viis. HIND ütleb, mitu meetrit on väärt laadimine, teekiviga rändamine (kaart, valik, laadimine) ja koju kuulamine; võõras paigas on vaenlased, seega on sealne meeter kallim. kaks: kaks hüpet järjest on tülikam kui üks, seega peab koju ja sealt kiviga minek siinsest kivist selgelt kiirem olema.
   Soovitus tuleb alles siis, kui võit on selge (voit, osa), ja jääb, kuni temast enam kasu ei ole: piiri peal kõndides ei tohi jälgija kahe tee vahel edasi-tagasi käia. */
/* TEED: tee pikkus paiga kaupa ühe naabri juurest teise juurde, * teekivi, @ koht, kuhu koju tulles jõutakse. Kümne kaardi keskmine; kaart tehakse iga kord uuesti, aga pikkused kõiguvad vähe. Uue tabeli trükib f6-ylesanded.js teed, õigsust kontrollib osa loogika. */
const TEED = Y.TEED = {
  kyla: { 'rand talud': 68, 'rand raba': 68, 'rand *': 32, 'rand @': 42, 'talud raba': 61, 'talud *': 43, 'talud @': 30, 'raba *': 36, 'raba @': 35, '* @': 13 },
  rand: { 'kyla laev': 67, 'kyla *': 37, 'laev *': 39 },
  talud: { 'kyla katkumagi': 98, 'kyla mets': 101, 'kyla kelder': 85, 'kyla *': 51, 'katkumagi mets': 110, 'katkumagi kelder': 99, 'katkumagi *': 57, 'mets kelder': 42, 'mets *': 54, 'kelder *': 42 },
  katkumagi: { 'talud krypt': 82, 'talud *': 79, 'krypt *': 10 },
  krypt: { 'katkumagi krypt2': 53, 'katkumagi *': 12, 'krypt2 *': 45 },
  raba: { 'kyla uppunud': 144, 'kyla roosaar': 98, 'kyla *': 65, 'uppunud roosaar': 113, 'uppunud *': 81, 'roosaar *': 71 },
  uppunud: { 'raba veski': 64, 'raba ussipesa': 116, 'raba *': 12, 'veski ussipesa': 73, 'veski *': 54, 'ussipesa *': 107 },
  ussipesa: { 'uppunud *': 5 },
  mets: { 'talud hiis': 97, 'talud park': 111, 'talud hundikoobas': 65, 'talud *': 42, 'hiis park': 81, 'hiis hundikoobas': 76, 'hiis *': 56, 'park hundikoobas': 111, 'park *': 78, 'hundikoobas *': 42 },
  hiis: { 'mets juured': 79, 'mets kabel': 81, 'mets *': 72, 'juured kabel': 78, 'juured *': 10, 'kabel *': 71 },
  juured: { 'hiis *': 6 },
  park: { 'mets rauakoda': 131, 'mets viinakook': 85, 'mets mois': 91, 'mets *': 38, 'rauakoda viinakook': 94, 'rauakoda mois': 53, 'rauakoda *': 95, 'viinakook mois': 59, 'viinakook *': 58, 'mois *': 55 },
  mois: { 'park rauakoda': 28, 'park *': 11, 'rauakoda *': 32 },
  rauakoda: { 'mois park': 10, 'mois kaevandus': 80, 'mois *': 10, 'park kaevandus': 80, 'park *': 6, 'kaevandus *': 82 },
  kaevandus: { 'rauakoda sulg': 117, 'rauakoda saht': 95, 'rauakoda *': 5, 'sulg saht': 80, 'sulg *': 119, 'saht *': 97 },
  sulg: { 'kaevandus haud': 83, 'kaevandus *': 4, 'haud *': 85 },
  haud: { 'sulg *': 5 }
};
const HIND = Y.HIND = { laeb: 15, rand: 35, koju: 30, nael: 23, kaks: 20, voor: 1.3, sihini: 45, kylas: 25, voit: 35, osa: .8, pysib: 20, paat: 40 };      // paat: sõit ühelt saarelt teisele; paik, mida tabelis TEED ei ole, on 75 m
const teeVahe = (a, x, y) => { const T = TEED[a] || {}; return (T[x + ' ' + y] || T[y + ' ' + x] || 75) * ((ALAD()[a] || {}).rahulik ? 1 : HIND.voor); };
/* kui kallis on jala käia teekond T; algus: teada pikkus esimese väljapääsuni või märk, kust esimeses paigas alustatakse (* või @) */
const jalaHind = (T, algus) => { if (!T.length) return Infinity; const l = T[T.length - 1]; let s = l === kodu(l) ? HIND.kylas : HIND.sihini; for (let i = 0; i + 1 < T.length; i++) s += HIND.laeb + (saar(T[i]) + saar(T[i + 1]) === 3 ? HIND.paat : 0) + (i ? teeVahe(T[i], T[i - 1], T[i + 1]) : typeof algus === 'number' ? algus : teeVahe(T[0], algus, T[1])); return s; };
Y.otse = (K, v) => {
  const E = edu(K), A = ALAD(), siin = v.siin, siht = v.siht, W = {}, KODU = kodu(siin); if (!A[siin] || !A[siht] || siin === siht) return null;
  const poleb = a => (E.teekivid || []).includes(a);      // rännata saab ainult põlevate kivide vahel: ka see, mille juurest minnakse, peab olema puudutatud
  let kivi = null; for (const p of E.teekivid || []) if (p !== siin && A[p] && A[p].teekivi) { const T = Y.teekond(p, siht), h = jalaHind(T, '*'); if (h < Infinity && (!kivi || h < kivi.h)) kivi = { p, T, h }; }      // põlev teekivi, mille juurest on sihini kõige lähem
  if (kivi && v.kivi != null && poleb(siin)) W.kivi = { h: v.kivi + HIND.rand + kivi.h, kuhu: kivi.p, teel: kivi.T };
  if (v.koju && siin !== KODU) { const T = Y.teekond(KODU, siht), a = jalaHind(T, '@'), b = kivi && kivi.p !== KODU && poleb(KODU) ? teeVahe(KODU, '@', '*') + HIND.rand + HIND.kaks + kivi.h : Infinity; W.koju = { h: HIND.koju + Math.min(a, b), kuhu: KODU, teel: b < a ? kivi.T : T, kivi: b < a ? 1 : 0 }; }
  if (v.nael && siin === KODU && A[v.nael.ala]) { const n = v.nael.ala, T = Y.teekond(n, siht), d = T[1] && (v.nael.teed || {})[T[1]]; if (T.length && !T.includes(KODU)) W.nael = { h: HIND.nael + (n === siht ? HIND.sihini * .6 : jalaHind(T, d > 0 ? d : Math.max(75, ...Object.values(TEED[n] || {})) * HIND.voor)), kuhu: n, teel: T }; }      // kui ei tea, kus nael täpselt on, arvestame halvimaga: muidu saadaks küla tagasi ja sealt jälle koju
  const jala = v.jala == null ? Infinity : jalaHind(Y.teekond(siin, siht), v.jala); let b = null, be = Infinity;
  for (const k in W) { const q = W[k], sama = k === v.praegu, e = q.h - (sama ? HIND.pysib : 0); if (q.h < jala * (sama ? .95 : HIND.osa) && jala - q.h > (sama ? 0 : HIND.voit) && e < be) { be = e; b = { viis: k, kuhu: q.kuhu, teel: q.teel, kivi: q.kivi || 0, voit: jala - q.h }; } }
  return b;
};

/* siin on kõik võidetud: lähim teine paik, kus sama liiki on; tagastab teekonna sinna */
const mujal = (K, siin, t) => { const L = (R.maailm && R.maailm.LIIGID) || {}, A = ALAD(); return Object.keys(L).filter(a => a !== siin && A[a] && nahtav(K, a) && L[a].some(q => q[1] === t)).map(a => Y.teekond(siin, a)).filter(T => T.length > 1).sort((a, b) => a.length - b.length)[0] || null; };
/* Siht on kinnise ukse või värava taga, kuhu jala ei pääse: enne juhatatakse ukseni, mis on sihile kõige lähemal. Teed otsitakse kõige rohkem kaks korda sekundis */
const kinniUks = (S, id, p) => {
  const U = ((S && S.obj) || []).filter(o => o.olek === 'kinni' && !o.peidus && /* mõlemas keeles */ /uks|varav/.test(o.p) && Array.isArray(o.ruudud) && o.ruudud.length), me = S && S.me, r = S && S.ruum; if (!U.length || !me || !r || !r.tee) return null;
  const M = S._ylUks || (S._ylUks = {}), t = num(S.aeg), e = M[id], H = Math.hypot; if (e && Math.abs(t - e.t) < .5 && H(e.x - p.x, e.y - p.y) < 1) return e.uks && e.uks.olek === 'kinni' ? e.uks : null;
  const jouab = z => { const T = r.tee(me.x, me.y, z.x, z.y, me.mask, me.rk), l = T && T.length ? T[T.length - 1] : me; return H(l.x - z.x, l.y - z.y) < 3; }, uks = jouab(p) ? null : U.filter(jouab).sort((a, b) => H(a.x - p.x, a.y - p.y) - H(b.x - p.x, b.y - p.y))[0] || null; M[id] = { t, x: p.x, y: p.y, uks }; return uks;
};
Y.sihikoht = (K, S, ala, q) => {
  const s = q && q.siht, O = (S && S.olendid) || [], v = (S && S.valjad) || (ala && ala.valjad) || []; if (!s || !ala) return null; let p = null;
  if (s.k === 'joua' && s.ala !== ala.id) { const T = Y.teekond(ala.id, s.ala).slice(1), e = T.length ? v.find(z => z.ala === T[0]) : null; return e ? { x: e.x, y: e.y, valju: e.id, teel: T } : null; }
  if (s.k === 'joua') p = s.koht && ala.kohad ? ala.kohad[s.koht] : null;
  else if (s.k === 'raagi') p = O.find(o => o.kes === 'npc' && !o.peidus && (o.npc || o.t) === s.npc);
  else if (s.k === 'loe' || s.k === 'kasuta') p = ((S && S.obj) || []).find(z => !z.peidus && ((s.kiri && z.kiri === s.kiri) || (s.obj && (z.id === s.obj || (z.andmed && z.andmed.obj === s.obj)))));
  { const c = S && S.me && S.me.kannab, o = c && s.k === 'kasuta' && PA().find(z => z.id === s.obj), z = o && o.kuju && PA().find(z => z.id === c.id), k = z && z.asi === o.asi && ala.kohad && ala.kohad[z.kodu]; if (k) p = k; }      // süles õlgkuju: juhatab selle kuju oma maale, mis on süles (10. peatükk)
  if (s.k === 'tapa') {
    const me = S && S.me, sobib = o => o.kes === 'kuri' && !o.surnud && (o.t === s.t || o.nid === s.t), kaugus = o => (me ? Math.hypot(o.x - me.x, o.y - me.y) + (o.peidus ? 500 : 0) : 0); let b = 1e9; for (const o of O) if (sobib(o)) { const d = kaugus(o); if (d < b) { b = d; p = o; } }
    const M = S && (S._ylSiht || (S._ylSiht = {})), vana = M && M[q.id]; if (vana && vana !== p && p && sobib(vana) && O.includes(vana) && kaugus(vana) < b * 1.6 + 5) p = vana; if (M) M[q.id] = p;      // siht püsib: lähim koletis vahetub liikudes kogu aeg ja nool hüppaks ühelt teisele
    if (!p && s.n > 1) { const k = mujal(K, ala.id, s.t), e = k && v.find(z => z.ala === k[1]); if (e) return { x: e.x, y: e.y, valju: e.id, teel: k.slice(1) }; } }
  if (!p || !isFinite(p.x) || !isFinite(p.y)) return null; const uks = kinniUks(S, q.id, p); return uks ? { x: uks.x, y: uks.y, o: uks, uks: 1 } : { x: p.x, y: p.y, o: p };
};
if (MA().seo) MA().seo();      // kõik alade failid on nüüd laaditud

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
