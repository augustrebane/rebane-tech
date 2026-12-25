/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-sepp.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: Laasi sepikoda. Neli sammu: vali ese, vali töö, vaata, mis muutub, ja tee.
   Arvutis on kõik korraga näha: ülal valitud ese ja tooraine, all tööd (üks rida igaüks) ja valitud töö leht, paremal kantavad esemed ja kott.
   Telefonis on korraga üks samm: enne kott, siis tööd, siis valitud töö; kantavate esemete rida on alati näha.
   Reeglid ja hinnad on R.loot.sepp'il; siin on ainult pilt ja sõnad. Eseme sinised read on „omadused" (reeglites kirjad). */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
/* id = töö reeglites; mark = peremärgi panek ja võtmine koos; oht = ese kaob */
const TOOD = [
  { id: 'taienda', n: 'Strengthen', ik: 'haamer', mida: 'The item’s level rises by up to five and its numbers grow.' },
  { id: 'koo', n: 'Swap a property', ik: 'vardad', mida: 'One property goes out and you choose one of three new ones instead.' },
  { id: 'paneKiri', n: 'Add a property', ik: 'long', mida: 'The property kept in a ball of yarn goes onto this item.' },
  { id: 'avaPesa', n: 'Open a socket', ik: 'auk', mida: 'The item gets a place for a house mark. A mark adds power.' },
  { id: 'mark', n: 'House marks', ik: 'maja', mida: 'Put a mark in a socket or take it out. Marks do not wear out.' },
  { id: 'karasta', n: 'Temper in sky-iron', ik: 'kild', mida: 'A gamble: the item may turn into sky-iron or become cursed. Once per item.' },
  { id: 'votaKiri', n: 'Draw a property out', ik: 'long', oht: 1, mida: 'One property is kept as a ball of yarn for another item. The item itself is lost.' },
  { id: 'sulata', n: 'Melt down', ik: 'leek', oht: 1, mida: 'The item is lost and you get materials for it.' }
];
const KUST = { raud: 'Comes from melting any item. Laas sells it too.', kiri: 'Comes from melting patterned (blue) and mighty (yellow) items. Hiiu Rein sells it too.', hing: 'Comes from melting heirloom (green), named (orange) and sky-iron (red) items.', taevas: 'Comes from melting sky-iron (red) items and from great enemies.' };

