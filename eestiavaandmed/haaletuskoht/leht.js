// Hääletuskohad öisel kaardil: iga tuli on hoone, kus sai valimispäeval hääletada. Fail haaletuskoht.json (tooriistad/avaandmed/valimine.py), rida on [x, y, hoone, aadress, linn või vald, Tallinna linnaosa, ringkond, avatud valimispäeval, eelhääletamise päevad, kas pääseb ratastooliga]
let K, labi = Date.now() > Date.UTC(2027, 2, 7, 18), UUED = false, PAEV0, siin = null, vald = null, LAHI = [], L, kirjuta, algus = true;
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
const KUUL = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'], nr = p => INGLISE ? p : `${p}.`;
/** „1013-1014,1017-1018“ → „13.–14. ja 17.–18. oktoobril“; kõik eelhääletamise päevad on ühes kuus. */
const paevad = s => { const V = s.split(',').map(q => q.split('-')); return `${V.map(([a, b]) => a === b ? nr(+a.slice(2)) : `${nr(+a.slice(2))}–${nr(+b.slice(2))}`).join(' ja ')} ${KUUL[+V[0][0].slice(0, 2) - 1]}`; };
const lyhem = s => s.length > 48 ? s.slice(0, 46).replace(/[\s,]+\S*$/, '') + ' …' : s, tanav = q => q.a.split(', ')[0], kohti = n => `${n} ${n === 1 ? 'koht' : 'kohta'}`, vallas = n => n === 'Tallinn' ? 'Tallinnas' : n.replace(/ vald$/, ' vallas').replace(/ linn$/, ' linnas');
/** Inimese ringkond, kui see on teada: siis näitame ainult selle ringkonna jaoskondi. Kohalikel valimistel on ringkond tema vald või linn, piiri ääres ei pruugi see teada olla. */
const omad = k => {
  const v = VALD.length ? VALD[vallaks(k)] : null; if (!v) return K; if (!UUED) return K.filter(q => q.k === v.n); const r = ringkonnas(v); if (r) return K.filter(q => q.r === r);
  const o = K.find(q => q.o && k.pikk?.includes(q.o.replace(/ linnaosa$/, ''))); return K.filter(q => o ? q.r === o.r : q.k === 'Tallinn');
};
function otsiLahimad() { LAHI = siin ? omad(siin).filter(q => q.V).map(q => [Math.hypot(q.x - siin.x, q.y - siin.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 3) : []; }
const kaugus = d => d < 30 ? 'siinsamas' : vm(d), aasta = () => PAEV0.slice(0, 4);
function naita() {
  const A = K.filter(q => q.V), V = vald && K.filter(q => q.k === vald), avatud = V?.filter(q => q.V), eel = V?.filter(q => q.E), marge = UUED ? '' : `<p><b>2027. aasta kohtade nimekirja veel ei ole.</b> ${Date.now() < Date.UTC(2027, 0, 6, 22) ? 'Vallad ja linnad määravad need hiljemalt 6. jaanuaril.' : 'Need tulevad siia siis, kui valimisteenistus on nimekirja avaldanud.'} Siin on 2025. aasta oktoobri kohalike valimiste kohad.</p>`;
  $('pealkiri').textContent = siin ? LAHI[0][0] < 30 ? 'Lähim hääletuskoht on siinsamas' : `Lähim hääletuskoht on ${vm(LAHI[0][0])} kaugusel` : vald ? `${vallas(vald)} ${UUED && !labi ? 'on' : 'oli'} ${kohti(avatud.length)}, kus hääletada` : 'Kus on lähim hääletuskoht?';
  $('alapealkiri').textContent = siin ? `${lyhem(LAHI[0][1].n)}, ${LAHI[0][1].a}.` : vald ? `Nii palju kohti ${UUED ? `${labi ? 'oli' : 'on'} avatud 7. märtsil 2027` : 'oli avatud 2025. aasta valimispäeval'} kell 9.00–20.00.` : `Kirjuta aadress või vajuta kaardile. Iga tuli on hoone, kus ${UUED ? `${labi ? 'sai' : 'saab'} 7. märtsil 2027` : 'sai 2025. aasta valimispäeval'} hääletada. Neid ${UUED && !labi ? 'on' : 'oli'} ${A.length}.`;
  sisuks(`${siin || vald ? tagasiNool('Kogu Eesti') : ''}${siin ? `<h2>Kolm lähimat <small>${UUED ? 'Avatud valimispäeval, 7. märtsil 2027' : 'Avatud 2025. aasta valimispäeval'}</small></h2>${faktid(LAHI.map(([d, q]) => [`${esc(lyhem(q.n))}<br><small>${esc(tanav(q))}${q.E ? `. Eelhääletamine ${paevad(q.E)}` : ''}</small>`, kaugus(d)]))}${siin.umbes ? `<p class="mut umbkaudne">Sinu asukoht on umbkaudne, eksimus kuni ${vm(siin.umbes)}.</p>` : ''}` : ''}${marge}
    <label class="ametivalik">Vali linn või vald<select id="vald"><option value="">Kogu Eesti</option>${VALD.map(v => `<option${v.n === vald ? ' selected' : ''}>${v.n}</option>`).join('')}</select></label>
    ${vald ? `<h2>${vald} <small>Avatud valimispäeval</small></h2>${faktid([...avatud].sort((a, b) => a.n.localeCompare(b.n, 'et')).slice(0, 12).map(q => [esc(lyhem(q.n)), esc(tanav(q))]))}${avatud.length > 12 ? `<p class="mut">Kohti on veel ${avatud.length - 12}. Kirjuta aadress, siis näed lähimaid.</p>` : ''}${faktid([[UUED ? 'Avatud eelhääletamisel' : 'Oli avatud eelhääletamisel', kohti(eel.length)]])}` : siin ? '' : `<h2>Hääletuskohad arvudes</h2>${faktid([['Avatud valimispäeval', nf(A.length)], ['Avatud eelhääletamisel', nf(K.filter(q => q.E).length)], ['Hooned, kuhu ratastooliga ei pääse', nf(K.filter(q => !q.L).length)], ['Jaoskondi Riigikogu valimistel 2007', '657'], ['Jaoskondi Riigikogu valimistel 2023', '405']])}`}
    <h2>Mida kaasa võtta?</h2><p>Isikut tõendav dokument: ID-kaart, pass või juhiluba. Valimiste teabelehte vaja ei ole.</p>`);
  L?.nimi(`Eesti öine kaart, kus iga tuli on üks hääletuskoht. ${$('pealkiri').textContent}`); L?.uuesti();
}
function naitaKohta(k) { siin = k; vald = null; otsiLahimad(); if (!LAHI.length) return algusesse(); naita(); document.querySelector('.sisu').scrollTop = 0; }
function naitaValda(n) { siin = null; vald = n; naita(); document.querySelector('.sisu').scrollTop = 0; }
function algusesse() { siin = vald = null; LAHI = []; naita(); }

/** Vaade: lähimad kohad ja inimene ise, valitud vald või kogu Eesti. */
function vaade() {
  if (siin) { const X = [siin.x, ...LAHI.map(q => q[1].x)], Y = [siin.y, ...LAHI.map(q => q[1].y)], a = Math.min(...X), b = Math.max(...X), u = Math.min(...Y), v = Math.max(...Y); return ymbrus((a + b) / 2, (u + v) / 2, Math.max(700, (b - a) * .72, (v - u) * .8)); }
  const v = vald && VALD.find(v => v.n === vald); if (!v) return KOGU_EESTI; const P = v.K.flat(), X = P.map(p => p[0]), Y = P.map(p => p[1]), la = y => (Math.atan(Math.exp(-y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI, a = Math.min(...X), b = Math.max(...X), u = Math.min(...Y), w = Math.max(...Y), z = Math.max(b - a, w - u) * .08; return [a - z, la(w + z), b + z, la(u - z * 1.6)];
}
function joonista(t) {
  const m = MOB(); if (K) sihi(vaade()); if (algus && K) { PIND.eesti = [...SIHT]; algus = false; } if (liigub()) L.uuesti(); joonistaPind(); if (!K) return;
  const km = kilomeeter(), q = (m ? 1.9 : 3.1) * piir(1, 2.6, Math.sqrt(km / (m ? 1 : 2))), P = K.filter(k => k.V).map(k => [...lestis(k.x, k.y), k]).filter(([x, y]) => x > -40 && x < W + 40 && y > -40 && y < H + 40), rahvast = P.length < 60;
  vahele('vallad', [vald, VALD.length].join(), () => { c.fillStyle = 'rgba(11,15,45,.42)'; c.fillRect(0, 0, W, H); kaardil(() => { for (const v of VALD) { const on = v.n === vald; c.fillStyle = on ? 'rgba(120,140,255,.34)' : 'rgba(110,126,200,.16)'; c.fill(v.tee); c.strokeStyle = on ? '#ffd0a6' : 'rgba(223,230,245,.2)'; c.lineJoin = 'round'; c.lineWidth = px(on ? 1.8 : m ? .6 : 1); c.stroke(v.tee); } }); });
  P.forEach(([x, y, k], i) => { if (vald && k.k !== vald) c.globalAlpha = .35; else hele(x, y, q * 4, '#ffc27a', .3 + .08 * Math.sin(t / 900 + i)); ketas(x, y, q, '#ffd9a0'); c.globalAlpha = 1; });
  KATE = []; hoia([siin?.t, siin?.x, vald].join(), 0, 0, true);
  if (siin) {
    const [x, y] = lestis(siin.x, siin.y); [...LAHI].reverse().forEach(([, k], i) => { const e = i === LAHI.length - 1; if (!e) c.setLineDash([4, 6]); triip(e ? '#ff9a5c' : 'rgba(255,255,255,.6)', e ? (m ? 3 : 4) : 1.6, () => { c.moveTo(x, y); c.lineTo(...lestis(k.x, k.y)); }); c.setLineDash([]); });
    LAHI.forEach(([, k], i) => { const [a, b] = lestis(k.x, k.y); ketas(a, b, q * 1.4, '#0b0f2d'); ketas(a, b, q * 1.1, i ? '#ffd9a0' : '#ff8a47'); KATE.push([a - q, b - q, a + q, b + q]); }); ketas(x, y, m ? 8 : 11, '#fff'); ketas(x, y, m ? 5 : 7, '#3f78e6'); KATE.push([x - 8, y - 8, x + 8, y + 8]);
    LAHI.forEach(([d, k], i) => { const [a, b] = lestis(k.x, k.y), z = m ? 13 : 17, T = `${kaugus(d)}`, o = { k: z, p: 800, s: '#0b0f2d', v: i ? '#fff' : '#ffb98a' }, w = laius(T, z, 800) / 2 + 6; pisisilt(T, servas(a, w), b - q - 8, o) || pisisilt(T, servas(a, w), b + q + z + 5, o) || pisisilt(T, servas(a + q + w, w), b + z * .35, o); });
  } else if (vald) { const v = VALD.find(v => v.n === vald); if (!rahvast) return; for (const [x, y, k] of P) if (k.k === v.n) pisisilt(lyhem(k.n), servas(x, laius(lyhem(k.n), m ? 12 : 14, 600) / 2 + 6), y - q - 6, { k: m ? 12 : 14, p: 600, s: '#0b0f2d' }); }
  else { linnad(); vallanimed('', 1.5); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen hääletuskohti …</p>'; let a; try { [a] = await Promise.all([andmed('haaletuskoht'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  PAEV0 = a.kuni; UUED = a.valimine === 'RK_2027'; K = a.read.map(([x, y, n, t, k, o, r, V, E, L]) => ({ x, y, n, a: t.replace(/(, [^,]+)\1$/, '$1'), k, o, r, V, E, L }));
  const omaVald = k => VALD.find(v => v.n === k.t), ava = k => { const v = omaVald(k); if (v) naitaValda(v.n); else naitaKohta(k); }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); ava(k); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  L = lava(joonista, { klops: (x, y) => { const p = maapunkt(x, y); if (p[0] > 36e4 && p[0] < 75e4 && p[1] > 637e4 && p[1] < 664e4) siit(...LEST.ll(...p)); else teade('See koht jääb Eestist välja.'); } }); L.osutab(true);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) ava(k); else algusesse(); return true; };
  $('info').addEventListener('click', e => { if (e.target.closest('.tagasi')) tyhjaks(); }); $('info').addEventListener('change', e => { if (e.target.id !== 'vald') return; const v = VALD.find(v => v.n === e.target.value); if (!v) return tyhjaks(); const [x, y] = LEST.xy(v.x, (Math.atan(Math.exp(-v.y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI), k = { t: v.n, x, y }; kirjuta(v.n); vali(k); });
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); ava(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); } alusta(siit, Promise.resolve()); laePind(() => L.uuesti());
})();
