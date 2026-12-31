/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koju.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: koju ja tagasi.
   Lugu: kangelane lööb raudnaela maasse ja kuulab. Mäletaja Ell hüüab teda külast nimepidi, ja keda nimepidi koju hüütakse, see jõuab koju. Raud mäletab kohta, kuhu ta löödi:
   külast viib sama nupp naela juurde tagasi. Sellele, kes oma nime ära andis, lüüakse külas kolm korda vastu rauda.
   Teisel saarel seob Harutaja Kreet naela külge lõngaotsa ja tõmbab Õhtu sadamasse. Kodu on selle saare oma, kus kangelane on (R.maailm.kodu); nael on ikka üks ja selle juurde saab mõlemast kodust.

   R.koju.KESTUS                  mitu sekundit tuleb paigal seista { koju, tagasi }
   R.koju.seis(mang)              → { suund: 'koju' | 'tagasi' | null, ok, miks, kuhu, kodus, kysi }; suund null = nuppu ei ole (külas ei ole veel käidud)
   R.koju.nael(ala, S)            → { ala, x, y, seeme, boss } või null, kui nael seal ei pea (Põhjatu kaev); boss: 1, kui ala boss oli juba võidetud
   R.koju.puhasta(S, nael)        ala tehti uuesti (leht oli vahepeal kinni): naela kõrvale ei jää kedagi ootama ja võidetud boss jääb võidetuks
   R.koju.katkes({ x, y, elu }, S) → '' | 'haav' | 'samm' | 'tegu': kas kuulamine katkes
   R.koju.tekst(K, suund, kuhu) · R.koju.miks(ala id, suund, põhjus) tekst, kui kuulamine katkes · R.koju.paranda(E) kontrollib salvestust
   Seis on K.edu.nael. Ala ise, koos maha jäänud leidude ja lahtiste kirstudega, jääb mällu (mang.js); pärast lehe sulgemist tehakse see samast seemnest uuesti.
   Miks nii: bossi eest ei pääse, löök katkestab ja naelu on korraga üks. Muidu oleks see põgenemisnupp. */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koju = R.koju || {}; const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
Z.KESTUS = { koju: 3, tagasi: 1.6 };
Z.MIKS = {
  koju: { haav: 'The blow broke it off. Try somewhere quieter.', samm: 'Stand still until Ell calls you.', tegu: 'Stand still until Ell calls you.', boss: 'It got loud here. The call from the village can’t be heard any more.' },
  tagasi: { haav: 'The blow broke it off.', samm: 'Stand still for a moment and the nail takes you back.', tegu: 'Stand still for a moment and the nail takes you back.' }
};
Z.MIKS2 = { koju: { samm: 'Stand still until the thread pulls tight.', tegu: 'Stand still until the thread pulls tight.', boss: 'The thread is caught on something here.' } };      // teisel saarel; mida siin ei ole, on sama
Z.MIKS3 = { koju: { samm: 'Stand still until someone says your name.', tegu: 'Stand still until someone says your name.' } };      // mandril
const ala = id => (R.maailm && R.maailm.alad && R.maailm.alad[id]) || null, nimi = id => (ala(id) || {}).nimi || '', M = () => R.maailm || {}, kodu = id => (M().kodu ? M().kodu(id).id : 'kyla'), teisel = id => !!M().saar && M().saar(id) === 2, mandril = id => !!M().saar && M().saar(id) === 3;
Z.miks = (id, suund, p) => ((teisel(id) && Z.MIKS2[suund]) || (mandril(id) && Z.MIKS3[suund]) || {})[p] || (Z.MIKS[suund] || {})[p] || '';
/* Paik, kust ainult läbi sõidetakse (paat: teda ei ole kaardil): koju sealt ei saa. Nael ei pea seal, kodus ega põhjatus kaevus */
const labi = id => !!ala(id) && !ala(id).kaart, peab = id => id !== kodu(id) && id !== 'kaev' && !labi(id);
Z.seis = m => {
  const K = m && m.K, S = m && m.S, a = m && m.ala, E = K && K.edu; if (!K || !S || !S.me || !a || !E || (m.koos && m.koos.kylas)) return { suund: null };      // külas viib teed võõrustaja
  const KODU = kodu(a.id); if (a.id === KODU) { const n = E.nael; return n && ala(n.ala) ? { suund: 'tagasi', ok: 1, kuhu: nimi(n.ala) } : { suund: 'koju', ok: 0, kodus: 1, miks: 'You are already home.' }; }
  if (!(E.kaidud && E.kaidud[KODU]) || labi(a.id)) return { suund: null };
  if (S.boss && !S.boss.surnud) return { suund: 'koju', ok: 0, miks: teisel(a.id) ? Z.MIKS2.koju.boss : 'The fight is too loud. The call from the village does not reach here.' };
  const v = { suund: 'koju', ok: 1, kuhu: nimi(KODU) }; if (a.id === 'kaev') v.kysi = { nimi: 'Go home from the well?', tekst: 'The nail does not hold here: there is no bottom to drive it into. Next time the descent starts from floor ' + (1 + 5 * Math.floor(Math.max(0, num(E.kaev && E.kaev.parim) - 1) / 5)) + '.' }; return v;
};
Z.nael = (a, S) => (!a || !S || !S.me || !peab(a.id) ? null : { ala: a.id, x: Math.round(S.me.x * 100) / 100, y: Math.round(S.me.y * 100) / 100, seeme: num(a.seeme) >>> 0, boss: (a.olendid || []).some(o => o.boss) && !(S.olendid || []).some(o => o.boss && !o.surnud) ? 1 : 0 });
Z.puhasta = (S, n) => { for (const o of S.olendid.slice()) if (o.kes === 'kuri' && !o.annab && (o.boss ? n.boss : Math.hypot(o.x - n.x, o.y - n.y) < 9)) S.kaob(o); S.synd.length = 0; };
/* ---------- Viimased paigad jäävad meelde ----------
   Kes läheb trepist alla või korraks koju, leiab tagasi tulles sama paiga: sama kaart, samad vastased, lahtised kirstud ja maha jäänud asjad (mang.js, malu). Meeles on Z.MALU viimast paika, kuni leht on lahti.
   Vahepeal võis lugu edasi minna. Seepärast tehakse paik samast seemnest proovina uuesti: kui sinna on midagi juurde tulnud (Z.sama) või on loo vastased otsas (Z.otsas), siis võetakse uus,
   maa on ikka sama ja maha jäänud asjad tulevad kaasa (Z.kanna). Tühjaks tehtud paik täitub uuesti, kui sealt on ära oldud Z.TYHI sekundit (Z.tyhi): muidu ei saaks keegi samas koopas teist korda võidelda. */
