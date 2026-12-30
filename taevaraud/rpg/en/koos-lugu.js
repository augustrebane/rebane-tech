/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koos-lugu.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: ühine lugu koos mängides. Leping: rpg/LEPING.md, jaotis 16. Ülesannete mootor ise on failis yl.js.

   KES MIDA TEEB. Igaüks on oma maailma võõrustaja (1.44: sõbrad võivad olla eri kaartidel); see fail käib nende kohta, kes on samas maailmas. Seal juhib võõrustaja: tema räägib, valib ja kasutab loo asju. Külalisel on ees võõrustaja loo koopia ja tema enda lugu on kõrval (Z.kylalugu failis koos-mang.js).
   Siin läheb edasi ka see enda lugu, aga ainult siis, kui külaline on samas paigas ja tema enda ülesanne ootab täpselt sama sammu. Muidu ei muutu midagi: selle sammu teeb ta hiljem ise.
     Võõrustaja ütleb (kindel sõnum „loos": paiga järjenumber, mis, id): 'algas' (jutt algab), 'jutt' (jutt on lõpuni räägitud), 'kiri' (luges kirja), 'asi' (kasutas loo asja).
     Külalise enda seade teab ise: paika jõudmine, vastase ja bossi surm, kiri, mille ta ise luges, ja jutt, mille ta ise tegelasega rääkis. Tegelased vastavad igaühele tema enda loo järgi,
     nii saab järele ka see, kes on loos võõrustajast maas. Loo asju kasutab ja paika vahetab ainult võõrustaja, sest need on tema maailmas tema loo järgi.
   KONTROLL on sama mis üksi mängides: jutu ja asja tingimus (kui), ühekordsus, valikute tee (E.pooleli), kas tegelane või asi on selles paigas. Bossi jutt loeb ainult siis, kui boss langes ka külalise enda loos.
     Kui varasemate valikute järel on kummalgi sama sammu kohta eri jutt (holst_raamat_vaba ja holst_raamat_raud), käib külalise loos tema enda oma. Uue ülesande saab ta siis, kui tema enda loos on eeldused täidetud.
     Valik jõuab külaliseni jutu kaudu, kuhu see viib. Võrgust tuleb ainult id; tasu, tekst ja järgmine samm on alati külalise enda andmetest. Seega ei saa võõrustaja anda midagi, mida külalise lugu ei anna, ega sama asja kaks korda.
   SEE EI LÄHE EDASI: viimane otsus (selle teeb igaüks ise; esimese saare lõppu näeb külaline kohe pärast bossi langemist, mang.js, teise saare oma oma maailmas) ja asukoht (E.ala, E.kord, E.kaidud, E.teekivid, E.kohad, E.nael). Jutud, mis lugu ei muuda, jäävad kuulmata: neid saab kodus ise kuulata.
   KÕNEMULLID. Kui külaline on kuuldekaugusel, näeb ta võõrustaja vestluse ridu oma keeles.

   g = R.koos.omalugu({ mang, kell, lugu() → Z.kylalugu objekt või null, nr() → paiga järjenumber, voor() → olen võõrustaja ja sõpru on, teata(nr, mis, id), sober() → võõrustaja kangelane siin, teade(mis, andmed), viga(kus, e) })
   Haagid failis yl.js: R.yl.oma = g (külaline), R.yl.kuulab (võõrustaja). g.syndmus(e) · g.dialoog(npc) mida tegelane külalisele räägib · g.jutt(id) külaline rääkis jutu ise lõpuni
   g.saab([nr, mis, id]) sõnum võõrustajalt · g.raagib(npc) võõrustaja alustab vestlust · g.samm() iga kaader · g.kohe() enne külaskäigu lõppu · g.havita()
   Liides saab L.koosTeade('omalugu', { liik, id, pea, tekst }).
   Test: node demo/test/suur/f6-koos-lugu.js */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koos = R.koos || {};
const on = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k), num = v => (typeof v === 'number' && isFinite(v) ? v : 0), loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const LG = () => R.lugu || {}, DL = () => LG().dialoogid || {}, YL = () => LG().ylesanded || {}, PA = () => (Array.isArray(LG().paigutus) ? LG().paigutus : []), ALA = id => ((R.maailm && R.maailm.alad) || {})[id] || {};
const MIS = { algas: 1, jutt: 1, kiri: 1, asi: 1 }, MOJU = ['lipp', 'alusta', 'lopeta', 'anna', 'nimi'], KUULDEL = 18;      // KUULDEL: nii kaugelt (m) on vestluse read näha

