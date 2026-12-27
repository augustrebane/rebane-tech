/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised2-bossid.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare bossid (järk 1: Pillimees). Bossi viimane sõna: rpg/MAAILM2.md, „Bossid ja viimane sõna“.
   Paariline on koletised-bossid.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Nimi (kutsutakse) siin midagi ei murra: S.hyya annab vastuse ja võitlus läheb edasi. Põlvitamine, tõus ja viimane sõna on failis sim-vari.js (def.enneSurma, def.tousis, def.sonaAeg, def.sona, def.oeldud).
   Uus väli bossil: igal(S, o, dt) kutsutakse iga sammuga, ka seadmes, mis bossi ise ei juhi (o.nukk): seal tantsib ja libiseb ainult selle seadme oma kangelane. */
(function (G) {
const R = G.RPG = G.RPG || {}, KO = R.koletised = R.koletised || {}, V = R.vari = R.vari || {}, OSAD = R.simOsad = R.simOsad || {};
const PI = Math.PI, TAU = PI * 2, H = Math.hypot, KAIB = 30;
const D = (S, o, s) => S.d(o, s) - s.r * .6;
const suund = (o, s) => Math.atan2(s.y - o.y, s.x - o.x);
const boss = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 2, boss: 1, r: .6, m: 1.2, elu: 22, kahju: 2, kaitse: 1, kiirus: 2.5, kaal: 50, kindel: 99, xp: 1, vastu: {}, vaade: 11, tasakaal: 34, jargud: [.66, .33],
  sai(S, o) { while (o.jark - 1 < this.jargud.length && o.elu / o.eluMax < this.jargud[o.jark - 1]) { o.jark++; S.uusJark(o); } },
  enneSurma: (S, o, kes, inf) => V.enneSurma(S, o, kes, inf) }, v); const b = KO[id]; b.jarke = b.jargud.length + 1; b.piirid = b.jargud; };
/* Valib rünnaku nagu vanad bossid: L = [[nimi, kaal, tingimus(d)], …], rünnakute vahel on paus */
const vali = (S, o, dt, s, L) => { const a = o.ai; a.paus = (a.paus === undefined ? 1 : a.paus) - dt; if (a.paus > 0) return null; const d = D(S, o, s), v = []; let k = 0; for (const q of L) { if (o.cd[q[0]] > 0 || !(q[1] > 0) || (q[2] && !q[2](d))) continue; const w = q[1] * (q[0] === a.viimane ? .3 : 1); v.push([w, q[0]]); k += w; } if (!v.length) return null; let r = S.rnd() * k; for (const q of v) { r -= q[0]; if (r <= 0) { a.viimane = q[1]; return q[1]; } } return v[v.length - 1][1]; };
const loob = (S, o, n, v) => { const L = o.def.lyogid[n], t = S.lyok(o, n, v); if (t) t.lopp = (S2, q) => { q.ai.paus = (L.paus === undefined ? .4 : L.paus) / q.tempo; }; return t; };
const utleb = (S, o, tekst, laad, kes, nimi, oid) => { S.teata({ k: 'utlus', oid: oid || o.id, kes: kes || o.t, nimi: nimi || (LG(o.t).nimi || o.def.n), tekst, laad }); S._ylUtlus = S.aeg + 12; };      // _ylUtlus: võitluse juhulaused (yl.js) ootavad
const LG = id => ((R.lugu && R.lugu.bossid) || {})[id] || {};

/* ---------- Valgus ja pimedus (kaart.suurvari, kaart.riba) ---------- */
const valge = (S, x, y) => { const a = S.kaart.suurvari; return !a || !a[Math.floor(y) * S.kaart.w + Math.floor(x)]; };
/* Mitu meetrit saab siit suunas a minna nii, et valgus ei lõpe ja seina ees ei ole */
const valguses = (S, o, a, max) => { const l = S.ruum.pikkus(o.x, o.y, a, max, KAIB), c = Math.cos(a), s = Math.sin(a); let u = 0; while (u + .4 < l && valge(S, o.x + c * (u + .7), o.y + s * (u + .7))) u += .4; return u; };
/* Koht, kuhu Pillimees saab valguses otse minna ja mis on punktile (x, y) kõige lähemal: kes seisab pimedas, selle juurde ta ei tule */
const KIIRI = 24, valgeKoht = (S, o, x, y) => { const dx = x - o.x, dy = y - o.y; let b = { x: o.x, y: o.y }, bd = H(dx, dy) - .2; const a0 = Math.atan2(dy, dx); for (let i = 0; i < KIIRI; i++) { const a = a0 + i * TAU / KIIRI, c = Math.cos(a), n = Math.sin(a), u0 = dx * c + dy * n; if (u0 < .3) continue; const u = Math.min(u0, valguses(S, o, a, Math.min(14, u0 + 1))), px = o.x + c * u, py = o.y + n * u, d = H(x - px, y - py); if (d < bd) { bd = d; b = { x: px, y: py }; } } return b; };

