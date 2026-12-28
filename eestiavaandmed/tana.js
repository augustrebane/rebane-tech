// Avaandmete avaleht: „Täna sinu kodus" – elektri hind, virmalised ja päike valitud kohas. Arvutused tulevad elektri ja virmaliste lehe failidest
const TANA_EN = document.documentElement.lang === 'en', koodid = {};
/** Laeb koodifaili üks kord. Tõlgitud failidel on inglise lehel oma variant. */
const laeKood = (tee, tolgitud) => koodid[tee] ??= new Promise((ok, ei) => document.head.append(Object.assign(document.createElement('script'), { src: tee + (tolgitud && TANA_EN ? '.en.js' : '.js'), onload: ok, onerror: () => { delete koodid[tee]; ei(Error(tee)); } })));
const laeKaardiabi = () => laeKood('yhis/kaart', true);
const Tana = (() => {
  let koht = null, nr = 0, tehtud = 0, viimane = null;
  const NOOL = (d, t, kl = '') => `<span class="tase ${kl}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>${t}</span>`, LINNUKE = 'M3 8.5 6.5 12 13 4.5', RIST = 'M4 4l8 8M12 4l-8 8', KRIIPS = 'M3 8h10';
  const sea = (id, suur, all, margis = '') => { const e = $(id); e.querySelector('b').innerHTML = suur; e.querySelector('p').innerHTML = margis + `<span>${all}</span>`; e.classList.remove('ootab'); };
  const viga = (id, all) => sea(id, '–', all);

  async function elekter(n) {
    try {
      const [a] = await Promise.all([(location.hostname === 'rebane.tech' ? hangi(VARSKE + 'elekter.json', 5000) : Promise.reject()).catch(() => hangi('andmed/elekter.json')), laeKood('elekter/hind', true)]); if (n !== nr) return;
      const P = Hind.read(a.read), r = Hind.praegune(P), s = v => Hind.arv(v / 10 * Hind.KM), o = Hind.ajad(P, 2); if (!r) return viga('t-elekter', 'Praegust hinda ei ole.');
      const [t, nool] = Hind.tase(r[1], Hind.tavaline(a.read)); sea('t-elekter', `${s(r[1])} <small>senti</small>`, o ? `Odavaimad kaks tundi: ${Hind.aeg(o.hea).toLocaleLowerCase('et')}, siis ${s(o.hea.h)} senti.` : 'Homsed hinnad tulevad pärastlõunal.', NOOL(nool, t));
    } catch (e) { console.warn(e.message); if (n === nr) viga('t-elekter', 'Hindu ei saanud praegu laadida.'); }
  }
  /** Päikese tõus ja loojang ümber keskpäeva `t`: serv on silmapiiril (−0,833°). */
  const paevOn = (t, la, lo) => { const a = pimeAeg(t - 864e5, la, lo, -.833), b = pimeAeg(t, la, lo, -.833); return a && b ? { tous: a.lopp, loojang: b.algus, pikkus: b.algus - a.lopp } : null; };
  function paikene(la, lo) {
    const aeg = new Intl.DateTimeFormat('et-EE', { timeZone: AJAVOOND, hour: '2-digit', minute: '2-digit' }), nyyd = Date.now(), [h, mi] = osad(nyyd), louna = nyyd - (h * 60 + mi - 780) * 6e4, A = paevOn(louna, la, lo), B = paevOn(louna + 864e5, la, lo); if (!A || !B) return viga('t-paike', 'Päikese aega ei saanud arvutada.');
    const d = Math.round((B.pikkus - A.pikkus) / 6e4), k = Math.round(A.pikkus / 6e4), mitu = Math.abs(d), pikk = `Päev on ${Math.floor(k / 60)} h ${k % 60} min pikk, homme ${d ? `${mitu}\u00a0${mitu === 1 ? 'minut' : 'minutit'} ${d > 0 ? 'pikem' : 'lühem'}` : 'sama pikk'}.`;
    // esimene ja viimane terve minut, mil päike on üleval, nagu päikese lehel
    const [t, sona] = nyyd < A.tous ? [A.tous, 'Päike tõuseb'] : nyyd < A.loojang ? [A.loojang, 'Päike loojub'] : [B.tous, 'Päike tõuseb homme']; sea('t-paike', aeg.format((sona === 'Päike loojub' ? Math.floor : Math.ceil)(t / 6e4) * 6e4), pikk, NOOL(sona === 'Päike loojub' ? 'M8 3v10M3.5 8.5 8 13l4.5-4.5' : 'M8 13V3M3.5 7.5 8 3l4.5 4.5', sona));
  }
  async function taevas(n, k) {
    try { await laeKaardiabi(); await Promise.all([laeKood('yhis/maastik'), laeKood('oo/taevas', true), laeKood('virmalised/mudel')]); await laeKood('virmalised/ood'); } catch (e) { console.warn(e.message); if (n === nr) for (const id of ['t-paike', 't-virmalised']) viga(id, 'Andmeid ei saanud praegu laadida.'); return; }
    if (n !== nr) return; const [lo, la] = k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y); paikene(la, lo);
    const D = pimeAeg(Date.now(), la, lo, -9); // NOAA suur fail kehtib ainult praeguse tunni kohta, päeval ei ole seda vaja
    const [, W] = await Promise.all([laeRiba(!!D && D.algus - Date.now() < 2 * TUND), pilved([[la, lo]]).catch(e => (console.warn(e.message), null))]); if (n !== nr) return;
    if (!OVAAL && !KP) return viga('t-virmalised', 'NOAA praegu ei vasta.'); const o = ooded(lo, la, W, 1)[0]; if (!o.teada) return viga('t-virmalised', 'Selle öö ennustust veel ei ole.');
    const a = taistund(o.alg), b = taistund(o.lpp), millal = o.lpp > o.alg ? `kell ${a}–${b}` : `kell ${a} paiku`, all = !o.v ? { valge: 'Öö on liiga valge.', nork: 'Virmalised jäävad liiga kaugele põhja.', pilves: 'Taevas on pilves.' }[o.miks] : W ? `Parim aeg on ${millal}.` : `Kui taevas on selge, on parim aeg ${millal}.`;
    sea('t-virmalised', ['Ei näe', 'Võib-olla', 'Jah, näeb'][o.v], all, NOOL([RIST, KRIIPS, LINNUKE][o.v], 'Täna öösel', ['ei', 'voib', 'jah'][o.v]));
  }
  /** Näitab osa siis, kui koht on valitud. `oma`: kas see on inimese enda aadress või mujalt valitud koht. */
  function naita(k, oma) {
    const e = $('tana'); e.hidden = !k; viimane = k && [k, oma]; if (!k) { koht = null; nr++; return; } $('r-tana').textContent = oma ? 'Täna sinu kodus' : 'Täna selles kohas'; $('t-paev').textContent = new Date().toLocaleDateString('et-EE', { timeZone: 'Europe/Tallinn', weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
    const v = k.x + '|' + k.y; const veerand = Math.floor(Date.now() / 9e5); if (v === koht && veerand === tehtud) return; // elektri hind muutub iga veerandtunni järel
     const n = ++nr; if (v !== koht) for (const x of e.querySelectorAll('.tanased a')) { x.classList.add('ootab'); x.querySelector('b').textContent = '…'; x.querySelector('p').innerHTML = '<span>Küsin andmeid …</span>'; }
    koht = v; tehtud = veerand; elekter(n); taevas(n, k);
  }
  /** Vaatab andmed üle, kui inimene tuleb lehele tagasi või leht on kaua lahti. */
  const uuenda = () => { if (viimane && !document.hidden) naita(...viimane); };
  document.addEventListener('visibilitychange', uuenda); setInterval(uuenda, 6e4);
  return { naita };
})();
