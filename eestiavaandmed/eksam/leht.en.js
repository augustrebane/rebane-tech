// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
const VEAD={LIIKLUSOHUTUS:'Traffic safety',FOORID_MARGID:'Lights and signs',LIIKLUSREEGLID:'Traffic rules',PAIKNEMINE:'Position on the road',EESOIGUS:'Right of way',ISESEISVUS:'Independence',SOIDUKIIRUS:'Speed',PARKIMINE_MANOOVRIGA:'Parking with a manoeuvre',TAGUR_OTSE:'Reversing straight',JUHTIMISSEADMETE_KASUT:'Using the controls',TAHELEPANELIKKUS:'Attention',PARKIMINE_ROOPSELT:'Parallel parking',SOIDUKI_VALITSEMINE:'Control of the vehicle',SOIDUVOTTED:'Driving techniques',TEELPUSIMINE:'Keeping on the road',KOOSTOO_TEISTEGA:'Cooperation with others',PIIR_TAGASI:'Turning round in a tight space',RISKID:'Noticing risks',JALGIMINE:'Observation'};
const car='<svg viewBox="0 0 42 22" aria-hidden="true"><path d="M2 15q0-5 6-6l5-6q1-1 3-1h11q2 0 3 1l5 6q5 1 5 5v2H2z" fill="#ffd23f"/><path d="M15 4h5v5h-9zM22 4h5l4 5h-9z" fill="#0a2d5c"/><circle cx="11" cy="17" r="4" fill="#fff"/><circle cx="31" cy="17" r="4" fill="#fff"/></svg>';
let D, buroo = 'Tallinn Heli', kool = ''; const burooNimi = b => b.replace(/^Tallinn (.+)$/, 'Tallinn ($1)');
const summa = f => { const r = { n: 0, ok: 0, v: {} }; for (const x of D) if (f(x)) { r.n += x.n; r.ok += x.ok; for (const k in x.v) r.v[k] = (r.v[k] || 0) + x.v[k]; } return r; };
function joonista() {
  const B = [...new Set(D.map(x => x.b))].map(b => ({ b, ...summa(x => x.b === b && (!kool || x.k === kool)) })).filter(x => x.n >= (kool ? 1 : 100)).sort((a, b) => b.ok / b.n - a.ok / a.n);
  if (!B.some(x => x.b === buroo)) buroo = [...B].sort((a, b) => b.n - a.n)[0].b;
  $('teed').innerHTML = B.map(x => { const p = x.ok / x.n * 78; return `<button type="button" data-b="${esc(x.b)}" aria-pressed="${x.b === buroo}"><em>${esc(burooNimi(x.b))}</em><span class="soit ${x.n < 20 ? 'vahe' : ''}"><s style="width:${p}%"></s>${p > 14 ? `<span style="position:absolute;left:${p}%;top:0">${car}</span>` : ''}<u style="left:${p}%">${pct(x.ok / x.n)} <small>${nf(x.n)}</small></u></span></button>`; }).join('');
  const koik = summa(x => x.b === buroo), me = summa(x => x.b === buroo && (!kool || x.k === kool)), f = me.n - me.ok;
  $('vigadeh').textContent = burooNimi(buroo) + ': why tests are failed';
  const arv = (nimi, v) => `<div><dt>${nimi}</dt><dd><b>${v}</b></dd></div>`; $('kokkuv').innerHTML = arv('Passed', pct(me.ok / me.n)) + arv('Tests', nf(me.n)) + (kool ? arv('Office average', pct(koik.ok / koik.n)) : ''); $('vahe').hidden = me.n >= 20;
  const rida = (n, v, w, i) => `<div class="lahter"><p class="pea"><span>${esc(n)}</span><span>${v}</span></p><div class="riba"><s style="width:${w}%"></s>${i ? `<i style="left:${i}%"></i>` : ''}</div></div>`;
  $('vead').innerHTML = f ? Object.entries(me.v).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, n]) => rida(VEAD[k] || k, `<b>${pct(n / f)}</b>`, n / f * 100)).join('') + '<p class="mut">The percentage shows how many of the failed tests had this reason. One test can have several reasons.</p>' : '<p>There are no failed tests here.</p>';
  $('koolid').innerHTML = D.filter(x => x.b === buroo && x.k && x.n >= 20).sort((a, b) => b.n - a.n).slice(0, 14).map(x => rida(x.k, `<b>${pct(x.ok / x.n)}</b> <small>${nf(x.n)} tests</small>`, x.ok / x.n * 100, koik.ok / koik.n * 100)).join('') || '<p>No driving school has 20 tests here.</p>';
}
const kuu = s => new Date(s + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
andmed('eksam').then(a => {
  D = a.read; $('periood').textContent = `Category B driving tests, ${kuu(a.alates)} to ${kuu(a.kuni)}.`; $('seis').textContent = `Data as of ${kp(a.seis)}.`;
  $('kool').innerHTML = '<option value="">All driving schools</option>' + [...new Set(D.map(x => x.k).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'et')).map(k => `<option>${esc(k)}</option>`).join('');
  $('kool').onchange = e => { kool = e.target.value; joonista(); };
  $('teed').onclick = e => { const b = e.target.closest('button'); if (b) { buroo = b.dataset.b; joonista(); [...$('teed').children].find(x => x.dataset.b === buroo)?.focus({ preventScroll: true }); const v = $('vigadeh'); if (v.getBoundingClientRect().top > innerHeight - 160) v.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); /* telefonis on vastus nimekirja all */ } };
  joonista();
}).catch(e => { for (const x of document.querySelectorAll('.kaks, .pais .rida, .seletus')) x.hidden = true; viga($('teed'), e); });
