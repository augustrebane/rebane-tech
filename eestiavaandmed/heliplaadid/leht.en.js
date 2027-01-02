// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Plaadid aasta kaupa: laval on tuntumate esitajate plaadid, paneelis kõik. Andmed: plaadid.json (arvud), naidised.json (lava) ja a/<aasta>.json (tooriistad/avaandmed/muusika.py)
// a/<aasta>.json: [[pealkiri, esitaja, kandja, stiil, [lood]]]
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let D, N; try { [D, N] = await Promise.all([hangi('plaadid.json'), hangi('naidised.json')]); } catch (e) { return viga(info, e); }
  const A0 = D.a, A1 = A0 + D.n.length - 1, KOKKU = D.n.map(r => r.reduce((a, b) => a + b, 0)), MX = Math.max(...KOKKU), LIIK = { s: ['šellakplaat', 'šellakplaati'], v: ['vinüülplaat', 'vinüülplaati'], k: ['kassett', 'kassetti'], c: ['CD', 'CD-d'], d: ['album internetis', 'albumit internetis'], m: ['muu', 'muud'] }, STIIL2 = { p: 'Pop', t: 'Rokk', e: 'Estraad', r: 'Rahvamuusika', k: 'Klassika', o: 'Koorilaul', j: 'Džäss', d: 'Elektrooniline', h: 'Hiphop', v: 'Vaimulik', l: 'Lastele' };
  const V0 = 1984, failid = new Map(), lae = y => { if (!failid.has(y)) failid.set(y, N[y] ? hangi(`a/${y}.json`).catch(e => { failid.delete(y); throw e; }) : Promise.resolve([])); return failid.get(y); }, ALGNE = [$('pealkiri').textContent, $('alapealkiri').textContent];
  let y0 = V0, stiil = '', lahti = null, AV, aeg, KOHAD = [], vahetus = 0, vana = [], hiir = -1;
  const jaotus = y => [...D.v].map((v, i) => [v, D.n[y - A0][i]]).filter(q => q[1]).sort((a, b) => b[1] - a[1]), ja = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0];
  const tekst = y => { const n = KOKKU[y - A0], J = jaotus(y); return [`${y}. aasta`, n ? `Kirjas on ${nf(n)} ${n === 1 ? 'plaat' : 'plaati'}: ${ja(J.map(([v, k]) => `${nf(k)} ${LIIK[v][+(k !== 1)]}`))}.` : 'Sellest aastast ei ole ühtegi plaati kirjas.']; };
  /** Mitu plaati ühes reas ja kui suured, et kõik mahuks. */
  function ruudustik(n, r, vahe) { let b = [1, 0]; for (let k = 1; k <= n; k++) { const q = Math.ceil(n / k), s = Math.min((r.w - vahe * (k - 1)) / k, (r.h - vahe * (q - 1)) / q); if (s > b[1]) b = [k, s]; } return b; }
  function joonista(t) {
    const m = MOB(), r = vaba(); saal(t); const P = (N[y0] || []).slice(0, m ? 6 : 12), nyyd = performance.now(), vahe = m ? 12 : 26, f = rahulik.matches ? 1 : Math.min(1, (nyyd - vahetus) / 420), e = 1 - (1 - f) ** 3; KOHAD = [];
    if (!P.length) { silt(`${y0}`, r.x + r.w / 2, r.y + r.h / 2, { k: m ? 52 : 110, p: 800, v: 'rgba(255,233,201,.75)' }); return; }
    const [k, s0] = ruudustik(P.length, { w: r.w, h: r.h - (m ? 4 : 20) }, vahe), s = Math.min(s0, m ? 150 : 250), ridu = Math.ceil(P.length / k), y1 = r.y + (r.h - ridu * s - (ridu - 1) * vahe) / 2;
    P.forEach((p, i) => { const q = Math.floor(i / k), reas = q === ridu - 1 ? P.length - q * k : k, x = r.x + (r.w - reas * s - (reas - 1) * vahe) / 2 + (i % k) * (s + vahe), y = y1 + q * (s + vahe) + Math.sin(t / 1500 + i * 1.3) * (m ? 1.5 : 3); KOHAD.push([x, y, s, p]); c.save(); c.globalAlpha = e; c.translate(x + s / 2, y + s / 2 + (1 - e) * 26); c.rotate((tekstist(p[0], 3) - .5) * .07); const z = hiir === i ? 1.05 : .97 + .03 * e; c.scale(z, z); kandja(p[2], -s / 2, -s / 2, s, p[0], p[1] || ''); c.restore(); }); if (f < 1 || rahulik.matches && vana !== P) AV?.L.uuesti(); vana = P;
  }
  const alusel = (x, y) => KOHAD.findIndex(q => x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[2]);
  const klops = (x, y) => { const q = KOHAD[alusel(x, y)]; if (q) avaPlaat(q[3][0], q[3][1], q[3][2]); };
  const rida = (p, i) => `<li><button type="button" data-p="${i}"><b>${esc(p[0])}</b><small>${[p[1] && esc(p[1]), LIIK[p[2]][0]].filter(Boolean).join(', ')}</small></button></li>`;
  async function loend() {
    const y = y0; lahti = null; document.body.classList.remove('yksikul'); [$('pealkiri').textContent, $('alapealkiri').textContent] = ALGNE; let L; try { L = await lae(y); } catch (e) { if (y === y0) viga(info, e); return; } if (y !== y0 || lahti) return;
    const S = new Map(); for (const p of L) if (p[3]) S.set(p[3], (S.get(p[3]) || 0) + 1); if (!S.has(stiil)) stiil = ''; const V = L.map((p, i) => [p, i]).filter(([p]) => !stiil || p[3] === stiil); if (!L.length) return sisuks(''); const SJ = [...S].sort((a, b) => b[1] - a[1]);
    sisuks(`${SJ.length > 1 ? valik('s', [['', 'All'], ...SJ.map(([k]) => [k, STIIL2[k]])], stiil, 'Muusika stiil') : ''}<h2>${y}. aasta plaadid</h2><ul class="loorida">${V.slice(0, 30).map(([p, i]) => rida(p, i)).join('')}</ul>${V.length > 30 ? `<details class="veel"><summary>Näita rohkem (${V.length - 30})</summary><ul class="loorida">${V.slice(30).map(([p, i]) => rida(p, i)).join('')}</ul></details>` : ''}`);
  }
  async function avaPlaat(nimi, kes, liik) { let L; AV.riba.peata(); try { L = await lae(y0); } catch (e) { return viga(info, e); } const i = L.findIndex(p => p[0] === nimi && p[1] === kes && p[2] === liik); if (i >= 0) naitaPlaati(L[i]); }
  function naitaPlaati(p) {
    lahti = p; document.body.classList.add('yksikul'); leheKoht(1); document.querySelector('.sisu').scrollTop = 0; $('pealkiri').textContent = p[0]; $('alapealkiri').textContent = `${p[1] ? `${p[1]}. ` : ''}${LIIK[p[2]][0].replace(/^./, s => s.toUpperCase())}, ${y0}.`;
    sisuks(`${tagasiNool(`${y0}. aasta plaadid`, ' data-t="algus"')}${p[4].length ? `<h2>Lood sellel plaadil</h2><ol class="loorida nummerdatud">${p[4].map(t => `<li><a href="../laulud/en.html#${encodeURIComponent(t.replace(/\s*\([^)]*\)$/, ''))}"><b>${esc(t)}</b></a></li>`).join('')}</ol><p class="mut">Vajuta loole ja vaata, kes selle kirjutas ja kes on seda veel esitanud.</p>` : '<p>Selle plaadi lugusid ei ole andmetes kirjas.</p>'}`);
  }
  AV = ajalava({ min: A0, max: A1, v: V0, nimi: 'Year', tekst, silt: y => `${y}`, margid: [[A0, `${A0}`], [1950, '1950'], [A1, `${A1}`]], mangi: 2.2, tulbad: () => KOKKU.map(n => n ? Math.max(.03, n / MX) : 0), muutus: y => { if (y === y0 && !lahti && failid.has(y)) return; y0 = y; vahetus = performance.now(); clearTimeout(aeg); aeg = setTimeout(function oota() { if (AV.riba.kaib()) aeg = setTimeout(oota, 400); else loend(); }, 260); }, joonista, klops, aadress: false });
  AV.L.C.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = AV.L.C.getBoundingClientRect(), i = alusel(e.clientX - r.left, e.clientY - r.top); if (i !== hiir) { hiir = i; AV.L.osutab(i >= 0); AV.L.uuesti(); } });
  info.addEventListener('click', async e => { const b = e.target.closest('[data-p], [data-s], [data-t]'); if (!b) return; if (b.dataset.p) naitaPlaati((await lae(y0))[b.dataset.p]); else if (b.dataset.s !== undefined) { stiil = b.dataset.s; loend(); } else { loend(); document.querySelector('.sisu').scrollTop = 0; } }); loend();
})();
