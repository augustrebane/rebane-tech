// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete avaleht: „Täna sinu kodus" – elektri hind, virmalised ja päike valitud kohas. Arvutused tulevad elektri ja virmaliste lehe failidest
const TANA_EN = document.documentElement.lang === 'en', TANA_V = document.currentScript?.src.match(/\?v=\w+$/)?.[0] || '', koodid = {};
/** Laeb koodifaili üks kord. Tõlgitud failidel on inglise lehel oma variant. */
const laeKood = (tee, tolgitud) => koodid[tee] ??= new Promise((ok, ei) => document.head.append(Object.assign(document.createElement('script'), { src: tee + (tolgitud && TANA_EN ? '.en.js' : '.js') + TANA_V, onload: ok, onerror: () => { delete koodid[tee]; ei(Error(tee)); } })));
const laeKaardiabi = () => laeKood('yhis/kaart', true);
/* Üks pilt: mäe kõrgus on elektri hind, taevas on valge ja pime aeg, rebane istub praeguse kellaaja kohal. Pealkiri ütleb, mida täna teha. */
const Tana = (() => {
  const H = 36e5, HELE = '#7df0c3'; let koht = null, nr = 0, tehtud = 0, viimane = null, laius = 0, louend, A = {}; // A: hinnad P, odavaim ja kalleim aeg o, tase, päevad, virmalised
  const kast = () => $('t-pilt'), rida = (id, t) => { const e = $(id); e.querySelector('small').textContent = t; e.classList.remove('ootab'); };
  const segu = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const skaala = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x < L[i][0]) return segu(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L.at(-1)[1]; };
  const senti = v => Hind.arv(v / 10 * Hind.KM), kl = t => Hind.kellaaeg(t / 1000), kunas = t => Hind.kuup(t / 1000) === Hind.tana() ? 'today' : 'tomorrow';
  /** Kui kaks tundi alates praegusest on peaaegu sama odavad kui kõige odavam aeg, siis ongi odavaim aeg praegu: muidu oleks praegune hind pildil „odavaimast“ madalam. */
  const lahim = (P, o) => { const t = Hind.nyyd(), L = P.filter(([a]) => a + Hind.VEERAND > t).slice(0, 8); if (!o || L.length < 8) return o; const h = Hind.kesk(L.map(r => r[1])); return h <= o.hea.h + Math.max(1.5, Math.abs(o.hea.h) * .04) ? { ...o, hea: { ...o.hea, a: L[0][0], l: L[0][0] + 7200, h } } : o; };
  const osaPaevast = t => { const h = parseInt(kl(t)); return h < 6 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };

  const valgeAeg = p => `${kl(Math.ceil(p.tous / 6e4) * 6e4)}–${kl(Math.floor(p.loojang / 6e4) * 6e4)}`;
  /** Mida täna teha: millal on elekter odav ja millal kallis. */
  function lause() {
    const { P, o, virm } = A, ees = virm?.v === 2 ? `Northern lights tonight, ${virm.millal}. ` : ''; if (!P) return ees || (!A.viga && A.paevad?.[0] ? `Daylight today: ${valgeAeg(A.paevad[0])}.` : A.viga ? 'The data could not be loaded right now.' : 'Could not load electricity prices right now.'); if (!o) return ees + 'Tomorrow’s electricity prices arrive in the afternoon.';
    const a = o.hea.a * 1000, b = o.halb.a * 1000, korda = o.hea.h > 4 ? o.halb.h / o.hea.h : 9, kohe = a <= Date.now(); if (korda < 1.25) return ees + 'Electricity costs almost the same all the time.';
    const palju = korda >= 4 && korda < 9 ? 'over four times as much' : korda >= 3 && korda < 4 ? 'over three times as much' : korda >= 2 && korda < 3 ? 'more than twice as much' : korda >= 9 ? 'much more' : korda >= 1.5 ? 'over 1.5 times as much' : 'slightly more';
    return ees + (kohe ? 'Do the laundry now.' : `Do the laundry ${osaPaevast(a) === 'night' && a - Date.now() < 12 * H ? 'tonight' : kunas(a)} at ${kl(a)}.`) + ' ' + (b <= Date.now() ? 'Electricity is at its most expensive now.' : `Electricity costs ${palju} ${kunas(b) === 'today' ? osaPaevast(b) === 'night' ? 'tonight' : 'this ' + osaPaevast(b) : osaPaevast(b) === 'night' ? 'early tomorrow' : 'tomorrow ' + osaPaevast(b)}${kohe ? '' : / as /.test(palju) ? ' as at that hour' : ' than at that hour'}.`);
  }
  function joonista() {
    const { P, o, la, lo } = A, e = kast(), T = Date.now(); if ('P' in A || A.viga) $('t-lause').textContent = lause(); e.hidden = !!A.viga; const W = laius = e.clientWidth; if (!W || la === undefined) return;
    const tel = W < 700, HH = tel ? 350 : 360, lopp = P ? P.at(-1)[0] * 1000 + 9e5 : T + 26 * H, t1 = Math.min(lopp, T + 31 * H), t0 = Math.min(T - (tel ? 4 : 2) * H, t1 - 14 * H), x = t => (t - t0) / (t1 - t0) * W, korg = t => paike(t, la, lo).korgus, hor = HH - 118, n1 = v => v.toFixed(1);
    // Taevas päikese kõrguse järgi
    const st = [], gl = []; for (let i = 0; i <= 60; i++) { const k = korg(t0 + (t1 - t0) * i / 60), s = (i / 60).toFixed(3); st.push(`<stop offset="${s}" stop-color="${skaala([[-14, '#141a48'], [-7, '#232356'], [-3, '#453a78'], [1, '#6f86c4'], [6, '#6b9cd6']], k)}"/>`); gl.push(`<stop offset="${s}" stop-color="#ffb27a" stop-opacity="${Math.max(0, 1 - Math.abs(k + .5) / 6).toFixed(2)}"/>`); }
    const tahed = []; for (let i = 0; i < (tel ? 44 : 100); i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, X = r(1) * W, Y = 8 + r(2) * (HH - 200), on = Math.min(1, Math.max(0, (-6 - korg(t0 + (t1 - t0) * X / W)) / 4)); if (on) tahed.push([X, Y, `<circle cx="${n1(X)}" cy="${n1(Y)}" r="${(.7 + (i % 3) * .45).toFixed(1)}" fill="#fff" opacity="${((.35 + (i % 4) / 7) * on).toFixed(2)}"/>`]); }
    const sildid = [], takistus = []; // sildid ei tohi üksteist ega rebast katta
    louend ||= document.createElement('canvas').getContext('2d'); const S1 = tel ? 17 : 20, S2 = tel ? 13 : 14.5, lai = (t, s, w) => { louend.font = `${w} ${s}px Bricolage, system-ui`; return louend.measureText(t).width; };
    /** Paneb sildi koha X kohale nii madalale kui mahub. Silt jääb kogu laiuses mäest kõrgemale. Kui ees on rebane, päike või teine silt, nihkub silt kõrvale või üles.
     * `B`: sildi read hinna all. Mitu varianti tähendab, et kitsam kolmerealine silt läheb käiku siis, kui see mahub oma punktile palju lähemale. */
    const silt = (X, Y, a, B, vars) => {
      const vaba = (x0, y0, x1, y1) => !takistus.some(q => x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]), samm = tel ? 17 : 19; let p = null;
      B.forEach((read, n) => {
        const w = Math.max(lai(a, S1, 800), ...read.map(t => lai(t, S2, 600))) / 2 + 5, all = S2 + 8 + (read.length - 1) * samm;
        for (const k of [0, -.45, .45, -.8, .8]) { const cx = Math.max(w + 6, Math.min(W - w - 6, X + k * w)), hind = Math.abs(k * w) * .7 + n * 24; if (vars && Math.abs(cx - X) > w - 4) continue; let tipp = HH; for (let u = cx - w; u <= cx + w; u += 4) tipp = Math.min(tipp, yAt(u)); for (let y = Math.min(Y, tipp - all - 4); y > S1 + 8 && !(p && Y - y + hind >= p[2]); y -= 5) if (vaba(cx - w, y - S1, cx + w, y + all) && (!vars || vaba(X - 2, y + all, X + 2, vars[1] - 8))) { p = [cx, y, Y - y + hind, w, all, read]; break; } }
      });
      if (!p) return false; const [cx, y, , w, all, read] = p; takistus.push([cx - w, y - S1, cx + w, y + all]); if (vars) takistus.push([X - 3, y, X + 3, vars[1]]);
      sildid.push((vars ? `<path d="M${n1(X)} ${n1(vars[1])}V${n1(y + all + 2)}" stroke="${vars[2]}" stroke-width="2"/>` : '') + `<g text-anchor="middle" fill="#fff"><text x="${n1(cx)}" y="${n1(y)}" font-weight="800" font-size="${S1}" letter-spacing="-.4">${a}</text>${read.map((t, i) => `<text x="${n1(cx)}" y="${n1(y + samm * (i + 1))}" opacity=".9" font-size="${S2}" font-weight="600">${t}</text>`).join('')}</g>`); return true;
    };
    // Kus lõpeb üks päev ja algab teine: päeva nimi iga päeva alguses, südaööl täpijoon
    const paevad = [], ood = []; for (let a = t0, t = Math.ceil(t0 / H) * H; ; t += H) {
      const lopus = t >= t1; if (!lopus && parseInt(kl(t))) continue; const xa = Math.max(0, x(a)) + 14, nimi = Hind.paevaNimi(Hind.kuup(a / 1000)), w = lai(nimi, S1, 800);
      if (Math.min(W, x(t)) - xa > w + 8) { paevad.push(`<text x="${n1(xa)}" y="30">${nimi}</text>`); takistus.push([xa, 10, xa + w, 38]); } if (lopus) break; if (x(t) > 8 && x(t) < W - 8) ood.push(x(t)); a = t;
    }
    // Mägi: tunni keskmine hind
    let magi = '', yAt = () => HH - 60, R = tel ? 70 : 92; const xn = Math.max(R * .5, x(T));
    if (P) {
      const tund = []; for (let t = Math.floor(t0 / H) * H; t < t1; t += H) { const V = P.filter(p => p[0] * 1000 >= t && p[0] * 1000 < t + H).map(p => p[1]); if (V.length) tund.push([t + H / 2, Hind.kesk(V)]); }
      const mx = Math.max(40, ...tund.map(r => r[1])), yy = v => HH - 46 - Math.max(-.12, v / mx) * (tel ? 118 : 138), hea = o ? o.hea.h : 0, halb = o ? Math.max(o.halb.h, hea * 1.6, hea + 20) : mx, varv = v => skaala([[hea, '#46b58c'], [(hea + halb) / 2, '#f0b454'], [halb, '#e0621c']], v);
      const Q = [[t0 - H, tund[0][1]], ...tund, [t1 + H, tund.at(-1)[1]]].map(([t, v]) => [x(t), yy(v)]); let d = `M${n1(Q[0][0])} ${n1(Q[0][1])}`; for (let i = 1; i < Q.length; i++) { const m = n1((Q[i - 1][0] + Q[i][0]) / 2); d += `C${m} ${n1(Q[i - 1][1])} ${m} ${n1(Q[i][1])} ${n1(Q[i][0])} ${n1(Q[i][1])}`; }
      yAt = X => { for (let i = 1; i < Q.length; i++) if (X <= Q[i][0]) { const k = (X - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]); return Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * k * k * (3 - 2 * k); } return Q.at(-1)[1]; };
      const ps = tund.map(([t, v]) => `<stop offset="${Math.max(0, Math.min(1, x(t) / W)).toFixed(3)}" stop-color="${varv(v)}"/>`).join('');
      magi = `<linearGradient id="t-hind">${ps}</linearGradient><path d="${d}V${HH}H0z" fill="url(#t-hind)"/><path d="${d}V${HH}H0z" fill="url(#t-alla)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`;
    } else magi = `<path d="M0 ${HH - 60}H${W}V${HH}H0z" fill="#171b42"/>`;
    const yn = yAt(xn); takistus.push([xn - R * .5, yn - R + 6, xn + R * .5, yn]);
    // Päike keskpäeval: tänane või homne, kui see pildile mahub
    let kaar = '', valge = null; const S = A.paevad?.find(p => { const k = x((p.tous + p.loojang) / 2); return k > (tel ? 26 : 44) && k < W - (tel ? 26 : 44) && p.loojang > T; });
    if (S) { const k = (S.tous + S.loojang) / 2, F = Math.min(tel ? 9 : 11, (hor - 112) / korg(k)), yk = t => hor - 6 - korg(t) * F, cy = yk(k), r = tel ? 15 : 19; let d = ''; for (let t = Math.max(S.tous, t0); t <= Math.min(S.loojang, t1); t += 6e5) { d += (d ? 'L' : 'M') + n1(x(t)) + ' ' + n1(yk(t)); takistus.push([x(t) - 2, yk(t) - 2, x(t) + 2, yk(t) + 2]); } kaar = `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="${n1(x(k))}" cy="${n1(cy)}" r="${r * 1.8}" fill="#ffe08a" opacity=".3"/><circle cx="${n1(x(k))}" cy="${n1(cy)}" r="${r}" fill="#ffd66b"/>`; takistus.push([x(k) - r * 1.7, cy - r * 1.7, x(k) + r * 1.7, cy + r * 1.7]); valge = () => silt(x(k), cy - (tel ? 50 : 60), valgeAeg(S), [['daylight']]); }
    if (P) {
      const nyyd = P.find(([t]) => t * 1000 <= T && T < t * 1000 + 9e5), onKohe = q => o && o[q].a * 1000 <= T, kesk = q => x((o[q].a + o[q].l) * 500);
      if (nyyd) silt(xn, yn - R - (tel ? 24 : 26), `${senti(nyyd[1])} cents`, [[onKohe('hea') ? 'now, cheapest' : onKohe('halb') ? 'now, dearest' : 'now']]);
      if (o && o.halb.h / Math.max(1, o.hea.h) >= 1.25) for (const [q, nimi, v] of [['hea', 'cheapest', HELE], ['halb', 'dearest', '#fff']]) if (!onKohe(q)) { const X = kesk(q), Y = yAt(X), aeg = kl(o[q].a * 1000) + (W < 320 ? '' : '–' + kl(o[q].l * 1000)); if (silt(X, Y - 52, `${senti(o[q].h)} cents`, [[`${nimi} ${aeg}`], [nimi, aeg]], [X, Y, v])) sildid.push(`<circle cx="${n1(X)}" cy="${n1(Y)}" r="5.5" fill="${v}"/>`); }
    }
    valge?.(); const tapid = ood.map(X => { let d = ''; for (let y = 14; y < HH - 34; y += 7) if (!takistus.some(q => X > q[0] - 4 && X < q[2] + 4 && y > q[1] - 4 && y < q[3] + 4)) d += `M${n1(X)} ${y}h0`; return `<path d="${d}" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`; }).join('');
    const telg = []; for (let t = Math.ceil(t0 / H) * H; t < t1; t += H) { const h = parseInt(kl(t)); if (h % (tel ? 6 : 3) === 0 && x(t) > 26 && x(t) < W - 26) telg.push(`<text x="${n1(h ? x(t) : Math.max(38, Math.min(W - 38, x(t))))}" y="${HH - 14}">${h ? String(h).padStart(2, '0') : 'midnight'}</text>`); }
    const q = A.virm?.v ? [A.virm.alg, A.virm.lpp].map(x) : null, virm = q ? `<defs><linearGradient id="t-virm" x2="0" y2="1"><stop stop-color="#5fe3b0" stop-opacity="0"/><stop offset=".62" stop-color="#5fe3b0" stop-opacity="${A.virm.v === 2 ? .5 : .24}"/><stop offset="1" stop-color="#5fe3b0" stop-opacity="${A.virm.v === 2 ? .3 : .14}"/></linearGradient><linearGradient id="t-kuma"><stop stop-color="#000"/><stop offset=".3" stop-color="#fff"/><stop offset=".45" stop-color="#999"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="t-vmask" maskUnits="userSpaceOnUse" x="${n1(q[0] - 110)}" y="0" width="${n1(q[1] - q[0] + 220)}" height="${HH}"><rect x="${n1(q[0] - 110)}" width="${n1(q[1] - q[0] + 220)}" height="${HH}" fill="url(#t-kuma)"/></mask></defs><rect x="${n1(q[0] - 110)}" y="36" width="${n1(q[1] - q[0] + 220)}" height="${HH - 76}" fill="url(#t-virm)" mask="url(#t-vmask)"/>` : '';
    e.innerHTML = `<svg width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}"><defs><linearGradient id="t-taevas">${st.join('')}</linearGradient><linearGradient id="t-koit">${gl.join('')}</linearGradient><linearGradient id="t-alt" x2="0" y2="1"><stop offset=".3" stop-color="#000"/><stop offset=".72" stop-color="#fff"/></linearGradient><mask id="t-mask"><rect width="${W}" height="${HH}" fill="url(#t-alt)"/></mask><linearGradient id="t-yla" x2="0" y2="1"><stop stop-color="#0b0f2d" stop-opacity=".55"/><stop offset=".55" stop-color="#0b0f2d" stop-opacity="0"/></linearGradient><linearGradient id="t-alla" x2="0" y2="1"><stop offset=".45" stop-color="#0b0f2d" stop-opacity="0"/><stop offset="1" stop-color="#0b0f2d" stop-opacity=".72"/></linearGradient></defs><rect width="${W}" height="${HH}" fill="url(#t-taevas)"/><rect width="${W}" height="${HH}" fill="url(#t-koit)" mask="url(#t-mask)"/><rect width="${W}" height="${HH}" fill="url(#t-yla)"/>${tahed.filter(([X, Y]) => !takistus.some(q => X > q[0] - 4 && X < q[2] + 4 && Y > q[1] - 4 && Y < q[3] + 4)).map(t => t[2]).join('')}${virm}${kaar}${magi}${tapid}<g fill="#fff" font-size="${S1}" font-weight="800" letter-spacing="-.4">${paevad.join('')}</g><g fill="#fff" opacity=".88" font-size="13.5" font-weight="600" text-anchor="middle">${telg.join('')}</g>${P ? `<text x="${n1(Math.max(14, ...ood.filter(v => v < 150).map(v => v + 9)))}" y="${HH - 38}" fill="#fff" opacity=".92" font-size="${S2}" font-weight="650">Electricity price, cents/kWh</text>` : ''}<image href="yhis/rebane.webp" x="${n1(xn - R * .5)}" y="${n1(yn - R + 7)}" width="${R}" height="${R}" preserveAspectRatio="xMidYMax meet"/>${sildid.join('')}</svg>`;
  }

  async function elekter(n) {
    try {
      const [a] = await Promise.all([(location.hostname === 'rebane.tech' ? hangi(VARSKE + 'elekter.json', 5000) : Promise.reject()).catch(() => hangi('andmed/elekter.json')), laeKood('elekter/hind', true)]); if (n !== nr) return;
      const P = Hind.read(a.read), r = Hind.praegune(P); A.P = r ? P : null; A.o = r && lahim(P, Hind.ajad(P, 2)); const kuu = Hind.tavaline(a.read); rida('t-elekter', r ? A.viga || !kuu ? `Now ${senti(r[1])} cents` : `30-day average is ${senti(kuu)} cents` : 'No current price');
    } catch (e) { console.warn(e.message); if (n !== nr) return; A.P = null; rida('t-elekter', 'Could not load prices'); }
    joonista();
  }
  function paikene(la, lo) {
    const nyyd = Date.now(), [h, mi] = osad(nyyd), louna = nyyd - (h * 60 + mi - 780) * 6e4, E = paevOn(louna, la, lo), B = paevOn(louna + 864e5, la, lo); A.la = la; A.lo = lo; A.paevad = [E, B].filter(Boolean); if (!E || !B) return rida('t-paike', 'Could not work out the sun times');
    const d = Math.round((B.pikkus - E.pikkus) / 6e4), m = Math.abs(d); rida('t-paike', d ? `Tomorrow is ${m} ${m === 1 ? 'minute' : 'minutes'} ${d > 0 ? 'longer' : 'shorter'}` : 'Tomorrow is just as long');
  }
  async function taevas(n, k) {
    try { await laeKaardiabi(); await Promise.all([laeKood('yhis/maastik'), laeKood('oo/taevas', true), laeKood('virmalised/mudel'), laeKood('elekter/hind', true)]); await laeKood('virmalised/ood'); } catch (e) { console.warn(e.message); if (n === nr) { rida('t-paike', 'Could not work out the sun times'); rida('t-virmalised', 'Could not load data'); A.viga = true; joonista(); } return; }
    if (n !== nr) return; const [lo, la] = k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y); paikene(la, lo); joonista();
    const D = pimeAeg(Date.now(), la, lo, -9); // NOAA suur fail kehtib ainult praeguse tunni kohta, päeval ei ole seda vaja
    const [, W] = await Promise.all([laeRiba(!!D && D.algus - Date.now() < 2 * TUND), pilved([[la, lo]]).catch(e => (console.warn(e.message), null))]); if (n !== nr) return;
    const o = OVAAL || KP ? ooded(lo, la, W, 1)[0] : null; if (!o?.teada) return rida('t-virmalised', 'No forecast right now');
    const a = taistund(o.alg), b = taistund(o.lpp), millal = o.lpp > o.alg ? `${a}–${b}` : `around ${a}`; A.virm = { v: o.v, alg: o.alg, lpp: o.lpp, millal: 'best time ' + millal };
    rida('t-virmalised', !o.v ? { valge: 'The night is too light for them', nork: 'Not visible tonight', pilves: 'Hidden by clouds tonight' }[o.miks] : !W ? `If the sky is clear, ${millal}` : o.v === 1 ? `Possible tonight ${millal}` : `Visible tonight, ${millal}`); joonista();
  }
  /** Näitab osa siis, kui koht on valitud. `oma`: kas see on inimese enda aadress või mujalt valitud koht. */
  function naita(k, oma) {
    const e = $('tana'); e.hidden = !k; viimane = k && [k, oma]; if (!k) { koht = null; nr++; return; } $('r-tana').textContent = oma ? 'Today at your home' : 'Today in this place'; $('t-paev').textContent = new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/Tallinn', weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()) + (k.umbes ? `. The location is approximate, off by up to ${vm(k.umbes)}. Type your address for an exact answer.` : '');
    const v = k.x + '|' + k.y; const veerand = Math.floor(Date.now() / 9e5); if (v === koht && veerand === tehtud) return; // elektri hind muutub iga veerandtunni järel
    const n = ++nr; if (v !== koht) { A = 'P' in A ? { P: A.P, o: A.o } : {}; for (const x of e.querySelectorAll('.tanaread a')) x.classList.add('ootab'); }
    koht = v; tehtud = veerand; elekter(n); taevas(n, k);
  }
  /** Vaatab andmed üle, kui inimene tuleb lehele tagasi või leht on kaua lahti. */
  const uuenda = () => { if (viimane && !document.hidden) naita(...viimane); };
  document.addEventListener('visibilitychange', uuenda); setInterval(uuenda, 6e4); new ResizeObserver(() => { if (kast().clientWidth !== laius) joonista(); }).observe(kast()); document.fonts?.ready.then(() => { if (laius) joonista(); });
  return { naita };
})();
