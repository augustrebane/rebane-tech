// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Teema „Mängud“ ühine osa: küsimused järjest, aeg, punktid, tulemus ja edetabel. Küsimused tulevad failist mangud.json (tooriistad/avaandmed/mangud.py). Vajab alus.js, lava.js, esemed.js, tervis.js ja tabel.js
const OIGE = '#7fd8a4', PAKUTUD = '#ff9a5c', HELE = '#dfe6ff', TUHM = '#9fabd2';
const juhuslik = n => Math.floor(Math.random() * n), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = juhuslik(i + 1); [R[i], R[j]] = [R[j], R[i]]; } return R; }, suureks = s => s[0].toUpperCase() + s.slice(1);
/** Küsimuste varu: `vota(n)` annab n küsimust ja kordab neid alles siis, kui kõik on olnud. */
const pakist = L => { let P = []; return n => { const V = []; while (V.length < Math.min(n, L.length)) { if (!P.length) P = sega(L.filter(q => !V.includes(q))); V.push(P.pop()); } return V; }; };
/** Link lehele, kust küsimuse andmed on. */
const leheaadress = leht => `../${leht}/${document.documentElement.lang === 'en' ? 'en.html' : ''}`, lisaks = ([leht, nimi]) => `<a class="lisaks" href="${leheaadress(leht)}"><span>Read more: <b>${nimi}</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>`;
/** Parim tulemus jääb ainult sellesse seadmesse. */
const mangumalu = (voti, v) => { try { const M = JSON.parse(localStorage.getItem('mangud') || '{}'); if (v === undefined) return M[voti]; M[voti] = v; localStorage.setItem('mangud', JSON.stringify(M)); } catch { /* salvestus keelatud */ } };
/** Liugur pakkumise jaoks: näpuga kiiresti, nuppudega täpselt. `loe(v)` on arv sõnadega. */
const mangliugur = ({ min, max, samm = 1, v, nimi, loe }) => `<div class="mangliugur"><div class="pakun"><p>Your guess<output id="pakkumine">${loe(v)}</output></p><button type="button" class="nupp" data-vasta>Answer</button></div><div class="liuguririda"><button type="button" data-samm="-1" aria-label="Less">−</button><input type="range" id="liugur" min="${min}" max="${max}" step="${samm}" value="${v}" aria-label="${nimi}" aria-valuetext="${loe(v)}"><button type="button" data-samm="1" aria-label="More">+</button></div></div>`;
/** Jooksev punkt, täpp ja täht lõuendil. */
const mummu = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, servaga = (x, y, w, h, r, v, l = 2) => { c.strokeStyle = v; c.lineWidth = l; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); };
const taht = (x, y, r, v) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = v; c.lineWidth = r * .22; c.stroke(); c.fill(); };
/** Kõigi mängude ühine välimus laval: pealkirja värv, pealkiri, vastuse kaart ja künkad. Mängud küsivad need siit, et nad näeksid välja nagu üks pere. */
const LAVAKIRI = '#fff3dc', KAESKIRI = '#3a1a10', KAARDISEIS = { '': ['rgba(16,22,58,.9)', 'rgba(223,230,245,.26)', '#fff'], hiir: ['rgba(30,39,92,.95)', '#fff', '#fff'], kaes: ['#ffcf8f', '#fff3dc', KAESKIRI], hea: ['rgba(18,62,52,.97)', OIGE, '#fff'], vale: ['rgba(74,34,26,.97)', PAKUTUD, '#fff'], tyhi: ['rgba(16,22,58,.5)', 'rgba(223,230,245,.16)', TUHM], jargmine: ['rgba(16,22,58,.7)', PAKUTUD, '#ffd2b0'] };
/** Pealkiri vaba ala ülaservas; `kuni`: kui kõrge riba selle jaoks on. */
const lavanimi = (tekst, r, kuni = MOB() ? 34 : 86, serv = 0) => { let k = MOB() ? 24 : 54; while (k > 14 && laius(tekst, k, 800) > r.w * .94) k--; silt(tekst, r.x + r.w / 2, r.y + kuni / 2 + k * .36, { k, p: 800, l: serv, s: 'rgba(12,18,56,.75)', v: LAVAKIRI }); };
/** Vastuse kaart. `seis`: '' (ootab), hiir, kaes (valitud või näpu all), hea, vale, tyhi, jargmine. Tagastab teksti värvi. */
const vastusekaart = (x, y, w, h, seis = '') => { const n = Math.min(h / 2, MOB() ? 14 : 20), [pind, serv, kiri] = KAARDISEIS[seis]; kast(x, y, w, h, n, pind); servaga(x + 1, y + 1, w - 2, h - 2, n - 1, serv, seis && seis !== 'tyhi' ? 2.5 : 1.5); return kiri; };
/** Künkad vaba ala all servas, kahes reas. */
const kynkad = (y, k, V) => { V.forEach((v, j) => { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y - k * (1 - j * .5) - Math.sin(x / W * 5 * (.9 + j * .7) + j * 2) * k * .36 - Math.sin(x / W * 11 * (.9 + j * .7) + j * 2) * k * .12); c.lineTo(W, H); c.fill(); }); };
/** Taust kahe värviga, tähed, künkad ja valguslaik joonise taga. `sees`: mäng käib toas, tähti ega künkaid ei ole. */
const mangutaust = (a, b, v, sees = false) => { const r = vaba(); if (sees) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); } else { taevas(performance.now(), [a, b]); kynkad(r.y + r.h, Math.min(r.h * .16, 90), [segu(a, b, .62), segu(a, b, .38)]); } hele(r.x + r.w / 2, r.y + r.h * .35, Math.max(r.w, r.h) * .62, v, .2); return r; };
/** Kaardimängude maa: sama öine taust, maa paks serv ja päris reljeef. Valdade värv tuleb peale poolläbipaistvalt. */
const mangumaa = (taust, serv) => { joonistaPind(); mangutaust(...taust); if (!MKUJU.length) return; const p = MOB() ? 6 : 13; vahele('mangumaa', serv, () => {
  for (let y = p * 2.2; y > 0; y -= 1) { c.save(); c.translate(0, y); c.globalAlpha = y > p ? .05 : 1; kaardil(() => { c.fillStyle = y > p ? '#02040f' : serv; for (const q of MKUJU) c.fill(q.tee); }); c.restore(); }
  kaardil(() => { const maa = new Path2D(); for (const q of MKUJU) maa.addPath(q.tee); c.clip(maa); c.fillStyle = '#46508c'; c.fill(maa); if (!PIND.pilt) return; const [l, u, i, o] = PIND.nurk, y0 = -laiuseks(o), y1 = -laiuseks(u); for (const v of ['source-over', 'lighter', 'lighter']) { c.globalCompositeOperation = v; c.drawImage(PIND.pilt, l, y0, i - l, y1 - y0); } });
}); };
/** Murrab teksti ridadeks ja leiab suurima kirja, millega see kasti mahub: [kiri, read]. */
const ridadeks = (t, k, w, p = 800) => { const R = ['']; for (const s of t.split(' ')) { const q = R.at(-1) ? `${R.at(-1)} ${s}` : s; if (R.at(-1) && laius(q, k, p) > w) R.push(s); else R[R.length - 1] = q; } return R; };
const mahutatud = (t, w, h, k, vahim = 13) => { for (;; k--) { const R = ridadeks(t, k, w); if (k <= vahim || R.length * k * 1.14 <= h && R.every(r => laius(r, k, 800) <= w)) return [k, R]; } };
/** Tulemuse pilt: nii palju tähti, kui oli õigeid vastuseid; tähed ilmuvad ükshaaval. `e`: 0…1, kui palju on ilmunud; `tekst`: rida tähtede all. */
function tahed(r, n, N, e = 1, tekst = `${n}/${N}`) {
  const m = MOB(), read = N > 6 ? 2 : 1, veerge = Math.ceil(N / read), s = Math.min(r.w / (veerge * 2.7), r.h / (read * 2.7 + 2.6), m ? 34 : 58), x = r.x + r.w / 2, y = r.y + r.h / 2 - (read - 1) * s * 1.2 - s * .6;
  for (let i = 0; i < N; i++) { const X = x + (i % veerge - (Math.min(veerge, N - (i / veerge | 0) * veerge) - 1) / 2) * s * 2.6, Y = y + (i / veerge | 0) * s * 2.5, q = piir(0, 1, e * (n + 1) - i); taht(X, Y, s, 'rgba(223,230,245,.16)'); if (i < n && q > 0) taht(X, Y, s * (q < 1 ? q * (1.9 - .9 * q) : 1), '#ffd27a'); } silt(tekst, x, y + (read - 1) * s * 2.5 + s * 3.1, { k: s * 1.5, p: 800, l: 0 });
}
/** Rida pealkirja kohal: täpp iga küsimuse kohta ja paremal punktid. */
const taplirida = (T, nr, N, tekst, punktid) => { let e = $('ringid'); if (!e) { e = Object.assign(document.createElement('p'), { id: 'ringid', className: 'ringid' }); $('pealkiri').before(e); } e.innerHTML = Array.from({ length: N }, (_, i) => `<i class="${T[i] == null ? i === nr ? 'nyyd' : '' : T[i] ? 'oige' : 'vale'}"></i>`).join('') + `<span>${tekst}</span>${punktid === undefined ? '' : `<b><span id="punktid">${punktid}</span> points</b>`}`; };
/** Arv, mis loeb ennast silme all suuremaks. */
const loendab = (e, a, b) => { if (!e || a === b || rahulik.matches) { if (e) e.textContent = b; return; } const t0 = performance.now(), samm = t => { const q = piir(0, 1, (t - t0) / 700); e.textContent = Math.round(a + (b - a) * (1 - (1 - q) ** 3)); if (q < 1 && e.isConnected) requestAnimationFrame(samm); }; e.textContent = a; requestAnimationFrame(samm); };
/** Õige vastuse puhul lendavad laiali värvilised tükid ja punktid tõusevad üles; vale puhul pilt võpatab. Kui inimene soovib vähem liikumist, jääb pilt paigale. */
const PIDU = {
  T: [], t: 0, varin: 0,
  oige(tekst, n = 34) { if (rahulik.matches) return; const r = vaba(), x = r.x + r.w / 2, y = r.y + r.h * .45, v = Math.min(r.w, r.h) / 300; for (let i = 0; i < n; i++) { const a = i / n * 7, k = (2.4 + Math.random() * 4.6) * v; this.T.push({ x, y, u: Math.cos(a) * k * 1.4, w: Math.sin(a) * k - 2.4 * v, s: (3 + Math.random() * 5) * Math.max(1, v * .8), p: i, v: [OIGE, PAKUTUD, '#ffd27a', HELE, '#ff9ac0'][i % 5] }); } this.t = performance.now(); this.g = .16 * v; this.tekst = tekst; },
  vale() { if (!rahulik.matches) this.varin = performance.now(); },
  /** Mitu punkti pilt vale vastuse järel vasakule või paremale nihkub. */
  nihe() { const q = (performance.now() - this.varin) / 420; return q < 1 ? Math.sin(q * 19) * (1 - q) * 9 : 0; },
  kaib() { return performance.now() - this.t < 1500 || performance.now() - this.varin < 420; },
  joonista() {
    const q = (performance.now() - this.t) / 1500; if (q >= 1) { this.T = []; return; } const r = vaba(), m = MOB(); c.save(); c.globalAlpha = Math.min(1, (1 - q) * 2);
    for (const p of this.T) { p.x += p.u; p.y += p.w; p.w += this.g; p.u *= .985; c.save(); c.translate(p.x, p.y); c.rotate(p.p + q * 9); c.fillStyle = p.v; c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); c.restore(); }
    if (this.tekst) { const k = m ? 34 : 58, e = Math.min(1, q * 5), w = laius(this.tekst, k, 800) + k, x = r.x + r.w / 2, y = r.y + r.h * .3 - q * (m ? 40 : 70); c.translate(x, y); c.scale(e, e); kast(-w / 2, -k * .8, w, k * 1.5, k * .75, 'rgba(16,22,58,.88)'); silt(this.tekst, 0, k * .3, { k, p: 800, v: OIGE, l: 0 }); } c.restore();
  }
};
/** Aega mõõtev riba: kui palju on alles ja mitu sekundit see on. */
const ajariba9 = (osa, s) => { let e = $('aeg'); if (osa === null) { e?.remove(); return; } if (!e) { e = Object.assign(document.createElement('p'), { id: 'aeg', className: 'mangukell', innerHTML: '<i><b></b></i><span></span>' }); $('ringid').after(e); } e.classList.toggle('kiire', s <= 5); e.querySelector('b').style.transform = `scaleX(${osa.toFixed(3)})`; const t = `${s} s`, q = e.querySelector('span'); if (q.textContent !== t) q.textContent = t; };
/** Lause selle kohta, mitu korda on vastatud õigesti. `V`: seis enne sinu vastust { k, o }. `liik`: sama liiki küsimused, mitte täpselt see üks. */
const rahvalause = (V, oige, liik) => { const k = (V?.k || 0) + 1, o = (V?.o || 0) + (oige ? 1 : 0); return k === 1 ? `<p class="rahvalause"><span>${liik ? 'You are the first to solve a question like this.' : 'You are the first to answer this question.'}</span></p>` : `<p class="rahvalause"><i style="--o:${Math.round(o / k * 100)}%"></i><span>${liik ? 'Questions like this have been solved' : 'This question has been answered right'} <b>${nf(o)} ${o === 1 ? 'time' : 'times'} out of ${nf(k)}</b>.</span></p>`; };
/** Trennide ja kalade nimed on andmetes eesti keeles; inglise lehel on siin vasted. */
const NIMETUSED = { 'Aeroobika ja rühmatreeningud': 'Aerobics and group classes', 'Akrobaatiline võimlemine': 'Acrobatic gymnastics', Harrastusvõimlemine: 'Recreational gymnastics', 'Ilu- ja rühmvõimlemine': 'Rhythmic gymnastics', Jalgpall: 'Football', Jäähoki: 'Ice hockey', Kergejõustik: 'Athletics', Korvpall: 'Basketball', 'Kulturism ja fitness': 'Bodybuilding and fitness', Orienteerumisjooks: 'Orienteering', 'Praktikal laskmine': 'Practical shooting', Sulgpall: 'Badminton', Ujumine: 'Swimming', Võistlustants: 'Dancesport', Võrkpall: 'Volleyball', Ahven: 'Perch', Angerjas: 'Eel', Emakala: 'Eelpout', Forell: 'Trout', Haug: 'Pike', Kilu: 'Sprat', Koha: 'Pikeperch', Latikas: 'Bream', Lest: 'Flounder', Lõhe: 'Salmon', 'Nurg ja särg': 'Silver bream and roach', Räim: 'Baltic herring', Siig: 'Whitefish', Säinas: 'Ide', Tint: 'Smelt', Tuulehaug: 'Garfish', Vimb: 'Vimba bream' }, nimetus = n => NIMETUSED[n] || n;
/** Ootab andmed ära ja käivitab mängu; vea korral on nupp „Proovi uuesti“. */
const manglaadija = f => { $('info').innerHTML = '<p class="ootab">Loading questions …</p>'; f().catch(e => viga($('info'), e)); };
/** Mäng küsimus küsimuse haaval. `uued()`: küsimused; `kysi(M)`: { p, a, html, juhis } enne vastust (juhis: a on õpetus, mida on vaja ainult esimese küsimuse juures); `vastus(M)`: { p, a, html, leht, kys } pärast (kys: küsimus vastuse kohale, kui vastusest üksi ei selgu, mida küsiti); `rida(q, i, M)`: [küsimus, vastus, leht] tulemuse loendis; `uus(M)`: uue küsimuse algus; `joonista(t, r, M)`; `klops(x, y, M)`, `haara(x, y, f, M)` (f: 0 algus, 1 liikus, 2 lõpp), `klahv(e, M)` lõuendil, `vota(andmed, M)` nupud paneelis, `liugur(v, M)`.
    `aeg`: mitu sekundit on vastamiseks; `ajaots(M)`: aeg sai läbi (muidu jääb küsimus vastuseta ja M.P on null); `tiks(M)`: kümme korda sekundis; `ootab(M)`: kell seisab; `demo(t, M)`: liigutab pilti enne mängu algust; `algus()`: lisa alguse vaatesse.
    `tunnus(q)`: küsimuse nimi andmebaasis, `liik`: see on sama liiki küsimuste ühine nimi; `arv(M)`: pakkumine arvuna ja `teised(v, M)`: lause teiste keskmise pakkumisega.
    `M.vasta(oige, pakkumine, tapsus)`: kuni 80 punkti täpsuse (0…1) ja õige vastuse puhul kuni 20 punkti kiiruse eest. */
