/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised2-koit.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare 8. peatüki boss: Koit. Kavand: rpg/MAAILM2.md, „Koit“.
   Paariline on koletised-bossid.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Varju reegel, latern (S.varn) ja viimane sõna on failis sim-vari.js, ühised abid (R.koletised2.bossiabi) failis koletised2-bossid.js.
   UKS on kaart.uksel, kolm varna on kaart.varnad (maailm2-tuhk.js); ilma nendeta arvutatakse mõlemad tema enda kohast.
   JÄRK 1 Koputaja: kolm koputust, kolmas lööb ukse kujulisele alale (KOPUTUS). Vahepeal kõnnib ta sinu ja ukse vahele.
   JÄRK 2 Laternamees: latern käes (S.varn on tema ise) langeb su vari alati temast eemale ja kahju on ×.3. Siis riputab ta selle 8 s varna: S.varn on varn, vari pöörab ringi ja sinu varjus on kahju ×1,4.
   JÄRK 3 Magamata: sinu varjus ta tukub (TUKUB, kahju ×1,5). Uksest tulevad valguslained, auk on seal, kus sa enne seisid.
   LÕPP: kui elu on otsas, ei lange ta, vaid kõnnib ukse poole (o.ai.kaib). Seisa SONA_T sekundit tema ja ukse vahel paigal, siis vajub ta istuma. Kes seda ei tee, sellel saab ta ukse juures TAGASI osa elust tagasi, kõige rohkem kaks korda. */
