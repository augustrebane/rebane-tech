'use strict';
/* AJUTINE: ühe kangelase toomine kontole lingiga /taevaraud/#too=<võti>. Eemalda koos failiga pakk.bin, kui omanik kinnitab, et kangelane on kontol.
   Pakk on krüptitud (AES-GCM: 12 baiti iv, siis andmed), võti on ainult lingis. Liitmine käib mängu enda konto.js reeglite järgi: teised kangelased jäävad alles
   ja sama kangelase uuemat seisu vana üle ei kirjuta. Lõpus loeb leht kontolt üle, kas kangelane on seal. */
(async () => {
  const voti = (/^#too=([\w-]{22})$/.exec(location.hash) || [])[1]; if (!voti || !window.Konto || !Konto.sees) return;
  const oota = ms => new Promise(r => setTimeout(r, ms)), mang = () => { const g = Arcade._dbg().inst; return g ? g.peek().mang : null; };
  const kuni = async (f, ms) => { for (const t = Date.now(); Date.now() - t < ms; await oota(200)) { const v = await f(); if (v) return v; } return null; };
  const avalehel = () => { const m = mang(); return m && m.olek === 'avaleht' && m.L && !m.L.kaardid.length ? m : null; };
  const baidid = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let kinni = null; const kaart = (pealk, tekst, nupud) => { if (kinni) kinni(); const L = mang().L, h = RPG.liides.h; kinni = L.kaardile(h('div.tr-leht2.tr-tookaart', h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', pealk), h('p.tr-tekst', { style: 'overflow-wrap:anywhere' }, tekst))), h('div.tr-nupud', nupud.map(([t, f, pea]) => L.nupp(t, () => { kinni(); kinni = null; if (f) f(); }, { pea, kindel: 1 })))), { kindel: 1 }); };

  await kuni(avalehel, 60000); await kuni(() => Konto.valmis || Konto.viga, 30000); let C = null;
  try {
    const p = new Uint8Array(await (await fetch('konto/pakk.bin')).arrayBuffer()), k = await crypto.subtle.importKey('raw', baidid(voti), 'AES-GCM', false, ['decrypt']);
    const x = await RPG.konto.lahti(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, k, p.slice(12))))), q = RPG.konto.loe(x, RPG.mang.loeProfiil); if (q.viga) throw new Error(q.viga); C = q.C;
  } catch (e) { console.warn('Toomine', e); kaart('Link ei tööta', 'Kangelast ei saanud avada. Kontrolli, et link on terve, ja ava see uuesti.', [['Sulge']]); return; }
  if (!Konto.valmis) { kaart('Kontod ei avanenud', 'Kontrolli internetiühendust ja lae leht uuesti.', [['Lae uuesti', () => location.reload(), 1]]); return; }
  const kes = C.P.kangelased[0], nimi = kes.nimi || 'Kangelane', meil = () => Konto.kasutaja.epost || 'Google’i konto';

  /* Kontol olev seis otse serverist: kas see kangelane on seal? */
  const kontol = async () => { try { const db = await window.claude.use('db'), s = await db.doc('data/users/x/' + RPG.konto.DOK).get(); if (!s.exists) return null; const q = RPG.konto.loe(await RPG.konto.lahti(s.data()), RPG.mang.loeProfiil); return q.C && q.C.P.kangelased.find(k => k.id === kes.id); } catch (e) { console.warn('Toomine', e); return null; } };
  async function too() {
    const m = mang(); await kuni(() => mang().konto.olek !== 'otsin', 15000);
    Arcade.uuesti(disk => { const T = RPG.konto, loe = RPG.mang.loeProfiil, P = loe(disk.load()); T.tembelda(P, null); disk.save(T.profiiliks(P, T.liida(P, C, {}), C, loe)); });
    const k = await kuni(kontol, 40000); await kuni(avalehel, 15000);
    if (k) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* ei sega */ } kaart(nimi + ' on sinu kontol', 'Tase ' + k.tase + '. Konto: ' + meil() + '. Logi selle kontoga sisse ka teises seadmes ja leiad ta sealt.', [['Selge', null, 1]]); }
    else kaart(nimi + ' ei jõudnud kontole', 'Konto olek: ' + ((mang() || m).konto.olek) + '. Tee sellest pilt ja proovi uuesti.', [['Sulge'], ['Proovi uuesti', too, 1]]);
  }
  const kysi = async () => {
    await kuni(avalehel, 60000);
    if (Konto.kasutaja) { kaart('Too ' + nimi + ' oma kontole', 'Konto: ' + meil() + '. Teised kangelased jäävad alles.', [['Sulge'], ['Too ' + nimi, too, 1]]); return; }
    kaart('Too ' + nimi + ' oma kontole', 'Logi kõigepealt sisse kontoga, kuhu ' + nimi + ' läheb.', [['Sulge'], ['Logi sisse', async () => { await kuni(() => !mang().L.lukus(), 3000); /* mäng ei võta klõpsu kohe pärast eelmist */ document.querySelector('.tr-kontonupp').click(); if (await kuni(() => Konto.kasutaja, 900000)) kysi(); }, 1]]);
  };
  kysi();
})();