/* ==================== PILLIMEES (Taavet) ==================== */
/* Pill mängib 6 s: kahju ×.35 ja kes seisab üle 0,7 s, tantsib 1,2 s. Pill hingab 3,5 s: vaikus, kott imeb ligi, kahju ×1,5 ja kostab viimane sõna. Valgusest (alal „uustalu“ rehe valgusriba) ta välja ei lähe.
   o.ai.pill: 'mangib' | 'hingab' | 'vait' (põlvili, murtud või sõna öeldud). Järk 3: kolm sööstu, siis hingab 5 s. */
const MANGIB = [6, 6, 3], HINGAB = [3.5, 3.5, 5], ALGUS = .45, KANNATUS = .7, TANTSIB = 1.2, IMEB = 2.3, KULALISI = 5, RING = 2.7, KAUGEL = 13;
const VASTUS = '“Yes, in a moment,” says the Piper and plays on.', SONA = '“Let go,” says Hilja at the barn door. The pipes play half a note and fall silent.';
boss('pillimees', { n: 'Piper', liik: 'unetu', hingeline: 1, elu: 22, kahju: 2.7, kiirus: 2.4, r: .55, m: 1.3, kaitse: .8, vastu: { hing: 20 }, nimed: ['taavet'], arkanim: 'eri2', vihje: 'While the pipes play, keep moving. When they breathe, stand still and strike. He never leaves the light.',
  lyogid: {
    jalg: { eel: .95, kestus: 1.45, kuju: 'ring', r: 3.4, hoiatus: 1, kahju: 1.75, touge: 10, keskelt: 1, torjumatu: 1, cd: 1.5, paus: .1 },
    /* Kolm rõngast järjest, igaühes kaks vahet. Rõngaste vahel on samuti sammu jagu ruumi. */
    rongad: { n: 'seis', eel: .35, kestus: 1.7, cd: 4, paus: .1, zet: 0, kord: 1.25, f(S, o) { const a0 = S.rnd() * TAU; for (let i = 0; i < 3; i++) S.hiljem(i * .42, () => { const r0 = 1.3 + i * 2.9, r = r0 + 2, m = r0 + 1, augud = [0, 1].map(j => { const a = a0 + i * 1.15 + j * PI; return { x: o.x + Math.cos(a) * m, y: o.y + Math.sin(a) * m, r: 1.25 }; }); S.hoog(o, { kuju: 'ring', x: o.x, y: o.y, r, r0, augud, t: 1.05, varv: '#ffcf5a' }, this.kord, 'hing', { torjumatu: 1 }); }, o); } },
    /* Noodid kukuvad sinna, kus sa oled ja kuhu sa jõuad: neid saab ka see, kes on pimedas või kaugel */
    noodid: { n: 'seis', eel: .3, kestus: 1.5, cd: 2, paus: .1, zet: 0, kord: .85, f(S, o, t) { const s = t.siht, n = D(S, o, s) > 7 ? 4 : 3; for (let i = 0; i < n; i++) S.hiljem(i * .36, () => { const p = i % 2 ? S.ennusta(s, .6) : s; S.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.45, t: .92, varv: '#ffcf5a' }, this.kord, 'hing'); }, o); } },
    /* Kott veab meest: sööst valguse piirini */
    soost: { n: 'eri2', eel: .8, kestus: 1.02, kuju: 'riba', l: 7, w: 1.9, hoiatus: 1, cd: 0, paus: .08, f(S, o, t) { const h = t.oht; R.rynnak(S, o, { suund: h.suund, kiirus: 17, t: Math.max(.08, h.l / 17), r: 1.05, kahju: 1.7, touge: 6 }); S.fx({ k: 'tolm', x: o.x, y: o.y, z: .1, r: 1.2 }); } },
    kutsub: { n: 'eri2', eel: .9, kestus: 1.4, cd: 17, zet: 0, f(S, o) { S._kylalised(o); } }
  },
  loo(S, o) { o.ai = { paus: 1, pill: 'mangib', pt: 5, ara: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.polvili = o.argeb = o.tousnud = o.lopeb = o.eiTouse = o.viga = 0; if (S.bossiring && S.bossiring.id === o.id) S._ringLahti(S.bossiring); for (const k of S.kurjad) if (k.isa === o.id && !k.surnud && !k.nukk) S.kaob(k); },
  jark(S, o, j) { const a = o.ai; if (S.bossiring) S._ringLahti(S.bossiring); a.pill = 'mangib'; a.pt = MANGIB[j - 1]; a.soost = a.soosted = 0; if (j === 2) a.kohe = 'kutsub'; },
  murdus(S) { if (S.bossiring) S._ringLahti(S.bossiring); },
  kaitseb: (S, o) => { const a = o.ai, k = S.bossiring && S.bossiring.id === o.id ? .2 : a.pill === 'hingab' ? 1.5 : o.murtud > 0 ? 1.25 : a.pill === 'vait' ? 1 : .35; return a.ara > 2 ? Math.min(k, .1) : k; },
  igal(S, o, dt) {
    const a = o.ai, enne = a.pill; if (o.nukk) { const n = o.anim.n; a.pill = o.polvili > 0 || o.st.uim > 0 || n === 'viga' || n === 'surm' ? 'vait' : n === 'eri' ? 'hingab' : 'mangib'; } else S._pill(o, dt);
    if (a.pill === 'hingab' && enne !== 'hingab') { a.hingeid = (a.hingeid || 0) + 1; if (a.hingeid % 2 && !o.eiTouse && lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); }      // iga teine kord hüüab Hilja, mida teha, kuni sõna on öeldud (R.lugu.bossid[…].opetus)
    if (a.pill === 'hingab') S._kottImeb(o, dt); S._tantsuvagi(o, dt);
  },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark, d = D(S, o, s); if (a.pill !== 'mangib') { S.vaata(o, s.x, s.y, 3); return; }
    if (a.soost > 0) { a.paus = (a.paus || 0) - dt; if (a.paus > 0) { S.vaata(o, s.x, s.y, 8); return; } a.soost--; const q = soostuks(S, o, s); if (q) loob(S, o, 'soost', { suund: q.a, l: q.l }); return; }
    if (a.kohe) { const n = a.kohe; if ((a.paus -= dt) > 0) { S.vaata(o, s.x, s.y, 5); return; } a.kohe = null; if (n !== 'jalg' || d < 4.2) { loob(S, o, n); return; } }
    const pimedas = !valge(S, s.x, s.y), n = vali(S, o, dt, s, [['kutsub', j === 2 && !S.bossiring ? 40 : 0], ['jalg', 6, d => d < 3.1], ['rongad', a.pt > 1.2 ? 5 : 0, d => d < 8.4], ['noodid', pimedas || d > 7 ? 9 : 3, d => d > 3 && S.naeb(o, s)]]); if (n) { loob(S, o, n); return; }
    if (!(a.kt > S.aeg)) { a.kt = S.aeg + .25; const p = valgeKoht(S, o, s.x, s.y); a.kx = p.x; a.ky = p.y; } if (H(a.kx - o.x, a.ky - o.y) > (pimedas ? .5 : 1.9)) S.astu(o, a.kx, a.ky); else S.vaata(o, s.x, s.y, 4);
  },
  sonaAeg: (S, o) => (o.nukk ? o.anim.n === 'eri' : o.ai.pill === 'hingab') && lubatud(S, o),
  sona(S, o) { o.eiTouse = 1; S.nimiMurrab(o, 8); o.ai.pill = 'vait'; for (const k of S.kurjad) if (k.isa === o.id && !k.surnud && !k.nukk) { S._katkesta(k); k.viga = 3; S._anim(k, 'viga', 0, 3); } this.oeldud(S, o); V.saada(S, 's', o.vid); },
  oeldud(S, o) { const h = hilja(S, o), q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(R.lugu && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'hilja', 'Hilja', h && h.id); },      // R.lugu.sona: siis ütleb selle yl.js
  tousis(S, o) { if (o.nukk) return; const a = o.ai; a.pill = 'mangib'; a.pt = 4; a.soost = 0; a.soosted = 0; a.paus = .9; },
  /* Nimi ei murra midagi ja karistust ei ole. o.kutsutud1: ta on vastanud (liides peidab siis nupu). */
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); },
  surm(S, o) { if (S.bossiring) S._ringLahti(S.bossiring); } });