Z.MALU = 4; Z.TYHI = 300;
Z.meelde = a => !!a && !a._voor && peab(a.id) && !(ala(a.id) || {}).rahulik;
Z.jalg = a => ({ maa: JSON.stringify([a.w, a.h, (a.asjad || []).length, (a.valjad || []).map(v => [v.ala, Math.round(v.x), Math.round(v.y), v.silt || '', v.lukus ? 1 : 0])]), osad: (a.obj || []).map(o => 'o:' + o.id + ':' + Math.round(o.x) + ':' + Math.round(o.y)).concat((a.npc || []).map(n => 'e:' + n.id + ':' + Math.round(n.x) + ':' + Math.round(n.y)), (a.olendid || []).filter(o => o.boss || o.nid).map(o => 'v:' + o.t + ':' + (o.nid || ''))) });
Z.sama = (vana, uus) => { if (!vana || !uus || vana.maa !== uus.maa) return false; const V = new Set(vana.osad); return uus.osad.every(q => V.has(q)); };
Z.otsas = (S, uus, sihid) => (sihid || []).some(s => { if (!s || s.k !== 'tapa') return false; const on = o => o.t === s.t || o.nid === s.t; return (uus.olendid || []).some(on) && !S.olendid.some(o => o.kes === 'kuri' && !o.surnud && on(o)); });
Z.tyhi = (S, sek) => { if (!(sek > Z.TYHI) || (S.maas || []).some(m => m.ese && !m.vork)) return false; const V = ((S.kaart && S.kaart.olendid) || []).length; return S.olendid.filter(o => o.kes === 'kuri' && !o.kutsutud && !o.surnud).length <= V / 3; };
Z.kanna = (S, vana) => { for (const m of vana.maas || []) { if (m.vork) continue; const p = S.ruum.lahivaba(m.x, m.y, 30, 8) || m; const q = Object.assign({}, m, { id: S._id++, x: p.x, y: p.y, vx: 0, vy: 0 }); delete q.jagan; S.maas.push(q); } };
Z.katkes = (k, S) => {
  const me = S.me, s = S.sisend || {}; if (me.surnud || me.elu < k.elu - .01) return 'haav'; if (s.vx || s.vy || me.tee || Math.hypot(me.x - k.x, me.y - k.y) > .25) return 'samm';
  return me.tegu || me.syst || me.poikeT > 0 || s.lyo || s.osk >= 0 || s.poige ? 'tegu' : '';
};
Z.tekst = (K, suund, kuhu) => (suund === 'tagasi' ? 'Iron remembers. Back to: ' + (kuhu || '') : teisel(K && K.edu && K.edu.ala) ? 'The thread pulls tight. Kreet is pulling.' : mandril(K && K.edu && K.edu.ala) ? 'In Shore Village someone says your name. They dare not say it aloud.' : K && K.nimi ? 'Ell calls: “' + K.nimi + '! Come home!”' : 'In the village, iron is struck three times.');
Z.paranda = E => {
  const n = E && E.nael; if (n === undefined) return E; const a = n && typeof n === 'object' && !Array.isArray(n) && typeof n.ala === 'string' && ala(n.ala);
  if (!a || !peab(n.ala) || !(num(n.x) > 0) || !(num(n.y) > 0)) delete E.nael; else E.nael = { ala: n.ala, x: num(n.x), y: num(n.y), seeme: num(n.seeme) >>> 0, boss: n.boss ? 1 : 0 }; return E;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
