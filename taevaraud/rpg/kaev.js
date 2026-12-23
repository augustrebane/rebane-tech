'use strict';
/* Taevaraud: Põhjatu kaevu needused. Iga kolme laskutud korruse järel küsib kaev ühe mälestuse: pakkumisel on kolm, üks tuleb ära anda.
   Mälestuseta on raskem, aga kaev maksab selle eest parema saagiga. Üles külla jõudes tuleb kõik jälle meelde.
   R.kaev.enne(K, ala, kust)        enne ala tegemist: loeb laskumisi; väljaspool kaevu kustutab needused
   R.kaev.sim(K)                    → { elu, kahju, kiirus } kordajad simulatsioonile (Sim valik „needus") või null
   R.kaev.kangelasele(S, K)         kangelase poole omadused püsiva puhvrina
   R.kaev.pakub(K)                  → [id, id, id], kui on aeg valida, muidu null (sama laskumine annab alati sama kolmiku)
   R.kaev.vali(K, id, S)            võtab needuse peale; S antakse kaasa, et see kehtiks kohe ka käesoleval korrusel
   R.kaev.eliite(K)                 → mitu eliiti on korrusel rohkem
   Seis: K.edu.kaev { korrus, parim, jarjest: laskutud korruseid sel käigul, needused: [id], kysitud: mitmendat korda on juba valitud } */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.kaev = R.kaev || {}; const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
