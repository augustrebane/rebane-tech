// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete esileht: „Kiire mäng“. Kaks valda või linna kõrvuti ja üks küsimus; vastuse järel on näha mõlema arv ning tee võrdluse lehele.
// Arvud on failist rahvastik.json ja kujud failist rahvastik/piirid.json, samad mis lehel „Võrdle“. Kui oma koht on valitud, on iga teine kord üks pool kodu vald. Vastuseid me ei salvesta ega saada.
(() => {
  const kast = $('kumb'), P = [...kast.querySelectorAll('.kumb')], jargmine = $('k-jargmine'), link = $('k-link'), kymnendik = v => Number(v).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), pr = v => `${kymnendik(v)}%`, eur = v => `€${nf(v)}`;
  let D, K, V, paar = [], kys, kord = Math.floor(Math.random() * 7), mitu = 0, oigeid = 0, vastatud = false; const kujud = {}, viimased = [];
  // [andmed, küsimus, mis arv see on, kuidas kirjutada, kas arv on ise osa tervikust]
  const KYS = () => { const A = D.aeg, t = k => i => D.t[k].v[i]; return [
    [i => D.in[i], 'Which has more people?', `Population at the start of ${A.rahvas}.`, nf],
    [t('hind'), 'Where do flats cost more?', 'Price of a flat per square metre, last 12 months.', eur],
    [i => D.km[i], 'Which is larger?', 'Area without Lake Peipus and Lake Võrtsjärv.', v => `${nf(v)} km²`],
    [t('tulu'), 'Where do people earn more?', `Monthly income from work before tax, ${A.tulu}.`, eur],
    [t('lapsed'), 'Where is the share of children larger?', 'Share of residents under 15.', pr, true],
    [t('eramu'), 'Where do more live in detached houses?', 'Share of residents, 2021.', pr, true],
    [t('haridus'), 'Where do more have a higher education?', 'Share of people aged 25–64, 2021.', pr, true]]; };
  /** Kuju SVG teena. Failis on esimene punkt ja edasi vahed 100 m ühikutes, y kasvab põhja poole. */
  function kuju(n) {
    if (kujud[n]) return kujud[n]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, d = '';
    for (const q of K[n]) { let x = 0, y = 0; for (let i = 0; i < q.length; i += 2) { x += q[i]; y -= q[i + 1]; d += `${i ? 'L' : 'M'}${x} ${y}`; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } d += 'Z'; }
    return kujud[n] = { d, x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max((x1 - x0) / 1.25, y1 - y0) * 1.06 };
  }
  function kodu() { const k = valitudKoht(); if (!k) return -1; const c = document.createElement('canvas').getContext('2d'); return D.ov.findIndex(n => K[n] && c.isPointInPath(new Path2D(kuju(n).d), (k.x - 36e4) / 100, -(k.y - 637e4) / 100)); }
  const suvaline = n => Math.floor(Math.random() * n);
  /** Uus küsimus ja paar, mille vahe ei ole liiga väike ega liiga suur. */
  function uus() {
    const Q = KYS(); kys = Q[kord++ % Q.length]; const f = kys[0], N = D.ov.length, oma = mitu % 2 ? -1 : kodu(); let a, b;
    for (let i = 0; i < 800; i++) { a = oma >= 0 && i < 400 && f(oma) ? oma : suvaline(N); b = suvaline(N); const x = f(a), y = f(b), q = Math.max(x, y) / Math.min(x, y); if (a !== b && x && y && q > (kys[4] ? 1.12 : 1.15) && q < 3.2 && !viimased.includes(b) && (a === oma || !viimased.includes(a))) break; }
    viimased.push(a, b); viimased.splice(0, viimased.length - 8); paar = Math.random() < .5 ? [a, b] : [b, a]; vastatud = false; naita();
  }
  function naita() {
    const f = kys[0], A = paar.map(f), suurem = A[0] > A[1] ? 0 : 1, mx = Math.max(...A), S = paar.map(i => kuju(D.ov[i])), yhine = Math.max(S[0].s, S[1].s); kast.classList.toggle('vastatud', vastatud); $('k-kysimus').textContent = kys[1];
    P.forEach((b, j) => {
      const q = S[j], s = vastatud && kys[1] === KYS()[2][1] ? yhine : q.s, w = s * 1.25, g = b.querySelector('svg'); g.setAttribute('viewBox', `${q.x - q.s * .625} ${q.y - q.s / 2} ${q.s * 1.25} ${q.s}`); const p = g.firstChild; p.setAttribute('d', q.d); p.style.transformOrigin = `${q.x}px ${q.y}px`; p.style.scale = q.s / s;
      b.querySelector('b').textContent = D.ov[paar[j]]; b.querySelector('span').textContent = vastatud ? kys[3](A[j]) : '?'; b.querySelector('i').style.width = vastatud ? `${A[j] / mx * 100}%` : '0'; b.classList.toggle('oige', vastatud && j === suurem); b.disabled = vastatud;
    });
    jargmine.textContent = vastatud ? 'Next' : 'Another pair'; link.textContent = vastatud ? 'See details' : 'Compare'; link.setAttribute('href', `vordle/${document.documentElement.lang === 'en' ? 'en.html' : ''}${vastatud ? `#vald=${paar.map(i => encodeURIComponent(D.ov[i])).join(',')}` : ''}`);
    if (!vastatud) $('k-vastus').innerHTML = '<b>What do you think?</b><small>Tap one of them.</small>';
  }
  function vasta(j) {
    if (vastatud || !kys) return; const A = paar.map(kys[0]), ok = A[j] === Math.max(...A), q = Math.max(...A) / Math.min(...A); vastatud = true; mitu++; if (ok) oigeid++; naita();
    $('k-vastus').innerHTML = `<b>${ok ? 'Correct!' : 'Not this time.'}${kys[4] ? '' : ` That is ${q < 1.95 ? `${Math.round(q * 100 - 100)}% more` : `${kymnendik(q)} times as much`}.`}</b><small>${kys[2]}</small>`; $('k-seis').textContent = `Correct ${oigeid}/${mitu}`; jargmine.focus({ preventScroll: true });
  }
  P.forEach((b, j) => b.onclick = () => vasta(j)); jargmine.onclick = () => { if (!vastatud) kord--; uus(); if (document.activeElement === jargmine && !matchMedia('(pointer: coarse)').matches) P[0].focus({ preventScroll: true }); };
  /** Andmed küsime alles siis, kui kast on ekraani lähedal. */
  const lae = async () => { try { [D, K] = await Promise.all([hangi(location.hostname === 'rebane.tech' ? `${VARSKE}rahvastik.json` : 'andmed/rahvastik.json', 5000).catch(() => 0).then(d => d?.km ? d : hangi('andmed/rahvastik.json')), hangi('rahvastik/piirid.json').then(p => p.k)]); /* värskes failis ei pruugi pindala veel olla */ uus(); kast.classList.add('valmis'); } catch (e) { console.warn(e.message); kast.hidden = true; } };
  const vaatleja = new IntersectionObserver(L => { if (L.some(q => q.isIntersecting)) { vaatleja.disconnect(); lae(); } }, { rootMargin: '900px 0px' }); vaatleja.observe(kast);
})();
