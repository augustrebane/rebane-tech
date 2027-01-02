// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Jagamine: teeb lehe leiust pildi ja aitab selle edasi saata. Aadress jääb pildilt ja lingist välja, kuni inimene ise linnukese paneb.
(() => { // oma ruum, et nimed ei satuks lehe enda funktsioonidega kokku
  if (!document.querySelector('link[rel=canonical]')) return; // jagada saab ainult avalikku lehte
  const M = n => document.querySelector(`meta[property="og:${n}"]`)?.content || '', LEHT = document.querySelector('link[rel=canonical]').dataset.leht || document.querySelector('link[rel=canonical]').href, YHIS = document.currentScript.src.replace(/[^/]*$/, ''), NIMI = document.body.classList, KYSIMUS = NIMI.contains('kodu') ? 'What is around your home?' : M('title');
  const MARK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12.500V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.500"/></svg>';
  /** Kanalid ringidena: [tegevus, silt, värv, ikoon]. */
  const joon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, KANALID = [
    ['facebook', 'Facebook', '#1877f2', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.700 22v-8.200h2.900l.500-3.500h-3.400V8.100c0-1 .400-1.700 1.800-1.700h1.800V3.300C17 3.200 16 3.100 14.900 3.100c-2.700 0-4.600 1.600-4.600 4.600v2.600H7.200v3.500h3.100V22z"/></svg>'],
    ['whatsapp', 'WhatsApp', '#128c4b', joon('M3.500 20.500 4.800 16A8.700 8.700 0 1 1 8 19.200zM9 8.200c-.6 3.300 3.300 7.300 6.700 6.800l.600-1.700-2-1.100-1 .900c-1-.4-2-1.400-2.400-2.400l.900-1-1.100-2z')],
    ['link', 'Copy link', '#4a4f8f', joon('M10 14a4 4 0 0 0 5.700 0l3.600-3.600a4 4 0 0 0-5.700-5.700L12.300 6M14 10a4 4 0 0 0-5.700 0l-3.600 3.600a4 4 0 0 0 5.700 5.700l1.300-1.300')],
    ['pilt', 'Save picture', '#7b3f7f', joon('M12 4v11M7.500 10.800 12 15.300l4.500-4.500M4.500 19.500h15')],
  ];
  const rada = () => { try { return decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return []; } }, AVALEHT = NIMI.contains('ava'), KOIK = LEHT.replace(/[^/]+\/(en\.html)?$/, '$1'), oma = () => { if (AVALEHT) { const k = valitudKoht(); return k && [k.t, Math.round(k.x), Math.round(k.y)]; } const h = rada(); return +h[1] && +h[2] || h[1] && NIMI.contains('vesi') ? h : NIMI.contains('kula') && /^\d+$/.test(h[0]) ? [$('pealkiri').textContent] : null; }, puhas = t => (t || '').replace(/\s+/g, ' ').trim();
  const suur = () => { const e = document.querySelector(':is(main, .sisu) .suur:not([data-viga])'); return e && [puhas([...e.childNodes].filter(n => n.nodeName !== 'SMALL').map(n => n.textContent).join('')), e]; }, leia = (s, re, f) => { const e = document.querySelector(s), l = e?.textContent.match(re); return l && [f(puhas(l[1])), e]; };
  /** Lehe leid ühe lausega ja element, mille järele nupp läheb. Lehel, mida siin ei ole, on leid klassis „suur". */
  const LEIUD = {
    mang: () => window.mangutulemus ? [window.mangutulemus, null] : null, // teema „Mängud“: mitu punkti või õiget vastust tuli
    oo: () => { const l = leia('#alapealkiri', /about ([\d\s.,]*\d) stars/, n => `On a clear night you can see about ${n} stars above my home.`); return l && [l[0], $('taevajutt')]; },
    meri: () => leia('#koht p', /about (\d+) m above/, n => `My home is about ${n} m above sea level.`),
    loomad: () => leia('.rohk.rebane p strong', /(.+)/, t => t)?.map((x, i) => i ? x.closest('.rohk') : x),
    virmalised: () => leia('#info .fakt b', /(.+)/, t => t)?.map((x, i) => i ? x.closest('.fakt') : x),
    synnipaev: () => /highest temperature/.test($('vastus')?.textContent) && document.body.dataset.valitud ? leia('#vastus .praegu b', /(.+)/, t => `On my birthday it was up to ${t} outside.`)?.map((x, i) => i ? x.closest('.praegu') : x) : null,
    palgakodu: () => { const l = leia('#lause', /^(.+(?:aastapalgaga|pay buys).+)$/, t => t); return l && [l[0], $('vordlus')]; },
    vihmapiisk: () => { const v = puhas($('alapealkiri')?.textContent).match(/^(?:The sea is right here: )?[Aa]fter (.+?) the drop reaches (.+)\.$/); return v && [`My home’s raindrop reaches ${v[2]} after ${v[1]}.`, document.querySelector('#info .teekond')]; },
    bussiga: () => { const v = puhas($('pealkiri')?.textContent).match(/In (\d+) minutes you can get up to (.+) away/); return v && [`From my home, bus and train take you up to ${v[2]} away in ${v[1]} minutes.`, document.querySelector('#info .kohad')]; },
    joulud: () => { const l = leia('#pealkiri', /Christmas was white (.+)/, t => `Where I live, Christmas was white ${t}.`); return l && [l[0], document.querySelector('#info .faktid')]; },
    maasees: () => { const s = suur(); return s && [/^\d/.test(s[0]) ? `Underground near my home: ${s[0]}` : s[0], s[1]]; },
    kodu: () => {
      if (!nyyd?.sook || !$('lisa')) return null; const n = kilomeetris(nyyd.sook), p = kilomeetris(nyyd.pood), kaugel = nyyd.pood[0];
      return [n > 1 ? `Within a kilometre of my home there are ${nf(n)} places to eat and ${mitu(p, 'toidupood', 'toidupoodi')}.` : `The nearest grocery shop is ${vm(kaugel.d)} from my home.`, $('lisa')];
    },
  };
  const VABA = ['mang', 'kosmos', 'synnipaev', 'palgakodu']; // siin ei sõltu leid kohast
  function leid() {
    const l = Object.keys(LEIUD).find(k => NIMI.contains(k)), h = oma(); if (!h && !VABA.some(k => NIMI.contains(k))) return null;
    let r = null; try { r = l ? LEIUD[l]() : suur(); } catch { /* leht alles laadib */ } if (!r?.[0] || r[0].length > 130 || /…$/.test(r[0])) return null;
    if (!/[.!?]$/.test(r[0])) r[0] += '.';
    const koht = h && h[0].split(',')[0].trim(); return koht && koht.length > 2 && r[0].includes(koht) ? null : r; // aadress ei tohi pildile jõuda
  }
  /** Link ilma kohata. Kuupäev (satelliidipilt, äikesepäev) jääb alles, sest see ei ütle inimese kohta midagi. */
  const link = (kohaga, koik) => { ajalugu.kirja(); const o = kohaga && oma(); if (document.body.dataset.link && !koik) return LEHT + document.body.dataset.link; /* võrdluse paar */ if (['palgakodu', 'riigikogu', 'saadik', 'fraktsioonid'].some(k => NIMI.contains(k)) && !koik) return LEHT + location.hash; /* leius on valla, saadiku või hääletuse nimi nagunii sees */ if (o && (koik || AVALEHT)) return `${koik ? KOIK : LEHT}#${encodeURIComponent(o.slice(0, 3).join('|'))}`; if (koik) return KOIK; if (kohaga || !AVALEHT && !oma() && !['synnipaev', 'vihmapiisk', 'koolitee'].some(k => NIMI.contains(k))) return LEHT + location.hash; /* hash ilma kohata on lehe enda valik: liik, sõna, päev, rada */ const p = rada().slice(3); return valikuga(p.length && ['kosmos', 'aike', 'linnud'].some(k => NIMI.contains(k)) ? `${LEHT}#${encodeURIComponent('|||' + p.join('|'))}` : LEHT); };
  const pilt = s => new Promise((ok, ei) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ei; i.src = YHIS + s; });
  /** Pilt 1080 × 1350: öötaevas, leid suurelt, mets ja rebane, all küsimus lugejale. */
  async function joonista(tekst, koik) {
    const L = 1080, K = 1350, c = Object.assign(document.createElement('canvas'), { width: L, height: K }), x = c.getContext('2d'), v = getComputedStyle(document.body).getPropertyValue('--v').trim() || '#e0621c', kiri = (s, k = 800) => `${k} ${s}px Bricolage, system-ui, sans-serif`;
    const [mets, reb, mark] = await Promise.all([pilt('mets.svg'), pilt('rebane.webp'), pilt('../../favicon.svg'), document.fonts.load(kiri(40)), document.fonts.load(kiri(40, 600))]);
    const g = x.createLinearGradient(0, 0, 0, 1010); g.addColorStop(0, '#0b0f2d'); g.addColorStop(.55, '#232356'); g.addColorStop(1, '#51407a'); x.fillStyle = g; x.fillRect(0, 0, L, K);
    const h = x.createRadialGradient(900, 60, 0, 900, 60, 860); h.addColorStop(0, v); h.addColorStop(1, 'transparent'); x.globalAlpha = .75; x.fillStyle = h; x.fillRect(0, 0, L, 1000); x.fillStyle = '#fff';
    for (let i = 0, s = 11; i < 60; i++) { s = s * 16807 % 2147483647; const a = s % 1080; s = s * 16807 % 2147483647; x.globalAlpha = .25 + s % 50 / 100; x.beginPath(); x.arc(a, s % 760, .8 + s % 3 * .6, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.drawImage(mets, 260, 0, 1040, 300, 0, 772, L, 312); x.fillStyle = '#0b0e2b'; x.fillRect(0, 1072, L, K - 1072); x.drawImage(reb, 700, 738, 330, 327.5);
    x.drawImage(mark, 66, 60, 84, 84); x.textBaseline = 'alphabetic'; x.letterSpacing = '-1.5px'; x.font = kiri(46); x.fillStyle = '#fff'; x.fillText('rebane', 166, 118); const w = x.measureText('rebane').width; x.fillStyle = '#ff9a5c'; x.fillText('.tech', 166 + w, 118);
    const read = (t, s, lai) => { x.font = kiri(s); x.letterSpacing = -s * .035 + 'px'; const R = ['']; for (const u of t.split(/ (?!(?:%|°|m|km|€)(?:$|[ .,]))/)) { const p = R.at(-1) ? R.at(-1) + ' ' + u : u; if (x.measureText(p).width > lai && R.at(-1)) R.push(u); else R[R.length - 1] = p; } return R; };
    const suured = tekst || (koik ? 'What is around your home?' : KYSIMUS); let s = 118, R; do { s -= 4; R = read(suured, s, 948); } while (s > 52 && (R.length * s * 1.08 > 500 || R.some(r => x.measureText(r).width > 948)));
    let y = 216 + Math.max(0, 520 - R.length * s * 1.08) * .42 + s * .8; x.fillStyle = '#fff'; for (const r of R) { x.fillText(r, 66, y); y += s * 1.08; }
    const alla = tekst && !koik ? KYSIMUS : 'See your own place'; let q = 62, Q; do { q -= 2; Q = read(alla, q, 948); } while (q > 40 && Q.length > 2); y = 1128 + (Q.length < 2 ? 40 : 14); x.fillStyle = '#fff'; for (const r of Q) { x.fillText(r, 66, y); y += q * 1.1; }
    x.font = kiri(36, 600); x.letterSpacing = '-.5px'; x.fillStyle = '#ff9a5c'; x.fillText((koik ? KOIK : LEHT).replace('https://', '').replace(/(en\.html|\/)$/, '').replace(/\/$/, ''), 66, 1290);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
  }
  let kast, fail, url, tekst = '', koik = false, pildinr = 0;
  const kohaga = () => !!kast.querySelector('input')?.checked, teata = t => { kast.querySelector('[role=status]').textContent = t; };
  /** Pilt vastab valikule: üks vaade või kõik teemad. */
  function maali() {
    const see = kast, nr = ++pildinr; joonista(tekst, koik).then(b => { if (see !== kast || !see.open || nr !== pildinr) return; if (url) URL.revokeObjectURL(url); fail = new File([b], 'rebane-tech.jpg', { type: 'image/jpeg' }); url = URL.createObjectURL(b); see.querySelector('.jagapilt').innerHTML = `<img src="${url}" width="1080" height="1350" alt="${esc(tekst || KYSIMUS)}">`; see.querySelector('[data-t=pilt]').disabled = false; }).catch(() => see.querySelector('.jagapilt')?.remove());
  }
  /** `kohe`: inimene vajutas nuppu „Jaga koos aadressiga", linnuke on siis juba peal. */
  function ava(kohe) {
    const l = leid(), o = oma(); koik = false; tekst = l ? l[0] : ''; kast?.remove(); kast = document.createElement('dialog'); kast.className = 'tutvustus klaas jagakast'; kast.setAttribute('aria-labelledby', 'jaga-pealkiri');
    kast.innerHTML = `<button type="button" class="sulge" data-t="sulge" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="jaga-pealkiri">${kohe ? 'Share this place' : tekst ? NIMI.contains('mang') ? 'Share your result' : 'Share what you found' : 'Share this page'}</h2>${o && !AVALEHT ? '<div class="jagavalik" role="group" aria-label="What to share?"><button type="button" data-t="vaade" aria-pressed="true">This view</button><button type="button" data-t="koik" aria-pressed="false">All topics</button></div>' : ''}<div class="jagapilt"></div>
      ${o ? `<label class="linnuke"><input type="checkbox" role="switch"${kohe ? ' checked' : ''}><span>Add this place to the link<small>${o[0] ? `<b>${esc(o[0])}</b>. ` : ''}Otherwise nobody sees which address you looked at.</small></span></label>` : ''}
      <button type="button" class="nupp jagapea" data-t="jaga" hidden>${MARK}Share</button><div class="jagaread">${KANALID.map(([t, silt, v, i]) => `<button type="button" data-t="${t}"${t === 'pilt' ? ' disabled' : ''}><i style="--v:${v}">${i}</i>${silt}</button>`).join('')}</div><p class="mut" role="status">Facebook shows the page’s own picture with a link. If you want this picture, save it and add it to your post.</p>`;
    document.body.append(kast); kast.addEventListener('click', vajutus); kast.addEventListener('close', () => { kast.remove(); if (url) URL.revokeObjectURL(url); url = fail = null; }); kast.tabIndex = -1; kast.showModal(); kast.focus();
    if (navigator.share) kast.querySelector('[data-t=jaga]').hidden = false; maali();
  }
  async function vajutus(e) {
    if (e.target === kast) return kast.close(); const t = e.target.closest('[data-t]')?.dataset.t, u = link(kohaga(), koik), jutt = [tekst, kohaga() && (koik || AVALEHT) ? 'See what open data says about this place.' : koik ? 'See your own place.' : KYSIMUS].filter(Boolean).join(' ');
    if (t === 'sulge') kast.close();
    else if (t === 'vaade' || t === 'koik') { if (koik === (t === 'koik')) return; koik = !koik; for (const b of kast.querySelectorAll('.jagavalik button')) b.setAttribute('aria-pressed', (b.dataset.t === 'koik') === koik); maali(); }
    else if (t === 'facebook') open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u), '_blank', 'noopener');
    else if (t === 'whatsapp') open('https://wa.me/?text=' + encodeURIComponent(`${jutt} ${u}`), '_blank', 'noopener');
    else if (t === 'link') { try { await navigator.clipboard.writeText(u); teata('Link copied.'); } catch { teata(u); } }
    else if (t === 'pilt' && url) { Object.assign(document.createElement('a'), { href: url, download: 'rebane-tech.jpg' }).click(); teata('Picture downloaded.'); }
    else if (t === 'jaga') { const f = fail && navigator.canShare?.({ files: [fail] }); try { await navigator.share({ ...(f ? { files: [fail] } : {}), title: KYSIMUS, text: f ? `${jutt} ${u}` : jutt, ...(f ? {} : { url: u }) }); } catch (v) { if (v.name !== 'AbortError') teata('Sharing did not work. Copy the link or save the picture.'); } }
  }
  document.addEventListener('click', e => { const n = e.target.closest?.('[data-jaga]'); if (n) ava(n.dataset.jaga === 'koht'); });
  const nupp = (k, t) => `<button type="button" class="${k}" data-jaga>${MARK}${t}</button>`, teised = document.querySelector('nav.teised'), jalus = document.querySelector('.jalus');
  if (teised) teised.insertAdjacentHTML('beforebegin', nupp('nupp vaikne jagaleht', 'Share this page')); else if (jalus?.querySelector('nav')) jalus.querySelector('nav').insertAdjacentHTML('beforeend', nupp('jagalink', 'Share')); else jalus?.insertAdjacentHTML('afterbegin', `<p>${nupp('nupp vaikne jagaleht', 'Share this page')}</p>`);
  // Jagatud lingiga tulija ei tea, et teemasid on rohkem: näitame seda kohe lehe alguses
  // typeof: vahekaardil, mis avati enne uuendust, võib alus.js olla vanem ja seda nime mitte tunda
  if (typeof jagatud !== 'undefined' && jagatud && $('alapealkiri')) { $('alapealkiri').insertAdjacentHTML('afterend', `<a class="koikteemad" href="${KOIK.endsWith('.html') ? '../en.html' : '../'}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg><span>See all topics</span></a>`); window.leheKoht?.(+document.querySelector('.leht')?.dataset.koht || 0); }
  // Leiu alla tuleb nupp siis, kui inimene on oma koha valinud. Leht joonistab end sageli üle, seega vaatame iga muutuse järel uuesti.
  let ootab = false; const sea = () => { ootab = false; const l = leid(), n = document.querySelector('.jagaleid'); if (!l?.[1]) return n?.remove(); if (l[1].nextElementSibling === n && n) return; n?.remove(); l[1].insertAdjacentHTML('afterend', nupp('jagaleid', 'Share what you found')); };
  const ala = document.querySelector('.sisu') || document.querySelector('main') || document.body; new MutationObserver(() => { if (!ootab) { ootab = true; requestAnimationFrame(sea); } }).observe(ala, { childList: true, subtree: true, characterData: true }); addEventListener('hashchange', sea); sea();
})();