/* Kas sõna saab tulla: loo tabel ütleb tingimuse (R.lugu.sona), ilma selleta lipp def.sonaLipp (Pillimehel hilja_teab) */
const lubatud = (S, o) => { const L = R.lugu, K = S.K; if (L && L.sona && LG(o.t).sona) return !!L.sona(K, o.t); return !!(K.edu && K.edu.lipud && K.edu.lipud[o.def.sonaLipp || 'hilja_teab']); };
/* Tegelane, kes ütleb viimase sõna, ilmub alles siis. kus() → { x, y }; kui ta on juba siin (alal), siis see sama. */
const ilmub = (S, o, id, nimi, kus) => {
  const oli = S.olendid.find(n => n.npc === id && !n.peidus); if (oli) return oli; const { x, y } = kus(), T = ((R.lugu && R.lugu.tegelased) || {})[id];
  const p = S.ruum.lahivaba(x, y, KAIB, 6) || { x, y }, n = S._olend({ kes: 'npc', t: id, kunst: R.maailm && R.maailm.npcPakk ? R.maailm.npcPakk(id) : 'n_' + id, x: p.x, y: p.y, r: .35, nimi: T ? T.nimi : nimi, suund: Math.atan2(o.y - p.y, o.x - p.x) }); n.npc = id; n.ilmus = o.id; S.fx({ k: 'udu', x: p.x, y: p.y, r: 1.3, t: 2.2, varv: '#ffe9c8' }); return n;
};
/* Hilja jõuab rehe uksele */
const hilja = (S, o) => ilmub(S, o, 'hilja', 'Hilja', () => {
  const q = S.kaart.riba; let x, y; if (q) { const c = Math.cos(q.suund), n = Math.sin(q.suund), v = Math.min(2.8, q.w / 2 - 1); x = q.x + c - n * v; y = q.y + n + c * v; } else { const a = V.suund(S) + PI, l = Math.max(1, S.ruum.pikkus(o.x, o.y, a, 13, KAIB) - 1); x = o.x + Math.cos(a) * l; y = o.y + Math.sin(a) * l; }
  return { x, y };
});
/* Kuhu söösta: kangelase poole; kui valgus lõpeb sealpool kohe otsa, siis kõige pikem suund tema lähedalt */
const soostuks = (S, o, s) => { const p = S.ennusta(s, .3), a0 = Math.atan2(p.y - o.y, p.x - o.x); let b = null, bp = -1e9; for (let i = 0; i < 13; i++) { const a = a0 + (i & 1 ? 1 : -1) * ((i + 1) >> 1) * .26, l = valguses(S, o, a, 7.5), v = Math.min(l, 6) - ((i + 1) >> 1) * .62; if (l > 1.6 && v > bp) { bp = v; b = { a, l }; } if (!i && l > 5) break; } return b; };
/* Ühised abid teistele selle saare bossidele (koletised2-kandja.js); S._kaugel (allpool) on samuti ühine */
R.koletised2.bossiabi = { boss, vali, loob, utleb, LG, lubatud, ilmub, D, suund };