Z.SAMM = 3;
/* halb: mis läheb raskemaks; mod: kangelase omadused; elu, kahju, kiirus: vaenlaste kordajad; leid, raha, xp: mida kaev vastu annab (%) */
Z.needused = {
  supp:    { nimi: 'Ema supp', lause: 'Köögist tuli mingi lõhn. Sa ei tea enam, mis see oli.', halb: 'Joogid aitavad poole vähem.', mod: [['jook', -50]], leid: 40, raha: 30 },
  kodutee: { nimi: 'Kodutee', lause: 'Jalad astuvad, aga ei tea enam, kuhu.', halb: 'Liigud 14% aeglasemalt.', mod: [['liik', -14]], leid: 50 },
  lubadus: { nimi: 'Lubadus', lause: 'Sa lubasid kellelegi midagi. Õhtul, ukse peal.', halb: 'Sul on 22% vähem elu.', mod: [['elup', -22]], leid: 60 },
  leib:    { nimi: 'Leiva lõhn', lause: 'Ahi on veel soe. Miks sa selle ees seisad?', halb: 'Sul on 30% vähem väge.', mod: [['vagip', -30]], leid: 40, xp: 10 },
  lumi:    { nimi: 'Esimene lumi', lause: 'Midagi valget langes ja kõik jooksid õue.', halb: 'Tuli, külm, pikne, mürk ja hing teevad sulle rohkem kahju.', mod: [['vkoik', -25]], leid: 50 },
  naer:    { nimi: 'Sinu naer', lause: 'Keegi ütles, et see tuleb vanaisast.', halb: 'Täppislöögid teevad palju vähem kahju.', mod: [['kritk', -45]], leid: 40, raha: 25 },
  kyynal:  { nimi: 'Küünal aknal', lause: 'Keegi pani selle sinna sinu pärast.', halb: 'Näed pimedas 3 meetrit lühemalt.', mod: [['valgus', -3]], leid: 35, xp: 15 },
  hallilaul: { nimi: 'Hällilaul', lause: 'Viis on alles. Sõnu enam ei ole.', halb: 'Oskused taastuvad 25% aeglasemalt.', mod: [['taast', -25]], leid: 45 },
  kevad:   { nimi: 'Üks kevad', lause: 'See, kui jää läks ja sa ei läinud magama.', halb: 'Vaenlased on 14% kiiremad.', kiirus: 1.14, leid: 55 },
  isakasi: { nimi: 'Isa käsi', lause: 'Raske ja soe, sinu õla peal. Rohkem ei tule meelde.', halb: 'Vaenlased löövad 22% tugevamini.', kahju: 1.22, leid: 60 },
  uni:     { nimi: 'Hea uni', lause: 'Kõik olid kodus ja uks oli kinni.', halb: 'Vaenlastel on 35% rohkem elu.', elu: 1.35, leid: 45, xp: 20 },
  naaber:  { nimi: 'Naabri nimi', lause: 'Ta tervitas sind igal hommikul ja sina teda.', halb: 'Igal korrusel on kaks eliiti rohkem.', eliite: 2, leid: 30, raha: 30 }
};
const seis = K => { const E = K && K.edu; if (!E) return null; const k = E.kaev && typeof E.kaev === 'object' && !Array.isArray(E.kaev) ? E.kaev : (E.kaev = {}); k.needused = Array.isArray(k.needused) ? k.needused.filter((q, i, L) => Z.needused[q] && L.indexOf(q) === i) : []; k.jarjest = Math.max(0, Math.floor(num(k.jarjest))); k.kysitud = Math.max(0, Math.floor(num(k.kysitud))); return k; };
Z.enne = (K, ala, kust) => { const k = seis(K); if (!k) return; if (ala !== 'kaev') { k.needused = []; k.jarjest = k.kysitud = 0; } else if (kust === 'kaev') k.jarjest++; else { k.needused = []; k.jarjest = k.kysitud = 0; } };
Z.sim = K => { const k = seis(K); if (!k || !k.needused.length) return null; const v = { elu: 1, kahju: 1, kiirus: 1 }; for (const id of k.needused) for (const f in v) v[f] *= Z.needused[id][f] || 1; return v; };
Z.modid = id => { const n = Z.needused[id], v = (n.mod || []).slice(); for (const f of ['leid', 'raha', 'xp']) if (n[f]) v.push([f, n[f]]); return v; };
Z.kangelasele = (S, K) => { const k = seis(K); if (!k || !S || !S.puhver) return; for (const id of k.needused) S.puhver('kaev_' + id, 1e9, Z.modid(id), { nimi: 'Kaevu jäi: ' + Z.needused[id].nimi.toLowerCase() + '. ' + Z.needused[id].halb }); };
Z.pakub = K => { const k = seis(K); if (!k || k.jarjest < (k.kysitud + 1) * Z.SAMM) return null; const vaba = Object.keys(Z.needused).filter(q => !k.needused.includes(q)); if (vaba.length < 3) return null; const rnd = R.juhus('kaev/' + K.id + '/' + num(k.korrus) + '/' + k.kysitud + '/' + k.needused.join()), v = []; while (v.length < 3) v.push(vaba.splice(Math.floor(rnd() * vaba.length), 1)[0]); return v; };
Z.vali = (K, id, S) => {
  const k = seis(K), n = Z.needused[id]; if (!k || !n || k.needused.includes(id)) return false; k.needused.push(id); k.kysitud++;
  if (S) { Z.kangelasele(S, K); const f = { elu: n.elu || 1, kahju: n.kahju || 1, kiirus: n.kiirus || 1 }; if (S.RA) S.RA = Object.assign({}, S.RA, { elu: S.RA.elu * f.elu, kahju: S.RA.kahju * f.kahju, kiirus: S.RA.kiirus * f.kiirus }); for (const o of S.olendid || []) if (o.kes === 'kuri' && !o.surnud) { o.elu *= f.elu; o.eluMax *= f.elu; o.kahju *= f.kahju; o.kiirus *= f.kiirus; if (o.alg) { o.alg.kahju *= f.kahju; o.alg.kiirus *= f.kiirus; } } if (S.uuenda) S.uuenda(); } return true;
};
Z.eliite = K => { const k = seis(K); return k ? k.needused.reduce((n, id) => n + (Z.needused[id].eliite || 0), 0) : 0; };
/* Mida kaev vastu annab, ühe reana */
Z.vastu = id => { const n = Z.needused[id], v = []; if (n.leid) v.push('leiuõnn +' + n.leid + '%'); if (n.raha) v.push('taalreid +' + n.raha + '%'); if (n.xp) v.push('kogemust +' + n.xp + '%'); const t = v.join(', '); return t[0].toUpperCase() + t.slice(1); };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