U.osad.sepp = L => {
  const h = U.h, m = L.m, LT = () => R.loot || {}, TOOR = U.TOOR;
  const aine = (t, n) => { const x = LT().tooraine[t] || {}; return (n === 1 && x.n ? x.n.toLowerCase() : x.os) || t; };   // 1 raud, 2 rauda
  /* Side: kaks märki, mille talusid miski sidus, leiavad teineteist */
  L.sideHetk = (id, valmis, e) => { const s = LT().sidemed[id]; if (!s) return; L.hetk = 'side'; L.lukusta(400); L.heli('side'); const ket = s.talud.map((t, i) => h('span', { style: 'width:74px;height:74px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 38% 30%,#c29a63,#6d4c2a);box-shadow:0 3px 14px #000,0 0 26px rgba(200,140,255,.4);color:#2a1608;animation:tr-side' + (i % 2 ? 'p' : 'v') + ' .9s both cubic-bezier(.2,1.4,.4,1)', html: U.pildid.mark(t).replace('class="tr-mark"', 'class="tr-mark" style="width:46px;height:46px"') })); const kiht = h('div.tr-kiht.tr-aratund', { style: '--c:#d8b4ff;pointer-events:auto' }, h('div.tr-laud', h('div.tr-kuma', { style: 'opacity:.55;transform:none;top:36px' }), h('div', { style: 'position:relative;display:flex;gap:14px;margin-bottom:14px' }, ket), h('h3.tr-ilmub', { style: 'position:relative;animation-delay:.5s' }, s.n), h('div.tr-kudum', { style: 'height:20px;width:150px;background:var(--p-voo-huum) 50% 50%/auto 9px repeat-x' }), h('div.tr-read', h('div.r.liik.tr-ilmub', { style: 'animation-delay:.7s' }, (LT().SIDELIIGID[s.liik] || s.liik) + ': ' + s.talud.map(t => LT().margid[t].n).join(' and ')), e ? h('div.r.side.tr-ilmub', { style: 'animation-delay:.85s;color:#d8b4ff' }, sideAnnab(e)) : null, h('div.r.lugu.tr-ilmub', { style: 'animation-delay:1s;max-width:25em;margin:0 auto' }, s.miks))), h('div.tr-nupud', { style: 'width:min(100%,300px)' }, L.nupp('Continue', () => kinni(), { pea: 1, kindel: 1 }))), kinni = () => { kiht.remove(); L.hetk = L.hetkeKlahv = null; L.lukusta(200); if (valmis) valmis(); L.uuenda(); }; L.hetkeKlahv = () => { if (!L.lukus()) kinni(); }; L.kiht.kaardid.append(kiht); };
  /* mida side annab: samad read mis eseme kaardil */
  const sideAnnab = e => LT().kirjeldus(e, m.K).filter(q => q.s === 'side').slice(1).map(q => q.t).join(', ');
  /* hind märkidena: number on punane, kui sul nii palju ei ole */
  const hinnad = v => { const P = m.profiil.tooraine || {}, el = h('span.tr-hinnad'), pane = (ik, varv, vaja, on, nimi) => el.append(h('span', { klass: on < vaja ? 'puudu' : '', title: nimi + ': need ' + vaja + ', you have ' + on }, h('span', { style: 'color:' + varv, html: U.svg(ik) }), h('b.tr-num', U.arv(vaja)))); if (!v) return el; if (num(v.taaler)) pane('taaler', '#e2b44c', v.taaler, num(m.K.taaler), 'Thalers'); for (const t in TOOR) if (num(v[t])) pane(TOOR[t][0], TOOR[t][1], v[t], num(P[t]), (LT().tooraine[t] || {}).n || t); return el; };
  const saagid = s => Object.keys(s || {}).filter(t => s[t]);
  const suur = s => (s ? s[0].toUpperCase() + s.slice(1) : s), koopia = e => JSON.parse(JSON.stringify(e)), vahemik = d => (d ? U.arv(d[0], d[0] < 20 ? 1 : 0) + '–' + U.arv(d[1], d[1] < 20 ? 1 : 0) : '');
  /* enne → pärast: ainult read, mis muutuvad. Omaduse rida on üks lause, kus muutunud arv on kujul „12 → 14“. Uus arv on roheline; halb omadus (joogid mõjuvad 50% nõrgemini) kasvab ka ja on punakas */
  const halveneb = (a, b) => (a[0] === 'oskm' ? (a[2] === 'hind' ? b[3] > a[3] : b[3] < a[3]) : num(b[1]) < num(a[1]));
  const muutused = (e, uus) => { const v = []; if (e.t !== uus.t) v.push(['Item level', e.t, uus.t]); if (e.d && uus.d && vahemik(e.d) !== vahemik(uus.d)) v.push(['Damage', vahemik(e.d), vahemik(uus.d)]); if (e.k && uus.k !== e.k) v.push(['Armour', U.arv(e.k), U.arv(uus.k)]); (e.om || []).forEach((q, i) => { const a = LT().modTekst(q), b = LT().modTekst(uus.om[i]); if (a && a !== b) v.push([null, suur(a), suur(b), halveneb(q, uus.om[i])]); }); return v; };
  const vahetus = (a, b, halb) => h('span.tr-vahetus.tr-num', { klass: halb ? 'halb' : '' }, h('b', String(a)), ' → ', h('b.uus', String(b)));
  const tabel = l => h('div.tr-muutub', l.map(q => { if (q[0]) return h('div', h('span', q[0]), vahetus(q[1], q[2])); const v = U.astmeMuutus && U.astmeMuutus(q[1], q[2]); return h('div.omadus', h('span', v ? v.map(t => (Array.isArray(t) ? vahetus(t[0], t[1], q[3]) : t)) : vahetus(q[1], q[2], q[3]))); }));

  /* L.ava('sepp', { ese, too }): kohe valitud ese ja töö lahti */
  let avatud0 = null, tehtud0 = null;                                    // viimati avatud ja viimati tehtud töö jäävad meelde
  L.paneelid.sepp = { nimi: 'Laas’s smithy', ikoon: 'haamer', tee(O) {
    const Z = LT().sepp, P = m.profiil; let ese = O.andmed.ese || null, avatud = null, ki = null, pesa = null, mark = null, long = null, uus = -1, valikud = null, tulem = null, juhend = false, laius = 0, rohtsalt = false, V = null, kera = null;
    const pea = h('div.tr-seppese'), loend = h('div.tr-kerib.tr-seppood'), leht = h('div.tr-seppleht'), abi = h('div.tr-kerib.tr-seppabi'), laud = h('div.tr-sepilaud', pea, loend, leht, abi), haju = L.hajuta(loend), hajuAbi = L.hajuta(abi);
    const puhas = () => { ki = pesa = mark = long = valikud = tulem = null; uus = -1; }, kaksPoolt = () => (L.lai ? laius >= 600 : rohtsalt);       // tööde loend ja töö leht kõrvuti
    const kohal = () => (ese && LT().asukoht(P, m.K, ese) ? true : (ese = null, avatud = null, puhas(), false)), longad = () => m.K.kott.map(q => q.e).filter(e => e.b === 'long');
    /* töö seis reeglitest; saab = tehtav või puudub ainult raha või tooraine */
    const seis = id => {
      let v = id === 'mark' ? Z.vaata('paneMark', P, m.K, ese, {}) : Z.vaata(id, P, m.K, ese, { ki: ki || undefined, long: long || undefined }); const saab = q => q.ok || /^You need/.test(q.miks || '');
      if (id === 'mark' && v.ok && !Object.keys(P.marked || {}).some(i => num(P.marked[i]) > 0) && !(ese.pesad || []).some(Boolean)) v = { ok: false, miks: 'You have no house marks yet. Enemies drop them and Hiiu Rein sells them.', hind: null };
      if (id === 'paneKiri' && saab(v) && !longad().length) v = { ok: false, miks: 'You have no ball of yarn. You get one by drawing a property out of another patterned or mighty item.', hind: null };
      return Object.assign({ saab: saab(v) }, v);
    };
    const uuendaKoik = () => { V.mote(); V.uuenda(); };
    const vaikimisi = () => { if (!kaksPoolt() || !ese || ese.b === 'long') return null; const hea = TOOD.filter(T => (!T.oht || (T.id === 'sulata' && tehtud0 === 'sulata' && avatud0 === 'sulata')) && seis(T.id).saab).map(T => T.id); return hea.includes(avatud0) ? avatud0 : hea.find(id => id !== 'sulata') || null; };
    const vali = e => {
      if (!L.lai) L.lukusta(450);                                         // telefonis tuleb koti asemele teine vaade: sama puudutuse lõpp ega topeltkoputus ei tohi tabada tööd, mis on nüüd sõrme all
      L.vihikKinni(); if (avatud === 'paneKiri' && e.b === 'long' && ese && ese.b !== 'long') long = e;
      else { const k = ese && ese.b === 'long' ? ese : kera; kera = null; if (ese !== e) { puhas(); avatud = null; } ese = e; if (k && e.b !== 'long' && !e.valik) { avatud = 'paneKiri'; const q = Z.vaata('paneKiri', P, m.K, e, { long: k }); if (q.ok || /^You need/.test(q.miks || '')) long = k; } juhend = false; if (e.valik) { const r = Z.koo(P, m.K, e); if (r.ok) { valikud = r.valikud; uus = -1; avatud = 'koo'; } } else if (!avatud) avatud = vaikimisi(); }
      L.valitud = ese; L.eseheli(e); uuendaKoik();
    };
    /* pooleli vahetus: uued omadused on makstud, enne tuleb valida */
    const pooleli = () => { if (!valikud || avatud !== 'koo') return false; L.teade('First choose a new property or keep the old one.', {}); return true; };
    const avaToo = id => { L.heli('klops'); if (avatud === id || pooleli()) return; avatud = id; avatud0 = id; puhas(); uuendaKoik(); };
    const tagasi = () => { if (pooleli()) return; L.heli('klops'); puhas(); if (avatud) avatud = null; else { ese = null; L.valitud = null; } uuendaKoik(); };

    /* ---------- Teod ---------- */
    const valmis = (r, heli) => { L.heli(heli); L.muutus(); L.argas(r); }, ebaonn = r => { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); uuendaKoik(); };
    const sahvatus = () => { const k = pea.querySelector('.koht'); if (k && k.animate) k.animate([{ boxShadow: 'inset 0 0 0 60px rgba(255,150,70,.75),0 0 34px rgba(255,130,50,.8)' }, { boxShadow: 'inset 0 0 0 60px rgba(255,150,70,0),0 0 0 rgba(255,130,50,0)' }], { duration: 620 }); };
    const tee = id => {
      if (!kohal()) return; const enne = koopia(ese), r = id === 'koo' ? Z.koo(P, m.K, ese, ki) : id === 'votaKiri' ? Z.votaKiri(P, m.K, ese, ki) : id === 'paneKiri' ? Z.paneKiri(P, m.K, ese, long) : Z[id](P, m.K, ese); if (!r.ok) { ebaonn(r); return; }
      tehtud0 = id; kera = id === 'votaKiri' ? r.ese : null; valmis(r, id === 'karasta' ? 'karast_' + r.tulemus : 'sepp_' + id); let valk = 0;
      if (id === 'sulata') { L.teade('', { html: 'You got: ' + saagid(r.saak).map(t => '<b>' + r.saak[t] + '</b> ' + U.esc(aine(t, r.saak[t]))).join(', '), ikoon: 'leek', varv: '#ff8a5a' }); ese = null; avatud = null; }
      if (id === 'koo') { valikud = r.valikud; uus = -1; } if (id === 'votaKiri') { ese = L.lai ? r.ese : null; ki = null; avatud = null; L.teade('The property is now in a ball of yarn. Choose an item to put it on.', { ikoon: 'long', varv: '#e08a78', kestus: 4200 }); } if (id === 'paneKiri') long = null; tulem = r.ese === ese ? { too: id, enne, n: { taevaraud: 'The iron answered', vaikus: 'The iron stayed silent', needus: 'The iron answered in the wrong tongue' }[r.tulemus] || 'Done' } : null; if (id === 'karasta') karastus(r); else if (r.ese) valk = 1; L.valitud = ese; uuendaKoik(); if (valk) sahvatus();
    };
    const karastus = r => { const v = { taevaraud: ['The iron answered.', 1], vaikus: ['The iron stayed silent.', 0], needus: ['The iron answered in the wrong tongue.', 0] }[r.tulemus]; if (r.tulemus === 'vaikus') { L.loosung(v[0], 'The item is a little stronger, but it did not become sky-iron.', { lyhike: 1 }); return; } L.aratund(r.ese, () => {}, { vaikne: 1 }); L.teade(v[0], { liik: r.tulemus === 'needus' ? 'ei' : '', varv: '#ff6a35' }); };
    const valiUus = () => { const i = uus, r = Z.kooVali(P, m.K, ese, i); valikud = null; ki = null; uus = -1; if (r.ok) { if (i >= 0) valmis(r, 'leid2'); else { L.argas(r); L.salvesta(); } } uuendaKoik(); if (r.ok && i >= 0) sahvatus(); };
    const paneMark = () => { const r = Z.paneMark(P, m.K, ese, pesa, mark); if (!r.ok) { ebaonn(r); return; } valmis(r, 'sepp_paneMark'); if (r.side && r.uus) L.sideHetk(r.side, null, ese); else if (r.kodu) L.teade('The mark is back home.', { varv: '#c29a63' }); pesa = mark = null; uuendaKoik(); sahvatus(); };
    const votaMark = () => { const r = Z.votaMark(P, m.K, ese, pesa); if (!r.ok) { ebaonn(r); return; } valmis(r, 'sepp_votaMark'); mark = null; uuendaKoik(); };

    /* ---------- Valitud töö leht: { sisu, nupp: { tekst, fn, vajab, kysi, v } } ---------- */
    const teade = (t, kl) => h('p.tr-seppjutt', { klass: kl || '' }, t), osa = t => h('h4.tr-osa', t);
    const valik = (tekst, on, fn, o) => { o = o || {}; return h('button', { klass: (on ? 'all ' : '') + (o.kinni ? 'kinni ' : '') + (o.klass || ''), role: 'radio', 'aria-checked': String(!!on), onclick: L.klops(() => { if (o.kinni) { L.heli('ei'); L.teade(o.kinni, { liik: 'ei' }); return; } L.heli('klops'); fn(); uuendaKoik(); }) }, h('i'), o.ees || null, h('span', tekst), o.taga || null); }, valikuid = v => h('div.tr-omadused', { role: 'radiogroup' }, v);
    const SISU = {
      taienda(v) { const e2 = koopia(ese); try { LT().tostaTase(e2, v.tase); } catch (e) { U.viga(e); } return { sisu: [tabel(muutused(ese, e2)), teade('This item can be strengthened ' + U.mitu(Z.taiendusi[ese.h] - num(ese.taien), 'more time', 'more times') + '.', 'vaike')] }; },
      koo() {
        const l = Z.kirjadValikuks(ese), yks = l.filter(q => q.saab);
        if (valikud) { const vana = l.filter(q => ese.valik && q.ki === ese.valik.ki).map(q => q.tekst).join(''); return { sisu: [osa('Choose the new property'), valikuid(valikud.map((q, i) => valik(q.tekst, uus === i, () => { uus = i; }))), osa('Or keep the old one'), valikuid(valik(vana, uus < 0, () => { uus = -1; }, { klass: 'vana' }))], nupp: { tekst: uus < 0 ? 'Keep the old property' : 'Take this property', fn: valiUus, v: { ok: true } } }; }
        if (!ki && yks.length === 1) ki = yks[0].ki; return { sisu: [osa('Which property goes out?'), yks.length === 1 && l.length > 1 ? teade('On this item you can only swap the property that has been swapped before.', 'vaike') : l.length > 1 ? teade('After this, only the same property can be swapped here.', 'vaike') : null, valikuid(l.map(q => valik(q.tekst, ki === q.ki, () => { ki = q.ki; }, { kinni: q.saab ? null : q.miks })))], nupp: { tekst: 'Show three new ones', vajab: ki ? null : 'First choose which property goes out.' } };
      },
      votaKiri() { const l = Z.kirjadValikuks(ese); if (!ki && l.length === 1) ki = l[0].ki; return { sisu: [osa('Which property is kept?'), valikuid(l.map(q => valik(q.tekst, ki === q.ki, () => { ki = q.ki; })))], nupp: { vajab: ki ? null : 'First choose which property is kept.', kysi: ['Draw the property out?', 'Only the ball of yarn remains. ' + U.esenimi(ese) + ' itself is lost.'] } }; },
      paneKiri() { const l = longad().map(e => { const q = Z.vaata('paneKiri', P, m.K, ese, { long: e }); return { e, miks: q.ok || /^You need/.test(q.miks || '') ? null : q.miks }; }), sobib = l.filter(q => !q.miks); if (!long && sobib.length === 1) long = sobib[0].e; return { sisu: [osa('Which ball of yarn?'), valikuid(l.map(q => valik([q.e.om.map(z => suur(LT().modTekst(z))).join(', '), q.miks ? h('small', q.miks) : null], long === q.e, () => { long = q.e; }, { kinni: q.miks })))], nupp: { vajab: long ? null : 'First choose a ball of yarn.' } }; },
      avaPesa() { const n = (ese.pesad || []).length; return { sisu: [h('div.tr-pesad', (ese.pesad || []).map(id => h('span', { klass: id ? 'on' : '', html: id ? U.pildid.mark(id) : '' })), h('span.uuspesa', { html: U.svg('pluss') }), h('small', n ? 'Sockets: ' + n + ', one will be added.' : 'The item gets its first socket.'))] }; },
      mark() {
        const M = P.marked || {}, on = Object.keys(M).filter(id => num(M[id]) > 0 && LT().margid[id]), moju = id => { try { return LT().margiTekst(ese, id); } catch (e) { return ''; } }; if (pesa == null || pesa >= ese.pesad.length) { const i = ese.pesad.indexOf(null); pesa = i < 0 ? 0 : i; }
        if (mark && !on.includes(mark)) mark = null; const sees = ese.pesad[pesa], v = sees ? Z.vaata('votaMark', P, m.K, ese, { pesa }) : null;
        return { sisu: [h('div.tr-pesad.suur', ese.pesad.map((id, i) => h('button', { klass: (id ? 'on' : '') + (pesa === i ? ' valitud' : ''), 'aria-pressed': String(pesa === i), 'aria-label': id ? LT().margid[id].n + ' mark in the socket' : 'Empty socket', html: id ? U.pildid.mark(id) : '', onclick: L.klops(() => { L.heli('klops'); pesa = i; mark = null; uuendaKoik(); }) })), h('small', ese.side ? { style: 'color:#d8b4ff' } : {}, ese.side ? ['Bond: ' + LT().sidemed[ese.side].n, h('br'), sideAnnab(ese)] : 'Two or three matching marks make a bond: it adds even more power.')),
          sees ? teade('In the socket: ' + LT().margid[sees].n + ' – ' + moju(sees)) : null, on.length ? osa(sees ? 'Or swap it for another' : 'Choose a mark for this socket') : teade('You have no more house marks right now.', 'vaike'),
          on.length ? valikuid(on.map(id => valik([h('b', LT().margid[id].n), ' ' + moju(id)], mark === id, () => { mark = mark === id ? null : id; }, { klass: 'mk', ees: h('em', { html: U.pildid.mark(id) }), taga: M[id] > 1 ? h('b.tr-num', '× ' + M[id]) : null }))) : null],
          nupp: sees && !mark ? { tekst: 'Take the mark out', fn: votaMark, v, tava: 1 } : { tekst: sees ? 'Swap the mark' : 'Put the mark in', fn: paneMark, v: { ok: true }, vajab: mark ? null : 'First choose a mark.' } };
      },
      karasta(v) { const K = v.voimalus || Z.karastus, l = [['taevaraud', 'Sky-iron', 'The numbers grow by a tenth and the item gains one sky power.'], ['vaikus', 'Silence', 'The numbers grow a little, nothing else happens.'], ['needus', 'Curse', 'The item gains one good and one bad property. Ell can lift the curse.']]; return { sisu: [h('div.tr-karast', h('div.riba', { 'aria-hidden': 'true' }, l.map(q => h('i', { klass: q[0], style: 'flex-grow:' + K[q[0]] }))), l.map(q => h('div', { klass: q[0] }, h('b.tr-num', K[q[0]] + '%'), h('span', h('strong', q[1]), ' ', q[2]))))], nupp: { kysi: ['Temper in sky-iron?', 'This can be done only once to any item and cannot be undone.', { varv: '#ff6a35' }] } }; },
      sulata(v) { return { sisu: [osa('You get'), h('div.tr-saak', saagid(v.saak).map(t => h('span', { style: 'color:' + TOOR[t][1] }, h('span', { html: U.svg(TOOR[t][0]) }), h('b.tr-num', String(v.saak[t])), ' ' + aine(t, v.saak[t])))), (ese.pesad || []).some(Boolean) ? teade('The house marks come back to you.', 'vaike') : null], nupp: { kysi: ['Melt it?', U.esenimi(ese) + ' becomes material and you cannot get it back.'] } }; }
    };
    /* töö on tehtud ja sama eset sama tööga rohkem ei saa: leht näitab, mis esemel muutus, mitte keeldu. Karastades tulevad lisaks taevavägi või needuse read, samad mis eseme kaardil */
    const tulemus = v => { const l = muutused(tulem.enne, ese), juurde = (ese.om || []).slice((tulem.enne.om || []).length), vagi = e => LT().kirjeldus(e, m.K).filter(q => q.s === 'erivagi' || q.s === 'needus'), oli = vagi(tulem.enne).map(q => q.t), tuli = vagi(ese).filter(q => !oli.includes(q.t)); return [osa(tulem.n), l.length ? tabel(l) : null, juurde.length ? h('div.tr-muutub', juurde.map(q => h('div.omadus', h('span.tr-vahetus', h('b.uus', suur(LT().modTekst(q))))))) : null, tuli.length ? h('div.tr-muutub', tuli.map(q => h('div', { style: 'color:' + q.c }, q.t))) : null, tulem.too === 'avaPesa' ? h('div.tr-pesad', (ese.pesad || []).map(id => h('span', { klass: id ? 'on' : '', html: id ? U.pildid.mark(id) : '' }))) : null, teade(v.miks, 'vaike')]; };
    /* peamine nupp on alati samas kohas, ütleb, mida ta teeb, ja kannab hinda; kui praegu ei saa, on põhjus nupu kohal */
    const peanupp = (T, v0, q) => {
      const v = q.v || v0, tekst = q.tekst || T.n, miks = !v.ok ? v.miks : null, hd = v.hind && Object.keys(v.hind).some(t => num(v.hind[t])) ? v.hind : null, fn = q.fn || (() => tee(T.id)), b = L.nupp(tekst, () => { if (q.kysi) L.kysi(q.kysi[0], q.kysi[1], T.n, fn, q.kysi[2] || { oht: 1 }); else fn(); }, { pea: !miks && !q.vajab && !q.tava && !T.oht ? 1 : 0, oht: T.oht ? 1 : 0, keelatud: miks || q.vajab || null, kindel: 1, heli: null });
      if (hd) { b.append(hinnad(hd)); b.setAttribute('aria-label', tekst + ': ' + Z.hindTekst(hd)); } const otsas = miks && v0.saab && hd && num(m.K.taaler) >= num(hd.taaler) ? Object.keys(TOOR).find(t => num(hd[t]) > num((P.tooraine || {})[t])) : null; return h('div.tr-sepptegu', miks && v0.saab ? teade([miks, otsas ? h('small', KUST[otsas]) : null], 'puudu') : null, b);
    };
    const naitaTood = () => {
      const T = TOOD.find(t => t.id === avatud), sc = leht.querySelector('.sisu'), top = sc && leht.dataset.too === avatud ? sc.scrollTop : 0; U.tyhjenda(leht); if (!T) { leht.dataset.too = ''; leht.append(h('p.tr-seppjutt.vaike', ese.b === 'long' ? 'This is a ball of yarn: one property is kept in it. Choose an item to add it to, then the job “Add a property”.' : 'Choose a job. You will see what changes on the item.')); return; }
      const v = seis(T.id), q = v.saab ? SISU[T.id](v) : { sisu: tulem && tulem.too === T.id ? tulemus(v) : [teade(v.miks, 'puudu')] }, uusLeht = leht.dataset.too !== T.id; leht.dataset.too = T.id; leht.classList.toggle('oht', !!T.oht);
      leht.append(h('div.tr-sepppais', kaksPoolt() ? h('span.ik', { html: U.svg(T.ik) }) : L.nupp('', tagasi, { ikoon: 'vasak', ruut: 1, klass: 'vaikne', silt: 'Back to the jobs', heli: null }), h('h3', T.n)), h('div.tr-kerib.sisu', h('p.tr-seppjutt', T.mida), q.sisu), peanupp(T, v, q.nupp || {})); leht.querySelector('.sisu').scrollTop = top; L.hajuta(leht.querySelector('.sisu'))(); if (uusLeht) { leht.classList.remove('uus'); void leht.offsetWidth; leht.classList.add('uus'); }
    };

    /* ---------- Tööde loend: üks rida iga töö kohta ---------- */
    const pesaTapid = () => h('span.tr-pesatapid', { 'aria-hidden': 'true' }, (ese.pesad || []).map(id => h('i', { klass: id ? 'on' : '' })));
    const rida = (T, v) => h('div.tr-sepptoo', { klass: (avatud === T.id ? 'avatud ' : '') + (v.saab ? '' : 'kinni ') + (T.oht ? 'oht' : ''), 'data-too': T.id }, h('button.paa', { 'aria-pressed': String(avatud === T.id), title: T.mida, onclick: L.klops(() => avaToo(T.id)) }, h('span.ik', { html: U.svg(T.ik) }), h('span.tx', h('b', T.n), v.saab ? null : h('small', v.miks.replace(/^([^.]+\.).*$/s, '$1'))), !v.saab ? null : T.id === 'sulata' ? h('span.tr-hinnad', saagid(v.saak).map(t => h('span.saad', h('span', { style: 'color:' + TOOR[t][1], html: U.svg(TOOR[t][0]) }), h('b.tr-num', '+' + v.saak[t])))) : T.id === 'mark' ? pesaTapid() : v.pooleli ? h('span.pooleli', 'in progress') : hinnad(v.hind)));
    const naitaLoend = () => {
      const sc = loend.scrollTop, S = TOOD.filter(T => ese.b !== 'long' || T.id === 'sulata').map(T => [T, seis(T.id)]); U.tyhjenda(loend); if (ese.b === 'long' && !kaksPoolt()) loend.append(teade('This is a ball of yarn: one property is kept in it. Choose an item to add it to, then the job “Add a property”.'));
      /* iga eseme juures on töödel sama järjekord ja koht: mida praegu ei saa, on tuhm ja põhjus on nime all */
      const paigal = v => v.saab || !ese.tundmatu; for (const [silt, l] of [['Make the item better', S.filter(([T, v]) => !T.oht && paigal(v))], ['The item is lost', S.filter(([T, v]) => T.oht && paigal(v))]]) if (l.length) loend.append(osa(silt), ...l.map(([T, v]) => rida(T, v)));
      /* tundmatul esemel on kõigil neil töödel sama põhjus: üks koondrida */
      const ei = S.filter(([, v]) => !paigal(v)), koos = {}; for (const q of ei) (koos[q[1].miks] = koos[q[1].miks] || []).push(q); if (ei.length) loend.append(osa('Not possible now'), ...Object.keys(koos).map(k => (koos[k].length < 2 ? rida(...koos[k][0]) : h('div.tr-sepptoo.kinni.koos', h('div.paa', h('span.ik', { html: U.svg('lukk') }), h('span.tx', h('b', koos[k].map(q => q[0].n).join(', ')), h('small', k))))))); loend.scrollTop = sc;
    };
    /* mis mida teeb ja kust tooraine tuleb: näha siis, kui eset ei ole valitud, või küsimärgist */
    const naitaAbi = () => { const r = (ik, n, t, varv, kl) => h('div', { klass: kl || '' }, h('span.ik', { style: varv ? 'color:' + varv : null, html: U.svg(ik) }), h('p', h('b', n), t)); U.tyhjenda(abi).append(osa('What can Laas do?'), h('div.read', TOOD.map(T => r(T.ik, T.n, T.mida, null, T.oht ? 'oht' : ''))), osa('Where do materials come from?'), h('div.read', Object.keys(TOOR).map(t => r(TOOR[t][0], (LT().tooraine[t] || {}).n || t, KUST[t], TOOR[t][1])))); };
    /* ülal: valitud ese ja see, mis tooraine sul on */
    /* puuteekraanil ei ole vihjet: varude rida on nupp, mis ütleb iga märgi nime ja kust seda saab */
    const varud = () => { const el = h(L.puude ? 'button.tr-toor.nimedega' : 'div.tr-toor.nimedega', { 'aria-label': L.puude ? 'Materials' : null }, Object.keys(TOOR).map(t => h('span', { title: KUST[t] }, h('span', { style: 'color:' + TOOR[t][1], html: U.svg(TOOR[t][0]) }), h('b.tr-num', U.arv(num((P.tooraine || {})[t]))), h('i.nimi', ' ' + ((LT().tooraine[t] || {}).n || t).toLowerCase())))); return L.puude ? L.seletus(el, () => ['Materials', Object.keys(TOOR).map(t => h('span.tr-varurida', h('i', { style: 'color:' + TOOR[t][1], html: U.svg(TOOR[t][0]) }), h('span', h('b', (LT().tooraine[t] || {}).n || t), KUST[t])))]) : el; };
    const naitaPea = (on, kus) => U.tyhjenda(pea).append(...[on ? h('button.koht', { 'aria-label': 'Look at the item', onclick: L.klops(() => L.naitaEset(ese, [])) }, U.eseEl(ese)) : h('div.koht.tyhi', { html: U.svg('haamer') }),
      h('div.jutt', on ? [h('h3', { style: 'color:' + U.varv(ese) }, U.esenimi(ese)), h('p', (L.lai && kaksPoolt() ? L.liiginimi(ese) : L.liiginimi(ese).split(' · ')[0]) + ', level ' + ese.t + (L.W < 360 ? '' : ' · ' + { seljas: 'worn by you', kott: 'in the bag', ait: 'in the stash' }[kus]))] : [h('h3', 'Choose an item'), h('p', 'Something you wear or have in the bag.')]), !L.lai && rohtsalt ? null : h('div.varu', varud()),
      !on && !L.lai ? null : L.lai ? L.nupp('', () => { juhend = !juhend; uuendaKoik(); }, { klass: 'tr-abi vaikne' + (juhend ? ' all' : ''), silt: 'What does what?' }) : L.nupp('Other item', () => { if (pooleli()) return; avatud = null; puhas(); ese = null; L.valitud = null; uuendaKoik(); }, { klass: 'vaikne muu' })].filter(Boolean));
    const uuenda = () => {
      const on = kohal(), K = m.K, kus = on ? LT().asukoht(P, K, ese).kus : '', kaks = on && kaksPoolt(); if (V && V.N) V.N.margi(on && kus === 'seljas' ? Object.keys(K.varustus).filter(p => K.varustus[p] === ese) : null);
      pea.classList.toggle('napp', !L.lai || !kaksPoolt()); naitaPea(on, kus); const a = pea.querySelector('.tr-abi'); if (a) { a.append('?'); a.setAttribute('aria-pressed', String(juhend)); a.style.visibility = on ? '' : 'hidden'; } const ylal = V.F.pais.querySelector('.tr-toor'); if (ylal) ylal.remove(); if (!L.lai && rohtsalt) V.F.pais.insertBefore(varud(), V.F.pais.querySelector('.tr-raha')); abi.hidden = on && !juhend; loend.hidden = !abi.hidden || (!kaks && !!avatud); leht.hidden = !abi.hidden || (!kaks && !avatud); laud.classList.toggle('kaks', kaks && abi.hidden);
      if (!abi.hidden) { if (!abi.firstChild) naitaAbi(); hajuAbi(); return; } if (!loend.hidden) { naitaLoend(); haju(); } if (!leht.hidden) naitaTood();
    };
    /* telefonis on pärast eseme valimist koti asemel tööd: ruudustik läheb peitu ja koha osa saab kogu akna, kantavate rida jääb alla (stiil .sepipeit) */
    const paiguta = (el, w, hh, kahes) => {
      if (!laud.isConnected) el.append(laud); laius = w; rohtsalt = kahes; const keha = el.parentElement, all = el.nextElementSibling; keha.classList.toggle('sepipeit', !L.lai && kohal()); if (all) { laud.style.setProperty('--rida', all.offsetHeight + 8 + 'px'); laud.style.setProperty('--vasak', all.offsetWidth + 'px'); }
    };
    /* arvutis saab sepa pool vähemalt nii palju, et tööde loend ja töö leht mahuvad kõrvuti; kitsas aknas on kott suurem ja vasakul üks veerg */
    const vahim = () => { const W = Math.min(1240, L.W - 40) - 54; return !L.lai ? 270 : W >= 1052 ? Math.min(690, W - 432) : 390; };
    V = L.kottvaade(O, { nimi: L.W < 400 ? 'Smithy' : 'Laas’s smithy', get vahim() { return vahim(); }, uMax: 48, seljas: { klops: e => vali(e) }, kott: { klops: vali, parem: vali, valja: null, vordlus: 0, hover() {} }, yla: paiguta, uuenda, riba: () => [L.korrastaNupp(L.lai)], jalus: [['Click', 'choose an item or a job'], ['Esc', 'close']] });
    O.klahv = e => { if (e.key !== 'Escape' || L.lai || !ese) return false; tagasi(); return true; };
    const f0 = O.valmis; O.valmis = () => { f0(); if (!ese) return; vali(ese); if (O.andmed.too && !valikud) { puhas(); avatud = O.andmed.too; uuendaKoik(); } }; const vanaT = L.eseTeod; L.eseTeod = e => vali(e); O.tyhista.push(() => { L.eseTeod = vanaT; }); return V.F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
