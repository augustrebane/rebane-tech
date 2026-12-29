'use strict';
/* Vigade ajalugu vaates „Lehe tervis“: kui tihti on andmekogud, teiste teenused, lehed ja uuendus ise maas olnud.
   Andmed: tervis.json harult avaandmed, seda täiendab iga tunni uuendus (tooriistad/avaandmed/valve.mjs). Üks täht on üks tund: j korras, h hilineb või aeglane, v viga, . ei mõõdetud. */
const VAHED = [[24, '24 tundi'], [168, '7 päeva'], [720, '30 päeva'], [2160, '90 päeva']];
let vahe = 168, koikAjalugu = false, valitudAeg = -1;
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
    const sum = c => O.reduce((s, o) => s + o[c], 0), r = { k, liik, nimi, O, korda, vigu: sum('v'), hilines: sum('h'), korras: sum('j'), tumm }; r.kokku = r.vigu + r.hilines + r.korras; return r;
  }).filter(Boolean).sort((a, b) => a.tumm - b.tumm || b.vigu - a.vigu || b.hilines - a.hilines);
}
const protsent = (halb, kokku) => { const p = Math.floor((1 - halb / kokku) * 1000) / 10; return `${String(p).replace('.', ',')}%`; }, kaua = h => h < 48 ? `${h} h` : mitu(Math.round(h / 24), 'päev', 'päeva');
const paevaks = h => new Date(h * TUND), tunnike = h => paevaks(h).getHours() + '.00';
const paevast = h => `${paevaks(h).getDate()}. ${['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'][paevaks(h).getMonth()]}`;
const ajanimi = ([p, q]) => vahe === 24 ? `Kell ${tunnike(p)}–${tunnike(q)}` : vahe === 168 ? `${paevake(p * TUND)} kell ${tunnike(p)}–${tunnike(q)}` : vahe === 720 ? paevake(p * TUND) : `${paevake(p * TUND)} – ${paevake((q - 1) * TUND)}`;
/** Lause ühe tulba kohta: mis oli siis maas ja kui kaua. */
function tulbaJutt(i, B, R) {
  const V = R.filter(r => r.O[i].v), H = R.filter(r => r.O[i].h && !r.O[i].v), loend = (L, c) => L.slice(0, 4).map(r => `${esc(r.nimi)}${B[i][1] - B[i][0] > 1 ? ` (${r.O[i][c]} h)` : ''}`).join(', ') + (L.length > 4 ? ` ja veel ${L.length - 4}` : '');
  const m = R.some(r => r.O[i].j || r.O[i].h || r.O[i].v); if (B[i][0] > Date.now() / TUND) return `<b>${ajanimi(B[i])}</b>See aeg on alles ees.`; return `<b>${ajanimi(B[i])}</b>${!m ? 'Sel ajal ei mõõdetud.' : !V.length && !H.length ? 'Kõik oli korras.' : [V.length ? 'Viga: ' + loend(V, 'v') + '.' : '', H.length ? 'Hilines või jäi vahele: ' + loend(H, 'h') + '.' : ''].filter(Boolean).join(' ')}`;
}
function ajalooKaart() {
  const pea = `<div class="pr"><h2>Vigade ajalugu</h2><small>kontroll iga tund</small></div>`, T = avalik.ajalugu; if (!T?.read) return `<section class="kaart ajalugu">${pea}<p class="jutt">${!avalik.aeg ? 'Laen …' : 'Ajalugu tuleb pärast järgmist andmete uuendust.'}</p></section>`;
  const B = ajatulbad(), K = ajalooRead(B), R = K.filter(r => !r.tumm), sum = c => R.reduce((s, r) => s + r[c], 0), vigu = sum('vigu'), kokku = sum('kokku'), korda = sum('korda'), naha = koikAjalugu ? K : K.slice(0, 6);
  const V = B.map((_, i) => R.filter(r => r.O[i].v).length), H = B.map((_, i) => R.filter(r => r.O[i].h && !r.O[i].v).length), M = B.map((_, i) => R.some(r => r.O[i].j || r.O[i].h || r.O[i].v)), laeg = Math.max(3, ...V.map((v, i) => v + H[i])), ees = i => B[i][0] > Date.now() / TUND, viimane = V.findLastIndex(v => v), n = B.length, samm = n === 28 ? 4 : 6;
  if (valitudAeg >= n) valitudAeg = -1; const naidatav = valitudAeg >= 0 ? valitudAeg : viimane >= 0 ? viimane : M.lastIndexOf(true) >= 0 ? M.lastIndexOf(true) : n - 1, piir = (avalik.aeg - vahe * TUND) / PAEV, kylast = Object.entries(autovead).flatMap(([p, X]) => +p >= Math.floor(piir) ? Object.values(X || {}) : []).filter(x => x.aeg >= avalik.aeg - vahe * TUND && !window.VOORAS_VIGA?.(x.v)).reduce((s, x) => s + x.n, 0);
  const silt = p => vahe === 24 ? tunnike(p) : vahe === 168 ? paevaks(p).toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric' }).replace(/^./, c => c.toUpperCase()).replace(',', '') : paevaks(p).toLocaleDateString('et-EE', { day: 'numeric', month: 'short' }).replace(/\.$/, '');
  return `<section class="kaart ajalugu">${pea}<div class="valik" role="group" aria-label="Aeg">${VAHED.map(([v, t]) => `<button type="button" data-vahe="${v}" aria-pressed="${v === vahe}">${t}</button>`).join('')}</div>
    <div class="kolm"><div><b>${kokku ? protsent(vigu, kokku) : '–'}</b><span>ajast korras</span><small>${R.length} andmekogu ja teenust</small></div><div><b>${korda}</b><span>${korda === 1 ? 'katkestus' : 'katkestust'}</span><small>${vigu ? 'kokku ' + kaua(vigu) : 'ühtegi ei olnud'}</small></div><div><b>${kylast}</b><span>viga külastajatel</span><small>${vahe > 720 ? 'viimased 30 päeva' : 'samal ajal'}</small></div></div>
    <h3>Mitmel neist oli viga või hilinemine</h3><div class="aeg" tabindex="0" role="group" aria-label="Vigade graafik. Liigu nooltega." style="--n:${n}"><em aria-hidden="true">${laeg}</em>${B.map((b, i) => `<button type="button" tabindex="-1" data-aeg="${i}"${i === naidatav ? ' class="on"' : ''} aria-label="${ajanimi(b)}: ${M[i] ? `viga ${V[i]}, hilines ${H[i]}` : 'ei mõõdetud'}">${V[i] ? `<i class="v" style="height:${V[i] / laeg * 100}%"></i>` : ''}${H[i] ? `<i class="h" style="height:${H[i] / laeg * 100}%"></i>` : ''}${V[i] || H[i] ? '' : `<i class="${ees(i) ? 'ees' : M[i] ? 'j' : ''}"></i>`}</button>`).join('')}</div>
    <div class="ajad" style="--n:${n}" aria-hidden="true">${B.map(([p], i) => i % samm ? '' : `<span style="grid-column:span ${samm}">${silt(p)}</span>`).join('')}${n === 28 ? '' : '<em>nüüd</em>'}</div><p class="ajajutt" aria-live="polite">${tulbaJutt(naidatav, B, R)}</p>
    <div class="legend" aria-hidden="true"><span><i class="j"></i>korras</span><span><i class="h"></i>hilineb või aeglane</span><span><i class="v"></i>viga</span><span><i></i>ei mõõdetud</span></div>
    <div class="aread">${naha.map(r => `<div class="ar"><div><b>${esc(r.nimi)}</b><small>${r.tumm ? 'Meie kontrollija ei pääse ligi, külastajatel töötab' : !r.kokku ? 'Sel ajal ei mõõdetud' : [r.vigu ? `viga ${mitu(r.korda, 'kord', 'korda')}, kokku ${kaua(r.vigu)}` : '', r.hilines ? `${r.liik === 't' ? 'aeglane' : r.liik === 'u' ? 'jäi vahele' : 'hilines'} ${kaua(r.hilines)}` : ''].filter(Boolean).join(', ') || 'vigu ei olnud'}</small></div><span class="vriba" style="--n:${n}" aria-hidden="true">${r.O.map((o, k) => { const m = o.j + o.h + o.v; return `<i class="${ees(k) ? 'ees' : r.tumm || !m ? '' : o.v ? 'v' : o.h ? 'h' : 'j'}"${o.v && !r.tumm ? ` style="--v:${Math.max(30, Math.round(o.v / m * 100))}%"` : ''}></i>`; }).join('')}</span><strong>${r.tumm || !r.kokku ? '–' : protsent(r.vigu, r.kokku)}</strong></div>`).join('')}</div>
    ${K.length > naha.length || koikAjalugu ? `<div class="teod"><button type="button" class="nupp lai" data-koikajalugu>${koikAjalugu ? 'Näita vähem' : `Näita kõiki ${K.length}`}</button></div>` : ''}<p class="mut vaike">Mõõdame alates ${paevast(T.algus)}. Lühem katkestus võib kahe kontrolli vahele jääda.</p></section>`;
}
/** Tulba valimine vahetab ainult lause, mitte kogu vaadet. */
function valiAeg(i) {
  const g = document.querySelector('.ajalugu .aeg'); if (!g || !avalik.ajalugu) return; const B = ajatulbad(); valitudAeg = Math.max(0, Math.min(B.length - 1, i)); g.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === valitudAeg));
  document.querySelector('.ajajutt').innerHTML = tulbaJutt(valitudAeg, B, ajalooRead(B).filter(r => !r.tumm));
}
function ajalooTegu(b) {
  const { vahe: v, aeg: a } = b.dataset; if (v) { vahe = +v; valitudAeg = -1; naita(); document.querySelector(`[data-vahe="${v}"]`)?.focus({ preventScroll: true }); return true; }
  if (a) { valiAeg(+a); return true; } if ('koikajalugu' in b.dataset) { koikAjalugu = !koikAjalugu; naita(); document.querySelector('[data-koikajalugu]')?.focus({ preventScroll: true }); return true; } return false;
}
$('sisu').addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest('[data-aeg]'); if (b) valiAeg(+b.dataset.aeg); });
$('sisu').addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s || !e.target.closest?.('.ajalugu .aeg')) return; e.preventDefault(); const L = [...document.querySelectorAll('.ajalugu [data-aeg]')]; valiAeg(L.findIndex(b => b.classList.contains('on')) + s); });
