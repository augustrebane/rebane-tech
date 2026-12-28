// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pildid ja ajaleheküljed samas aknas: libistatav rida (rada) ja täisekraanil vaataja, kus saab lapata ja suurendada.
const NOOLED = { eelmine: 'M15 5l-7 7 7 7', jargmine: 'M9 5l7 7-7 7', kinni: 'M6 6l12 12M18 6 6 18', suurem: 'M11 7v8M7 11h8M16.500 16.500 21 21M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z' };
const vnool = n => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${NOOLED[n]}"/></svg>`;
const sujuv = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** Libistatav rida. Kaardid on valmis HTML; nooled on arvutis, telefonis libistatakse näpuga. */
const rada = (L, silt, klass = '') => `<div class="rada ${klass}" role="group" aria-label="${esc(silt)}"><div class="rada-sisu">${L.join('')}</div>${L.length > 1 ? `<button type="button" class="nool eelmine" aria-label="Previous" disabled>${vnool('eelmine')}</button><button type="button" class="nool jargmine" aria-label="Next">${vnool('jargmine')}</button>` : ''}</div>`;
const rajaSeis = s => { const r = s.parentNode, [a, b] = r.querySelectorAll(':scope > .nool'); if (!a) return; a.disabled = s.scrollLeft < 8; b.disabled = s.scrollLeft > s.scrollWidth - s.clientWidth - 8; };
document.addEventListener('scroll', e => { if (e.target.classList?.contains('rada-sisu')) rajaSeis(e.target); }, true);
document.addEventListener('load', e => { const s = e.target.closest?.('.rada-sisu'); if (s) { e.target.classList.add('valmis'); rajaSeis(s); } }, true);
new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => n.querySelectorAll?.('.rada-sisu').forEach(rajaSeis)))).observe(document.documentElement, { childList: true, subtree: true });
addEventListener('resize', () => document.querySelectorAll('.rada-sisu').forEach(rajaSeis));
document.addEventListener('click', e => { const n = e.target.closest?.('.rada > .nool'); if (!n) return; const s = n.parentNode.firstElementChild, w = (s.children[1]?.offsetLeft - s.children[0].offsetLeft) || s.clientWidth; s.scrollBy({ left: (n.classList.contains('eelmine') ? -1 : 1) * Math.max(w, Math.floor(s.clientWidth / w) * w), behavior: sujuv() }); });
// Pilt, mida ka teisel katsel ei saa laadida, võtab oma kaardi ära
document.addEventListener('error', e => { const p = e.target, k = p.tagName === 'IMG' && p.closest('[data-kaob]'); if (k && !p.dataset.uuesti) { p.dataset.uuesti = 1; setTimeout(() => { p.src = p.src; }, 1500 + Math.random() * 1500); } else if (k) { const r = k.closest('.rada'); k.remove(); if (r && !r.querySelector('.rada-sisu').children.length) r.closest('section')?.remove(); } }, true);

