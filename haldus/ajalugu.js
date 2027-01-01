'use strict';
/* Vigade ajalugu vaates „Lehe tervis“: kui tihti on andmekogud, teiste teenused, lehed ja uuendus ise maas olnud.
   Andmed: tervis.json harult avaandmed, seda täiendab iga tunni uuendus (tooriistad/avaandmed/valve.mjs). Üks täht on üks tund: j korras, h hilineb või aeglane, v viga, . ei mõõdetud. */
const VAHED = [[24, '24 tundi'], [168, '7 päeva'], [720, '30 päeva'], [2160, '90 päeva']];
let vahe = 168, koikAjalugu = false, ajaseis = null; // ajaseis: { B, R, naha } viimati joonistatud kaardi andmed infomullile
const tunniks = d => Math.floor(d / TUND);

/** Graafiku tulbad: [algus, lõpp) tundides. Päevad ja veerandpäevad algavad kohaliku aja järgi. */
function ajatulbad() {
  const nyyd = new Date(), B = []; if (vahe === 24) { const h = tunniks(nyyd); return Array.from({ length: 24 }, (_, i) => [h - 23 + i, h - 22 + i]); }
  const samm = vahe === 168 ? 6 : vahe / 30, d = new Date(nyyd); d.setHours(0, 0, 0, 0); const nihe = k => { const x = new Date(d); if (samm === 6) x.setHours(x.getHours() + 6 * k); else x.setDate(x.getDate() + samm / 24 * k + (samm === 72 ? 1 : 0)); return tunniks(x); };
  for (let i = vahe === 168 ? -24 : -29; i <= (vahe === 168 ? 3 : 0); i++) B.push(samm === 72 ? [nihe(i - 1), nihe(i)] : [nihe(i), nihe(i + 1)]); return B;
}
/** Iga asja rida: tähed, nimi ja kokkuvõte valitud aja kohta. */
function ajalooRead(B) {
  const T = avalik.ajalugu, a0 = B[0][0], a1 = B.at(-1)[1], elus = new Map((avalik.teenused || []).map(t => [t.nimi, t.s]));
  return Object.entries(T.read).map(([k, tahed]) => {
    const liik = k[0], v = k.slice(2), nimi = liik === 'u' ? 'Andmete uuendus' : liik === 'l' ? 'Lehtede avanemine' : liik === 'a' ? ANDMED.find(a => a[0] === v)?.[1] : TEENUSED.some(t => t[0] === v) && v; if (!nimi) return null;
    if (liik === 'u') tahed = tahed.replace(/\./g, 'h'); const tumm = liik === 't' && elus.has(v) && elus.get(v) !== 'v' && tahed.length > 2 && !/[jh]/.test(tahed), taht = h => tahed[h - T.algus] || '.';
    const O = B.map(([p, q]) => { const o = { j: 0, h: 0, v: 0, '.': 0 }; for (let h = p; h < q; h++) o[taht(h)]++; return o; }); let korda = 0, eelmine = ''; for (let h = a0; h < a1; h++) { const c = taht(h); if (c === '.') continue; if (c === 'v' && eelmine !== 'v') korda++; eelmine = c; }
    const sum = c => O.reduce((s, o) => s + o[c], 0), r = { k, liik, nimi, O, S: B.map(([p, q]) => Array.from({ length: q - p }, (_, i) => taht(p + i)).join('')), korda, vigu: sum('v'), hilines: sum('h'), korras: sum('j'), tumm }; r.kokku = r.vigu + r.hilines + r.korras; return r;
  }).filter(Boolean).sort((a, b) => a.tumm - b.tumm || b.vigu - a.vigu || b.hilines - a.hilines);
}
const protsent = (halb, kokku) => { const p = Math.floor((1 - halb / kokku) * 1000) / 10; return `${String(p).replace('.', ',')}%`; }, tunde = h => mitu(h, 'tund', 'tundi'), kaua = h => h < 48 ? tunde(h) : mitu(Math.round(h / 24), 'päev', 'päeva');
const paevaks = h => new Date(h * TUND), tunnike = h => paevaks(h).getHours() + '.00', kellad = (p, q) => `kell ${paevaks(p).getHours()}–${paevaks(q).getHours() || 24}`;
const paevast = h => `${paevaks(h).getDate()}. ${['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'][paevaks(h).getMonth()]}`;
const ajanimi = ([p, q]) => vahe === 24 ? kellad(p, q).replace('k', 'K') : vahe === 168 ? `${paevake(p * TUND)}, ${kellad(p, q)}` : vahe === 720 ? paevake(p * TUND) : `${paevake(p * TUND)} – ${paevake((q - 1) * TUND)}`;
/** Ühe asja lugu ühes ruudus lausetena („Viga kell 14–15“, „Muul ajal töötas“) ja väikesed ruudud, üks tund igaüks. */
function ruuduLugu(r, [p], s) {
  const SONA = { v: 'Viga', h: { t: 'Aeglane', u: 'Uuendus jäi vahele' }[r.liik] || 'Hilines', j: 'Töötas' }, n = s.length, rida = (c, t) => `<li><i class="${c}"></i>${t}</li>`, on = [...'vhj'].filter(c => s.includes(c)); if (n === 1) return `<ul>${rida(s, SONA[s])}</ul>`;
  if (on.length === 1 && !s.includes('.')) return `<ul>${rida(on[0], `${SONA[on[0]]} kogu aja`)}</ul>`;
  const millal = c => { const L = []; for (let i = 0; i < n; i++) if (s[i] === c) { if (s[i - 1] === c) L.at(-1)[1] = i + 1; else L.push([i, i + 1]); } const kokku = L.reduce((a, [x, y]) => a + y - x, 0); return n > 24 || L.length > 2 ? `${tunde(kokku)}${L.length > 1 && c === 'v' ? `, ${L.length} korda` : ''}` : L.map(([x, y]) => kellad(p + x, p + y)).join(' ja ').replace(/ ja kell/, ' ja'); };
  return `<ul>${on.map(c => rida(c, c === 'j' && !s.includes('.') ? 'Muul ajal töötas' : `${SONA[c]} ${millal(c)}`)).join('')}</ul>${n > 24 ? '' : `<div class="tunnike" style="--n:${n}" aria-hidden="true">${[...s].map(c => `<i class="${c === '.' ? '' : c}"></i>`).join('')}<span>${paevaks(p).getHours()}</span><span>${paevaks(p + n).getHours() || 24}</span></div>`}`;
}
/** Infomulli sisu: mis sel ajal juhtus. `r` on üks andmekogu või teenus; ilma selleta kõik koos. */
function mulliSisu(i, B, R, r) {
  const mitu1 = B[i][1] - B[i][0] > 1, rida = (c, t, h) => `<li><i class="${c}"></i>${t}<span>${h}</span></li>`, pea = `<b>${ajanimi(B[i])}</b>`;
  if (B[i][0] > Date.now() / TUND) return pea + '<p>See aeg on alles ees.</p>';
  if (r) { const o = r.O[i]; if (r.tumm) return pea + '<p>Meie kontrollija ei pääse siia ligi.</p>'; return pea + (o.v || o.h || o.j ? ruuduLugu(r, B[i], r.S[i]) : '<p>Sel ajal ei mõõdetud.</p>'); }
  const V = R.filter(x => x.O[i].v).sort((a, b) => b.O[i].v - a.O[i].v), H = R.filter(x => x.O[i].h && !x.O[i].v).sort((a, b) => b.O[i].h - a.O[i].h), aeg = h => mitu1 ? ' ' + tunde(h) : '', L = [...V.map(x => ['v', esc(x.nimi), 'viga' + aeg(x.O[i].v)]), ...H.map(x => ['h', esc(x.nimi), ({ t: 'aeglane', u: 'vahele jäi' }[x.liik] || 'hilines') + aeg(x.O[i].h)])];
  if (!L.length) return pea + (R.some(x => x.O[i].j) ? '<ul><li><i class="j"></i>Kõik oli korras</li></ul>' : '<p>Sel ajal ei mõõdetud.</p>');
  return `${pea}<ul>${L.slice(0, 5).map(x => rida(...x)).join('')}</ul>${L.length > 5 ? `<p>ja veel ${L.length - 5}</p>` : ''}`;
}
function ajalooKaart() {
  const pea = `<div class="pr"><h2>Vigade ajalugu</h2><small>Kontrollime iga tund</small></div>`, T = avalik.ajalugu; if (!T?.read) return `<section class="kaart ajalugu">${pea}<p class="jutt">${!avalik.aeg ? 'Laen …' : 'Ajalugu tuleb pärast järgmist andmete uuendust.'}</p></section>`;
  const B = ajatulbad(), K = ajalooRead(B), R = K.filter(r => !r.tumm), sum = c => R.reduce((s, r) => s + r[c], 0), vigu = sum('vigu'), kokku = sum('kokku'), korda = sum('korda'), naha = koikAjalugu ? K : K.slice(0, 6);
  const V = B.map((_, i) => R.filter(r => r.O[i].v).length), H = B.map((_, i) => R.filter(r => r.O[i].h && !r.O[i].v).length), M = B.map((_, i) => R.some(r => r.O[i].j || r.O[i].h || r.O[i].v)), laeg = Math.max(3, ...V.map((v, i) => v + H[i])), ees = i => B[i][0] > Date.now() / TUND, viimane = V.findLastIndex(v => v), n = B.length, samm = n === 28 ? 4 : 6;
  ajaseis = { B, R, naha, algne: viimane >= 0 ? viimane : Math.max(0, M.lastIndexOf(true)) }; const piir = (avalik.aeg - vahe * TUND) / PAEV, kylast = Object.entries(autovead).flatMap(([p, X]) => +p >= Math.floor(piir) ? Object.values(X || {}) : []).filter(x => x.aeg >= avalik.aeg - vahe * TUND && !window.VOORAS_VIGA?.(x.v)).reduce((s, x) => s + x.n, 0);
  const silt = p => vahe === 24 ? tunnike(p) : vahe === 168 ? paevaks(p).toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric' }).replace(/^./, c => c.toUpperCase()).replace(',', '') : paevaks(p).toLocaleDateString('et-EE', { day: 'numeric', month: 'short' }).replace(/\.$/, '');
  return `<section class="kaart ajalugu">${pea}<div class="valik" role="group" aria-label="Aeg">${VAHED.map(([v, t]) => `<button type="button" data-vahe="${v}" aria-pressed="${v === vahe}">${t}</button>`).join('')}</div>
    <div class="kolm"><div><b>${kokku ? protsent(vigu, kokku) : '–'}</b><span>ajast korras</span><small>${R.length} andmekogu ja teenust</small></div><div><b>${korda}</b><span>${korda === 1 ? 'katkestus' : 'katkestust'}</span><small>${vigu ? 'kokku ' + kaua(vigu) : 'ühtegi ei olnud'}</small></div><div><b>${kylast}</b><span>viga külastajatel</span><small>${vahe > 720 ? 'viimased 30 päeva' : 'samal ajal'}</small></div></div>
    <h3>Mitmel neist oli viga või hilinemine</h3><div class="aeg" data-rida="-1" tabindex="0" role="group" aria-label="Vigade graafik. Liigu nooltega." style="--n:${n}"><em aria-hidden="true">${laeg}</em>${B.map((_, i) => `<span aria-hidden="true">${V[i] ? `<i class="v" style="height:${V[i] / laeg * 100}%"></i>` : ''}${H[i] ? `<i class="h" style="height:${H[i] / laeg * 100}%"></i>` : ''}${V[i] || H[i] ? '' : `<i class="${ees(i) ? 'ees' : M[i] ? 'j' : ''}"></i>`}</span>`).join('')}</div>
    <div class="ajad" style="--n:${n}" aria-hidden="true">${B.map(([p], i) => i % samm ? '' : `<span style="grid-column:span ${samm}">${silt(p)}</span>`).join('')}${n === 28 ? '' : '<em>nüüd</em>'}</div>
    <div class="legend" aria-hidden="true"><span><i class="j"></i>korras</span><span><i class="h"></i>hilineb või aeglane</span><span><i class="v"></i>viga</span><span><i></i>ei mõõdetud</span></div>
    <p class="mut vaike ruut">Üks ruut on ${{ 24: 'üks tund', 168: '6 tundi', 720: 'üks päev', 2160: 'kolm päeva' }[vahe]}. Vajuta ruudule, siis näed, mis sel ajal juhtus. Protsent näitab, kui suure osa ajast viga ei olnud.</p><div class="aread">${naha.map((r, nr) => `<div class="ar"><div><b>${esc(r.nimi)}</b><small>${r.tumm ? 'Meie kontrollija ei pääse ligi, külastajatel töötab' : !r.kokku ? 'Sel ajal ei mõõdetud' : [r.vigu ? `viga ${mitu(r.korda, 'kord', 'korda')}, kokku ${kaua(r.vigu)}` : '', r.hilines ? r.liik === 'u' ? `vahele jäi ${mitu(r.hilines, 'uuendus', 'uuendust')}` : `${r.liik === 't' ? 'aeglane' : 'hilines'} ${kaua(r.hilines)}` : ''].filter(Boolean).join(', ') || 'vigu ei olnud'}</small></div><span class="vriba" data-rida="${nr}" tabindex="0" role="group" aria-label="${esc(r.nimi)} aja järgi. Liigu nooltega." style="--n:${n}">${r.O.map((o, k) => { const m = o.j + o.h + o.v; return `<i class="${ees(k) ? 'ees' : r.tumm || !m ? '' : o.v ? 'v' : o.h ? 'h' : 'j'}"${o.v && !r.tumm ? ` style="--v:${Math.max(30, Math.round(o.v / m * 100))}%"` : ''}></i>`; }).join('')}</span><strong>${r.tumm || !r.kokku ? '–' : protsent(r.vigu, r.kokku)}</strong></div>`).join('')}</div>
    ${K.length > naha.length || koikAjalugu ? `<div class="teod"><button type="button" class="nupp lai" data-koikajalugu>${koikAjalugu ? 'Näita vähem' : `Näita kõiki ${K.length}`}</button></div>` : ''}<p class="mut vaike">Mõõdame alates ${paevast(T.algus)}. Lühem katkestus võib kahe kontrolli vahele jääda.</p><div class="ajamull" aria-live="polite"></div></section>`;
}
/** Infomull libiseb valitud aja kohale. Sama ajavahemik on graafikul ja kõigil ribadel hele, teised tuhmuvad. */
let mulliKoht = null;
function naitaMulli(riba, i) {
  const kaart = riba.closest('.ajalugu'), mull = kaart.querySelector('.ajamull'), { B, R, naha } = ajaseis, nr = +riba.dataset.rida; i = Math.max(0, Math.min(B.length - 1, i)); if (mulliKoht?.riba === riba && mulliKoht.i === i) return;
  const uus = !kaart.classList.contains('vaatab'), T = [...riba.children].filter(e => e.tagName !== 'EM'); mulliKoht = { riba, i }; mull.innerHTML = mulliSisu(i, B, R, naha[nr]); kaart.querySelectorAll('.on').forEach(e => e.classList.remove('on')); riba.classList.add('on');
  kaart.querySelectorAll('.aeg, .vriba').forEach(r => [...r.children].filter(e => e.tagName !== 'EM')[i]?.classList.add('on'));
  const k = kaart.getBoundingClientRect(), t = T[i].getBoundingClientRect(), tipp = nr < 0 ? Math.min(...[...T[i].children].map(e => e.getBoundingClientRect().top)) : t.top, kesk = t.left + t.width / 2 - k.left, pool = mull.offsetWidth / 2, x = Math.max(pool + 8, Math.min(k.width - pool - 8, kesk));
  if (uus) mull.style.transition = 'none'; mull.style.translate = `${x - pool}px ${tipp - k.top - mull.offsetHeight - 12}px`; mull.style.setProperty('--nool', Math.max(16, Math.min(pool * 2 - 16, kesk - x + pool)) + 'px'); if (uus) { mull.offsetWidth; mull.style.transition = ''; } kaart.classList.add('vaatab');
}
function peidaMull() { mulliKoht = null; document.querySelectorAll('.ajalugu.vaatab').forEach(k => { k.classList.remove('vaatab'); k.querySelectorAll('.on').forEach(e => e.classList.remove('on')); }); }
const ribaAeg = (riba, x) => { const r = riba.getBoundingClientRect(); return Math.floor((x - r.left) / r.width * ajaseis.B.length); };
function ajalooTegu(b) {
  const { vahe: v } = b.dataset; if (v) { vahe = +v; mulliKoht = null; naita(); document.querySelector(`[data-vahe="${v}"]`)?.focus({ preventScroll: true }); return true; }
  if ('koikajalugu' in b.dataset) { koikAjalugu = !koikAjalugu; naita(); document.querySelector('[data-koikajalugu]')?.focus({ preventScroll: true }); return true; } return false;
}
/* Hiir üle, sõrm peale või nooled: sama mull. Sõrmega võib külili libistada, püsti libistades keritakse lehte */
{ const S = $('sisu'), riba = e => e.target.closest?.('.ajalugu [data-rida]'); let all = null;
  S.addEventListener('pointerdown', e => { const r = riba(e); if (r) { all = r; naitaMulli(r, ribaAeg(r, e.clientX)); } });
  S.addEventListener('pointermove', e => { const r = e.pointerType === 'mouse' ? riba(e) : all; if (r?.isConnected) naitaMulli(r, ribaAeg(r, e.clientX)); else if (e.pointerType === 'mouse' && mulliKoht && document.activeElement !== mulliKoht.riba) peidaMull(); });
  S.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') peidaMull(); }); for (const s of ['pointerup', 'pointercancel']) addEventListener(s, () => { all = null; });
  addEventListener('pointerdown', e => { if (!riba(e)) peidaMull(); });
  S.addEventListener('focusin', e => { const r = riba(e); if (r && r.matches(':focus-visible')) naitaMulli(r, ajaseis.algne); }); S.addEventListener('focusout', e => { if (riba(e) && mulliKoht?.riba === riba(e)) peidaMull(); });
  S.addEventListener('keydown', e => { const r = riba(e), s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!r) return; if (e.key === 'Escape') return peidaMull(); if (!s) return; e.preventDefault(); naitaMulli(r, (mulliKoht?.riba === r ? mulliKoht.i : ajaseis.algne) + s); }); }
