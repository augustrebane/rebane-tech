// Riigikogu lõpphääletused: üks hääletus koos kõigi 101 saadiku häälega (leht avaneb viimase hääletusega) ja aasta keskmine. Andmed ja istekohad on failis yhis/saadikud.js; nimi viib lehele „Saadik“
let D, R, S, F, vaade = 'h', h, avatud = -1, kes = null, L, riba, KESK, TAPNE, nupud, ajastus, SILT;      // TAPNE: aasta keskmine; KESK: sama täisarvudes ringide jaoks, kokku 101; kes: ring, mida vajutati; SILT: selle sildi kast
const VALIK = ['poolt', 'vastu', 'erapooletu', 'kohal, aga ei hääletanud', 'puudus'], LYHI = i => i === 3 ? 'ei hääletanud' : VALIK[i], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, voeti = q => q[4] < 3;
/** Miks eelnõu läbi läks või ei läinud: poolthäälte arv ja see, mis otsustas (q[4]). */
const POHJUS = ([a, b], miks) => miks === 3 ? `Poolt hääletas ${a} saadikut, vaja oli 51.` : `Poolt hääletas ${a} saadikut, ${b ? `vastu ${b}` : 'vastu ei olnud keegi'}.`;
/** Osad täisarvudeks nii, et summa on täpselt `n`. */
const jaota = (V, n) => { const f = V.map(Math.floor); let j = n - f.reduce((a, b) => a + b, 0); V.map((v, i) => [v - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (j-- > 0) f[i]++; }); return f; };
/** Fraktsiooni liikmed hääletuse ajal: hääle järgi reas, sama hääl tähestiku järjekorras. */
const LIIKMED = {}, liikmed = f => LIIKMED[`${h} ${f.i}`] ??= S.filter(s => haal(s, h) >= 0 && fraktsioonis(s, h) === f.i).sort((a, b) => haal(a, h) - haal(b, h));
const ryhmad = () => F.filter(f => liikmed(f).length);

function naita() {
  const kesk = vaade === 'k', s = kesk ? KESK : R[h][3], aasta = D.kuni.slice(0, 4), J = R.map(q => haali(q[3])), mx = Math.max(...J), mn = Math.min(...J), paevad = v => [...new Set(R.filter((_, i) => J[i] === v).map(q => paev(q[0])))].join(' ja '), q = R[h]; document.body.classList.toggle('haaletusega', !kesk); $('ajad').hidden = $('eelnou').hidden = $('eelnousilt').hidden = kesk;
  $('pealkiri').textContent = kesk ? `Keskmiselt andis hääle ${haali(KESK)} saadikut 101-st` : voeti(q) ? 'Eelnõu läks läbi' : 'Eelnõu ei läinud läbi';
  $('alapealkiri').textContent = kesk ? `Arvesse läks ${R.length} avalikku lõpphääletust ${paev(D.algus, 'st')} ${paev(D.kuni, 'ni')} ${aasta}.` : POHJUS(q[3], q[4]); const [nimi, lisa] = kesk ? [] : lihtne(q); if (!kesk) $('eelnou').innerHTML = `<b>${esc(nimi)}</b>${lisa ? `<small>${esc(lisa)}</small>` : ''}`;
  sisuks(kesk ? `<button type="button" class="nupp vaikne" data-v="h">Vaata üksikuid hääletusi</button><h2>Hääled keskmiselt <small>Saadikuid 101-st</small></h2>${faktid(VALIK.map((n, i) => [MARK(i) + n, kymnendik(TAPNE[i])]))}<h2>Aasta jooksul</h2>${faktid([[`Kõige rohkem hääletajaid, ${paevad(mx)}`, `${mx}`], [`Kõige vähem hääletajaid, ${paevad(mn)}`, `${mn}`], ['Eelnõusid läks läbi', `${R.filter(voeti).length} ${R.length}-st`]])}<p class="mut">Välja jäid umbusaldushääletused (${D.umbusaldusi})${D.salajasi ? ` ja salajased hääletused (${D.salajasi})` : ''}.</p>`
    : `<h2>Kuidas fraktsioonid hääletasid? <small>Vajuta ja näed nimesid</small></h2>${fraktsioonid()}${nimi === eelnou(q) ? '' : `<h2>Eelnõu ametlik nimi</h2><p>${esc(eelnou(q))}</p>`}<h2>Teised hääletused <small>Vajuta ja vaata</small></h2><ul class="haaletused">${[0, 1, 2, 3, 4].map(k => piir(0, R.length - 5, h - 2) + 4 - k).map(i => `<li><button type="button" data-k="${i}" aria-pressed="${i === h}"><span>${esc(lyhem(lihtne(R[i])[0], 90))}<small>${paev(R[i][0])}: poolt ${R[i][3][0]}, vastu ${R[i][3][1]}. ${voeti(R[i]) ? 'Läks läbi' : 'Ei läinud läbi'}</small></span></button></li>`).join('')}</ul><button type="button" class="nupp vaikne" data-v="k">Vaata aasta keskmist</button>`);
  L?.nimi(`101 ringi poolkaares, värv näitab häält. ${$('pealkiri').textContent}${kesk ? '' : `: poolt ${s[0]}, vastu ${s[1]}`}.`); L?.uuesti();
}
/** Fraktsioonid ridadena; avatud real on nimed hääle kaupa tähestiku järjekorras. */
const fraktsioonid = () => `<ul class="voldik">${ryhmad().map(f => { const A = fraktsiooniArv(h, f.i), on = avatud === f.i, K = [0, 1, 2, 3, 4].filter(k => A[k]); return `<li><button type="button" data-f="${f.i}" aria-expanded="${on}" aria-label="${f.n}: ${K.map(k => `${VALIK[k]} ${A[k]}`).join('; ')}"><span><strong>${f.n}</strong><small class="haalesonad">${K.map(k => `<span>${MARK(k)}${A[k]} ${LYHI(k)}</span>`).join('')}</small><i class="haaleriba">${K.map(k => `<s style="--n:${A[k]};--c:${HAALEVARV[k]}"${k === 4 ? ' class="puudu"' : ''}></s>`).join('')}</i></span></button>${on ? K.map(k => `<h3>${MARK(k)}${VALIK[k]}</h3><ul class="nimeruudud">${liikmed(f).filter(s => haal(s, h) === k).map(s => `<li><a href="${saadikuLink(s)}">${esc(s.n)}</a></li>`).join('')}</ul>`).join('') : ''}</li>`; }).join('')}</ul>`;
/** Uus vaade. Aadress läheb brauseri ajalukku, liuguriga liikudes ainult asendub. */
function mine(uus, kirja = true) {
  clearTimeout(ajastus); kes = null; if (uus.h !== undefined) h = uus.h; vaade = uus.vaade; if (kirja) ajalukku('#' + (vaade === 'k' ? 'keskmine' : encodeURIComponent(haaletuseTunnus(h)))); if (riba.v() !== h) riba.sea(h); nupud(h); naita(); document.querySelector('.sisu').scrollTop = 0; if (document.activeElement === document.body) fookusesse();
}
const seisust = t => { const i = haaletusTunnusest(t); return t === 'keskmine' ? { vaade: 'k' } : { vaade: 'h', h: i < 0 ? R.length - 1 : i }; };