OSAD.pillimees = {
  /* Pilli kell: tiksub iga sammuga, ka löögi ajal. Vaikus algab alles siis, kui käsil olev löök on lõpuni tehtud. */
  _pill(o, dt) {
    const a = o.ai, j = (o.jark || 1) - 1; if (o.surnud || !o.arkvel) return; this._kaugel(o, dt); if (valge(this, o.x, o.y)) { a.vx = o.x; a.vy = o.y; } else if (a.vx !== undefined) { o.x = a.vx; o.y = a.vy; o.kx = o.ky = 0; if (o.syst) this._systLopp(o); a.kt = 0; }      // valguse serv peab kinni
    { const v = o.vap - (a.vapE || 0); if (v > 0 && a.pill === 'mangib') o.vap -= v * .65; a.vapE = o.vap; }      // kuni pill mängib, viivad hoobid ta tasakaalust sama vähe välja, kui nad haiget teevad
    if (o.polvili > 0 || o.murtud > 0 || o.viga > 0) { a.pill = 'vait'; if (this.bossiring) this._ringLahti(this.bossiring); return; } if (this.bossiring) this._bossiringSamm(o, dt);
    if (a.pill === 'vait') { a.pill = 'mangib'; a.pt = MANGIB[j] * .7; a.soost = a.soosted = 0; a.paus = .8; } a.pt -= dt;
    if (a.pill === 'hingab') { if (a.pt > 0 && o.tegu && o.tegu.hingab) return; if (o.tegu && o.tegu.hingab) o.tegu = null; a.pill = 'mangib'; a.pt = MANGIB[j]; a.soosted = 0; a.paus = .1; if (!a.kohe) a.kohe = 'jalg'; return; }
    if (a.pt > 0 || o.tegu || o.syst || a.kohe || a.soost > 0) return; if (j === 2 && !a.soosted) { a.soosted = 1; a.soost = 3; a.paus = .1; return; }
    const t = HINGAB[j]; a.pill = 'hingab'; a.pt = t + ALGUS; this.alusta(o, 'eri', ALGUS, t + ALGUS + .1, null, { kindel: 1, zet: 0, hingab: 1 }); this.fx({ k: 'hingab', id: o.id, x: o.x, y: o.y, t: t + ALGUS }); this.fx({ k: 'laine', x: o.x, y: o.y, r: 9, t: 2.2, varv: '#ffe9c8' });
  },
  /* Kes on kaugel või seina taga, see teda ei võida: kahe sekundi pärast on kahju ×.1 ja nelja pärast tuleb elu tagasi */
  _kaugel(o, dt) { const a = o.ai, ligi = h => !h.surnud && !h.eemal && this.d(o, h) < KAUGEL && this.naeb(o, h); if (ligi(this.me) || this.teised.some(ligi)) { a.ara = Math.max(0, (a.ara || 0) - dt * 3); return; } a.ara = (a.ara || 0) + dt; if (a.ara > 4 && !(o.polvili > 0) && !this.me.surnud) o.elu = Math.min(Math.max(o.elu, o.eluMax * ((o.def.jargud[o.jark - 2] || 1) - .001) * (o.tousnud ? .45 : 1)), o.elu + o.eluMax * .03 * dt); },
  /* Kott tõmbab õhku ja sind koos sellega (nagu näki kannel). Seismist see ei riku: S.paigal loeb ainult juhtimist. */
  _kottImeb(o, dt) { const me = this.me, d = this.d(o, me); if (me.surnud || d > 14 || d < 1.5 || me.syst || me.puutumatu > 0 || me.kindel > 0 || !this.naeb(o, me)) return; const v = Math.min(IMEB * dt, d - 1.5) / d; this.ruum.liiguta(me, (o.x - me.x) * v, (o.y - me.y) * v); },
  /* Kes seisab, see tantsib (löömine ei ole liikumine). Loetakse igas seadmes ainult oma kangelast. */
  _tantsuvagi(o, dt) {
    const me = this.me; if (this._tantsT > 0) { this._tantsT -= dt; if (me.surnud || !(me.st.uim > 0)) this._tantsT = 0; else { me.suund += 7 * dt; this.ruum.liiguta(me, Math.cos(me.suund) * 1.3 * dt, Math.sin(me.suund) * 1.3 * dt); } return; }
    const seisab = o.ai.pill === 'mangib' && !me.surnud && !me.syst && !(me.st.uim > 0) && me.kx * me.kx + me.ky * me.ky < .1225 && this.d(o, me) < 16 && this.naeb(o, me); this._seisab = seisab ? (this._seisab || 0) + dt : 0; if (this._seisab < KANNATUS) return;
    this._seisab = 0; if (!this.staatus(me, 'uim', TANTSIB, 1, o)) return; this._tantsT = TANTSIB; if (!o.nukk && !o.tegu && !o.syst && !(o.ai.soost > 0) && o.siht === me) { o.ai.kohe = D(this, o, me) < 3.2 ? 'jalg' : 'noodid'; o.ai.paus = 0; } this.fx({ k: 'laine', x: me.x, y: me.y, r: 1.6, t: .5, varv: '#ffcf5a' }); this.fx({ k: 'tolm', x: me.x, y: me.y, z: .1, r: .8 });      // kes tantsib, selle poole pöörab ta kohe: jalahoop või noodid
  },
  /* Külalised: viis pulmalist võtavad ringi tema ümber (S.bossiring). Kuni ring on koos, saab ta ainult viiendiku kahjust. */
  _kylalised(o) {
    const L = this.kurjad.filter(k => k.isa === o.id && k.t === 'pulmaline' && !k.surnud && !k.nukk), n = KULALISI + (this.hulk > 2 ? 1 : 0);
    for (let i = L.length; i < n; i++) { const a = i * TAU / n + .4; let p = null; for (const r of [RING, 1.8]) if (!p) { const q = this.ruum.lahivaba(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, KAIB, 3); if (q && this.ruum.naeb(o.x, o.y, q.x, q.y)) p = q; } if (!p) continue; const k = this.loo('pulmaline', p.x, p.y, { arkvel: true, tase: o.tase }); if (!k) continue; k.kutsutud = 1; k.isa = o.id; k.elu = k.eluMax *= .8; k.kahju *= .7; this.fx({ k: 'tolm', x: p.x, y: p.y, z: .3, r: .8 }); L.push(k); }
    if (L.length < 3) return; if (this.tantsuring) this._ringLopp(this.tantsuring, 8); const g = this.bossiring = { id: o.id, L, x: o.x, y: o.y, r: RING, nurk: this.rnd() * TAU, pool: this.rnd() < .5 ? 1 : -1, t: 0, fxT: 0 };
    for (const k of L) { this._katkesta(k); k.viga = 0; k.ootab = 0; k.ai.ringE = k.elu; R.koletised2.ringi(this, k, g); }
    this.fx({ k: 'laine', x: o.x, y: o.y, r: 4, t: .6, varv: '#ffcf5a' });
  },
  _bossiringSamm(o, dt) {
    const g = this.bossiring; g.t += dt; g.x = o.x; g.y = o.y; g.nurk += g.pool * .95 * dt; const n = g.L.length; let langes = g.id !== o.id ? g.L[0] : null; g.L.forEach((k, i) => { if (k.surnud || k.nukk || !k.tegu || k.tegu.ring !== g || k.st.uim > 0 || k.st.jaat > 0 || k.st.hirm > 0 || k.elu < k.ai.ringE - k.eluMax * .8) langes = langes || k; const a = g.nurk + i * TAU / n; k.ai.tx = g.x + Math.cos(a) * g.r; k.ai.ty = g.y + Math.sin(a) * g.r; });
    if (langes) { this._ringLahti(g, langes); return; } if ((g.fxT -= dt) <= 0) { g.fxT = 1; this._tantsuring(g.x, g.y, g.r, 1.15); this.fx({ k: 'kilp', id: o.id, t: .5, varv: '#ffcf5a' }); }
  },
  /* Ring läks lahti: külalised istuvad 1,5 s maas ja Pillimees on jälle tavaline */
  _ringLahti(g, langes) {
    if (this.bossiring !== g) return; this.bossiring = null; const o = this.kurjad.find(k => k.id === g.id); if (o && !o.surnud) o.cd.kutsub = 13 / (o.tempo || 1);
    for (const k of g.L) { this._laheRingist(k, g); if (k.surnud || k.nukk) continue; this._katkesta(k); k.viga = k === langes ? 1.9 : 1.5; this._anim(k, 'viga', 0, k.viga); } this._ringT = this.aeg + 6; this.fx({ k: 'tantsuring', x: g.x, y: g.y, r: g.r, t: 0 }); if (langes) { this.fx({ k: 'laine', x: g.x, y: g.y, r: g.r + .8, t: .4, varv: '#ffe9c8' }); this.fx({ k: 'raputus', v: .3 }); }
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