/** Avab vaataja. L: [{ url, alt, silt, all, osa }]; osa(kast, laius) annab suurendatud kohale teravama pildi, kast on protsentides [x, y, w, h]. */
function vaata(L, i, pealkiri) {
  const d = document.createElement('dialog'), viimaneFookus = document.activeElement; d.className = 'vaataja'; d.setAttribute('aria-label', pealkiri);
  d.innerHTML = `<header><p><b>${esc(pealkiri)}</b><small aria-live="polite"></small></p><button type="button" data-v="suurem" aria-label="Zoom in" aria-pressed="false">${vnool('suurem')}</button><button type="button" data-v="kinni" aria-label="Close">${vnool('kinni')}</button></header><div class="vaade" tabindex="-1">${L.map((x, j) => `<div class="kylg" data-j="${j}"><p class="ootel">Loading …</p><div class="pind" hidden><img alt="${esc(x.alt || '')}" draggable="false"></div></div>`).join('')}</div><footer>${L.length > 1 ? `<button type="button" data-v="eelmine" aria-label="Previous">${vnool('eelmine')}</button>` : ''}<div class="allkiri"></div>${L.length > 1 ? `<button type="button" data-v="jargmine" aria-label="Next">${vnool('jargmine')}</button>` : ''}</footer>`;
  document.body.append(d); d.showModal(); const V = d.querySelector('.vaade'), K = [...V.children], nupp = n => d.querySelector(`[data-v=${n}]`); let z = 1, aeg, nr = 0, kinni = false;
  const kylg = () => K[i], pind = k => k.querySelector('.pind'), pilt = k => k.querySelector('img');
  const alus = k => { const p = pilt(k), s = p.naturalWidth / p.naturalHeight || .7; return Math.min(k.clientWidth, k.clientHeight * s); };
  const lae = j => { const k = K[j]; if (!k || k.dataset.on) return; k.dataset.on = 1; const p = pilt(k); p.onload = () => { k.querySelector('.ootel').hidden = true; pind(k).hidden = false; pind(k).style.width = alus(k) * (j === i ? z : 1) + 'px'; }; p.onerror = () => { delete k.dataset.on; k.querySelector('.ootel').textContent = 'The picture could not be loaded. Please try again soon.'; }; p.src = L[j].url; };
  const teravaks = () => { clearTimeout(aeg); aeg = setTimeout(() => {
    const k = kylg(), P = pind(k), x = L[i]; if (!x.osa || z < 1.3 || P.hidden) return; const a = k.getBoundingClientRect(), b = P.getBoundingClientRect(), p = n => Math.max(0, Math.min(100, n)), x0 = p((a.left - b.left) / b.width * 100), y0 = p((a.top - b.top) / b.height * 100), x1 = p((a.right - b.left) / b.width * 100), y1 = p((a.bottom - b.top) / b.height * 100), n = ++nr;
    if (x1 - x0 < 1 || y1 - y0 < 1) return; const o = new Image(); o.className = 'terav'; o.alt = ''; o.draggable = false; Object.assign(o.style, { left: x0 + '%', top: y0 + '%', width: x1 - x0 + '%', height: y1 - y0 + '%' }); o.onload = () => { if (n !== nr || kinni) return; P.querySelectorAll('.terav').forEach(e => e.remove()); P.append(o); };
    o.src = x.osa([x0, y0, x1 - x0, y1 - y0].map(v => +v.toFixed(2)), Math.min(2000, Math.round((x1 - x0) / 100 * b.width * Math.min(devicePixelRatio || 1, 2.5))));
  }, 260); };
  /** Suurendus z, nii et punkt (x, y) ekraanil jääb paigale. */
  const suurenda = (uus, x, y) => {
    const k = kylg(), P = pind(k); if (P.hidden) return; const b = P.getBoundingClientRect(), a = k.getBoundingClientRect(); x ??= a.left + a.width / 2; y ??= a.top + a.height / 2; const fx = Math.max(0, Math.min(1, (x - b.left) / b.width)), fy = Math.max(0, Math.min(1, (y - b.top) / b.height)); z = Math.max(1, Math.min(6, uus)); if (z < 1.05) z = 1;
    P.style.width = alus(k) * z + 'px'; V.classList.toggle('suur', z > 1); nupp('suurem').setAttribute('aria-pressed', z > 1); const c = P.getBoundingClientRect(); k.scrollLeft += c.left + fx * c.width - x; k.scrollTop += c.top + fy * c.height - y; if (z === 1) { ++nr; P.querySelectorAll('.terav').forEach(e => e.remove()); } else teravaks();
  };
  const seis = () => { [i, i + 1, i - 1].forEach(lae); d.querySelector('header small').textContent = [L[i].silt, L.length > 1 && `${i + 1} / ${L.length}`].filter(Boolean).join(' · '); d.querySelector('.allkiri').innerHTML = L[i].all || ''; if (L.length > 1) { nupp('eelmine').disabled = !i; nupp('jargmine').disabled = i === L.length - 1; } };
  const mine = (j, kuidas = sujuv()) => { if (!K[j]) return; if (z > 1) suurenda(1); const kaugel = Math.abs(j - i) > 1; i = j; seis(); V.scrollTo({ left: K[j].offsetLeft, behavior: kaugel ? 'auto' : kuidas }); };
  let keritud; V.addEventListener('scroll', () => { clearTimeout(keritud); keritud = setTimeout(() => { const j = Math.round(V.scrollLeft / V.clientWidth); if (j !== i && K[j] && z === 1) { i = j; seis(); } }, 90); }); K.forEach(k => k.addEventListener('scroll', teravaks));
  // Kaks näppu suurendavad, puudutus või topeltklõps vahetab suurust, hiirega saab suurendatud lehte vedada
  let S = null; const kaks = t => [Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
  let naputas = 0; V.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [r] = kaks(e.touches); S = { r, z }; } }, { passive: true }); V.addEventListener('touchmove', e => { if (!S || e.touches.length < 2) return; e.preventDefault(); const [r, x, y] = kaks(e.touches); naputas = Date.now(); suurenda(S.z * r / S.r, x, y); }, { passive: false }); V.addEventListener('touchend', e => { if (e.touches.length < 2) S = null; });
  let veab = null; V.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && z > 1) veab = { x: e.clientX, y: e.clientY, l: kylg().scrollLeft, t: kylg().scrollTop, liikus: false }; }); d.addEventListener('pointermove', e => { if (!veab) return; const x = e.clientX - veab.x, y = e.clientY - veab.y; if (Math.hypot(x, y) > 4) veab.liikus = true; kylg().scrollLeft = veab.l - x; kylg().scrollTop = veab.t - y; }); d.addEventListener('pointerup', () => { if (veab?.liikus) naputas = Date.now(); veab = null; });
  V.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); suurenda(z * Math.exp(-e.deltaY / 200), e.clientX, e.clientY); } }, { passive: false });
  const LAHTI = () => Math.max(2.2, Math.min(3.4, 1150 / alus(kylg()))); V.addEventListener('click', e => { if (Date.now() - naputas < 350) return; if (e.target.closest('.pind')) suurenda(z > 1 ? 1 : LAHTI(), e.clientX, e.clientY); else if (z === 1) sulge(); });
  const uuesti = () => { K.forEach((k, j) => { if (!pind(k).hidden) pind(k).style.width = alus(k) * (j === i ? z : 1) + 'px'; }); V.scrollLeft = K[i].offsetLeft; }; addEventListener('resize', uuesti);
  // Telefoni ja brauseri tagasinupp paneb vaataja kinni, mitte ei vii lehelt ära
  const lopp = () => { if (kinni) return; kinni = true; clearTimeout(aeg); removeEventListener('popstate', lopp); removeEventListener('resize', uuesti); d.close(); d.remove(); viimaneFookus?.focus?.({ preventScroll: true }); }, sulge = () => { if (!kinni) history.state?.vaataja ? history.back() : lopp(); };
  history.pushState({ vaataja: 1 }, '', location.href); addEventListener('popstate', lopp); d.addEventListener('cancel', e => { e.preventDefault(); sulge(); });
  d.addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === 'kinni') sulge(); else if (v === 'suurem') suurenda(z > 1 ? 1 : LAHTI()); else if (v) mine(i + (v === 'eelmine' ? -1 : 1)); });
  d.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && z === 1) { e.preventDefault(); mine(i + n); } else if (e.key === '+' || e.key === '-') suurenda(z * (e.key === '+' ? 1.4 : 1 / 1.4)); });
  seis(); V.scrollLeft = K[i].offsetLeft; V.focus({ preventScroll: true });
}