/* Joonis */
/** Kohad pildil; all on ruum värvide seletusele. */
const istmed = () => vaade === 'k' ? kohad(undefined, 0, MOB() ? 52 : 40) : kohad(ryhmad().map(f => liikmed(f).length), MOB() ? 14 : 22, MOB() ? 34 : 40);
/** Mida värvid tähendavad. Ühe hääletuse pildil on poolt ja vastu keskel suurelt, siin on ainult ülejäänud; üle ruumi läheb kahte ritta. */
function varvid(cx, y, ruum, haaled) {
  const k = MOB() ? 13 : 16, d = k * .42, vahe = k * 1.25, O = VALIK.map((_, i) => [i, `${haaled ? `${haaled[i]} ` : ''}${LYHI(i)}`]).filter(([i]) => !haaled || i > 1 && haaled[i]); c.font = `600 ${k}px Bricolage, system-ui, sans-serif`; const w = q => d * 2 + k * .45 + c.measureText(q[1]).width, pikk = L => L.reduce((s, q) => s + w(q) + vahe, -vahe), pool = O.length > 3 ? 3 : 2;
  (pikk(O) <= ruum ? [O] : [O.slice(0, pool), O.slice(pool)]).forEach((L, n) => { let x = cx - pikk(L) / 2; for (const q of L) { iste(x + d, y + n * k * 1.6, d, q[0]); silt(q[1], x + d * 2 + k * .45, y + n * k * 1.6 + k * .36, { k, v: '#dfe6f5', p: 600, j: 'left', l: 0 }); x += w(q) + vahe; } });
}
/** Jagamispildil (1) ja esilehe plaadil (2) on viimane hääletus, kus oli nii poolt- kui ka vastuhääli, ja juhist ei ole. */
let pildil = 0; window.pildiks = async kast => { while (!L || !R) await new Promise(r => setTimeout(r, 50)); pildil = kast ? 2 : 1; h = R.map(q => q[3][0] > 9 && q[3][1] > 9).lastIndexOf(true); L.uuesti(); };
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#1d1f52', '#3b3270']); if (!R) return; const kesk = vaade === 'k', G = kesk ? null : ryhmad(), K = istmed(), { cx, cy, S: s, P, d } = K, haaled = kesk ? KESK : R[h][3], Z = kesk ? KESK.flatMap((n, k) => Array(n).fill(k)) : G.flatMap(f => liikmed(f).map(q => haal(q, h))), y = cy + s * .055; hele(cx, cy, s * 1.05, '#8ea3e6', .16);
  P.forEach(([x, y], i) => iste(x, y, d, Z[i])); if (!kesk && pildil < 2) kaarenimed(G.map(f => [f.n, f.tahis]), K);
  const k = Math.max(m ? 12 : 16, s * .062); if (kesk) { kiri(`${haali(haaled)}`, cx, cy - s * .06, s * .27, '#fff', 800); kiri('andis hääle', cx, y, k, '#c3cdea', 600); } else ['poolt', 'vastu'].forEach((n, i) => { const x = cx + s * (i ? .17 : -.17); kiri(`${haaled[i]}`, x, cy - s * .06, s * .2, HAALEVARV[i], 800); kiri(n, x, y, k, '#dfe6f5', 600); });
  if (pildil === 2) return; varvid(cx, y + (m ? 44 : 70), W - 24, kesk ? null : haaled); kiri(kesk ? `1 ring on 1 saadik, ${D.kuni.slice(0, 4)}. aasta keskmine` : pildil ? '1 ring on 1 saadik' : '1 ring on 1 saadik. Vajuta ja näed nime.', cx, y + (m ? 24 : 40), m ? 12 : 16, '#c3cdea', 600);
  SILT = null; const i = kes ? G?.flatMap(liikmed).indexOf(kes) ?? -1 : -1; if (i < 0) return; const [a, b] = P[i], z = haal(kes, h); c.strokeStyle = '#fff'; c.lineWidth = m ? 2.5 : 3.5; c.beginPath(); c.arc(a, b, d + (m ? 2.5 : 4), 0, 7); c.stroke();
  SILT = margis(a, b - d - (m ? 58 : 80), `${kes.n}, ${liikmeKohta(F.find(f => f.i === fraktsioonis(kes, h)))}`, `${VALIK[z]} ›`, { v: HAALEKIRI[z], k2: m ? 16 : 22 });
}
/** Vajutus ringile näitab nime ja häält, vajutus sildile viib saadiku lehele. */
function vajuta(x, y) {
  if (vaade === 'k') return; if (SILT && x >= SILT[0] && x <= SILT[0] + SILT[2] && y >= SILT[1] && y <= SILT[1] + SILT[3]) { location.href = saadikuLink(kes); return; }
  const i = lahimKoht(istmed(), x, y); kes = i < 0 ? null : ryhmad().flatMap(liikmed)[i]; L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { ({ D, R, S, F } = await laeHaaled()); } catch (e) { return viga($('info'), e); }
  h = R.length - 1; const k = [0, 1, 2, 3, 4].map(i => R.reduce((s, q) => s + q[3][i], 0) / R.length), n = Math.round(haali(k)); TAPNE = k; KESK = [...jaota(k.slice(0, 3), n), ...jaota(k.slice(3), KOHTI - n)]; $('ajad').insertAdjacentHTML('afterend', '<p id="eelnousilt" hidden>Mida hääletati?</p><div id="eelnou" hidden></div>'); L = lava(joonista, { klops: vajuta }); const kuus = q => q[0].slice(5, 7), margid = ['01', '06', '10'].map(k => R.findIndex(q => kuus(q) === k)).filter(i => i >= 0);
  riba = ajariba({ min: 0, max: h, v: h, nimi: 'Lõpphääletus', tekst: v => `${paev(R[v][0])}, ${v + 1}. hääletus`, silt: v => paev(R[v][0]), margid: margid.map(i => [i, kuunimi(+kuus(R[i]) - 1)]), muutus: v => { if (v === h || vaade !== 'h') return; h = v; nupud(v); naita(); clearTimeout(ajastus); ajastus = setTimeout(() => { const a = '#' + encodeURIComponent(haaletuseTunnus(h)); ajalugu.koht = kohaTunnus(a); ajalukku(a); }, 350); } }); nupud = sammunupud(riba, h, 'Eelmine hääletus', 'Järgmine hääletus');
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k], [data-f]'); if (!b) return; if (b.dataset.k) return riba.sea(+b.dataset.k); if (b.dataset.f) { avatud = avatud === +b.dataset.f ? -1 : +b.dataset.f; return naita(); } if (b.dataset.v !== vaade) mine({ vaade: b.dataset.v }); };
  ajalugu.on = true; ajalugu.taasta = t => { mine(seisust(t), false); return true; }; mine(seisust(kohaTunnus(location.hash)), false);
})();
