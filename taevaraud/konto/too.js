'use strict';
/* Kangelase toomine failist: aadress /taevaraud/#too avab mängu avalehel kaardi, kust saab valida faili.
   Fail on sama kujuga nagu mängu konto dokument ({ v, m, n, j | z, … }). Liitmine käib mängu enda konto.js reeglite järgi: olemasolevad kangelased jäävad alles
   ja sama faili teist korda tuues midagi ei kordu. Fail ei lahku seadmest. */
(() => {
  const mang = () => { const g = Arcade._dbg().inst; return g ? g.peek().mang : null; };
  const koputa = () => { try { history.replaceState(null, '', location.pathname); } catch (e) { /* ei sega */ } };

  /* valik: null või 'siin' | 'seal', kui sama kangelane on mõlemas kohas eraldi edasi läinud. Tagastab { profiil, lahku, toodud } */
  function liida(disk, C, valik) {
    const T = RPG.konto, loe = RPG.mang.loeProfiil, P = loe(disk.load()); T.tembelda(P, null);
    const v = {}; if (valik) for (const K of C.P.kangelased) v[K.id] = valik; const r = T.liida(P, C, v); return { profiil: T.profiiliks(P, r, C, loe), lahku: r.lahku, toodud: r.voetud.length };
  }
  async function loe(fail) {
    if (fail.size > 1e6) throw new Error('suur'); const dok = JSON.parse(await fail.text()), x = await RPG.konto.lahti(dok), q = RPG.konto.loe(x, RPG.mang.loeProfiil); if (q.viga) throw new Error(q.viga); if (!q.C.P.kangelased.length) throw new Error('tyhi'); return q.C;
  }
  function kaart() {
    const m = mang(), L = m.L, h = RPG.liides.h, t = h('p.teade', { role: 'status', style: 'color:#ffb09c' }), sis = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    const pane = (C, valik) => { Arcade.uuesti(disk => disk.save(liida(disk, C, valik).profiil)); };
    sis.addEventListener('change', async () => {
      const f = sis.files[0]; sis.value = ''; if (!f) return; t.textContent = '';
      try {
        const C = await loe(f), r = liida(Arcade._dbg().env.disk, C, null), nimed = C.P.kangelased.map(K => (K.nimi || '———') + ' (tase ' + K.tase + ')').join(', ');
        if (r.lahku.length) { L.kysi('Kumb jääb alles?', 'See kangelane on siin juba olemas ja on eraldi edasi läinud. Failis: ' + nimed + '. Kui võtad failist, kaob siinne seis.', 'Võta failist', () => pane(C, 'seal'), { ei: 'Jäta siinne', oht: 1 }); return; }
        if (!r.toodud) { t.textContent = 'See kangelane on siin juba olemas ja sama värske või värskem.'; return; } pane(C, null);
      } catch (e) { console.warn('Toomine', e); t.textContent = e.message === 'uuem' ? 'Fail on uuemast mängust. Lae leht uuesti.' : 'Seda faili ei saanud lugeda. Vali fail, mille nimi on taevaraud-kangelane.json.'; }
    });
    const kinni = L.kaardile(h('div.tr-leht2', h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', 'Too kangelane'), h('p.tr-tekst', 'Vali fail, kuhu kangelane on salvestatud. Siin juba olevad kangelased jäävad alles.'), t, sis)), h('div.tr-nupud', L.nupp('Sulge', () => kinni(), {}), L.nupp('Vali fail', () => sis.click(), { pea: 1 }))), { kindel: 1 });
  }
  function vaata() {
    if (location.hash !== '#too') return; const n = setInterval(() => { const m = mang(); if (!m || m.olek === 'laeb') return; clearInterval(n); if (m.olek !== 'avaleht' || location.hash !== '#too') return; koputa(); kaart(); }, 200);
  }
  addEventListener('hashchange', vaata); vaata();
})();
