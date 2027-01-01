// Teema „Arva ära“ mängude ühine osa: küsimused järjest, vastus, tulemus ja selle pilt. Küsimused tulevad failist mangud.json (tooriistad/avaandmed/mangud.py). Vajab alus.js, lava.js, esemed.js ja tervis.js
const OIGE = '#7fd8a4', PAKUTUD = '#ff9a5c', HELE = '#dfe6ff', TUHM = '#9fabd2';
const juhuslik = n => Math.floor(Math.random() * n), sega = L => { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = juhuslik(i + 1); [R[i], R[j]] = [R[j], R[i]]; } return R; }, suureks = s => s[0].toUpperCase() + s.slice(1);
/** Küsimuste varu: `vota(n)` annab n küsimust ja kordab neid alles siis, kui kõik on olnud. */
const pakist = L => { let P = []; return n => { const V = []; while (V.length < Math.min(n, L.length)) { if (!P.length) P = sega(L.filter(q => !V.includes(q))); V.push(P.pop()); } return V; }; };
/** Link lehele, kust küsimuse andmed on. */
const leheaadress = leht => `../${leht}/${document.documentElement.lang === 'en' ? 'en.html' : ''}`, lisaks = ([leht, nimi]) => `<a class="lisaks" href="${leheaadress(leht)}"><span>Loe lisaks: <b>${nimi}</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>`;
/** Parim tulemus jääb ainult sellesse seadmesse. */
const mangumalu = (voti, v) => { try { const M = JSON.parse(localStorage.getItem('mangud') || '{}'); if (v === undefined) return M[voti]; M[voti] = v; localStorage.setItem('mangud', JSON.stringify(M)); } catch { /* salvestus keelatud */ } };
/** Liugur pakkumise jaoks: näpuga kiiresti, nuppudega täpselt. `loe(v)` on arv sõnadega. */
const mangliugur = ({ min, max, samm = 1, v, nimi, loe }) => `<div class="mangliugur"><p>Sinu pakkumine: <output id="pakkumine">${loe(v)}</output></p><div><button type="button" data-samm="-1" aria-label="Vähem">−</button><input type="range" id="liugur" min="${min}" max="${max}" step="${samm}" value="${v}" aria-label="${nimi}" aria-valuetext="${loe(v)}"><button type="button" data-samm="1" aria-label="Rohkem">+</button></div></div>`;
/** Jooksev punkt, täpp ja täht lõuendil. */
const mummu = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, servaga = (x, y, w, h, r, v, l = 2) => { c.strokeStyle = v; c.lineWidth = l; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); };
const taht = (x, y, r, v) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = v; c.lineWidth = r * .22; c.stroke(); c.fill(); };
/** Taust kahe värviga ja valguslaik joonise taga. */
const mangutaust = (a, b, v) => { const g = c.createLinearGradient(0, 0, 0, H), r = vaba(); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, r.y + r.h * .35, Math.max(r.w, r.h) * .62, v, .2); return r; };
/** Murrab teksti ridadeks ja leiab suurima kirja, millega see kasti mahub: [kiri, read]. */
const ridadeks = (t, k, w, p = 800) => { const R = ['']; for (const s of t.split(' ')) { const q = R.at(-1) ? `${R.at(-1)} ${s}` : s; if (R.at(-1) && laius(q, k, p) > w) R.push(s); else R[R.length - 1] = q; } return R; };
const mahutatud = (t, w, h, k, vahim = 13) => { for (;; k--) { const R = ridadeks(t, k, w); if (k <= vahim || R.length * k * 1.14 <= h && R.every(r => laius(r, k, 800) <= w)) return [k, R]; } };
/** Tulemuse pilt: nii palju tähti, kui oli õigeid vastuseid. */
function tahed(r, n, N) {
  const m = MOB(), read = N > 6 ? 2 : 1, veerge = Math.ceil(N / read), s = Math.min(r.w / (veerge * 2.7), r.h / (read * 2.7 + 2.6), m ? 34 : 58), x = r.x + r.w / 2, y = r.y + r.h / 2 - (read - 1) * s * 1.2 - s * .6;
  for (let i = 0; i < N; i++) taht(x + (i % veerge - (Math.min(veerge, N - (i / veerge | 0) * veerge) - 1) / 2) * s * 2.6, y + (i / veerge | 0) * s * 2.5, s, i < n ? '#ffd27a' : 'rgba(223,230,245,.16)'); silt(`${n}/${N}`, x, y + (read - 1) * s * 2.5 + s * 3.1, { k: s * 1.7, p: 800, l: 0 });
}
const taplirida = (T, nr, N, tekst) => { let e = $('ringid'); if (!e) { e = Object.assign(document.createElement('p'), { id: 'ringid', className: 'ringid' }); $('pealkiri').before(e); } e.innerHTML = Array.from({ length: N }, (_, i) => `<i class="${T[i] == null ? i === nr ? 'nyyd' : '' : T[i] ? 'oige' : 'vale'}"></i>`).join('') + `<span>${tekst}</span>`; };
/** Trennide ja kalade nimed on andmetes eesti keeles; inglise lehel on siin vasted. */
const nimetus = n => n;
/** Ootab andmed ära ja käivitab mängu; vea korral on nupp „Proovi uuesti“. */
const manglaadija = f => { $('info').innerHTML = '<p class="ootab">Laen küsimusi …</p>'; f().catch(e => viga($('info'), e)); };
/** Mäng küsimus küsimuse haaval. `uued()`: küsimused; `kysi(M)`: { p, a, html } enne vastust; `vastus(M)`: { p, a, html, leht, kys } pärast (kys: küsimus vastuse kohale, kui vastusest üksi ei selgu, mida küsiti); `rida(q, i, M)`: [küsimus, vastus, leht] tulemuse loendis; `uus(M)`: uue küsimuse algus; `joonista(t, r, M)`; `klops(x, y, M)`, `haara(x, y, f, M)` (f: 0 algus, 1 liikus, 2 lõpp), `klahv(e, M)` lõuendil, `vota(andmed, M)` nupud paneelis, `liugur(v, M)`. */
function mang(o) {
  const nimi = document.body.dataset.mang, voti = [...document.body.classList].at(-1), M = { nr: 0, olek: 'k', T: [], P: [], Q: [], get q() { return M.Q[M.nr]; }, uuesti: () => M.L?.uuesti() };
  const oigeid = () => M.T.filter(Boolean).length;
  function tulemus() {
    const n = oigeid(), N = M.Q.length, enne = mangumalu(voti) ?? -1; if (n > enne && !M.kirjas) mangumalu(voti, n); const uus = M.uusparim ??= n > enne && enne >= 0; M.kirjas = true; window.mangutulemus = n ? `Minu tulemus mängus „${nimi}“: ${n} ${n === 1 ? 'õige vastus' : 'õiget vastust'} ${N}-st.` : '';
    return { p: n === N ? `Kõik ${N} vastust on õiged!` : n ? n === 1 ? 'Õigeid vastuseid oli üks' : `Õigeid vastuseid oli ${n}` : 'Seekord ei olnud ühtegi õiget', a: n === N ? 'Paremini ei saagi.' : uus ? 'See on sinu uus parim tulemus.' : enne > n ? `Sinu parim tulemus on ${enne}.` : 'Uues mängus on uued küsimused.',
      html: `<div class="mangnupud"><button type="button" class="nupp" data-mang="uuesti">Mängi uuesti</button><button type="button" class="nupp vaikne" data-jaga>Jaga tulemust</button></div><h2>Õiged vastused</h2><dl class="sonad mangulugu">${M.Q.map((q, i) => { const [k, v, l] = o.rida(q, i, M); return `<div class="${M.T[i] ? 'oige' : 'vale'}"><dt>${k}</dt><dd>${v}${l ? ` <a href="${leheaadress(l[0])}">${l[1]}</a>` : ''}</dd></div>`; }).join('')}</dl>` };
  }
  M.naita = () => {
    const l = M.olek === 'l', v = M.olek === 'v', N = M.Q.length, s = l ? tulemus() : v ? o.vastus(M) : o.kysi(M); if (!l) window.mangutulemus = '';
    $('pealkiri').textContent = s.p; $('alapealkiri').textContent = s.a || ''; taplirida(M.T, l ? -1 : M.nr, N, l ? 'Mäng on läbi' : `Küsimus ${M.nr + 1}/${N}`); M.kysis ??= Object.assign(document.createElement('p'), { id: 'kysis' }); M.kysis.textContent = v && s.kys || ''; M.kysis.hidden = !M.kysis.textContent; $('pealkiri').before(M.kysis);
    sisuks((v ? `${M.T[M.nr] ? '<p class="peidus">Õige vastus.</p>' : '<p class="peidus">Vale vastus.</p>'}<div class="mangnupud"><button type="button" class="nupp" data-mang="edasi">${M.nr + 1 < N ? 'Järgmine küsimus' : 'Vaata tulemust'}</button></div>` : '') + (s.html || '') + (v && s.leht ? lisaks(s.leht) : ''));
    M.L?.nimi(`${s.p}. ${s.a || ''}`); M.uuesti();
  };
  const algusse = () => { document.querySelector('.sisu').scrollTop = 0; if (document.activeElement?.closest?.('#info') || document.activeElement === document.body) fookusesse(); };
  M.vasta = (oige, pakkumine) => { if (M.olek !== 'k') return; M.T[M.nr] = !!oige; M.P[M.nr] = pakkumine; M.olek = 'v'; algusse(); M.naita(); loeEtte(`${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); };
  M.edasi = () => { if (M.olek === 'v') { if (M.nr + 1 < M.Q.length) { M.nr++; M.olek = 'k'; o.uus?.(M); } else M.olek = 'l'; } algusse(); M.naita(); };
  M.alusta = () => { Object.assign(M, { nr: 0, olek: 'k', T: [], P: [], Q: o.uued(M), kirjas: false, uusparim: undefined }); o.uus?.(M); M.naita(); };
  const info = $('info'), liugurile = v => { const e = $('liugur'); if (!e) return; if (v !== undefined) e.value = v; const t = o.loe(+e.value, M); $('pakkumine').textContent = t; e.setAttribute('aria-valuetext', t); o.liugur(+e.value, M); M.uuesti(); };
  info.addEventListener('input', e => { if (e.target.id === 'liugur') liugurile(); }); M.liugurile = liugurile;
  info.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.mang === 'edasi') M.edasi(); else if (d.mang === 'uuesti') { M.alusta(); algusse(); } else if (d.samm) { const r = $('liugur'); liugurile(+r.value + d.samm * r.step); } else if (!('jaga' in d)) o.vota?.(d, M); });
  info.addEventListener('change', e => { if (e.target.matches('select')) o.vota?.({ vali: e.target.value }, M); });
  M.L = lava(t => { if (!M.Q.length) return; if (M.olek === 'l' && !o.lopupilt) return tahed(mangutaust(...o.taust), oigeid(), M.Q.length); o.joonista(t, vaba(), M); }, { elav: !!o.elav, suum: !!o.suum, kaart: !!o.kaart, klops: (x, y) => { if (M.olek === 'k') o.klops?.(x, y, M); } }); const C = M.L.C;
  if (o.haara) { let sees = false; C.style.touchAction = 'none'; for (const [n, f] of [['pointerdown', 0], ['pointermove', 1], ['pointerup', 2], ['pointercancel', 2]]) C.addEventListener(n, e => { if (M.olek !== 'k' || f === 0 && e.button || f && !sees) return; const r = C.getBoundingClientRect(); if (!f) { sees = true; C.setPointerCapture(e.pointerId); } if (f === 2) sees = false; o.haara(e.clientX - r.left, e.clientY - r.top, f, M); M.uuesti(); }); }
  if (o.klahv) { C.tabIndex = 0; C.addEventListener('keydown', e => { if (M.olek === 'k' && o.klahv(e, M)) { e.preventDefault(); M.uuesti(); } }); }
  if (o.osutab) C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') M.L.osutab(M.olek === 'k' && o.osutab(e.clientX, e.clientY, M)); });
  M.alusta(); return M;
}