(function (G) {
const R = G.RPG = G.RPG || {}, V = R.vari = R.vari || {}, OSAD = R.simOsad = R.simOsad || {};
const { boss, vali, loob, utleb, LG, lubatud, D } = R.koletised2.bossiabi, PI = Math.PI, H = Math.hypot, KAIB = 30;
/* KOPUTUS: koputuste vahe (kolmas lööb) · KAES, RIPUB: kui kaua on latern käes ja varnas · PEAL: nii kaua peab vari peal olema, et ta tukuks · TUKUB: tukkumise pikkused · ERK: kui kaua ta pärast tukkumist ei tuku · AUK: valguslaine augu raadius · VOOT: ühe valgusvöödi laius
   KOMISTAB: enne ukse poole minekut astub ta nii mitu sekundit valguse eest tagasi · MINEK: kõnni kiirus · LIGI, KULG: kui lähedal ja kui täpselt tema ja ukse vahel sa pead seisma */
const KOPUTUS = .65, KAES = 6, RIPUB = 8, PEAL = .45, TUKUB = [1.5, 2.5, 4], ERK = 5, AUK = 1.4, VOOT = 4.6, KOMISTAB = 1.3, MINEK = 1.15, LIGI = 4.5, KULG = 1.15, SONA_T = 4, TAGASI = .15, KORDI = 2, KANNATAB = 15;
const VASTUS = '“Yes, presently,” says Koit, and looks past you towards the sea.', SONA = '“Let go,” you say. “Let me.”', KULD = '#ffd98a', LATERNAKIHT = ['koit_latern'], LATERNAVALGUS = { r: 6.5, v: [1.6, 1.15, .52], h: 1.3 };

boss('koit', { n: 'Koit', liik: 'unetu', hingeline: 1, elu: 26, kahju: 3.2, kiirus: 2, r: .42, m: 1, kaitse: 1, vastu: { hing: 20 }, nimed: ['koit'], arkanim: 'seis', sonaLipp: 'tuhk_potis', sonaT: SONA_T, tasakaal: 42, valgus: { r: 3, v: [1.2, .9, .45], h: 1.2 },
  vihje: 'He knocks first; the third knock strikes. In your shadow he dozes off. When he walks to the door, stand still between him and the door.',
  lyogid: {
    /* Luud lükkab uksest eemale: ta seisab ise ukse pool */
    luud: { eel: .72, kestus: 1.3, kuju: 'koonus', r: 3.1, nurk: 170, hoiatus: 1, kahju: 1.15, touge: 10, cd: 1.8, zet: 0, paus: .3 },
    koputus: { n: 'eri', eel: .35, kestus: 2.1, cd: 4, zet: 0, kord: 1.4, paus: .2, f(S, o, t) { const s = t.siht, n = o.jark > 1 ? 2 : 1; for (let i = 0; i < n; i++) S.hiljem(i * .9, () => S._uksevalgus(o, s, i), o); } },
    /* Latern vingub ringi: valguslaigud sinna, kus sa oled ja kuhu sa jõuad */
    laigud: { n: 'eri', eel: .3, kestus: 1.4, cd: 3, zet: 0, kord: .85, paus: .2, f(S, o, t) { const s = t.siht; for (let i = 0; i < 3; i++) S.hiljem(i * .34, () => { const p = i % 2 ? S.ennusta(s, .6) : s; S.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.5, t: .95, varv: KULD }, this.kord * t.korda, 'tuli'); }, o); } },
    riputab: { n: 'eri', eel: .8, kestus: 1.2, zet: 0, paus: .3, f(S, o) { S._riputab(o); } },
    /* Valguslained uksest: esimene ja teine tulevad järjest, auk on seal, kus kangelane lainet nähes oli. Kes seisab, jääb terveks. */
    lained: { n: 'eri', eel: .5, kestus: 3.6, cd: 9, zet: 0, kord: 1.3, paus: .3, f(S, o, t) { for (let i = 0; i < 2; i++) S.hiljem(i * 1.55, () => S._valguslaine(o, this.kord * t.korda), o); } }
  },
  loo(S, o) { o.ai = { paus: 1.2, latern: 'maas', lt: 0, peal: 0, tukke: 0, tcd: 0, ara: 0, kordi: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.polvili = o.argeb = o.tousnud = o.lopeb = o.eiTouse = o.viga = 0; S.varn = null; },
  jark(S, o, j) { const a = o.ai; S._laternKaes(o, j === 2); a.lt = j === 2 ? KAES * .6 : 0; a.kohe = j === 3 ? 'lained' : null; a.peal = 0; },
  sai: (S, o) => S._koitJark(o),
  murdus(S, o) { o.ai.kohe = null; },
  kaitseb(S, o) { const a = o.ai; let k = 1; if (a.latern === 'kaes' && !(o.murtud > 0)) k = .3; else if (a.tukub) k = 1.5; else if (a.latern === 'varnas' && V.katab(S, o)) k = 1.4; return a.ara > 2 ? Math.min(k, .1) : k; },
  /* Iga samm igas seadmes: valgus (S.varn) käib laternaga kaasa; edasi mõtleb ainult see seade, mis teda juhib */
  igal(S, o, dt) { const a = o.ai, kaes = a.latern === 'kaes' && !o.surnud; if (kaes !== !!o.kihid) { o.kihid = kaes ? LATERNAKIHT : null; o.valgus = kaes ? LATERNAVALGUS : o.def.valgus; } if (o.surnud || !o.arkvel || (o.jark || 1) !== 2) { S.varn = null; if (a.latern !== 'maas' && !(o.surnud || o.jark === 2)) a.latern = 'maas'; } else S.varn = a.latern === 'kaes' ? { x: o.x, y: o.y } : a.latern === 'varnas' ? S._varnad(o)[a.varn] || null : null; if (!o.nukk) S._koit(o, dt); },
  sonum(S, o, mis, x) { const a = o.ai; if (mis === 1) { a.latern = 'varnas'; a.varn = x; S._laternFx(o); } else if (mis === 2) { a.latern = 'kaes'; S._laternFx(o); } else if (mis === 0) a.latern = 'maas'; else if (mis === 3) a.kaib = { t: 0, vork: 1 }; else if (mis === 4) a.kaib = null; },
  varjus(S, o, dt) {
    const a = o.ai; if (o.jark < 3 || a.tukub || a.kaib || o.eiTouse) { a.peal = 0; return; } a.peal = V.katab(S, o) ? (a.peal || 0) + dt : Math.max(0, (a.peal || 0) - dt * 2);
    if (a.peal < PEAL || a.tcd > 0 || o.murtud > 0 || o.viga > 0 || o.puutumatu > 0 || o.st.uim > 0 || o.ootab > 0 || (o.tegu && !o.tegu.tehtud)) return; const t = TUKUB[Math.min(a.tukke, 2)]; a.tukke++; a.tcd = t + ERK; a.peal = 0; S._katkesta(o); a.tukub = 1;
    S.alusta(o, 'eri2', .25, t + .25, null, { kindel: 1, zet: 0, lopp: (S2, q) => { q.ai.tukub = 0; q.ai.paus = .5; }, katkes: (S2, q) => { q.ai.tukub = 0; } }); S.fx({ k: 'tukub', id: o.id, x: o.x, y: o.y, t }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id });
  },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark, d = D(S, o, s); if (a.kaib) return; if (a.paus > 0 && !a.kohe) S.vaata(o, s.x, s.y, 3); if (a.kohe) { if ((a.paus -= dt) > 0) return; const n = a.kohe; a.kohe = null; loob(S, o, n); return; }
    if (j === 2 && a.latern === 'kaes' && a.lt <= 0) { loob(S, o, 'riputab', { suund: o.suund }); return; }
    const n = vali(S, o, dt, s, [['luud', 8, d => d < 2.7], ['koputus', 5, d => d < 12 && S.naeb(o, s)], ['laigud', j === 2 ? 6 : 0, d => d > 2 && S.naeb(o, s)], ['lained', j === 3 ? 8 : 0]]); if (n) { loob(S, o, n); return; }
    /* Kõnnib sinu ja ukse vahele: ta tahab, et sa valguse eest ära läheksid */
    const u = S._uks(o), ux = u.x - s.x, uy = u.y - s.y, l = H(ux, uy) || 1, r = Math.min(2.1, l * .6), x = s.x + ux / l * r, y = s.y + uy / l * r; if (H(x - o.x, y - o.y) > .45) S.astu(o, x, y, j === 3 ? 1.15 : 1); else S.vaata(o, s.x, s.y, 4);
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.eiTouse || o.lopeb || (a.kordi || 0) >= KORDI) { a.kaib = null; S.varn = null; return true; } o.elu = 1; if (a.kaib) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o); a.kaib = { t: 0, kohal: 0 }; a.tukub = 0; a.latern = 'maas'; o.st = {}; o.stt = {}; o.murtud = o.viga = 0; o.peidus = 0; o.puutumatu = 1; if (o.jark < 3) { o.jark = 3; }
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 3, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.kaib && (!!o.ai.kaib.vork || o.ai.kaib.t > KOMISTAB),
  sonaKoht: (S, o, h) => S._vahel(o, h),
  sona(S, o) { const a = o.ai, on = lubatud(S, o); o.eiTouse = 1; a.kaib = null; S._katkesta(o); o.puutumatu = o.viga = 2.2; S._anim(o, 'eri2', 0, 2.2); S.nimiMurrab(o, 2); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 4, 0); S.hiljem(on ? 1.9 : .5, () => { if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S.fx({ k: 'uinub', id: o.id, x: o.x, y: o.y }); S._sure(o, S.me, null); }); },
  oeldud(S, o) { const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },      // R.lugu.sona: siis ütleb selle yl.js
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); },
  surm(S) { S.varn = null; }
});