/* ---------- Mida külalise enda lugu praegu ootab. K.edu on siin alati tema enda oma (R.yl.omas). ---------- */
const moju = t => !!t && MOJU.some(k => t[k] !== undefined);
/* Kas jutt või mõni selle haru muudab lugu (poe avamine ei muuda) */
const mojub = (id, nahtud) => { const d = DL()[id]; if (!d || (nahtud = nahtud || new Set()).has(id)) return false; nahtud.add(id); return moju(d.tegu) || (d.valikud || []).some(v => moju(v.tegu) || (v.viib && mojub(v.viib, nahtud))); };
Z.looMoju = id => mojub(id);
/* Käsil sammud: [{ id (ülesanne), e (etapp), s (siht) }] */
const sammud = K => { const V = []; for (const id in K.edu.yl) { const e = on(YL(), id) ? R.yl.etapp(K, id) : null, q = e && YL()[id].etapid.find(z => z.id === e); if (q) V.push({ id, e, s: q.siht || {} }); } return V; };
const nimeOsa = k => { const q = on(LG().kirjad, k) ? LG().kirjad[k].nimeOsa : null; return q ? q.boss : ''; };      // kelle nime tähed selles kirjas on
/* Kas mõni samm ootab just seda kirja või asja (kirje loendist R.lugu.paigutus) */
const ootab = (K, q) => R.yl.kehtib(K, q.kui) && sammud(K).some(({ s }) => (s.k === 'kasuta' && s.obj === q.id) || (s.k === 'loe' && !!q.kiri && s.kiri === q.kiri) || (s.k === 'nimi' && !!q.kiri && nimeOsa(q.kiri) === s.boss) || (s.k === 'leia' && !!q.asi && s.asi === q.asi));
const viib = (K, p, id) => !!p && on(DL(), p.id) && (DL()[p.id].valikud || []).some(v => v.viib === id && R.yl.kehtib(K, v.kui));      // kas pooleli jäänud jutust p saab valikuga juttu id
const siinNpc = (K, npc, ala) => { const t = on(LG().tegelased, npc) ? LG().tegelased[npc] : null; return (!!t && t.ala === ala && R.yl.kehtib(K, t.kui)) || PA().some(q => q.npc === npc && q.ala === ala && R.yl.kehtib(K, q.kui)); };
/* Milline jutt vastab külalise enda loos sellele, mille võõrustaja lõpuni rääkis: id või '' */
const vaste = (K, id, ala) => {
  const D = DL(), d = D[id], E = K.edu, p = E.pooleli[d.npc], asi = PA().find(q => q.dialoog === id && q.tegu === 'kasuta'), kaib = (q, e) => q.kui.etapp == null || loend(q.kui.etapp).includes(e);
  if (asi) return asi.ala === ala && !E.kasutatud[asi.id] && ootab(K, asi) ? id : '';
  if (d.alam) { if (viib(K, p, id)) return id; const x = id.endsWith('_ytle') ? id.slice(0, -5) : id + '_ytle'; return on(D, x) && viib(K, p, x) ? x : ''; }
  if (p) return '';      // tal on sama tegelasega jutt valiku juures pooleli: see tuleb enne
  const vaba = q => R.yl.kehtib(K, D[q].kui) && !(D[q].yks && E.naidatud[q]); if (on(LG().bossid, d.npc)) return E.bossiJutt === d.npc && vaba(id) ? id : '';
  if (!siinNpc(K, d.npc, ala)) return ''; const yl = d.kui && d.kui.yl, k = yl && sammud(K).find(q => q.id === yl);
  if (k && k.s.k === 'raagi' && k.s.npc === d.npc && kaib(d, k.e)) { let b = ''; for (const q in D) if (D[q].npc === d.npc && !D[q].alam && D[q].kui && D[q].kui.yl === yl && kaib(D[q], k.e) && vaba(q) && (!b || num(D[q].tahtsus) > num(D[b].tahtsus))) b = q; return b; }
  return mojub(id) && vaba(id) ? id : '';
};
/* Jutt räägitud: sama järjekord mis vestluse aknas (kõigepealt tegu, siis „näidatud"). Poe ja lõpuvaliku avab aken, R.yl.tee neid ei puutu. */
const raagitud = (K, id, M) => R.yl.tee(K, DL()[id].tegu, M).concat(R.yl.naidatud(K, id, M));

