// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Andmete kuupäev lehe päises paremal (nupp #uueneb, selle kirjutab menyy.py tabelist tooriistad/avaandmed/uuenemine.py): mis aja andmeid leht näitab.
// Ring täitub järgmise uuenduseni. Vajutades avaneb mull, kus on kirjas, kui tihti andmed uuenevad, ning viimane ja järgmine kord. Ajad on failist seis.json (tooriistad/avaandmed/uuenda.py) ja samast ajakavast, mille järgi andmeid küsitakse.
// Lehtedel laeb selle alus.js. Valimiste lehtedel kirjutab nupu teksti yhis/otse.js.
(() => {
  const nupp = document.getElementById('uueneb'); if (!nupp) return;
  const EN = document.documentElement.lang === 'en', { kui, osa, leht, andmed: fail, kuni: kindel } = nupp.dataset, KUUD = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], TUND = 36e5, PAEV = 24 * TUND, avati = Date.now();
  const samm = kui === 'iga_tund' ? 'iga_tund' : ['paev', 'borss'].includes(kui) ? 'paev' : 'nadal', PIIR = { iga_tund: 2.5 * TUND, paev: 36 * TUND, nadal: 8.5 * PAEV };
  let viimane = 0, kuniAeg = kindel || '', kysiti = 0, mull, katkesta;
  /** Järgmine kord pärast hetke t: iga tund, iga päev kell 3 (elektri hind kell 12) või esmaspäeval kell 3 maailmaaja järgi, nagu uuenda.py. */
  const jargmine = t => {
    if (samm === 'iga_tund') return t + TUND;
    const d = new Date(t); d.setUTCHours(kui === 'borss' ? 12 : 3, 0, 0, 0); while (+d <= t || samm === 'nadal' && d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1); return +d;
  };
  const paevake = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }), vahe = t => Math.round((Date.parse(paevake(t)) - Date.parse(paevake(Date.now()))) / PAEV);
  const kell = t => { const [a, b] = new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return EN ? `${a}:${b}` : `${+a}.${b}`; };
  const pikk = t => { const o = { timeZone: 'Europe/Tallinn' }, d = new Date(t); return EN ? 'on ' + d.toLocaleDateString('en-GB', { ...o, weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') : `${d.toLocaleDateString('en-GB', { ...o, weekday: 'long' }).replace(/reede$/, 'reedel').replace(/päev$/, 'päeval')}, ${+paevake(t).slice(8)}.\u00a0${KUUL[paevake(t).slice(5, 7) - 1]}`; };
  const paev = t => ({ [-1]: 'yesterday', 0: 'today', 1: 'tomorrow' })[vahe(t)] || pikk(t);
  const hilineb = () => !!viimane && Date.now() - viimane > PIIR[samm];
  const kaibOtse = () => leht && typeof Otse === 'object' && Otse.kaib();

  /** Viimane ja järgmine kord sõnades ning see, kui suur osa vahest on möödas. */
  function ajad() {
    const nyyd = Date.now();
    if (kui === 'pidev' || kui === 'avades') return { v: `today at ${kell(kui === 'pidev' ? nyyd : avati)}`, j: kui === 'pidev' ? 'in half a minute' : 'when you open the page again', p: 1 };
    if (kui === 'arvutus') { const [h, m] = new Date(nyyd).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return { v: 'today', j: 'tomorrow', p: (h * 60 + +m) / 1440 }; }
    if (!osa) return null;
    const t = leht && typeof Otse === 'object' && Date.parse(Otse.andmed()?.kontrollitud) || viimane;
    if (kaibOtse()) return t ? { v: `${paev(t)} at ${kell(t)}`, j: 'in a few minutes', p: .5 } : null;
    const j = jargmine(t || nyyd), p = t ? Math.min(1, (nyyd - t) / (j - t)) : 0, tuli = j <= nyyd;
    return { v: t ? `${paev(t)}${vahe(t) >= -1 ? ` at ${kell(t)}` : ''}` : '', j: tuli ? 'varsti' : samm === 'iga_tund' ? `at about ${kell(j)}` : kui === 'borss' ? `${paev(j)} after ${kell(j)}` : samm === 'paev' ? `${vahe(j) ? 'tomorrow' : 'this'} morning` : paev(j), p };
  }
  const SELETUS = {
    pidev: 'While the page is open, it asks for new data every half a minute.', avades: 'We get the data from the source when you open the page.', arvutus: 'The page works everything out again for each day.',
    iga_tund: 'We ask the source for new data every hour.', paev: 'We ask the source for new data every day.', borss: 'Tomorrow’s prices arrive from the power exchange every afternoon.', nadal: 'We ask the source for new data every Monday.',
    kuu: 'The source publishes new figures once a month. We check for them every Monday.', kvartal: 'The source publishes new figures once a quarter. We check for them every Monday.', aasta: 'The source publishes new figures once a year. We check for them every Monday.',
    harva_uus: 'The source publishes new figures less than once a year. We check for them every Monday.', valimised: 'New figures arrive after elections.', ei: 'This page shows history, nature or a finished study, so the data no longer changes. If we find a mistake, we fix it.'
  }, KASITSI = 'We add new figures by hand when the source publishes them. We do not know the exact day in advance.';
  /** Mis aja kohta on lehe arvud: andmefaili väli kuni („2025“, „2026-11“, „2026-12-29“ või sama koos kellaajaga); kui seda ei ole, siis päev, millal andmed küsisime. */
  async function kuni() {
    if (kindel || ['ei', 'pidev', 'avades', 'arvutus'].includes(kui)) return; if (fail && typeof malu === 'object') for (let i = 0; i < 24 && !malu[fail]; i++) await new Promise(r => setTimeout(r, 250));
    const d = fail && typeof malu === 'object' && await malu[fail]?.catch(() => null); kysiti = Date.parse(d?.seis) || 0; kuniAeg = `${d?.kuni || d?.seis || (viimane ? paevake(viimane) : '')}`; if (fail === 'meretase' && /T\d\d$/.test(kuniAeg)) { const t = Date.parse(kuniAeg + ':00Z'); kuniAeg = `${paevake(t)}T${new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', timeZone: 'Europe/Tallinn' }).slice(0, 2)}`; }   // see fail on maailmaaja järgi
    naita();
  }
  const osad = () => /^(\d{4})(?:-(\d\d))?(?:-(\d\d))?(?:T(\d\d)(?::(\d\d))?)?/.exec(/^\d{4}[–/]/.test(kuniAeg) ? '' : kuniAeg);
  /** Lühike kuupäev päisesse: „31. dets 2026“, „nov 2026“, „2025. aasta“; tunniandmetel „täna kell 19.00“. */
  function lyhike() {
    const m = osad(); if (!m) return kuniAeg; const [, a, k, p, h, min = '00'] = m; if (!k) return EN ? a : `${a}. aasta`; if (h && `${a}-${k}-${p}` === paevake(Date.now())) return `today at ${h}:${min}`;
    return `${p ? `${+p}${EN ? '' : '.'} ` : ''}${KUUD[k - 1]} ${a}`;
  }
  const pikalt = () => { const m = osad(); if (!m || !m[2]) return m ? lyhike() : kuniAeg; return new Date(Date.UTC(m[1], m[2] - 1, m[3] || 1)).toLocaleDateString(EN ? 'en-GB' : 'en-GB', { timeZone: 'UTC', year: 'numeric', month: 'long', ...(m[3] ? { day: 'numeric' } : {}) }) + (m[4] ? ` ${EN ? 'at' : 'kell'} ${EN ? m[4] : +m[4]}${EN ? ':' : '.'}${m[5] || '00'}` : ''); };
  /** Mull kirja all (või kohal, kui all ruumi ei ole); nool näitab kirja peale. */
  function paiguta() {
    const r = nupp.getBoundingClientRect(), leht = nupp.closest('.leht')?.getBoundingClientRect() || { left: 0, right: innerWidth }, w = Math.min(330, leht.right - leht.left - 24), x = r.left + r.width / 2, vasak = Math.max(leht.left + 12, Math.min(leht.right - 12 - w, x - w / 2));
    mull.style.width = `${w}px`; const h = mull.offsetHeight, all = r.bottom + 11 + h < innerHeight - 8 || r.top < h + 19; mull.classList.toggle('kohal', !all); mull.style.left = `${vasak}px`; mull.style.top = `${all ? r.bottom + 11 : r.top - 11 - h}px`; mull.style.setProperty('--nx', `${Math.max(20, Math.min(w - 20, x - vasak))}px`);
  }
  function sulge(tagasi) { if (!mull) return; katkesta.abort(); const d = mull; mull = null; nupp.setAttribute('aria-expanded', false); if (tagasi) nupp.focus({ preventScroll: true }); d.classList.add('kaob'); setTimeout(() => d.remove(), 160); }
  async function ava() {
    if (mull) return sulge(true);
    const a = ajad(), hiline = hilineb() && !leht, silt = leht && typeof Otse === 'object' ? Otse.seis(leht).tekst : nupp.dataset.silt, k = pikalt();
    const d = mull = document.createElement('div'); d.className = 'uuemull klaas'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', silt);
    const suur = kui === 'pidev' || kui === 'avades' ? 'Now' : kui === 'arvutus' ? 'Today' : k || silt, lause = hiline ? 'The source has not answered. We are showing the latest data we received.' : kaibOtse() ? 'During the voting week we ask for new figures every few minutes.' : !osa && ['kuu', 'kvartal', 'aasta', 'harva_uus', 'valimised'].includes(kui) ? KASITSI : SELETUS[kui];
    d.innerHTML = `<div>${suur === silt || ['pidev', 'avades', 'arvutus'].includes(kui) ? '' : `<h2><small>Data as of</small> ${suur}</h2>`}`
      + (a ? `<div class="uuejoon" style="--p:${Math.max(.04, a.p).toFixed(3)}"><i aria-hidden="true"></i><p><b>Last checked</b><span>${a.v || (kysiti ? paev(kysiti) : 'time not available')}</span></p><p><b>Next update</b><span>${a.j}</span></p></div>` : '') + `<p>${lause}${leht && !kaibOtse() && /^Updates /.test(silt) && kui === 'paev' && silt !== 'Updates every day' ? ` New figures come ${silt.slice(8)}.` : ''}</p></div><i class="nool" aria-hidden="true"></i>`;
    document.body.append(d); paiguta(); nupp.setAttribute('aria-expanded', true); d.focus({ preventScroll: true });
    // kinni läheb, kui vajutad mujale, kerid, liigutad lehte või vajutad Esc
    const o = { capture: true, signal: (katkesta = new AbortController()).signal }; addEventListener('pointerdown', e => { if (!d.contains(e.target) && !nupp.contains(e.target)) sulge(); }, o); addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); sulge(true); } }, o); addEventListener('scroll', e => { if (!d.contains(e.target)) sulge(); }, o); addEventListener('resize', () => sulge(), o); d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget) && e.relatedTarget !== nupp) sulge(); });
  }
  function naita() {
    const a = ajad(), s = nupp.querySelector('s'), t = nupp.querySelector('span'); nupp.dataset.silt ||= t.textContent;
    const uus = kui === 'pidev' || kui === 'avades' ? '<i>Data: </i>live' : kui === 'arvutus' ? `Today, ${+paevake(Date.now()).slice(8)}${EN ? '' : '.'} ${KUUD[paevake(Date.now()).slice(5, 7) - 1]}` : kuniAeg ? `<i>${kuniAeg.slice(0, 10) > paevake(Date.now()) ? 'Data until ' : 'Data: '}</i>${lyhike()}` : '';
    if (uus && !(leht && typeof Otse === 'object' && Otse.seis(leht).liik === 'uus' && Otse.seis(leht).lyhike) && t.innerHTML !== uus) t.innerHTML = uus; nupp.classList.toggle('kuupaevaga', !!uus); if (leht) return;
    nupp.classList.toggle('kaib', !!a && a.p < 1); nupp.classList.toggle('uus', !!a && a.p >= 1); if (a) s.style.setProperty('--p', Math.max(.06, a.p).toFixed(3));
  }
  nupp.setAttribute('aria-haspopup', 'dialog'); nupp.setAttribute('aria-expanded', false); nupp.addEventListener('click', ava); naita(); if (leht && typeof Otse === 'object') Otse.lisa(naita);
  const lae = async () => { if (!osa || document.hidden) return; try { const r = (await hangi(`${location.hostname === 'rebane.tech' ? VARSKE : '../andmed/'}seis.json`, 8000)).read[osa]; viimane = (r?.aeg || 0) * 1000; } catch { /* aeg jääb teadmata */ } naita(); };
  lae().then(kuni); setInterval(() => { if (!document.hidden) naita(); }, 6e4); setInterval(() => { if (!document.hidden) lae(); }, 9e5);
})();
