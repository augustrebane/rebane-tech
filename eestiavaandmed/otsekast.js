// Avaandmete esilehe teema „Valimised 2027“: suur kast (.otsekast) näitab enne hääletamist, kaua algusest puudu on, hääletamise ajal osalust ja pärast lõplikku osalust.
// Rida #otsekontroll ütleb, millal viimati uusi andmeid küsisime. Hääletamise ajal on märk „Otse“ ka teema plaadil. Seisud arvutab yhis/otse.js.
Otse.lisa(() => {
  const D = Otse.andmed(), t = Date.now(), e = $('otsearv'), k = $('otsekontroll'), O = D?.osalus, en = document.documentElement.lang === 'en', s = Otse.seis('valimisohtu').liik;
  const mitu = (n, yks, palju) => `${n} ${n === 1 ? yks : palju}`, protsent = v => Number(v).toLocaleString(en ? 'en-GB' : 'et-EE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let arv = '', jutt = '';
  if (O) {
    const [x, n] = D.loetud || []; arv = `${protsent(O[2])}%`;
    jutt = Otse.koik() ? `valijatest hääletas. Kõik hääled on loetud.` : x ? `valijatest hääletas. Loetud on ${nf(x)} jaoskonda ${nf(n)}-st.` : `valijatest on hääletanud, kokku ${nf(O[1])} inimest`;
  } else if (t < Otse.ALGUS) {
    const m = Math.ceil((Otse.ALGUS - t) / 6e4), p = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), min = m % 60;
    arv = p ? mitu(p, 'päev', 'päeva') : mitu(h, 'tund', 'tundi'); jutt = `${p ? mitu(h, 'tund', 'tundi') : mitu(min, 'minut', 'minutit')} hääletamise alguseni. Siis näed siin, kui paljud on hääletanud.`;
  } else jutt = 'Hääletamine on alanud. Esimesed arvud tulevad varsti.';
  e.innerHTML = `${arv ? `<b>${arv}</b>` : ''}<span>${jutt}</span>`; e.closest('.otsekast').dataset.seis = s;
  k.textContent = D ? `Viimati küsisime uusi andmeid ${Otse.millal(D.kontrollitud)}.` : '';
  const plaat = document.querySelector('.teemad a[href="#valimine"]'), m = plaat.querySelector('.otseseis'); if (s === 'otse' && !m) plaat.insertAdjacentHTML('beforeend', '<em class="otseseis otse"><b><s></s>Otse</b></em>'); else if (s !== 'otse') m?.remove();
});
