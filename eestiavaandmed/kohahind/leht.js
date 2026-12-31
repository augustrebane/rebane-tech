// Mitu häält maksab üks koht Riigikogus: 12 ringkonda kaardil, igaühel sedelite virn. Fail kohahind.json (tooriistad/avaandmed/valimine.py), rida on [aasta, kohti ringkondades, kehtivaid hääli ringkondades, …]
const valitud = Date.now() > Date.UTC(2027, 2, 7, 18);      // 2027. aasta valimised on läbi
let Y, VANAD, UUED, SIIS, HAALI, HIND, KESK, vaade = 'h', on = 0, L; const nait = {};
/** Virnade kohad, riigi koordinaadid. Tallinna kolm ringkonda on eraldi üleval, joon viib linnani. */
const KOHT = [[398000, 6582000], [440000, 6582000], [482000, 6582000], [531000, 6530000], [421000, 6464000], [635000, 6554000], [698000, 6564000], [588000, 6490000], [641000, 6505000], [663500, 6464000], [661000, 6411000], [530000, 6455000]], TALLINN = [542200, 6588800];
const kuulub = (v, r) => r && (ringkonnas(v) || (r < 4 ? r : 0)) === r;
function naita() {
  const nupud = valik('v', [['h', 'Koha hind'], ['k', 'Kohti 2027']], vaade, 'Mida kaart näitab'), i = on - 1, nimi = on && `Ringkond nr ${on}: ${RINGKOND[i]}.`;
  if (vaade === 'h') {
    $('pealkiri').textContent = on ? `Siin oli ühe koha jaoks vaja ${nf(HIND[i])} häält` : `Ühe koha jaoks oli vaja keskmiselt ${nf(KESK)} häält`; $('alapealkiri').textContent = on ? `${nimi} ${Y}. aastal anti siin ${nf(HAALI[i])} kehtivat häält ja jagada oli ${SIIS[i]} kohta.` : `Nii palju kehtivaid hääli tuli ${Y}. aastal ühe Riigikogu koha kohta. Vajuta kaardil oma ringkonnale.`;
    sisuks(`${on ? tagasiNool('Kogu Eesti') : ''}${nupud}<h2>Miks on hind erinev?</h2><p>Kohad jagatakse ringkondadele valijate arvu järgi. Kus käib valimas väiksem osa inimestest, seal tuleb ühe koha kohta vähem hääli.</p><h2>Koha hind ringkondades <small>Kehtivaid hääli ühe koha kohta, ${Y}</small></h2>${nupuread(RINGKOND.map((n, j) => [j + 1, `${j + 1}. ${n}`, nf(HIND[j])]), 'i', j => j === on)}`);
  } else {
    const d = on ? UUED[i] - VANAD[i] : 0; $('pealkiri').textContent = on ? `Siin ${valitud ? 'oli' : 'on'} jagada ${UUED[i]} kohta` : `Valida ${valitud ? 'oli' : 'on'} 101 kohta`; $('alapealkiri').textContent = on ? `${nimi} ${d > 0 ? 'Seda on ühe võrra rohkem kui 2023. aastal.' : d < 0 ? 'Seda on ühe võrra vähem kui 2023. aastal.' : 'Sama palju oli ka 2023. aastal.'}` : 'Iga täpp on üks koht Riigikogus. Jõgeva- ja Tartumaa sai ühe koha juurde, Järva- ja Viljandimaal on üks vähem kui 2023. aastal.';
    sisuks(`${on ? tagasiNool('Kogu Eesti') : ''}${nupud}<h2>Kohti ringkondades <small>2027. aasta valimistel</small></h2>${nupuread(RINGKOND.map((n, j) => [j + 1, `${j + 1}. ${n}`, UUED[j]]), 'i', j => j === on)}<p class="mut">Kohad jagati valijate arvu järgi 1. novembri 2026 seisuga. Kui mõni koht jääb ringkonnas jagamata, jagatakse see kogu Eesti häälte järgi.</p>`);
  }
  L?.nimi(`Eesti kaart 12 valimisringkonnaga. ${vaade === 'h' ? 'Igaühel on sedelite virn: mida kõrgem, seda rohkem hääli kulub ühele kohale.' : 'Igaühel on nii palju täppe, kui on kohti.'} ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonis */
let PIIRID; const TOON = ['#2c3a80', '#37488f', '#2f4589', '#3d4f9b'], TOONID = [3, 0, 0, 0, 0, 2, 1, 2, 1, 3, 0, 1, 2];
/** Ringkondade piir: valdade ühised servad, mille kahel pool on eri ringkond. */
function leiaPiirid() { const E = new Map(); for (const v of VALD) for (const P of v.K) P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = p.map(x => x.toFixed(5)).join(), b = q.map(x => x.toFixed(5)).join(), k = a < b ? a + ';' + b : b + ';' + a; if (!E.has(k)) E.set(k, [new Set, p, q]); E.get(k)[0].add(ringkonnas(v)); }); PIIRID = new Path2D; for (const [S, p, q] of E.values()) if (S.size > 1) { PIIRID.moveTo(...p); PIIRID.lineTo(...q); } }
let RUUDUD = [];
function joonista() {
  joonistaPind(); if (!VALD.length) return; const m = MOB(), km = kilomeeter(), suurus = piir(1, 2.4, km / (m ? 1 : 2.4));
  vahele('ringkonnad', String(on), () => kaardil(() => { for (const v of VALD) { c.fillStyle = kuulub(v, on) ? '#8a4a33' : TOON[TOONID[ringkonnas(v)]]; c.fill(v.tee); c.lineWidth = px(1); c.strokeStyle = c.fillStyle; c.stroke(v.tee); } c.strokeStyle = 'rgba(223,232,255,.62)'; c.lineWidth = px(m ? 1.1 : 1.8); c.stroke(PIIRID); }));
  const [tx, ty] = lestis(...TALLINN), [ax, ay] = lestis(KOHT[2][0], KOHT[2][1]), sw = (m ? 25 : 52) * suurus, th = (m ? 2.1 : 5.4) * suurus, sk = (m ? 6 : 15) * suurus; c.strokeStyle = 'rgba(223,232,255,.55)'; c.lineWidth = 1.2; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(ax + sw * .75, ay - 4); c.lineTo(tx - 8, ty); c.stroke(); c.setLineDash([]); ketas(tx, ty, m ? 3 : 5, '#fff'); RUUDUD = []; KATE = [];
  KOHT.forEach((q, i) => {
    const [x, y] = lestis(...q), see = on === i + 1; if (x < -90 || x > W + 90 || y < -20 || y > H + 160) return; const v = see ? '#ff8a47' : '#eef2ff';
    if (vaade === 'h') {
      const siht = HIND[i] / 500, n = lahene(nait, 'v' + i, siht, .12), N = Math.ceil(n); if (Math.abs(n - siht) > .01) L.uuesti(); if (see) hele(x, y - n * th / 2, sw * 1.3, '#ff9a5c', .4);
      for (let j = 0; j < N; j++) { const h = Math.min(1, n - j) * th, b = y - j * th, d = ((i * 7 + j * 13) % 5 - 2) * (m ? .35 : .8); c.fillStyle = see ? '#b9480f' : '#93a2dc'; c.fillRect(x - sw / 2 + d, b - h * .8, sw, h * .8); if (j === N - 1) { c.fillStyle = v; c.beginPath(); c.moveTo(x - sw / 2 + d, b - h * .8); c.lineTo(x + sw / 2 + d, b - h * .8); c.lineTo(x + sw / 2 + d - sk * .35, b - h * .8 - sk); c.lineTo(x - sw / 2 + d + sk * .35, b - h * .8 - sk); c.fill(); } }
      silt(nf(HIND[i]), x, y - n * th - sk - (m ? 4 : 7), { k: m ? 13 : 20, p: 800, v: see ? '#ffc7a0' : '#fff', l: m ? 4 : 6 }); RUUDUD.push([i + 1, x - sw * .6, y - n * th - sk - (m ? 18 : 28), x + sw * .6, y + 8]); KATE.push(RUUDUD.at(-1).slice(1));
    } else {
      const n = UUED[i], k = Math.ceil(Math.sqrt(n)), p = (m ? 6.4 : 12.5) * suurus, R = Math.ceil(n / k); if (see) hele(x, y - R * p / 2, sw * 1.3, '#ff9a5c', .4); for (let j = 0; j < n; j++) { const q = j / k | 0, z = q === R - 1 ? n - k * (R - 1) : k; ketas(x + (j % k - (z - 1) / 2) * p, y - (R - 1 - q) * p, p * .4, see ? '#ffb07a' : '#eef2ff'); }
      silt(String(n), x, y - (R - 1) * p - (m ? 8 : 15) * suurus, { k: m ? 15 : 25, p: 800, v: see ? '#ffc7a0' : '#fff', l: m ? 4 : 6 }); RUUDUD.push([i + 1, x - sw * .6, y - R * p - (m ? 20 : 34), x + sw * .6, y + 8]); KATE.push(RUUDUD.at(-1).slice(1));
    }
    if (i < 3 && !m) silt(`nr ${i + 1}`, x, y + 24, { k: 15, p: 600, v: '#c9d3f5' });
  });
  if (m) silt('Tallinn', lestis(...KOHT[1])[0], ay + (vaade === 'h' ? 15 : 19), { k: 12, p: 600, v: '#c9d3f5' }); else pisisilt('Tallinn', tx + 34, ty - 12, { k: 17, p: 700 }); vallanimed('', 1.5);
}
const mis = (x, y) => { const q = RUUDUD.find(([, a, b, d, e]) => x > a && x < d && y > b && y < e); if (q) return q[0]; const v = valdSiin(x, y); return v ? ringkonnas(v) || (on && on < 4 ? on : 1) : 0; };
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let D; try { [D] = await Promise.all([andmed('kohahind'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const viimane = D.read.findLast(q => q[2]); Y = viimane[0]; [, SIIS, HAALI] = viimane; VANAD = D.read[0][1]; UUED = D.read.at(-1)[1]; HIND = HAALI.map((v, i) => v / viimane[1][i]); KESK = HAALI.reduce((a, b) => a + b, 0) / 101; leiaPiirid();
  const sea = r => { on = r === on ? 0 : r; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const r = mis(x, y); if (r) sea(r); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!mis(e.clientX, e.clientY)); });
  $('info').onclick = e => { if (e.target.closest('.tagasi')) return sea(on); const b = e.target.closest('[data-v], [data-i]'); if (!b) return; if (b.dataset.i) return sea(+b.dataset.i); vaade = b.dataset.v; naita(); }; naita(); laePind(() => L.uuesti());
})();
