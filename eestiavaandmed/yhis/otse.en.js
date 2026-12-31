// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Valimiste lehtede märk: tühi ring „Uueneb jaanuaris“ ja täis ring „Uuendatud 26. jaanuaril kell 18.10“.
// Punane „Otse“ (Otse.mark) on ainult selle arvu kõrval, mida valimispäeval parasjagu loetakse: 'osalus' ja 'haaled'. Lehe päises ega teema plaadil seda ei ole.
// Töötab valimiste lehtedel (`<p id="otseseis" class="otseseis" data-leht="…">`) ja avaandmete esilehel (teema „Valimised 2027“). Fail valimisotse.json (tooriistad/avaandmed/valimine.py, funktsioon otse).
const Otse = (() => {
  const EN = document.documentElement.lang === 'en', SIIT = document.currentScript.src.replace(/yhis\/otse[^/]*$/, ''), PAEV = 864e5;
  /** Hääletamine algab 1. märtsil 2027 kell 9.00; pärast 8. märtsi keskpäeva punast ringi enam ei ole. */
  const ALGUS = Date.UTC(2027, 2, 1, 7), LOPP = Date.UTC(2027, 2, 8, 10), LAUPAEV = Date.UTC(2027, 2, 6, 18), JAOSKOND = Date.UTC(2027, 2, 7, 7), KINNI = Date.UTC(2027, 2, 7, 18);
  /** Millal uued arvud tulevad: [mis ajani see jutt kehtib, tekst]. */
  const OOTAB = { haaletuskoht: [Date.UTC(2027, 1, 1), 'Updates in January'], kandidaadid: [Date.UTC(2027, 1, 3), 'Updates in January'], valismaal: [Date.UTC(2027, 1, 22), 'Updates in February'], erakonnaraha: [Date.UTC(2027, 3, 1), 'Updates in March'], tulemus: [LOPP, 'Updates on election night'] };
  const FAIL = { kohajagamine: 'kohahind' }, TULEMUS = ['kohajagamine', 'kohahind', 'haaletusaeg', 'valimisosalus'];
  let D = null;
  const osa = (t, o) => new Date(t).toLocaleDateString(EN ? 'en-GB' : 'en-GB', { timeZone: 'Europe/Tallinn', ...o }), paevake = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
  const kell = t => { const [a, b] = new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return EN ? `${a}:${b}` : `${+a}.${b}`; };
  /** „täna kell 14.05“ või „26. jaanuaril kell 18.10“ */
  const millal = t => `${paevake(t) === paevake(Date.now()) ? 'today' : paevake(t) === paevake(Date.now() - PAEV) ? 'yesterday' : osa(t, { day: 'numeric', month: 'long' }).replace(' ', '\u00a0').replace(/$/, EN ? '' : 'il').replace('iil', 'il')} at ${kell(t)}`;
  const koik = () => D?.loetud && D.loetud[0] === D.loetud[1] && D.loetud[2], varske = () => D && Date.now() - Date.parse(D.kontrollitud) < 45 * 6e4, kaib = () => Date.now() >= ALGUS && Date.now() < LOPP && !koik();
  /** Kas seda arvu praegu loetakse: osalust alates valimispäeva esimesest arvust (laupäevane arv ei ole „Otse“), erakondade hääli alates esimesest loetud jaoskonnast, kuni kõik hääled on loetud. */
  const loeb = k => Date.now() >= JAOSKOND && kaib() && !!varske() && (k === 'haaled' ? !!(D.loetud && (D.loetud[0] || D.loetud[2])) : !!D.osalus && !(Date.parse(D.osalus[0]) < JAOSKOND)), mark = k => `<em class="otsemark" data-otse="${k}"${loeb(k) ? '' : ' hidden'}><s></s>Live</em>`;
  /** Lehe päises on vähe ruumi: „Uuendatud täna“ või „Uuendatud 26.1“. */
  const uuendatud = t => { const p = paevake(t), n = Math.round((Date.parse(paevake(Date.now())) - Date.parse(p)) / PAEV); return { liik: 'uus', tekst: `Updated ${millal(t)}`, lyhike: `Updated ${n === 0 ? 'today' : n === 1 ? 'eile' : EN ? osa(t, { day: 'numeric', month: 'short' }) : `${+p.slice(8)}.${+p.slice(5, 7)}`}` }; };
  /** Lehe seis: { liik: ootab või uus, tekst, lyhike }. */
  const seis = k => {
    if (k === 'valimisekraan') k = 'valimisohtu'; else if (k === 'minuvalimised') k = Date.now() < ALGUS ? 'erakonnad' : 'valimisohtu';
    const r = D?.read.find(q => q[0] === (FAIL[k] || k));
    if (k === 'valimiskalender') return { liik: 'uus', tekst: 'Updates every day' };
    if (k === 'valimisohtu') return r ? uuendatud(r[1]) : Date.now() < ALGUS ? { liik: 'ootab', tekst: 'Updates from 1 March', lyhike: 'Updates from 1 March' } : kaib() && varske() ? { liik: 'ootab', tekst: 'First figures coming soon', lyhike: 'Results coming soon' } : { liik: 'ootab', tekst: 'Waiting for new figures' };
    if (k === 'erakonnad') return r ? uuendatud(r[1]) : { liik: 'uus', tekst: 'Updates every day' };
    if (r) return uuendatud(r[1]);
    const [ajani, tekst] = OOTAB[TULEMUS.includes(k) ? 'tulemus' : k]; return { liik: 'ootab', tekst: Date.now() < ajani ? tekst : 'Waiting for new figures' };
  };
  const kirjuta = (e, s) => { const h = `<s></s><span>${(e.id === 'uueneb' && s.lyhike || s.tekst).replace(/^Updates /, '<i>$&</i>')}</span>`; if (e.className !== `otseseis ${s.liik}`) e.className = `otseseis ${s.liik}`; if (e.innerHTML !== h) e.innerHTML = h; };
  const kuva = [() => { for (const e of document.querySelectorAll('.otseseis[data-leht]')) kirjuta(e, seis(e.dataset.leht)); for (const e of document.querySelectorAll('.otsemark')) e.hidden = !loeb(e.dataset.otse); }];
  const naita = () => { for (const f of kuva) f(); };
  const lae = async () => {
    const f = 'valimisotse.json'; try { D = await (location.hostname === 'rebane.tech' ? hangi(VARSKE + f, 5000) : Promise.reject()).catch(() => hangi(SIIT + 'andmed/' + f)); } catch { /* jääb eelmine seis */ }
    naita();
  };
  naita(); lae(); setInterval(() => { if (!document.hidden) kaib() ? lae() : naita(); }, 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) lae(); });
  return { seis, mark, millal, kell, kaib, varske, koik, ALGUS, LAUPAEV, JAOSKOND, KINNI, LOPP, andmed: () => D, lisa: f => { kuva.push(f); f(); } };
})();
