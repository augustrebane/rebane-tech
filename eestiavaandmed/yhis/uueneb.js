// Uuenemise märk lehe päises (nupp #uueneb, selle kirjutab menyy.py tabelist tooriistad/avaandmed/uuenemine.py): kas ja kui tihti leht uueneb.
// Ring täitub järgmise uuenduseni. Vajutades avaneb leht, kus on viimane ja järgmine kord. Ajad on failist seis.json (tooriistad/avaandmed/uuenda.py) ja samast ajakavast, mille järgi andmeid küsitakse.
// Lehtedel laeb selle alus.js. Valimiste lehtedel kirjutab nupu teksti yhis/otse.js.
(() => {
  const nupp = document.getElementById('uueneb'); if (!nupp) return;
  const EN = document.documentElement.lang === 'en', { kui, osa, leht } = nupp.dataset, TUND = 36e5, PAEV = 24 * TUND, avati = Date.now();
  const samm = kui === 'iga_tund' ? 'iga_tund' : ['paev', 'borss'].includes(kui) ? 'paev' : 'nadal', PIIR = { iga_tund: 2.5 * TUND, paev: 36 * TUND, nadal: 8.5 * PAEV };
  let viimane = 0, kysitud = !osa, dialoog;
  /** Järgmine kord pärast hetke t: iga tund, iga päev kell 3 (elektri hind kell 12) või esmaspäeval kell 3 maailmaaja järgi, nagu uuenda.py. */
  const jargmine = t => {
    if (samm === 'iga_tund') return t + TUND;
    const d = new Date(t); d.setUTCHours(kui === 'borss' ? 12 : 3, 0, 0, 0); while (+d <= t || samm === 'nadal' && d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1); return +d;
  };
  const paevake = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }), vahe = t => Math.round((Date.parse(paevake(t)) - Date.parse(paevake(Date.now()))) / PAEV);
  const kell = t => { const [a, b] = new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return EN ? `${a}:${b}` : `${+a}.${b}`; };
  const pikk = t => { const o = { timeZone: 'Europe/Tallinn' }, d = new Date(t); return EN ? 'on ' + d.toLocaleDateString('en-GB', { ...o, weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') : `${d.toLocaleDateString('et-EE', { ...o, weekday: 'long' }).replace(/reede$/, 'reedel').replace(/päev$/, 'päeval')}, ${d.toLocaleDateString('et-EE', { ...o, day: 'numeric', month: 'long' }).replace(/$/, 'l').replace(/(r|t|s)l$/, '$1il')}`; };
  const paev = t => ({ [-1]: 'eile', 0: 'täna', 1: 'homme' })[vahe(t)] || pikk(t);
  const hilineb = () => !!viimane && Date.now() - viimane > PIIR[samm];
  const kaibOtse = () => leht && typeof Otse === 'object' && Otse.kaib();

  /** Viimane ja järgmine kord sõnades ning see, kui suur osa vahest on möödas. */
  function ajad() {
    const nyyd = Date.now();
    if (kui === 'pidev' || kui === 'avades') return { v: `täna kell ${kell(kui === 'pidev' ? nyyd : avati)}`, j: kui === 'pidev' ? 'poole minuti pärast' : 'kui avad lehe uuesti', p: 1 };
    if (kui === 'arvutus') { const [h, m] = new Date(nyyd).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return { v: 'täna', j: 'homme', p: (h * 60 + +m) / 1440 }; }
    if (!osa) return null;
    const t = leht && typeof Otse === 'object' && Date.parse(Otse.andmed()?.kontrollitud) || viimane;
    if (kaibOtse()) return t ? { v: `${paev(t)} kell ${kell(t)}`, j: 'mõne minuti pärast', p: .5 } : null;
    const j = jargmine(t || nyyd), p = t ? Math.min(1, (nyyd - t) / (j - t)) : 0, tuli = j <= nyyd;
    return { v: t ? `${paev(t)}${vahe(t) >= -1 ? ` kell ${kell(t)}` : ''}` : '', j: tuli ? 'varsti' : samm === 'iga_tund' ? `umbes kell ${kell(j)}` : kui === 'borss' ? `${paev(j)} pärast kella ${kell(j).split(/[.:]/)[0]}` : samm === 'paev' ? `${paev(j)} hommikul` : paev(j), p };
  }
  const SELETUS = {
    pidev: 'Kui leht on lahti, küsib see uusi andmeid iga poole minuti järel.', avades: 'Küsime andmed allikast siis, kui sa lehe avad.', arvutus: 'Leht arvutab kõik iga päeva jaoks uuesti.',
    iga_tund: 'Küsime allikast uusi andmeid iga tund.', paev: 'Küsime allikast uusi andmeid iga päev.', borss: 'Homsed hinnad tulevad elektribörsilt iga päev pärast lõunat.', nadal: 'Küsime allikast uusi andmeid igal esmaspäeval.',
    kuu: 'Allikas avaldab uued arvud kord kuus. Meie kontrollime neid igal esmaspäeval.', kvartal: 'Allikas avaldab uued arvud kord kvartalis. Meie kontrollime neid igal esmaspäeval.', aasta: 'Allikas avaldab uued arvud kord aastas. Meie kontrollime neid igal esmaspäeval.',
    harva_uus: 'Allikas avaldab uued arvud harvem kui kord aastas. Meie kontrollime neid igal esmaspäeval.', valimised: 'Uued arvud tulevad pärast valimisi.', ei: 'Siin on ajaloo, looduse või valmis uuringu andmed. Need ei muutu. Kui leiame vea, parandame selle.'
  }, KASITSI = 'Uued arvud lisame ise, kui allikas need avaldab. Täpset päeva me ette ei tea.';
  /** Mis aja kohta on lehe arvud: andmefaili väli kuni („2025“, „2026-11“ või „2026-12-29“). */
  async function kuni() {
    if (kui === 'ei' || leht || samm === 'iga_tund' || typeof malu !== 'object') return ''; const k = (await malu[location.pathname.split('/').at(-2)]?.catch(() => null))?.kuni, m = /^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/.exec(k || ''); if (!m) return '';
    const d = new Date(Date.UTC(m[1], (m[2] || 1) - 1, m[3] || 1)); return m[2] ? d.toLocaleDateString(EN ? 'en-GB' : 'et-EE', { timeZone: 'UTC', year: 'numeric', month: 'long', ...(m[3] ? { day: 'numeric' } : {}) }) : EN ? m[1] : `${m[1]}. aasta`;
  }
  async function ava() {
    const a = ajad(), hiline = hilineb() && !leht, silt = leht && typeof Otse === 'object' ? Otse.seis(leht).tekst : nupp.querySelector('span').textContent, k = await kuni();
    dialoog?.remove(); const d = dialoog = document.createElement('dialog'); d.className = 'tutvustus klaas varskus'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'uuenduse-nimi');
    d.innerHTML = `<button type="button" class="sulge" aria-label="Sulge"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="uuenduse-nimi">${silt}</h2>`
      + (a ? `<div class="uuejoon${kui === 'pidev' || kui === 'avades' ? ' alati' : ''}" style="--p:${a.p.toFixed(3)}"><i aria-hidden="true"></i><p><b>${osa && !['iga_tund', 'paev', 'borss', 'nadal'].includes(kui) ? 'Viimati kontrollisime' : 'Viimati'}</b><span>${a.v || 'aega ei saanud küsida'}</span></p><p><b>Järgmine kord</b><span>${a.j}</span></p></div>` : '')
      + `<p>${hiline ? 'Allikas ei ole vastanud. Näitame viimaseid andmeid, mis kätte saime.' : kaibOtse() ? 'Hääletamise nädalal küsime uusi arve iga paari minuti järel.' : !osa && ['kuu', 'kvartal', 'aasta', 'harva_uus', 'valimised'].includes(kui) ? KASITSI : SELETUS[kui]}</p>${k ? `<p class="mut">Kõige uuemad andmed: ${k}.</p>` : ''}`;
    document.body.append(d); d.addEventListener('close', () => { d.remove(); nupp.focus({ preventScroll: true }); }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.sulge')) d.close(); }); d.showModal(); d.focus();
  }
  function naita() {
    const a = ajad(), s = nupp.querySelector('s'), t = nupp.querySelector('span'); if (leht) return;      // teksti kirjutab otse.js
    const silt = nupp.dataset.silt ||= t.textContent, hiline = hilineb() && ['iga_tund', 'paev', 'borss', 'nadal'].includes(kui), uus = hiline ? 'Uuendus hilineb' : silt; if (t.textContent !== uus) t.textContent = uus;
    nupp.classList.toggle('kaib', !!a && a.p < 1); nupp.classList.toggle('uus', !!a && a.p >= 1); if (a) s.style.setProperty('--p', Math.max(.06, a.p).toFixed(3));
  }
  nupp.addEventListener('click', ava); naita();
  const lae = async () => { if (!osa || document.hidden) return; try { const r = (await hangi(`${location.hostname === 'rebane.tech' ? VARSKE : '../andmed/'}seis.json`, 8000)).read[osa]; viimane = (r?.aeg || 0) * 1000; } catch { /* aeg jääb teadmata */ } naita(); };
  lae(); setInterval(() => { if (!document.hidden) naita(); }, 6e4); setInterval(lae, 9e5);
})();
