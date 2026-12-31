// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete esilehe teema „Valimised 2027“: suur kast (.otsekast) näitab enne hääletamist, kaua algusest puudu on, hääletamise ajal osalust ja pärast lõplikku osalust.
// Rida #otsekontroll ütleb, millal viimati uusi andmeid küsisime. Valimispäeval on arvu kõrval punane „Otse“ (yhis/otse.js).
Otse.lisa(() => {
  const D = Otse.andmed(), t = Date.now(), e = $('otsearv'), k = $('otsekontroll'), O = D?.osalus, en = document.documentElement.lang === 'en';
  const mitu = (n, yks, palju) => `${n} ${n == 1 ? yks : palju}`, protsent = v => Number(v).toLocaleString(en ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let arv = '', jutt = '';
  if (O) {
    const [x, n] = D.loetud || []; arv = `${protsent(O[2])}%`;
    jutt = Otse.koik() ? `of voters voted. All votes have been counted.` : x ? `of voters voted. Polling stations counted: ${nf(x)} of ${nf(n)}.` : `of voters have voted, ${nf(O[1])} people in all`;
  } else if (t < Otse.ALGUS) {
    const m = Math.ceil((Otse.ALGUS - t) / 6e4), p = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), min = m % 60;
    const O = [mitu(p, 'day', 'days'), mitu(h, 'hour', 'hours'), mitu(min, 'minute', 'minutes')], i = p ? 0 : h ? 1 : 2; arv = O[i]; jutt = `${[p, h, min][i + 1] ? O[i + 1] + ' ' : ''}until voting starts. Then you will see here how many people have voted.`;
  } else jutt = 'Voting has started. The first figures are coming soon.';
  e.innerHTML = `${arv ? `<b>${arv}</b>${Otse.mark('osalus')}` : ''}<span>${jutt}</span>`;
  k.textContent = D ? `We last checked for new data ${Otse.millal(D.kontrollitud)}.` : '';
});
