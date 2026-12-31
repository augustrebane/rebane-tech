// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete esilehe teema „Valimised 2027“: suur kast (.otsekast) loeb enne hääletamist aega alguseni (päevad, tunnid, minutid, sekundid), näitab hääletamise ajal osalust ja pärast lõplikku osalust.
// Rida #otsekontroll ütleb, millal viimati uusi andmeid küsisime. Valimispäeval on arvu kõrval punane „Otse“ (yhis/otse.js).
(() => {
  const YHIK = [['day', 'days'], ['hour', 'hours'], ['minute', 'minutes'], ['second', 'seconds']], en = document.documentElement.lang === 'en', e = $('otsearv'); let L = null;      // L: loenduri neli kasti, kui loendur on ees
  const mitu = (n, [yks, palju]) => `${n} ${n === 1 ? yks : palju}`, protsent = v => Number(v).toLocaleString(en ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  /** Loenduri uus seis. Muutub ainult see number, mis on teine; esimesel korral midagi ei liigu. */
  function tiksu() {
    const s = Math.max(0, Math.ceil((Otse.ALGUS - Date.now()) / 1000)), V = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60], esimene = !L; if (!s) return naita();
    if (esimene) { e.innerHTML = '<span>Voting starts in</span><span class="loendur" aria-hidden="true">' + '<span><b></b><em></em></span>'.repeat(4) + '</span><span class="peidus"></span>'; L = [...e.querySelectorAll('.loendur > span')]; }
    V.forEach((v, i) => {
      const [b, y] = L[i].children, N = [...i ? String(v).padStart(2, '0') : String(v)]; if (b.children.length !== N.length) b.innerHTML = N.map(() => '<u></u>').join('');
      N.forEach((n, j) => { const u = b.children[j]; if (u.textContent === n) return; const x = document.createElement('u'); x.innerHTML = `<s>${n}</s>`; if (!esimene) { x.className = 'uus'; x.dataset.vana = u.textContent; } u.replaceWith(x); }); const t = YHIK[i][+(v !== 1)]; if (y.textContent !== t) y.textContent = t;
    });
    const t = `${mitu(V[0], YHIK[0])} and ${mitu(V[1], YHIK[1])}`, p = e.lastChild; if (p.textContent !== t) p.textContent = t;      // ekraanilugejale ilma sekunditeta
  }
  function naita() {
    const D = Otse.andmed(), O = D?.osalus; $('otsekontroll').textContent = D ? `We last checked for new data ${Otse.millal(D.kontrollitud)}.` : ''; if (!O && Date.now() < Otse.ALGUS) return tiksu(); L = null;
    const [x, n] = D?.loetud || [], jutt = !O ? 'Voting has started. The first figures are coming soon.' : Otse.koik() ? `of voters voted. All votes have been counted.` : x ? `of voters voted. Polling stations counted: ${nf(x)} of ${nf(n)}.` : `of voters have voted, ${nf(O[1])} people in all`;
    e.innerHTML = `${O ? `<b>${protsent(O[2])}%</b>${Otse.mark('osalus')}` : ''}<span>${jutt}</span>`;
  }
  Otse.lisa(naita); const kell = () => { if (L && !document.hidden) tiksu(); if (Date.now() < Otse.ALGUS + 2000) setTimeout(kell, 1010 - Date.now() % 1000); }; kell();
})();