/* ---------- Teade: üks lause sellest, mis külalise enda loos juhtus ---------- */
const arv = n => (R.liides && R.liides.arv ? R.liides.arv(n) : String(n));
const lause = (K, q) => {
  const y = on(YL(), q.id) ? YL()[q.id] : null, e = y && y.etapid.find(z => z.id === q.etapp), edasi = e ? LG().tekst(K, e.lyhi || e.tekst) + ((e.siht || {}).k === 'lipp' ? (e.siht.lipp === 'lopp' ? ' Everyone makes this decision for themselves.' : ' You make this decision alone, in your own world.') : '') : '';
  switch (q.liik) {
    case 'uus': return 'In your story too: new quest “' + q.nimi + '”. ' + edasi;
    case 'etapp': return 'In your story too: “' + q.nimi + '”. ' + edasi;
    case 'valmis': { const t = q.tasu || {}; return 'Done in your story too: “' + q.nimi + '”.' + (t.xp ? ' +' + arv(t.xp) + ' experience.' : '') + (t.taaler ? ' +' + R.loot.taalrit(t.taaler) + '.' : ''); }
    case 'loendur': return 'Counts in your story too: “' + q.nimi + '”, ' + q.n + '/' + q.vaja + '.';
    case 'nimi': return 'The name is complete in your story too: ' + q.nimi + '.';
    case 'koht': return 'In your story too: ' + q.nimi + '. ' + q.tekst;
  }
  return '';
};

/* Pikk rida tuleb mulli lausete kaupa, nagu subtiitrid; tsitaati pooleks ei tee */
const tykid = s => { const V = [], [a, l] = R.keel === 'en' ? ['“', '”'] : ['„', '“'], lahti = q => q.split(a).length > q.split(l).length; for (const q of String(s).match(/[^]*?[.!?…][“”]?(?=\s+[\p{Lu}„“]|$)\s*|[^]+$/gu) || []) { const v = V.length ? V[V.length - 1] : ''; if (v && (lahti(v) || (v + q).trim().length <= 90)) V[V.length - 1] = v + q; else V.push(q); } return V.map(q => q.trim()).filter(Boolean); };
Z.looTykid = tykid;