OSAD.koit = {
  _uks(o) { if (o._uks) return o._uks; const u = this.kaart.uksel; if (u) return (o._uks = { x: u.x, y: u.y }); const a = V.suund(this) + PI; return (o._uks = { x: o.kodu.x + Math.cos(a) * 6, y: o.kodu.y + Math.sin(a) * 6 }); },
  _varnad(o) { if (o._varnad) return o._varnad; const L = this.kaart.varnad; if (L && L.length) return (o._varnad = L.map(q => ({ x: q.x, y: q.y }))); const a = V.suund(this); return (o._varnad = [PI / 2, -PI / 2, 0].map(b => ({ x: o.kodu.x + Math.cos(a + b) * 9, y: o.kodu.y + Math.sin(a + b) * 9 }))); },
  /* Kellad: latern, tukkumine, järgud ja lõpu kõnd */
  _koit(o, dt) {
    const a = o.ai; if (o.surnud || !o.arkvel) return; if (a.kordi === undefined) Object.assign(a, { kordi: 0, tukke: 0, tcd: 3, latern: o.jark === 2 ? 'kaes' : 'maas', lt: KAES });      // seade sai ta just enda juhtida
    this._kaugel(o, dt); if (a.tcd > 0) a.tcd -= dt; if (a.kaib) { this._koitKaib(o, dt); return; } this._koitJark(o); if (o.jark !== 2 || o.viga > 0) return; if ((a.lt -= dt) <= 0 && a.latern === 'varnas') { this._laternKaes(o, 1); a.lt = KAES; }
  },
  /* Järk vahetub elu järgi, üks korraga */
  _koitJark(o) { const J = o.def.jargud, a = o.ai; if (o.surnud || o.nukk || a.kaib || a.jt > this.aeg || o.jark - 1 >= J.length || !(o.elu / o.eluMax < J[o.jark - 1])) return; o.jark++; this.uusJark(o); a.jt = this.aeg + 1.5; },
  /* ---------- Latern ---------- */
  _laternFx(o) { const a = o.ai, v = a.latern === 'varnas' ? this._varnad(o)[a.varn] : null, kust = a.latern === 'kaes' && a.varn !== undefined ? this._varnad(o)[a.varn] : null; for (const q of this.obj) if (q.p === 'varn' && q.olek !== 'kuuega') q.olek = v && H(q.x - v.x, q.y - v.y) < 1 ? 'laternaga' : 'tyhi'; if (v) this.fx({ k: 'latern', id: o.id, x: o.x, y: o.y, x2: v.x, y2: v.y, t: RIPUB }); else this.fx({ k: 'latern', id: o.id, x: kust ? kust.x : o.x, y: kust ? kust.y : o.y, x2: o.x, y2: o.y, t: 0 }); },
  _laternKaes(o, on) { const a = o.ai; if (!on && a.latern === 'maas') return; a.latern = on ? 'kaes' : 'maas'; this._laternFx(o); if (!on) a.varn = undefined; V.saada(this, 'k', o.vid, on ? 2 : 0, 0); },
  /* Riputab laterna varna, mis ei ole eelmine ega päris tema kõrval: siis on ruumi varna ja tema vahele astuda */
  _riputab(o) { const a = o.ai, L = this._varnad(o), I = L.map((q, i) => i).filter(i => i !== a.varn).sort((i, j) => this._varnaHind(o, L[i]) - this._varnaHind(o, L[j])); a.varn = I[0]; a.latern = 'varnas'; a.lt = RIPUB; this._laternFx(o); V.saada(this, 'k', o.vid, 1, a.varn); },
  _varnaHind(o, v) { const d = H(v.x - o.x, v.y - o.y); return Math.abs(d - 9) + this.rnd() * 5; },
  /* ---------- Rünnakud ---------- */
  /* Ukse kujuline ala (3 × 7 m) sihi alla: iga koputusega heledam, kolmas lööb. Esimene on ukse suunas, teine risti */
  _uksevalgus(o, s, i) {
    const u = this._uks(o), a = Math.atan2(s.y - u.y, s.x - u.x) + i * PI / 2, c = Math.cos(a), n = Math.sin(a), l = this.ruum.pikkus(s.x, s.y, a + PI, 3.5, 2), x = s.x - c * l, y = s.y - n * l, q = { x: x + c * 3.5, y: y + n * 3.5 };
    for (let k = 0; k < 3; k++) this.hiljem(k * KOPUTUS, () => this.fx({ k: 'koputus', id: o.id, x: q.x, y: q.y, n: k + 1, suund: a, l: 7, w: 3 }), o); this.hoog(o, { kuju: 'riba', x, y, suund: a, l: 7, w: 3, t: KOPUTUS * 2, varv: KULD }, o.def.lyogid.koputus.kord, 'tuli', { torjumatu: 1, touge: 6 });
  },
  /* Vöödid uksest üle väljaku, igaühes samad augud: seal, kus kangelased praegu on */
  _valguslaine(o, korda) { const u = this._uks(o), augud = [this.me].concat(this.teised).filter(h => !h.surnud && !h.eemal).map(h => ({ x: h.x, y: h.y, r: AUK })); for (let i = 0; i < 6; i++) this.hiljem(i * .12, () => this.hoog(o, { kuju: 'ring', x: u.x, y: u.y, r0: i ? i * VOOT : 0, r: (i + 1) * VOOT, augud, t: 1.05, varv: KULD }, korda, 'tuli', { torjumatu: 1 }), o); this.fx({ k: 'valguslaine', x: u.x, y: u.y, r: VOOT * 6, t: 1.75 }); },
  /* ---------- Lõpp: ukse poole ---------- */
  /* Kas h seisab tema ja ukse vahel */
  _vahel(o, h) { const u = this._uks(o), dx = u.x - o.x, dy = u.y - o.y, l = H(dx, dy) || 1, c = dx / l, n = dy / l, x = h.x - o.x, y = h.y - o.y, p = x * c + y * n; return p > .2 && p < Math.min(l + .8, LIGI) && Math.abs(y * c - x * n) < KULG; },
  _koitKaib(o, dt) {
    const k = o.ai.kaib, u = this._uks(o), r = this.ruum, d = H(u.x - o.x, u.y - o.y), a = Math.atan2(u.y - o.y, u.x - o.x); k.t += dt; o.puutumatu = Math.max(o.puutumatu, .3); o.tegu = null; const kaib = (n, v) => { if (o.anim.n !== n) this._anim(o, n); else o.anim.t += dt; r.liiguta(o, Math.cos(a) * v * dt, Math.sin(a) * v * dt); };
    if (k.t < KOMISTAB) { o.suund = this._poora(o.suund, a, 6 * dt); kaib('viga', d < 7 ? -4.5 : -.6); return; }
    o.suund = this._poora(o.suund, a, 5 * dt); const ees = [this.me].concat(this.teised).some(h => !h.surnud && !h.eemal && this._vahel(o, h) && this.d(o, h) < 1.5);
    if (d < 1.1 || k.t > KANNATAB) { this._koitArkab(o); return; } if (ees) kaib('seis', 0); else kaib('liigu', MINEK);
  },
  /* Jõudis ukseni: seal ei olnud kedagi. Elu tuleb natuke tagasi ja võitlus läheb edasi */
  _koitArkab(o) { const a = o.ai; a.kaib = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; a.paus = 1.2; a.tcd = 2; a.kohe = null; a.jt = this.aeg + 2; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 4, 0); }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