function mang(o) {
  const nimi = document.body.dataset.mang, voti = [...document.body.classList].at(-1), AVA = $('pealkiri').textContent, M = { nr: 0, olek: 'a', T: [], P: [], X: [], Q: [], jarjest: 0, kulunud: 0, ajaga: mangumalu('ajaga') !== 0, get q() { return M.Q[M.nr]; }, uuesti: () => M.L?.uuesti() };
  const oigeid = () => M.T.filter(Boolean).length, kokku = () => M.X.reduce((a, b) => a + b, 0), punkte = n => `${n} ${n === 1 ? 'point' : 'points'}`, parim = () => mangumalu(`${voti}P`) || 0, suurim = () => M.Q.length * 100; let arvud = null, tabel, ajavahemik, vahetus = 0, nupuaeg = 0;
  /** Kui kaugel on praeguse vaate liikumine: 0…1; joonistab edasi, kuni see on valmis. */
  M.hoog = (ms, viide = 0) => { if (rahulik.matches) return 1; const q = piir(0, 1, (performance.now() - vahetus - viide) / ms); if (q < 1) M.uuesti(); return 1 - (1 - q) ** 3; };
  const olekusse = x => { M.olek = x; vahetus = performance.now(); };
  const ajavalik = () => `<h2>Play against the clock?</h2>${valik('ajaga', [[1, 'Timed'], [0, 'No timer']], M.ajaga ? 1 : 0, 'Play against the clock', true)}<p class="mut">${M.ajaga ? `You have ${o.aeg} seconds for each question.` : 'Take as long as you like. Only timed games count for the leaderboard.'}</p>`;
  function tulemus() {
    const n = oigeid(), N = M.Q.length, P = kokku(), enne = M.enne ??= parim(); if (P > enne) mangumalu(`${voti}P`, P); window.mangutulemus = P ? `My score in the game “${nimi}”: ${P} out of ${suurim()} points, ${n} right ${n === 1 ? 'answer' : 'answers'}.` : '';
    return { p: P ? `You got ${punkte(P)}` : 'No points this time', a: `${n === N ? `All ${N} answers are right!` : n ? `You answered ${n} of ${N} questions right.` : 'None of the answers was quite right.'} ${P > enne && enne ? 'That is your new best score.' : enne > P ? `Your best score is ${punkte(enne)}.` : ''}`.trim(),
      html: `<div class="mangnupud"><button type="button" class="nupp" data-mang="uuesti">Play again</button>${P ? '<button type="button" class="nupp vaikne" data-jaga>Share the result</button>' : ''}</div><div id="edetabel"></div><h2>Right answers</h2><dl class="sonad mangulugu">${M.Q.map((q, i) => { const [k, v, l] = o.rida(q, i, M); return `<div class="${M.T[i] ? 'oige' : 'vale'}"><dt>${k}</dt><dd>${v}${l ? ` <a href="${leheaadress(l[0])}">${l[1]}</a>` : ''}</dd></div>`; }).join('')}</dl>${ajavalik()}${o.algus?.() || ''}` };
  }
  const avaleht = () => ({ p: AVA, a: `${suureks(MITU9[M.Q.length] || String(M.Q.length))} questions. You get points for right${M.ajaga ? ' and quick' : ''} answers.${parim() ? ` Your best score is ${punkte(parim())}.` : ''}`, html: `<div class="mangnupud"><button type="button" class="nupp alusta" data-mang="alusta">Start the game</button></div>${ajavalik()}${o.algus?.() || ''}<div id="edetabel"></div>` });
  /** Selle nädala ja läbi aegade kümme parimat. Kui sinu tulemus mahub nädala parimate hulka, saad selle mängunimega lisada. */
  async function edetabeliks() {
    const P = M.olek === 'l' ? kokku() : 0; tabel ??= TABEL.parimad(voti); const T = await tabel, e = $('edetabel'); if (!T) { tabel = undefined; return; } if (!e || M.olek === 'k' || M.olek === 'v') return;
    let n = mangumalu('nimi'); if (!Number.isInteger(n)) mangumalu('nimi', n = TABEL.uusNimi()); const oma = mangumalu('tabelis')?.[TABEL.nadal()]?.[voti], L = T.nadal.slice(0, TABEL.suurim), K = T.koik.slice(0, TABEL.suurim), kohal = V => V.filter(r => r.p >= P).length + 1, koht = kohal(T.nadal), ajakoht = M.ajakoht = kohal(T.koik), saab = M.olek === 'l' && M.ajaga && P > 0 && !M.lisatud && koht <= TABEL.suurim && !(oma >= P);
    if (!K.length && !saab) { e.innerHTML = M.olek === 'a' ? '<h2>Best scores</h2><p class="mut">Nobody is on the leaderboard yet. Be the first!</p>' : ''; return; }
    const lisamine = saab ? `<div class="tabelisse"><p>Your score is good for <b>number ${koht}</b> on this week’s leaderboard${ajakoht > TABEL.suurim ? '' : ` and <b>number ${ajakoht}</b> of all time`}. Your nickname is <b>${TABEL.nimi(n)}</b>.</p><div class="mangnupud"><button type="button" class="nupp" data-mang="tabelisse">Add to leaderboard</button><button type="button" class="nupp vaikne" data-mang="nimi">Another name</button></div></div>` : M.olek === 'l' && M.ajaga && !M.lisatud && P && koht > TABEL.suurim ? `<p class="mut">You need more than ${punkte(L.at(-1).p)} to get on this week’s leaderboard.</p>` : '';
    const kumb = ajavahemik ?? (L.length ? 'nadal' : 'koik'), V = kumb === 'nadal' ? L : K, minu = kumb === 'nadal' ? oma : mangumalu(`${voti}A`), read = V.length ? `<ol class="edetabel">${V.map((r, i) => `<li${minu && r.n === n && r.p <= parim() ? ' class="omarida"' : ''}><i>${i + 1}</i><b>${TABEL.nimi(r.n)}</b><span>${nf(r.p)}</span></li>`).join('')}</ol>` : '<p class="mut">Nobody is on the leaderboard yet this week. Be the first!</p>';
    e.innerHTML = `${saab ? lisamine : ''}${K.length ? `<h2>Best scores</h2>${valik('tabel', [['nadal', 'This week'], ['koik', 'All time']], kumb, 'Best scores', true)}${read}` : ''}${saab ? '' : lisamine}`;
  }
  async function tabelisse(b) {
    const P = kokku(), n = mangumalu('nimi'), ajas = M.ajakoht <= TABEL.suurim; b.disabled = true; if (!await TABEL.lisa(voti, n, P, ajas)) { b.disabled = false; loeEtte('That did not work. Try again.'); b.textContent = 'That did not work, try again'; return; }
    const A = mangumalu('tabelis')?.[TABEL.nadal()] || {}; mangumalu('tabelis', { [TABEL.nadal()]: { ...A, [voti]: P } }); if (ajas) mangumalu(`${voti}A`, P); M.lisatud = true; tabel = undefined; await edetabeliks(); loeEtte('Your score is on the leaderboard.');
  }
  M.naita = () => {
    const l = M.olek === 'l', v = M.olek === 'v', k = M.olek === 'k', N = M.Q.length, s = l ? tulemus() : v ? o.vastus(M) : k ? o.kysi(M) : avaleht(), X = M.X[M.nr]; if (!l) window.mangutulemus = '';
    document.body.classList.toggle('kusib', k); $('pealkiri').textContent = s.p; $('alapealkiri').textContent = (v && M.hilines && M.P[M.nr] !== null ? 'Time ran out, so your last guess counted. ' : '') + (k && s.juhis && M.nr ? '' : s.a || ''); taplirida(M.T, l ? -1 : M.nr, N, l ? 'Game over' : `<u>Question </u>${M.nr + 1}/${N}`, l ? undefined : kokku()); $('ringid').hidden = M.olek === 'a'; if (!k || !M.ajaga) ajariba9(null); else kellaks();
    M.kysis ??= Object.assign(document.createElement('p'), { id: 'kysis' }); M.kysis.textContent = v && s.kys || ''; M.kysis.hidden = !M.kysis.textContent; $('pealkiri').before(M.kysis);
    sisuks((v ? `${M.T[M.nr] ? '<p class="peidus">Right answer.</p>' : '<p class="peidus">Wrong answer.</p>'}<div class="mangnupud"><button type="button" class="nupp" data-mang="edasi">${M.nr + 1 < N ? 'Next question' : 'See the result'}</button></div>${X ? `<p class="punktisaak${M.T[M.nr] ? ' oige' : ''}"><b>+${punkte(X)}</b>${M.jarjest > 2 ? `<span>${M.jarjest} right in a row</span>` : ''}</p>` : ''}${arvud ? rahvalause(M.seis, M.T[M.nr], typeof o.liik === 'function' ? o.liik(M.q) : o.liik) : ''}${M.keskmine ? `<p class="mut">${M.keskmine}</p>` : ''}` : '') + (s.html || '') + (v && s.leht ? lisaks(s.leht) : ''));
    if (l || M.olek === 'a') edetabeliks(); M.L?.nimi(`${s.p}. ${s.a || ''}`); M.uuesti();
  };
  const kellaks = () => ajariba9(Math.max(0, 1 - M.kulunud / o.aeg / 1000), Math.max(0, Math.ceil(o.aeg - M.kulunud / 1000)));
  const algusse = () => { document.querySelector('.sisu').scrollTop = 0; if (document.activeElement?.closest?.('#info') || document.activeElement === document.body) fookusesse(); };
  M.vasta = (oige, pakkumine, tapsus = oige ? 1 : 0) => {
    if (M.olek !== 'k') return; const enne = kokku(); M.T[M.nr] = !!oige; M.P[M.nr] = pakkumine; const X = M.X[M.nr] = Math.round(80 * piir(0, 1, tapsus) + (oige && M.ajaga ? 20 * piir(0, 1, 1 - M.kulunud / o.aeg / 1000) : 0)); M.jarjest = oige ? M.jarjest + 1 : 0; olekusse('v');
    const t = o.tunnus(M.q), n = pakkumine === null ? undefined : o.arv?.(M); M.seis = arvud?.[t] && { ...arvud[t] }; M.keskmine = n !== undefined && M.seis?.k > 2 && o.teised ? o.teised(M.seis.s / M.seis.k, M) : ''; if (arvud && (pakkumine !== null || !o.arv)) { const A = arvud[t] ??= { k: 0, o: 0, s: 0 }; A.k++; A.o += oige ? 1 : 0; A.s += n || 0; } if (pakkumine !== null || !o.arv) TABEL.vastus(voti, t, oige, n);
    if (oige) PIDU.oige(`+${X}`); else PIDU.vale(); algusse(); M.naita(); loendab($('punktid'), enne, kokku()); nupuaeg = performance.now(); loeEtte(`${$('pealkiri').textContent}. ${$('alapealkiri').textContent} +${punkte(X)}`);
  };
  const kysimus = () => { M.kulunud = 0; M.hilines = false; olekusse('k'); o.uus?.(M); };
  M.edasi = () => { if (M.olek === 'v') { if (M.nr + 1 < M.Q.length) { M.nr++; kysimus(); } else { olekusse('l'); if (oigeid() * 2 > M.Q.length) PIDU.oige('', 60); } } algusse(); M.naita(); };
  const valmista = () => { Object.assign(M, { nr: 0, T: [], P: [], X: [], jarjest: 0, Q: o.uued(M), enne: undefined, lisatud: false }); };
  M.alusta = () => { valmista(); kysimus(); M.naita(); }; M.avalehele = () => { valmista(); olekusse('a'); o.uus?.(M); M.naita(); };
  let eelmine = performance.now(); setInterval(() => {
    const t = performance.now(), d = Math.min(300, t - eelmine); eelmine = t; if (M.olek !== 'k' || document.hidden || document.querySelector('dialog[open]') || o.ootab?.(M)) return; M.kulunud += d; o.tiks?.(M); if (!M.ajaga) return; kellaks(); if (M.kulunud < o.aeg * 1000 || M.olek !== 'k') return; M.hilines = true; o.ajaots?.(M); if (M.olek === 'k') M.vasta(false, null);
  }, 100);
  const info = $('info'), liugurile = v => { const e = $('liugur'); if (!e) return; if (v !== undefined) e.value = v; const t = o.loe(+e.value, M); $('pakkumine').textContent = t; e.setAttribute('aria-valuetext', t); o.liugur(+e.value, M); M.uuesti(); };
  info.addEventListener('input', e => { if (e.target.id === 'liugur') liugurile(); }); M.liugurile = liugurile;
  info.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.mang === 'edasi') { if (performance.now() - nupuaeg > 250) M.edasi(); } else if (d.mang === 'uuesti' || d.mang === 'alusta') { M.alusta(); algusse(); } else if (d.mang === 'tabelisse') tabelisse(b); else if (d.mang === 'nimi') { mangumalu('nimi', TABEL.uusNimi()); edetabeliks().then(() => $('info').querySelector('[data-mang=nimi]')?.focus({ preventScroll: true })); }
    else if (d.tabel) { ajavahemik = d.tabel; edetabeliks().then(() => info.querySelector(`[data-tabel=${d.tabel}]`)?.focus({ preventScroll: true })); }
    else if (d.ajaga) { M.ajaga = d.ajaga === '1'; mangumalu('ajaga', +d.ajaga); if (M.olek === 'l') M.avalehele(); else M.naita(); } else if (d.samm) { const r = $('liugur'); liugurile(+r.value + d.samm * r.step); } else if (!('jaga' in d)) o.vota?.(d, M);
  });
  info.addEventListener('change', e => { if (e.target.matches('select')) o.vota?.({ vali: e.target.value }, M); });
  M.L = lava(t => {
    if (!M.Q.length) return; const pidu = PIDU.kaib(), x = pidu ? PIDU.nihe() : 0; c.save(); c.translate(x, 0);
    if (M.olek === 'l' && !o.lopupilt) tahed(mangutaust(...o.taust), oigeid(), M.Q.length, M.hoog(300 + oigeid() * 260), punkte(kokku())); else { if (M.olek === 'a' && o.demo && !rahulik.matches) { o.demo(t, M); M.uuesti(); } o.joonista(t, vaba(), M); } c.restore(); if (pidu) { PIDU.joonista(); M.uuesti(); }
  }, { elav: !!o.elav, suum: !!o.suum, kaart: !!o.kaart, klops: (x, y) => { if (M.olek === 'a') { if (!o.kaart) { M.alusta(); algusse(); } } else if (M.olek === 'k') o.klops?.(x, y, M); } }); const C = M.L.C;
  if (o.haara) { let sees = false; C.style.touchAction = 'none'; for (const [n, f] of [['pointerdown', 0], ['pointermove', 1], ['pointerup', 2], ['pointercancel', 2]]) C.addEventListener(n, e => { if (f === 0 && (M.olek !== 'k' || e.button) || f && !sees) return; const r = C.getBoundingClientRect(); if (!f) { sees = true; C.setPointerCapture(e.pointerId); } if (f === 2) sees = false; if (M.olek !== 'k') return; o.haara(e.clientX - r.left, e.clientY - r.top, f, M); M.uuesti(); }); }
  if (o.klahv) { C.tabIndex = 0; C.addEventListener('keydown', e => { if (M.olek === 'k' && o.klahv(e, M)) { e.preventDefault(); M.uuesti(); } }); }
  if (o.osutab) C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') M.L.osutab(M.olek === 'k' && o.osutab(e.clientX, e.clientY, M)); });
  M.avalehele(); TABEL.arvud(voti).then(A => { arvud = A; }); return M;
}
const MITU9 = { 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };
