/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-nupud.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: oskused nuppudel. Mis oskus on millisel nupul, hoiab kangelane (R.reeglid.nupul ja nupule): 0–5 on klahvid 1–6 ja telefoni kaar, 6 parem hiirenupp, 7 telefoni suur nupp.
     L.nupurida(o)          oskuste akna rida hiirega mängijale: 1–6 ja parem hiirenupp
     L.oskValik(i, el)      kiirvalik mänguvaate riba kohal: klõps paremal hiirenupul või paremklõps ükskõik millisel oskusnupul
     L.nupukaart(o)         telefoni ja tahvli vaade: õpitud oskused ja täpselt sama kaar mis mängus
   Igal pool sama reegel: lohista oskus nupule või nupult nupule; või vali oskus ja siis nupp. Nupult eemale lohistatud oskus läheb nupult maha. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const PAREM = 6, SUUR = 7, piira = (v, a, b) => (v < a ? a : v > b ? b : v);
/* hiir, mille parem nupp on täis */
Object.assign(U.IK, { paremnupp: 'M12 1.800a6.500 6.500 0 0 0-6.500 6.500v7.400a6.500 6.500 0 0 0 13 0V8.300A6.500 6.500 0 0 0 12 1.800zM11 3.900V10.200H7.300V8.300C7.300 6.100 8.900 4.300 11 3.900zM7.300 12h9.400v3.700a4.700 4.700 0 0 1-9.400 0z' });

