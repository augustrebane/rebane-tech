// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Hääletuskohad öisel kaardil: iga tuli on hoone, kus sai valimispäeval hääletada. Fail haaletuskoht.json (tooriistad/avaandmed/valimine.py), rida on [x, y, hoone, aadress, linn või vald, Tallinna linnaosa, ringkond, avatud valimispäeval, eelhääletamise päevad, kas pääseb ratastooliga]
let K, labi = Date.now() > Date.UTC(2027, 2, 7, 18), UUED = false, PAEV0, siin = null, vald = null, LAHI = [], L, kirjuta, algus = true;
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
const KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], nr = p => INGLISE ? p : `${p}.`;
/** „1013-1014,1017-1018“ → „13.–14. ja 17.–18. oktoobril“; kõik eelhääletamise päevad on ühes kuus. */
const paevad = s => { const V = s.split(',').map(q => q.split('-')); return `${V.map(([a, b]) => a === b ? nr(+a.slice(2)) : `${nr(+a.slice(2))}–${nr(+b.slice(2))}`).join(' and ')} ${KUUL[+V[0][0].slice(0, 2) - 1]}`; };
const lyhem = s => s.length > 48 ? s.slice(0, 46).replace(/[\s,]+\S*$/, '') + ' …' : s, tanav = q => q.a.split(', ')[0], kohti = n => `${n} ${n === 1 ? 'place' : 'places'}`, vallas = n => n;
/** Inimese ringkond, kui see on teada: siis näitame ainult selle ringkonna jaoskondi. Kohalikel valimistel on ringkond tema vald või linn, piiri ääres ei pruugi see teada olla. */
const omad = k => {
  const v = VALD.length ? VALD[vallaks(k)] : null; if (!v) return K; if (!UUED) return K.filter(q => q.k === v.n); const r = ringkonnas(v); if (r) return K.filter(q => q.r === r);
  const o = K.find(q => q.o && k.pikk?.includes(q.o.replace(/ linnaosa$/, ''))); return K.filter(q => o ? q.r === o.r : q.k === 'Tallinn');
};
function otsiLahimad() { LAHI = siin ? omad(siin).filter(q => q.V).map(q => [Math.hypot(q.x - siin.x, q.y - siin.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 3) : []; }
const kaugus = d => d < 30 ? 'right here' : vm(d), aasta = () => PAEV0.slice(0, 4);
function naita() {
  const A = K.filter(q => q.V), V = vald && K.filter(q => q.k === vald), avatud = V?.filter(q => q.V), eel = V?.filter(q => q.E), marge = UUED ? '' : `<p><b>There is no list of 2027 polling places yet.</b> ${Date.now() < Date.UTC(2027, 0, 6, 22) ? 'Municipalities will name them by 6 January.' : 'They will appear here once the State Electoral Office has published the list.'} These are the places used in the local elections of October 2025.</p>`;
  $('pealkiri').textContent = siin ? LAHI[0][0] < 30 ? 'The nearest polling place is right here' : `The nearest polling place is ${vm(LAHI[0][0])} away` : vald ? `${vallas(vald)} ${UUED && !labi ? 'has' : 'had'} ${kohti(avatud.length)} to vote` : 'Where is the nearest polling place?';
  $('alapealkiri').textContent = siin ? `${lyhem(LAHI[0][1].n)}, ${LAHI[0][1].a}.` : vald ? `These ${UUED ? `${labi ? 'were' : 'are'} open on 7 March 2027` : 'were open on election day in 2025'}, 9:00–20:00.` : `Enter an address or tap the map. Each light is a building where you ${UUED ? `${labi ? 'could' : 'can'} vote on 7 March 2027` : 'could vote on election day in 2025'}. There ${UUED && !labi ? 'are' : 'were'} ${A.length}.`;
  sisuks(`${siin || vald ? tagasiNool('All of Estonia') : ''}${siin ? `<h2>The three nearest <small>${UUED ? 'Open on election day, 7 March 2027' : 'Open on election day in 2025'}</small></h2>${faktid(LAHI.map(([d, q]) => [`${esc(lyhem(q.n))}<br><small>${esc(tanav(q))}${q.E ? `. Advance voting ${paevad(q.E)}` : ''}</small>`, kaugus(d)]))}${siin.umbes ? `<p class="mut umbkaudne">Your location is approximate, within ${vm(siin.umbes)}.</p>` : ''}` : ''}${marge}
    <label class="ametivalik">Choose a town (linn) or municipality (vald)<select id="vald"><option value="">All of Estonia</option>${VALD.map(v => `<option${v.n === vald ? ' selected' : ''}>${v.n}</option>`).join('')}</select></label>
    ${vald ? `<h2>${vald} <small>Open on election day</small></h2>${faktid([...avatud].sort((a, b) => a.n.localeCompare(b.n, 'et')).slice(0, 12).map(q => [esc(lyhem(q.n)), esc(tanav(q))]))}${avatud.length > 12 ? `<p class="mut">There are ${avatud.length - 12} more. Enter an address to see the nearest.</p>` : ''}${faktid([[UUED ? 'Open for advance voting' : 'Was open for advance voting', kohti(eel.length)]])}` : siin ? '' : `<h2>Polling places in numbers</h2>${faktid([['Open on election day', nf(A.length)], ['Open for advance voting', nf(K.filter(q => q.E).length)], ['Buildings without wheelchair access', nf(K.filter(q => !q.L).length)], ['Polling stations in the 2007 parliamentary election', '657'], ['Polling stations in the 2023 parliamentary election', '405']])}`}
    <h2>What should you bring?</h2><p>An identity document: an ID card, passport or driving licence. You do not need the election information leaflet.</p>`);
  L?.nimi(`A map of Estonia at night, where each light is a polling place. ${$('pealkiri').textContent}`); L?.uuesti();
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
  $('info').innerHTML = '<p class="ootab">Loading polling places …</p>'; let a; try { [a] = await Promise.all([andmed('haaletuskoht'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  PAEV0 = a.kuni; UUED = a.valimine === 'RK_2027'; K = a.read.map(([x, y, n, t, k, o, r, V, E, L]) => ({ x, y, n, a: t.replace(/(, [^,]+)\1$/, '$1'), k, o, r, V, E, L }));
  const omaVald = k => VALD.find(v => v.n === k.t), ava = k => { const v = omaVald(k); if (v) naitaValda(v.n); else naitaKohta(k); }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); ava(k); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  L = lava(joonista, { klops: (x, y) => { const p = maapunkt(x, y); if (p[0] > 36e4 && p[0] < 75e4 && p[1] > 637e4 && p[1] < 664e4) siit(...LEST.ll(...p)); else teade('This place is outside Estonia.'); } }); L.osutab(true);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) ava(k); else algusesse(); return true; };
  $('info').addEventListener('click', e => { if (e.target.closest('.tagasi')) tyhjaks(); }); $('info').addEventListener('change', e => { if (e.target.id !== 'vald') return; const v = VALD.find(v => v.n === e.target.value); if (!v) return tyhjaks(); const [x, y] = LEST.xy(v.x, (Math.atan(Math.exp(-v.y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI), k = { t: v.n, x, y }; kirjuta(v.n); vali(k); });
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); ava(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); } alusta(siit, Promise.resolve()); laePind(() => L.uuesti());
})();