Z.omalugu = o => {
  const mang = o.mang, kell = o.kell || (() => Date.now()), g = {}, jrk = [], read = [], ootel = [], loetud = new Set(); let paik = { ala: '', nr: -1 }, ootan = 0, kais = '', reaT = 0;
  /* Mida ülesannete mootor mängust vajab. Vestluse akent ega maailma siin ei ole: maailm on võõrustaja loo järgi. */
  const abi = () => { const S = mang.S, M = { profiil: mang.profiil, S: S && S.lisaXp ? { K: mang.K, lisaXp: n => S.lisaXp(n) } : null, sai: 0, muutus() { M.sai = 1; } }; return M; };
  /* Üks samm külalise enda loos: kas(K) ütleb, kas ta ootab seda, f(K, M, v) teeb ära. Kui midagi läheb viltu, on lugu jälle täpselt selline nagu enne. */
  const oma = (kas, f) => {
    const l = o.lugu(); if (!l || l.K !== mang.K || !paik.ala || !R.yl || !R.yl.omas) return false; const K = l.K, E = l.oma, omas = h => R.yl.omas(K, E, paik.ala, h); let v = null, V = [], enne = ''; const M = abi();
    try { v = omas(() => kas(K)); if (!v) return false; enne = JSON.stringify(E); V = omas(() => f(K, M, v)) || []; } catch (e) { if (enne) { for (const k in E) delete E[k]; Object.assign(E, JSON.parse(enne)); } o.viga('omalugu', e); return false; }
    if (M.sai && mang.muutus) mang.muutus(); if (V.length) ootel.push([K, V]); naita(); if (mang.salvesta) mang.salvesta(!V.length || V.some(q => q.liik !== 'loendur')); return true;
  };
  /* Teated ootavad, kuni aken (vestlus, kott) kinni on */
  const naita = kohe => { if (!kohe && mang.L && mang.L.avatud) return; for (const [K, V] of ootel.splice(0)) teata(K, V); };
  const teata = (K, V) => {
    const L = mang.L || {}, leid = q => { try { if (L.syndmus) L.syndmus(q); } catch (e) { o.viga('leid', e); } };
    for (const q of V.slice().sort((a, b) => (b.liik === 'valmis' ? 1 : 0) - (a.liik === 'valmis' ? 1 : 0))) {
      if (q.k === 'korjas') { leid(q); continue; } if (q.k) continue; if (q.liik === 'loendur') { if (loetud.has(q.id)) continue; loetud.add(q.id); }      // vastaste loendamisest teatame ühe korra
      const t = lause(K, q); if (t) o.teade('omalugu', { liik: q.liik, id: q.id || '', pea: on(YL(), q.id) && YL()[q.id].pea ? 1 : 0, tekst: t }); if (q.liik === 'valmis') for (const e of loend(q.tasu && q.tasu.ese)) leid({ k: 'korjas', ese: e });
    }
  };

  /* ---------- Võõrustaja teod ---------- */
  const vota = ({ mis, id }) => {
    if (mis === 'algas' || mis === 'jutt') { if (!on(DL(), id)) return; kone(id, mis === 'algas'); if (mis === 'jutt') oma(K => vaste(K, id, paik.ala), (K, M, v) => raagitud(K, v, M)); return; }
    const kiri = mis === 'kiri', q = PA().find(z => z.ala === paik.ala && (kiri ? z.kiri === id : z.id === id && z.tegu === 'kasuta')); if (!q) return; if (!kiri && q.dialoog) kone(q.dialoog, true);
    /* asi, mille jutus on tegu, loeb alles siis, kui jutt on lõpuni räägitud */
    oma(K => ootab(K, q) && (kiri || !(q.dialoog && R.yl.annab(q.dialoog))), (K, M) => R.yl.syndmus(K, { k: 'objekt', id: q.id, tegu: kiri ? 'loe' : 'kasuta', kiri: q.kiri }, M));
  };
  g.saab = a => {
    if (!Array.isArray(a) || typeof a[0] !== 'number' || typeof a[1] !== 'string' || !on(MIS, a[1]) || typeof a[2] !== 'string' || a[2].length > 60 || jrk.length > 200) return;
    jrk.push({ nr: a[0], mis: a[1], id: a[2] }); if (!(mang.S && mang.S.synd && mang.S.synd.length) && sama()) tyhjenda();
  };
  /* Tegu kuulub paika, kus võõrustaja seda tegi: kes alles laadib, sellel ootab see järjekorras; vana paiga oma enam ei loe */
  const sama = () => { const l = o.lugu(); return !!l && l.K === mang.K; };      // konto vahetas kangelase objekti: koos-mang.js paneb loo kohe uue kõrvale, seni ootame
  const tyhjenda = () => { for (let i = 0; i < jrk.length;) { const q = jrk[i]; if (q.nr > paik.nr) { i++; continue; } jrk.splice(i, 1); if (q.nr === paik.nr) vota(q); } };
  g.kohe = () => { if (sama()) tyhjenda(); naita(true); jrk.length = read.length = 0; loetud.clear(); kais = ''; paik = { ala: '', nr: -1 }; };

  /* ---------- Külalise enda seadme sündmused ---------- */
  g.syndmus = e => {
    if (!e || !o.lugu()) return;
    if (e.k === 'saabus') { tyhjenda(); paik = { ala: String(e.ala || ''), nr: num(o.nr()) }; read.length = 0; kais = ''; oma(K => sammud(K).some(({ s }) => s.k === 'joua' && s.ala === paik.ala), (K, M) => R.yl.kontrolli(K, M)); return; }
    if (e.k === 'surm') {
      if ((e.kes && e.kes !== 'kuri') || !e.t) return; const N = LG().nimegaKoletised || {}, omal = !(e.boss && ALA(paik.ala).boss !== e.t), nimega = !!e.nid && on(N, e.nid) && N[e.nid].ala === paik.ala;      // boss ja nimega koletis ainult oma paigas
      oma(K => omal && sammud(K).some(({ s }) => s.k === 'tapa' && (s.t === e.t || (nimega && s.t === e.nid))), (K, M) => R.yl.syndmus(K, { k: 'surm', kes: 'kuri', t: e.t, nid: nimega ? e.nid : null, boss: e.boss ? 1 : 0 }, M)); return;
    }
    if (e.k === 'objekt' && e.tegu === 'loe') {      // ise loetud kiri jääb enda raamatusse samal tingimusel nagu üksi mängides; hilisema peatüki paigast ainult siis, kui oma ülesanne just seda ootab
      const id = e.kiri || (e.andmed && e.andmed.kiri), q = id && PA().find(z => z.kiri === id && z.ala === paik.ala);
      if (q) oma(K => !K.edu.loetud.includes(id) && (ootab(K, q) || (R.yl.kehtib(K, q.kui) && num(ALA(q.ala).peatykk) <= LG().peatykk(K))), (K, M) => R.yl.syndmus(K, { k: 'objekt', id: q.id, tegu: 'loe', kiri: id }, M));
    }
  };

  /* ---------- Külaline räägib ise ----------
     Bossi jutt ja viimane otsus ootavad teda kodus. Kui võõrustaja sama jutu enne lõpetas, siis see enam ei loe. */
  g.dialoog = npc => { const l = o.lugu(); if (!l || l.K !== mang.K || !paik.ala || on(LG().bossid, npc)) return null; try { return R.yl.omas(l.K, l.oma, paik.ala, () => (siinNpc(l.K, npc, paik.ala) ? R.yl.dialoog(l.K, npc) : null)); } catch (e) { o.viga('omalugu', e); return null; } };
  g.jutt = id => {
    if (!on(DL(), id) || on(LG().bossid, DL()[id].npc)) return; const npc = DL()[id].npc;
    oma(K => { const p = K.edu.pooleli[npc], q = R.yl.dialoog(K, npc); return p && p.id === id ? 2 : (DL()[id].alam ? viib(K, p, id) : siinNpc(K, npc, paik.ala) && !!q && q.id === id) ? 1 : 0; }, (K, M, v) => (v === 2 ? R.yl.naidatud(K, id, M) : raagitud(K, id, M)));      // 2: pooleli jutt avati uuesti, tegu on juba tehtud
  };

  /* ---------- Kõnemullid ---------- */
  const kone = (id, algas) => { if (!algas && kais === id) return; if (algas || read.length > 9) read.length = 0; kais = id; for (const q of DL()[id].read || []) if (Array.isArray(q) && q[1]) for (const t of tykid(q[1])) read.push([q[0], t]); };
  const raagib = t => {
    const S = mang.S, L = mang.L || {}, v = o.sober(); if (!S || !v || (S.boss && !S.boss.surnud)) { read.length = 0; return; }
    const [kes, rida] = read.shift(), T = LG().tekst({ nimi: v.nimi }, rida), mina = kes === 'mina', n = mina ? v : (S.olendid || []).find(q => q.kes === 'npc' && !q.peidus && (q.npc || q.t) === kes), k = n || v; reaT = t + Math.min(7500, Math.max(3400, 2400 + T.length * 52)) - 200;
    if (L.syndmus && !L.avatud && Math.hypot(k.x - S.me.x, k.y - S.me.y) < KUULDEL) L.syndmus({ k: 'utlus', oid: n ? n.id : null, kes, nimi: mina ? v.nimi : ((LG().tegelased || {})[kes] || (LG().bossid || {})[kes] || {}).nimi || '', tekst: T, laad: 'jutt' });
  };

  /* ---------- Võõrustaja pool ---------- */
  const kuulab = (mis, id) => { if (o.voor()) o.teata(num(o.nr()), mis, id); };
  g.raagib = npc => { if (!o.voor() || !R.yl) return; const d = R.yl.dialoog(mang.K, npc); if (d && d.id && !d.jatk) kuulab('algas', d.id); };

  g.samm = () => {
    if (!o.lugu()) { if (paik.ala || jrk.length) g.kohe(); return; }
    if (ootel.length) naita(); if (jrk.length && sama()) { const S = mang.S; if (S && S.synd && S.synd.length && ootan++ < 20) return; ootan = 0; tyhjenda(); }      // enne jõuagu kohale siinsed sündmused: bossi surm on alati enne tema juttu
    if (read.length) { const t = kell(); if (t >= reaT) raagib(t); }
  };
  if (R.yl) { R.yl.kuulab = kuulab; R.yl.oma = g; }
  g.havita = () => { g.kohe(); if (R.yl && R.yl.kuulab === kuulab) { R.yl.kuulab = null; R.yl.oma = null; } };
  return g;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