U.osad.nupud = L => {
  const h = U.h, m = L.m, nupul = i => R.reeglid.nupul(m.K, i), siin = () => (L.puude ? [0, 1, 2, 3, 4, 5, SUUR] : [0, 1, 2, 3, 4, 5, PAREM]);
  const voib = L.oskNupuks = id => !!id && m.K.osk[id] >= 1 && !R.oskused[id].passiivne, nimi = i => (i === PAREM ? 'Right mouse button' : i === SUUR ? 'Big button' : 'Button ' + (i + 1));
  /* selle seadme nupud, millel oskus on */
  const kus = L.oskKus = id => siin().filter(i => nupul(i) === id);
  /* õpitud oskused, mida saab nupule panna, samas järjekorras mis oskuste puus */
  const opitud = () => Object.keys(R.harud).filter(q => R.harud[q].klass === m.K.klass).flatMap(q => Object.keys(R.oskused).filter(i => R.oskused[i].haru === q && voib(i)).sort((a, b) => R.oskused[a].rida - R.oskused[b].rida));
  const pane = (i, id, kust) => { if (!R.reeglid.nupule(m.K, i, id, kust)) { L.heli('ei'); return false; } L.heli('klops'); L.muutus(); return true; };
  /* oskus puust või nimekirjast nupule; kui ta on juba mõnel nupul, vahetab ta sealt */
  const vali = L.oskNupule = (i, id) => { if (!voib(id)) { L.heli('ei'); return false; } if (nupul(i) === id) return true; const k = kus(id); return pane(i, id, k.length ? k[0] : -1); };

  /* ---------- Lohistamine ----------
     kust: nupu number või −1 (puu, nimekiri). o: { sihid() → nupud lehel (igal data-i), valmis(i) pärast muutust, algus() } */
  let veos = null;
  const haara = L.oskHaara = (ev, id, kust, o) => {
    if (veos || ev.button || !ev.isPrimary || !voib(id)) return; const el = ev.currentTarget, pid = ev.pointerId, hiir = ev.pointerType === 'mouse', [x0, y0] = L.px(ev), S = [['pointermove', v => liigu(v)], ['pointerup', v => lahti(v)], ['pointercancel', v => lahti(v)], ['blur', e => { if (e.target === window) lahti(null); }]];      /* nupuvajutus vahetab ka fookust: loeb ainult terve akna oma */ let pilt = null, siht = null, maha = false;
    const liigu = v => {
      if (v.pointerId !== pid) return; const [x, y] = L.px(v);
      if (!pilt) { if (Math.hypot(x - x0, y - y0) < (hiir ? 5 : 9)) return; pilt = h('div.tr-oskveos', U.oskusEl(id)); L.kiht.kaardid.append(pilt); el.classList.add('veab'); L.juur.classList.add('oskveos'); L.heli('klops'); }
      const yy = y - (hiir ? 0 : 30); let bd = 20, uus = null, lahim = 1e9;      // sõrm kataks pildi: telefonis on see sõrmest veidi kõrgemal
      for (const e of o.sihid()) { const r = L.rk(e), d = Math.hypot(x - (r.left + r.right) / 2, yy - (r.top + r.bottom) / 2) - r.width / 2; lahim = Math.min(lahim, d); if (d < bd) { bd = d; uus = e; } }
      if (uus !== siht) { if (siht) siht.classList.remove('siht'); siht = uus; if (siht) siht.classList.add('siht'); } maha = kust >= 0 && lahim > 46; pilt.classList.toggle('maha', maha); pilt.style.transform = 'translate(' + x + 'px,' + yy + 'px)';
    };
    const lahti = v => {
      if (v && v.pointerId !== pid) return; for (const [n, f] of S) window.removeEventListener(n, f, true); veos = null; if (!pilt) return; pilt.remove(); el.classList.remove('veab'); L.juur.classList.remove('oskveos'); if (siht) siht.classList.remove('siht'); L.lukusta(170); if (!v || v.type !== 'pointerup') return;
      if (siht) { const i = +siht.dataset.i; if (nupul(i) === id ? kust !== i && kust >= 0 && kust < 6 && i < 6 : true) { if (pane(i, id, kust >= 0 ? kust : kus(id).length ? kus(id)[0] : -1)) o.valmis(i); } } else if (maha && pane(kust, null)) o.valmis(-1);
    };
    veos = lahti; for (const [n, f] of S) window.addEventListener(n, f, true);
  };
  const katki = L.oskKatki = () => { if (veos) veos(null); }; L.lahti.push(katki);

  /* ---------- Rida oskuste aknas (hiirega) ---------- o: { vali() → valitud oskus, valmis() pärast muutust, naita(id) } */
  L.nupurida = o => {
    const el = h('div.tr-pesad6'), S = { sihid: () => [...el.children], valmis: o.valmis };
    const uuenda = () => {
      const on = o.vali(); U.tyhjenda(el).append(...siin().map(i => {
        const id = nupul(i), n = id ? R.oskused[id].n : '', b = h('button', { klass: (id && id === on ? 'on ' : '') + (i === PAREM ? 'parem ' : '') + (id ? '' : 'tyhi'), 'data-i': i, title: nimi(i) + (n ? ': ' + n : ''), 'aria-label': nimi(i) + (n ? ': ' + n : ': empty'), onclick: L.klops(() => { if (voib(on)) { if (id !== on && vali(i, on)) o.valmis(i); } else if (id) o.naita(id); }) }, h('div.in', id ? U.oskusEl(id) : null), h('i', i === PAREM ? U.ik('paremnupp') : i + 1));
        if (id) b.addEventListener('pointerdown', ev => haara(ev, id, i, S)); return b; }));
    };
    return { el, uuenda, haara: (ev, id) => haara(ev, id, -1, S) };
  };

  /* õpitud oskus valiku nimekirjas: pilt, nimi ja hiirega mängijal nupud, millel ta on */
  const kirje = (id, on, tegu) => h('button.tr-oskvali', { 'data-id': id, 'aria-pressed': String(!!on), onclick: L.klops(tegu) }, h('div.pilt', h('div.in', U.oskusEl(id)), L.puude || !kus(id).length ? null : h('i.nr', kus(id).map(i => (i === PAREM ? U.ik('paremnupp') : h('span', i + 1))))), h('span', R.oskused[id].n));

  /* ---------- Kiirvalik mänguvaates ---------- */
  let valikKinni = null; L.on('minusurm', () => { if (valikKinni) valikKinni(); });
  L.oskValik = (i, el) => {
    if (L.puude || L.avatud || !m.K || !m.S || m.S.me.surnud) return; const ids = opitud(); if (!ids.length) { L.heli('ei'); L.teade('Learn a skill first.', { liik: 'ei' }); return; }
    L.vabasta(); L.heli('klops'); const r = L.rk(el), kast = h('div.tr-oskvalik', { role: 'dialog', 'aria-label': nimi(i), tabindex: '-1' }, h('h4', i === PAREM ? U.ik('paremnupp') : null, nimi(i)), h('div.read', ids.map(id => kirje(id, nupul(i) === id, () => { vali(i, id); kinni(); }))));
    const kinni = valikKinni = L.kaardile(kast, { kerge: 1 });      // kerge: aken (K, I, M …) paneb valiku kinni
    kast.style.left = Math.round(piira((r.left + r.right) / 2 - kast.offsetWidth / 2, 10, L.W - kast.offsetWidth - 10)) + 'px'; kast.style.bottom = Math.round(L.H - r.top + 14) + 'px'; try { kast.focus({ preventScroll: true }); } catch (e) { /* ei sega */ }
  };

  /* ---------- Telefoni vaade: õpitud oskused ja sama kaar mis mängus ----------
     o: { algne: oskus, mis on kohe valitud, tagasi() } */
  const kaarePilt = L.kaarePilt = id => {
    const G = L.kaar(), vas = !!L.seade('vasakukaeline'), w = G.cx + G.R2 + G.B / 2 + 4, hh = G.cy + G.R2 + G.B / 2 + 4, k = id ? kus(id) : [], ring = (q, r, i) => '<circle cx="' + (vas ? q[0] : w - q[0]).toFixed(1) + '" cy="' + (hh - q[1]).toFixed(1) + '" r="' + (r - 5) + '" class="' + (k.includes(i) ? 'on' : i >= 0 && (i === SUUR || nupul(i)) ? 'tais' : '') + '"/>';
    return '<svg class="tr-kaarepilt" viewBox="0 0 ' + w.toFixed(0) + ' ' + hh.toFixed(0) + '" aria-hidden="true">' + ring([G.cx, G.cy], G.A / 2, SUUR) + G.kohad.map((q, i) => ring(q, G.B / 2, i)).join('') + '</svg>';
  };
  L.nupukaart = o => {
    const el = h('div.tr-paigutus'), S = { sihid: () => [...el.querySelectorAll('.kaar [data-i]')], valmis: i => { valik = null; joonista(i); } }; let valik = o.algne ? { id: o.algne, kust: -1 } : null;
    const vajuta = i => { const v = valik, id = nupul(i); if (!v) { if (!id) { L.heli('ei'); return; } L.heli('klops'); valik = { id, kust: i }; joonista(); return; } if (v.kust === i) { L.heli('klops'); valik = null; joonista(); return; } if (v.kust < 0 ? vali(i, v.id) : pane(i, v.id, v.kust)) S.valmis(i); };
    const joonista = uus => {
      const G = L.kaar(), vas = !!L.seade('vasakukaeline'), A = L.A(), koht = (q, d) => '--d:' + d + 'px;' + (vas ? 'left:' : 'right:') + (q[0] - d / 2).toFixed(1) + 'px;bottom:' + (q[1] - d / 2).toFixed(1) + 'px';
      const nupp = (i, q, d) => { const id = nupul(i), b = h('button.tr-osk', { klass: (i === SUUR ? 'rynne ' + (id ? 'oskusega ' : '') : id ? '' : 'vaba ') + (uus === i ? 'valmis' : ''), 'data-i': i, style: koht(q, d), 'aria-label': nimi(i) + ': ' + (id ? R.oskused[id].n : i === SUUR ? 'strike' : 'tühi'), 'aria-pressed': String(!!valik && valik.kust === i), onclick: L.klops(() => vajuta(i)) }, h('div.tr-pilt', id ? U.oskusEl(id) : i === SUUR ? U.ik(U.RELVAIK[A && A.relv] || 'rusikas') : null), h('div.tr-rong')); if (id) b.addEventListener('pointerdown', ev => haara(ev, id, i, S)); return b; };
      const ids = opitud(), read = h('div.list.tr-kerib', ids.map(id => { const b = kirje(id, valik && valik.id === id && valik.kust < 0, () => { L.heli('klops'); valik = valik && valik.kust < 0 && valik.id === id ? null : { id, kust: -1 }; joonista(); }); b.classList.toggle('nupul', kus(id).length > 0); b.addEventListener('pointerdown', ev => haara(ev, id, -1, S)); return b; }));
      const suur = nupul(SUUR), info = valik ? [h('h3', R.oskused[valik.id].n), h('p', 'Choose a button.'), valik.kust >= 0 ? L.nupp('Take off the button', () => { if (pane(valik.kust, null)) S.valmis(-1); }, { klass: 'vaikne', heli: null }) : null] : [h('p', suur ? 'When the skill is not ready, the big button makes a normal strike.' : 'The big button is a normal strike. You can put a skill there too.')];
      const kerib = el.querySelector('.list'), sc = kerib ? kerib.scrollTop : 0; el.classList.toggle('valitud', !!valik); el.classList.toggle('vasak', vas);
      U.tyhjenda(el).append(h('p.juhis', ids.length ? 'Drag a skill to a button. Or tap: first the skill, then the button.' : 'Learn a skill first.'), read, h('div.info', ...info.filter(Boolean), L.nupp('Done', o.tagasi, { pea: 1, klass: 'tr-valmis' })),
        h('div.kaar', { style: 'width:' + Math.ceil(G.cx + G.R2 + G.B / 2) + 'px;height:' + Math.ceil(G.cy + G.R2 + G.B / 2) + 'px' }, nupp(SUUR, [G.cx, G.cy], G.A), G.kohad.map((q, i) => nupp(i, q, G.B)), h('div.tr-osk.poige', { style: koht(G.poige, G.B), 'aria-hidden': 'true' }, h('div.tr-pilt', U.ik('poige')), h('div.tr-rong')))); for (const k of L.pysti && L.H < 610 ? ['pisi'] : ['', 'tihe', 'pisi']) { el.classList.remove('tihe', 'pisi'); if (k) el.classList.add(k); if (read.scrollHeight <= read.clientHeight + 1) break; } read.classList.toggle('keriks', read.scrollHeight > read.clientHeight + 1); read.scrollTop = sc;      /* kõik oskused peavad olema korraga näha: pikkade nimedega (inglise keel, suur tekst) väiksemad pildid või ainult pildid. Kui ikka ei mahu, jääb sõrm kerimisele ja oskuse saab nupule koputades */
    };
    return { el, uuenda: () => joonista() };      // pane el lehele ja siis uuenda(): nimekiri mõõdab, kas ta mahub
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
