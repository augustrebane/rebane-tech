// Ühised abid lehtedele, mille pealkiri liuguriga muutub. Teksti siin ei ole.
/** Pealkiri ja alapealkiri on kõigi väärtustega ühekõrgused, et liugur sõrme alt ära ei liiguks. `L`: kõik võimalikud paarid [pealkiri, alapealkiri]. Annab funktsiooni, mis mõõdab uuesti. */
function pysikorgus(L) {
  const E = [$('pealkiri'), $('alapealkiri')]; let w = 0;
  const moodu = sund => { const u = E[0].clientWidth; if (!u || u === w && sund !== true) return; w = u; E.forEach((e, j) => { const praegu = e.textContent; let h = 0; e.style.minHeight = ''; for (const t of new Set(L().map(q => q[j]))) { e.textContent = t; h = Math.max(h, e.getBoundingClientRect().height); } e.textContent = praegu; e.style.minHeight = `${Math.ceil(h)}px`; }); };
  new ResizeObserver(moodu).observe(E[0]); document.fonts?.ready.then(() => moodu(true)); return () => moodu(true);
}
