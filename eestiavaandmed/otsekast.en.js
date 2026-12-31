// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete esilehe teema „Valimised 2027“: suur kast (.otsekast) näitab enne hääletamist, kaua algusest puudu on, hääletamise ajal osalust ja pärast lõplikku osalust.
// Rida #otsekontroll ütleb, millal viimati uusi andmeid küsisime. Hääletamise ajal on märk „Otse“ ka teema plaadil. Seisud arvutab yhis/otse.js.
Otse.lisa(() => {
  const D = Otse.andmed(), t = Date.now(), e = $('otsearv'), k = $('otsekontroll'), O = D?.osalus, en = document.documentElement.lang === 'en', s = Otse.seis('valimisohtu').liik;
  const mitu = (n, yks, palju) => `${n} ${n === 1 ? yks : palju}`, protsent = v => Number(v).toLocaleString(en ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let arv = '', jutt = '';
  if (O) {
    const [x, n] = D.loetud || []; arv = `${protsent(O[2])}%`;
    jutt = Otse.koik() ? `of voters voted. All votes have been counted.` : x ? `of voters voted. ${nf(x)} of ${nf(n)} polling stations have been counted.` : `of voters have voted, ${nf(O[1])} people in all`;
  } else if (t < Otse.ALGUS) {
    const m = Math.ceil((Otse.ALGUS - t) / 6e4), p = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), min = m % 60;
    arv = p ? mitu(p, 'day', 'days') : mitu(h, 'hour', 'hours'); jutt = `${p ? mitu(h, 'hour', 'hours') : mitu(min, 'minute', 'minutes')} until voting starts. Then you will see here how many people have voted.`;
  } else jutt = 'Voting has started. The first figures are coming soon.';
  e.innerHTML = `${arv ? `<b>${arv}</b>` : ''}<span>${jutt}</span>`; e.closest('.otsekast').dataset.seis = s;
  k.textContent = D ? `We last checked for new data ${Otse.millal(D.kontrollitud)}.` : '';
  const plaat = document.querySelector('.teemad a[href="#valimine"]'), m = plaat.querySelector('.otseseis'); if (s === 'otse' && !m) plaat.insertAdjacentHTML('beforeend', '<em class="otseseis otse"><b><s></s>Live</b></em>'); else if (s !== 'otse') m?.remove();
});
