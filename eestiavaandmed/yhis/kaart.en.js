// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kaart samade reeglitega nagu bESTway ja KäpaKohting: OpenFreeMapi vaikne aluskaart, klaasist otsing üleval,
// telefonis lohistatav leht all ja arvutis paneel vasakul, tilgakujulised märgid ja valge servaga jooned.
const VARVID = [['background', 'background-color', '#edeeec'], ['road_area_pier', 'fill-color', '#edeeec'], ['road_pier', 'line-color', '#edeeec'], ['park', 'fill-color', '#cfe6c4'], ['landcover_wood', 'fill-color', '#c6dfba'], ['water', 'fill-color', '#b0d1ec'], ['waterway', 'line-color', '#b0d1ec'], ['building', 'fill-color', '#e5e7e4'], ['building', 'fill-outline-color', '#e5e7e4'], ['highway_minor', 'line-color', '#f9faf9'], ['highway_major_subtle', 'line-color', '#ffffff'],
  ['highway_major_casing highway_motorway_casing highway_motorway_bridge_casing tunnel_motorway_casing railway railway_service railway_transit', 'line-color', '#d6dbdc'], ['highway-name-path highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital', 'text-color', '#4b5459'], ['highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital', 'text-halo-color', 'rgba(249,250,249,.9)']];
/* Öine kaart samade kihtide ja nimedega: kasutavad ainult lehed, mille teema on öö või valgus */
const VARVID_OO = [['background', 'background-color', '#141a3c'], ['road_area_pier', 'fill-color', '#141a3c'], ['road_pier', 'line-color', '#141a3c'], ['park', 'fill-color', '#172246'], ['landcover_wood', 'fill-color', '#172246'], ['water', 'fill-color', '#090d26'], ['waterway', 'line-color', '#090d26'], ['building', 'fill-color', '#1f2750'], ['building', 'fill-outline-color', '#1f2750'], ['highway_path highway_minor', 'line-color', '#252e5c'], ['highway_major_subtle highway_major_inner highway_motorway_inner highway_motorway_subtle', 'line-color', '#2d3768'], ['highway_motorway_bridge_inner tunnel_motorway_inner', 'line-color', '#2d3768'],
  ['highway_major_casing highway_motorway_casing highway_motorway_bridge_casing tunnel_motorway_casing railway railway_service railway_transit railway_dashline railway_service_dashline railway_transit_dashline', 'line-color', '#1b2349'], ['boundary_3 boundary_2 boundary_disputed', 'line-color', '#4a568e'], ['highway-name-path highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital label_state label_country_1 label_country_2 label_country_3 waterway_line_label water_name_point_label water_name_line_label', 'text-color', '#c9d3f2'], ['highway-name-path highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital label_state label_country_1 label_country_2 label_country_3 waterway_line_label water_name_point_label water_name_line_label', 'text-halo-color', 'rgba(9,13,38,.85)']];
const VALJA = /^(landuse_residential|airport|highway-shield.*|road_shield.*)$/;
function eestiStiil(s, oo = false) {
  const K = s.layers.filter(l => !VALJA.test(l.id)), by = new Map(K.map(l => [l.id, l]));
  for (const [ids, p, v] of oo ? VARVID_OO : VARVID) for (const id of ids.split(' ')) if (by.has(id)) (by.get(id).paint ||= {})[p] = v;
  for (const l of K) if (/^label_country/.test(l.id)) l.filter = ['all', l.filter || true, ['!=', ['get', 'name'], 'Eest' + 'i']]; // riigi nimi jääks punktide alla
  for (const l of K) if (l.type === 'symbol' && l.layout?.['text-field']) l.layout['text-field'] = ['coalesce', ['get', 'name:et'], ['get', 'name:latin'], ['case', ['has', 'name:nonlatin'], '', ['coalesce', ['get', 'name'], '']]];
  // Üks kirjalõige ja ikoonideta: kaart laeb 540 KB asemel umbes 150 KB
  for (const l of K) if (l.layout) { delete l.layout['icon-image']; if (l.layout['text-font']) l.layout['text-font'] = ['Noto Sans Regular']; }
  const { sprite, ...S } = s; return { ...S, layers: K };
}
/** Aluskaardi kirjeldust küsime kohe, kui see fail on käes, mitte alles pärast andmeid. */
const STIIL = 'https://tiles.openfreemap.org/styles/positron'; let stiilP = hangi(STIIL, 10000); stiilP.catch(() => {});

// L-EST97 <-> WGS84 (Lamberti kooniline projektsioon, GRS80)
const LEST = (() => {
  const a = 6378137, f = 1 / 298.257222101, e = Math.sqrt(2 * f - f * f), R = Math.PI / 180, m = p => Math.cos(p) / Math.sqrt(1 - (e * Math.sin(p)) ** 2), t = p => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2);
  const p1 = 58 * R, p2 = (59 + 1 / 3) * R, p0 = 57.51755393055556 * R, n = Math.log(m(p1) / m(p2)) / Math.log(t(p1) / t(p2)), F = m(p1) / (n * t(p1) ** n), r0 = a * F * t(p0) ** n;
  return {
    ll(x, y) { const dx = x - 500000, dy = r0 - (y - 6375000), T = (Math.hypot(dx, dy) / (a * F)) ** (1 / n), o = Math.atan2(dx, dy); let p = Math.PI / 2 - 2 * Math.atan(T); for (let i = 0; i < 6; i++) p = Math.PI / 2 - 2 * Math.atan(T * ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)); return [o / n / R + 24, p / R]; },
    xy(lon, lat) { const r = a * F * t(lat * R) ** n, o = n * (lon - 24) * R; return [500000 + r * Math.sin(o), 6375000 + r0 - r * Math.cos(o)]; },
  };
})();
/** Kohanimed jäävad andmepunktide peale, muidu ei saa tihedal kaardil aru, kus mis on. */
const nimedeAlla = m => m.getStyle().layers.find(l => /^label_/.test(l.id))?.id;
const FC = features => ({ type: 'FeatureCollection', features });
const punkt = (x, y, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates: LEST.ll(x, y) } });
const joon = (p, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'LineString', coordinates: p.map(q => LEST.ll(...q)) } });
/** Ümarate nurkadega ruut. */
const ruut = (x, y, k, r = k * .14) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[k - r, k - r, 0], [r, k - r, 1], [r, r, 2], [k - r, r, 3]].flatMap(([a, b, n]) => Array.from({ length: 9 }, (_, i) => { const w = (n + i / 8) * Math.PI / 2; return LEST.ll(x + a + r * Math.cos(w), y + b + r * Math.sin(w)); })).concat([LEST.ll(x + k, y + k - r)])] } });
/** Kõik, mis jääb ringist välja: kaart on seal natuke tumedam, ring ise jääb heledaks. */
const valjas = (x, y, r) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[5, 47], [45, 47], [45, 68], [5, 68], [5, 47]], ring(x, y, r).geometry.coordinates.slice().reverse()] } });
const ring = (x, y, r) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 121 }, (_, i) => LEST.ll(x + r * Math.cos(i * Math.PI / 60), y + r * Math.sin(i * Math.PI / 60))) } });

const IKOON = {
  pilt: '<path fill-rule="evenodd" d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 4 4zm.700 2.200v11.600H11V6.200zm8.300 0v7.600l2-2.600 4.300 5.300V6.200z"/>',
  linnus: '<path d="M3 20c.6-5 2.600-8.500 5-9.500V6h2v2h1V6h2v2h1V6h2v4.500c2.400 1 4.400 4.500 5 9.500zm8-6v4h2v-4z"/>', mois: '<path fill-rule="evenodd" d="M12 3 3 8v2h18V8zM5 11h2.500v7H5zm5.750 0h2.500v7h-2.500zm5.750 0H19v7h-2.500zM3 19h18v2H3z"/>', vrakk: '<path d="M10.500 2 12.400 1.500 14 7.500l4.500 2-5.800 1.200.9 3.300 7.400-2-2.500 6.500c-1.500 0-2-.7-3.500-.7s-2 .7-3.500.7-2-.7-3.500-.7-2 .7-3.500.7L3.500 16l7.200-1.700zM2 20c2.500 0 2.500-1 5-1s2.500 1 5 1 2.500-1 5-1 2.500 1 5 1v2.300c-2.500 0-2.500-1-5-1s-2.500 1-5 1-2.500-1-5-1-2.500 1-5 1z"/>', rist: '<path d="M9.800 2h4.400l-.9 6.700L20 7.800v4.400l-6.700-.9.900 10.700H9.800l.9-10.700-6.700.9V7.800l6.700.9z"/>', torn: '<path fill-rule="evenodd" d="M9.500 6.500 12 3l2.500 3.500v2h1v2h-.8L16 20h1.500v2h-11v-2H8l1.300-9.500h-.8v-2h1zm1.300 7-.3 2.300h3l-.3-2.300zM2 5l5 1.500v1.500L2 8zm20 0-5 1.500v1.500l5 0z"/>', varin: '<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M2.500 12.500h3L8 6l4 13 3.500-15 2.800 8.500h3.200"/>', rong: '<path fill-rule="evenodd" d="M8 3h8a3 3 0 0 1 3 3v8.500a3 3 0 0 1-2.600 3L18.500 21H16l-1.300-2H9.300L8 21H5.500l2.100-3.500a3 3 0 0 1-2.600-3V6a3 3 0 0 1 3-3zm-.5 3.500V11h9V6.500zm1 6.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm7 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>',
  kodu: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', kool: '<path d="M12 4 1.5 9.5 12 15l8-4.2V17h2V9.5zM6 13.6V17c0 1.5 3 3 6 3s6-1.5 6-3v-3.4l-6 3.1z"/>',
  laadija: '<path fill-rule="evenodd" d="M5 3h8a2 2 0 0 1 2 2v7h1a2 2 0 0 1 2 2v3.5a1 1 0 0 0 2 0V10.300l-2.700-2.700 1.300-1.300 2.900 2.900A1.700 1.700 0 0 1 22 10.400v7.100a3 3 0 0 1-6 0V14h-1v7H3V5a2 2 0 0 1 2-2zm5.300 3L5.700 12.300h2.700L7.600 17l4.700-6.300H9.600z"/>',
  aeg: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM10.9 6.5h2.2v5l3.7 2.2-1.1 1.9-4.8-2.9z"/>',
  vari: '<path d="M12 3 22 20H2z"/>',
  lukk: '<path fill-rule="evenodd" d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"/>',
  auto: '<path fill-rule="evenodd" d="M4 11l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5a2 2 0 0 1 1 2v5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 1-2zm2 0h12l-1-4H7z"/>', tilk: '<path d="M12 2.5s7 7.7 7 12.2a7 7 0 0 1-14 0C5 10.2 12 2.5 12 2.5z"/>', kula: '<path d="M4 20V10l8-6 8 6v10h-6v-6h-4v6z"/>',
  saar: '<path d="M2 19c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.5c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM3.5 16.200C5.5 12.600 8.300 11 11 10.700L11 7.5H6.800L12 1.5l5.200 6H13v3.200c2.900.3 5.600 2 7.5 5.5-1.200-.3-1.900-.9-3.5-.9-2.5 0-2.5 1.5-5 1.5S9.5 15.300 7 15.300c-1.600 0-2.300.6-3.5.9z"/>', kapp: '<path d="M12 11.5c-3 0-6 3.200-6 6 0 1.900 1.300 3 3 3 1.200 0 1.900-.5 3-.5s1.800.5 3 .5c1.700 0 3-1.100 3-3 0-2.800-3-6-6-6z"/><ellipse cx="4.5" cy="11.5" rx="2" ry="2.700"/><ellipse cx="8.800" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="15.200" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="19.5" cy="11.5" rx="2" ry="2.700"/>', foto: '<path fill-rule="evenodd" d="M9 4h6l1.700 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.300zm3 4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2.200a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z"/>',
  parand: '<path d="M4.3 5.7 5.9 4.1 12 10.2l6.1-6.1 1.6 1.6-6 6h-3.4zM9.7 13h4.6l2.2 9h-9z"/>', suplus: '<path d="M2 13.5c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5v3c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5S9.5 15 7 15s-2.5 1.5-5 1.5zM2 8c2.5 0 2.5-1.5 5-1.5S9.5 8 12 8s2.5-1.5 5-1.5S19.5 8 22 8v3c-2.5 0-2.5-1.5-5-1.5S14.5 11 12 11 9.5 9.5 7 9.5 4.5 11 2 11z"/>',
};
/** Fakt lehel sama märgiga, mis on kaardil. */
const fakt = (ikoon, varv, arv, tekst, klass = '') => `<div class="fakt ikooniga"><i style="background:${varv}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[ikoon]}</svg></i><div><b class="${klass}">${arv}</b><p>${tekst}</p></div></div>`;
/** Tilgakujuline märk nagu KäpaKohtingus. */
function mark(m, x, y, { ikoon, varv, nimi, valitud, vajuta }) {
  const el = document.createElement(vajuta ? 'button' : 'div'); el.className = 'mark' + (valitud ? ' valitud' : ''); el.style.setProperty('--v', varv);
  if (vajuta) { el.type = 'button'; el.addEventListener('click', e => { e.stopPropagation(); vajuta(); }); }
  el.setAttribute('aria-label', nimi); el.title = nimi; if (!vajuta) el.setAttribute('role', 'img');
  el.innerHTML = `<i></i><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[ikoon]}</svg>`;
  const M = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(LEST.ll(x, y)).addTo(m); el.setAttribute('aria-label', nimi); if (valitud) tagasi(m, M, nimi, el.innerHTML); return M; // kaart kirjutab nime üle, seepärast paneme selle uuesti
}
/** Kui valitud koht läheb suumides või lohistades otsinguriba, paneeli või ekraani serva taha, näitab väike nupp serval, kus see on, ja viib tagasi. */
let tagasiM, tagasiNupp;
function tagasi(m, M, nimi, pilt) {
  tagasiM = M; if (!tagasiNupp) {
    tagasiNupp = document.createElement('button'); tagasiNupp.type = 'button'; tagasiNupp.className = 'kohasilm'; tagasiNupp.hidden = true; document.body.append(tagasiNupp);
    const sea = () => {
      const b = tagasiNupp; if (!tagasiM._map || !tagasiM.getElement().isConnected) { b.hidden = true; return; }
      const p = m.project(tagasiM.getLngLat()), W = innerWidth, l = lai.matches ? leht.getBoundingClientRect().right : 0, yl = lai.matches ? 0 : document.querySelector('.otsi').getBoundingClientRect().bottom, al = lai.matches ? innerHeight : leht.getBoundingClientRect().top;
      const peidus = p.x < l + 6 || p.x > W - 6 || p.y - 24 < yl || p.y - 24 > al; if (!peidus || al - yl < 170) { b.hidden = true; return; }
      const x = Math.max(l + 34, Math.min(W - 90, p.x)), L = lai.matches && legendike?.getBoundingClientRect(), y = Math.max(yl + 36, Math.min(L && x - 34 < L.right ? L.top - 36 : al - 74, p.y - 24)); b.hidden = false; b.style.translate = `${x - 24}px ${y - 24}px`; b.style.setProperty('--suund', Math.atan2(p.y - 24 - y, p.x - x) + 'rad');
    };
    let ootel = 0; const varsti = () => { ootel ||= requestAnimationFrame(() => { ootel = 0; sea(); }); }; m.on('move', varsti); m.on('moveend', varsti); addEventListener('resize', varsti); new ResizeObserver(varsti).observe(leht);
    tagasiNupp.addEventListener('click', e => { e.stopPropagation(); m.easeTo({ center: tagasiM.getLngLat(), padding: varu(20), duration: rahulik.matches ? 0 : 600 }); });
  }
  tagasiNupp.innerHTML = `<u></u>${pilt}`; tagasiNupp.setAttribute('aria-label', 'Back to the chosen place: ' + nimi); tagasiNupp.title = 'Back to the chosen place'; tagasiNupp.hidden = true;
}

const lai = matchMedia('(min-width: 900px)');
const leht = $('leht');
/** Kui palju kaardist on lehe või paneeli all: vaade jääb vabasse ossa. `ka`: arvesta ka lahtist legendi, kui aken on piisavalt lai. */
const varu = (v = 48, ka = false) => lai.matches ? { top: v, right: v + 40, bottom: v, left: (ka && legendike?.open && innerWidth > 1150 ? legendike.getBoundingClientRect().right : leht.offsetWidth) + v } : { top: 84 + v / 2, right: Math.max(v + 40, Math.min(88, v + 56)), left: v, bottom: Math.min(innerHeight * .55, parseFloat(document.documentElement.style.getPropertyValue('--h')) || leht.offsetHeight) + 34 + v / 2 };

// Alumine leht: kolm kõrgust, lohistatakse käepidemest või päisest. Madalaim mõõdab ise: terve päis ja teemade rida, sisu on peidus. data-madal võib öelda, kui madalale vähemalt ei lähe
if ($('leht')) { // avaandmete loendil kaarti ei ole, sealt võetakse siit ainult aadressi leidmine
  const paised = [...leht.children].filter(e => e.matches('.lehepea, .jaod')), madal = () => Math.min(Math.round(innerHeight * .46), Math.max(+leht.dataset.madal || 0, Math.ceil(paised.reduce((s, e) => s + e.offsetHeight, 0)) + 10));
  const korgused = () => [madal(), Math.round(innerHeight * .46), innerHeight - 84]; let koht = 1;
  const sea = k => { const muutus = k !== koht; koht = k; leht.dataset.koht = k; document.documentElement.style.setProperty('--h', korgused()[k] + 'px'); $('kang').setAttribute('aria-expanded', k > 0); if (muutus) leht.dispatchEvent(new Event('korgus')); };
  window.leheKoht = k => { if (!lai.matches) sea(k); };
  sea(1); addEventListener('resize', () => sea(koht)); const moot = new ResizeObserver(() => { if (koht === 0 && !leht.classList.contains('lohistab')) sea(0); }); paised.forEach(e => moot.observe(e));
  let y0 = null, h0, vana, kiirus = 0, liikus = false;
  const pea = $('lehepea');
  pea.addEventListener('pointerdown', e => { if (lai.matches || e.target.closest('a,select,input,button:not(#kang)')) return; y0 = vana = e.clientY; h0 = leht.offsetHeight; kiirus = 0; liikus = false; pea.setPointerCapture(e.pointerId); });
  pea.addEventListener('pointermove', e => { if (y0 === null) return; if (Math.abs(e.clientY - y0) > 5) { liikus = true; leht.classList.add('lohistab'); } kiirus = .7 * (e.clientY - vana) + .3 * kiirus; vana = e.clientY; if (liikus) document.documentElement.style.setProperty('--h', Math.max(Math.min(96, madal()), Math.min(innerHeight - 70, h0 + y0 - e.clientY)) + 'px'); });
  const lahti = () => {
    if (y0 === null) return; y0 = null; leht.classList.remove('lohistab'); const H = korgused();
    if (!liikus) return; setTimeout(() => { liikus = false; }); const h = leht.offsetHeight;
    if (Math.abs(kiirus) > 6) { const i = kiirus < 0 ? H.findIndex(v => v > h) : H.findLastIndex(v => v < h); return sea(i < 0 ? (kiirus < 0 ? 2 : 0) : i); } sea(H.reduce((b, v, i) => Math.abs(v - h) < Math.abs(H[b] - h) ? i : b, 0));
  };
  pea.addEventListener('pointerup', lahti); pea.addEventListener('pointercancel', lahti);
  // Vajutus jõuab päisele, sest see hoiab osutit kinni; klaviatuuril tuleb see nupult
  pea.addEventListener('click', e => { if (!lai.matches && !liikus && !e.target.closest('a, .ajad')) sea(koht === 2 ? 0 : koht + 1); });
}

/** Avab kaardi; lubadus täitub, kui stiil on peal. `asukoht(lon, lat)` saab kasutaja asukoha, kui ta seda lubab. */
async function avaKaart({ keskel = [25.3, 58.7], suum = 6.4, asukoht, oo = false }) {
  let kaardiga; const onKaart = new Promise(r => { kaardiga = r; }); if (asukoht) alusta(asukoht, onKaart);
  try { const m = await looKaart(keskel, suum, asukoht, oo); setTimeout(kaardiga, 0, m); return m; } catch (e) { kaardiga(null); throw e; }
}
async function looKaart(keskel, suum, asukoht, oo) {
  const ei = (t, nupp = '') => { kaardita = t + nupp; vaikus(); document.querySelector('.viited')?.remove(); };
  let stiil; try { stiil = eestiStiil(await stiilP.catch(() => hangi(STIIL, 10000)), oo); } catch (e) { ei('The map could not be loaded. Search and data work without it.', ' <button type="button" onclick="location.reload()">Try again</button>'); throw e; }
  let m; try { m = puhasRaam(new maplibregl.Map({ container: 'kaart', style: stiil, center: keskel, zoom: suum, minZoom: 5, maxZoom: 18, maxBounds: [[6, 48], [44, 67]], attributionControl: false, dragRotate: false, pitchWithRotate: false, locale: { 'NavigationControl.ZoomIn': 'Zoom in', 'NavigationControl.ZoomOut': 'Zoom out', 'Map.Title': 'Map', 'Marker.Title': 'Place on the map' } })); } catch (e) { ei('The map cannot open because the browser does not allow graphics here. On a computer, turning on graphics acceleration in the browser settings often helps. Search and data work without the map.'); throw e; }
  m.touchZoomRotate.disableRotation(); m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  if (asukoht) {
    const k = document.createElement('div'); k.className = 'maplibregl-ctrl maplibregl-ctrl-group'; k.innerHTML = '<button type="button" class="siin" aria-label="My location" title="My location">' + SIHIK + '</button>';
    k.firstChild.addEventListener('click', () => leiaMind());
    m.addControl({ onAdd: () => k, onRemove: () => k.remove() }, 'top-right');
  }
  await new Promise(r => m.once('style.load', r)); viited(m); return m;
}
/** Kaardi allikad tõmbuvad viie sekundi pärast või kaarti liigutades väikeseks nupuks. Nii lubab ka OpenStreetMapi juhis; päris ära neid peita ei tohi. */
function viited(m) {
  const e = document.querySelector('.viited'); if (!e) return; const t = document.createElement('span'), b = document.createElement('button'), kokku = on => { clearTimeout(aeg); e.classList.toggle('kokku', on); b.setAttribute('aria-expanded', !on); }; let aeg;
  t.append(...e.childNodes); b.type = 'button'; b.textContent = 'i'; b.title = 'Map sources'; b.setAttribute('aria-label', 'Map sources'); e.append(t, b);
  b.addEventListener('click', () => kokku(!e.classList.contains('kokku'))); m.on('movestart', v => { if (v.originalEvent) kokku(true); }); m.on('click', () => kokku(true)); aeg = setTimeout(kokku, 5000, true);
}
const SIHIK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
const meeles = { v(k) { try { return localStorage.getItem(k); } catch { return 'keelatud'; } }, sea(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* salvestus keelatud */ } } };
/** Leiab kasutaja asukoha ja näitab selle ümbrust. `ise`: leht küsis ise, mitte inimene; siis jääb viga ütlemata ja leht ei sega, kui inimene juba midagi teeb. */
let leiaMind = () => {};
/** Kui eelmisel kaardil valiti koht, alustab ka see leht sealt. `naita(k)` annab `false`, kui sellel lehel seda kohta ei ole. */
let meenus = false, minuKoht = false;
/** Sellest suurema eksimusega (meetrites) asukoht on umbkaudne: telefon andis ainult ligikaudse koha. Leht saab eksimuse väljaga `umbes`. */
const UMBES = 300;
/** Hoiab lehe algvaate meeles ja annab funktsiooni, mis toob selle tagasi. */
const algvaade = () => { const P = ['pealkiri', 'alapealkiri'].map(i => [$(i), $(i).textContent]), html = $('info').innerHTML; return m => { for (const [e, t] of P) e.textContent = t; delete leht.dataset.olek; $('info').innerHTML = html; document.querySelector('.sisu').scrollTop = 0; m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); }; };
const meenuta = naita => { try { if (sessionStorage.getItem('algusesse')) return sessionStorage.removeItem('algusesse'); } catch { /* salvestus keelatud */ } const k = location.hash.length < 2 && !$('otsi')?.kiire && valitudKoht(); if (k && naita(k) !== false) meenus = true; };
/** Lehe algus: tutvustus esimesel korral ja asukoht ise, kui inimene on selle varem lubanud. Lingiga kindlale kohale tulles kumbagi ei ole. */
function alusta(asukoht, onKaart) {
  let tegutseb = false, tapp; for (const s of ['pointerdown', 'keydown', 'input', 'wheel']) addEventListener(s, () => { tegutseb = true; }, { once: true, capture: true, passive: true });
  leiaMind = (ise = false) => {
    if (!navigator.geolocation) return ise || teade('This device does not share its location.');
    let ootel = true; const otsib = v => { for (const e of document.querySelectorAll('.siin, .umbrus')) e.classList.toggle('otsib', v); }; otsib(true); onKaart.then(() => otsib(ootel)); // kaardi nupp tekib alles koos kaardiga
    navigator.geolocation.getCurrentPosition(async p => {
      const m = await onKaart; ootel = false; otsib(false); meeles.sea('kaart-asukoht', '1'); if (ise && tegutseb) return;
      const c = [p.coords.longitude, p.coords.latitude]; if (m) { tapp?.remove(); const d = document.createElement('div'); d.className = 'mina'; tapp = new maplibregl.Marker({ element: d }).setLngLat(c).addTo(m); }
      minuKoht = p.coords.accuracy > UMBES ? Math.round(p.coords.accuracy) : true; asukoht(...c); if (p.coords.accuracy > UMBES) setTimeout(() => document.querySelector('.umbkaudne') || teade(`The location is approximate, off by up to ${vm(p.coords.accuracy)}. Type an address for a better result.`, 8000), 2500);
    }, e => { ootel = false; otsib(false); if (e.code === 1) meeles.sea('kaart-asukoht'); if (!ise) teade(e.code === 1 ? 'Location is blocked in the browser. Type an address in the search box.' : 'Could not find your location. Type an address in the search box.'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };
  if (meenus || location.hash.length > 1) return;
  if (navigator.geolocation) { ($('esiosa') || $('valik') || $('info')).insertAdjacentHTML('beforebegin', `<button type="button" class="nupp umbrus">${SIHIK}Show what is around me</button>`); document.querySelector('.umbrus').addEventListener('click', e => { e.stopPropagation(); leiaMind(); }); }
  const uus = !meeles.v('kaart-tuttav'); if (uus) tutvustus();
  (navigator.permissions?.query({ name: 'geolocation' }) ?? Promise.reject()).then(l => l.state, () => 'prompt').then(l => { if (l === 'granted' && !uus || l === 'prompt' && meeles.v('kaart-asukoht') === '1') leiaMind(true); });
}
/** Lühike tutvustus esimesel korral, kõigi kaartide peale üks kord. Asukohta küsib brauser alles siis, kui inimene seda siit soovib. */
function tutvustus() {
  const d = document.createElement('dialog'), rida = (pilt, p, t) => `<li><i>${pilt}</i><span><b>${p}</b>${t}</span></li>`, joonis = s => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
  d.className = 'tutvustus klaas'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'tutvustus-p');
  d.innerHTML = `<img src="/favicon.svg" alt="" width="52" height="52"><h2 id="tutvustus-p">${esc($('pealkiri')?.textContent || 'Let\'s see what is around you')}</h2><ul>${navigator.geolocation ? rida(SIHIK, 'Around you', 'We show what is near you.') : ''}${rida(joonis('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), 'Search', 'Type an address or a place at the top.')}${rida(joonis('<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2"/>'), 'Map', 'Tap any place on the map.')}</ul>${navigator.geolocation ? '<button type="button" class="nupp" data-t="siin">Show what is around me</button>' : ''}<button type="button" class="nupp vaikne" data-t="otsi">I'll type an address</button><p class="mut">We do not store your location. To find the address, we ask the Land and Spatial Development Board about it.</p><a class="keel" data-keel href="./" hreflang="et" lang="et" title="Eesti keeles">ET</a><button type="button" class="sulge" data-t="kinni" aria-label="Close" title="Close">${joonis('<path d="M6 6l12 12M18 6 6 18"/>')}</button>`;
  d.addEventListener('close', () => { meeles.sea('kaart-tuttav', '1'); d.remove(); });
  d.addEventListener('click', e => { const r = d.getBoundingClientRect(), t = e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ? 'kinni' : e.target.closest('[data-t]')?.dataset.t; if (!t) return; d.close(); if (t === 'siin') leiaMind(); if (t === 'otsi') $('otsi').focus(); });
  document.body.append(d); d.showModal(); d.focus({ preventScroll: true });
}
/** Kutsub `f` üks kord siis, kui element esimest korda ekraanile jõuab. */
const kuiPaistab = (e, f) => { const o = new IntersectionObserver(K => { if (K.some(k => k.isIntersecting)) { o.disconnect(); f(); } }); o.observe(e); return o; };
const tagasiNool = (t, lisa = '') => `<button type="button" class="tagasi"${lisa}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(t)}</button>`;
/** Sama koht teistel kaartidel. Märgid on siinsamas (SIIA_MARK), sest „Vaata ka" loendis on ainult kuus lehte. */
const NOOL = '<i class="juhata"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5 3 10.8l7.2 3L13.2 21z"/></svg></i>';
const VALISLINK = '<i class="juhata"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 3.500h7v7h-2.400V7.600l-7.400 7.400-1.700-1.700 7.400-7.400h-2.900zM4 6h6.500v2.400H6.400v9.200h9.200v-4.100H18V20H4z"/></svg></i>'; // avaneb teisel lehel
const SIIA = { kodu: 'Around your home', tulevik: 'What is coming here?', majad: 'How old are the houses?', paike: 'When does the sun shine here?', maasees: 'What is underground here?', vaade: 'How far can you see from here?', matk: 'Trails nearby', oo: 'How dark is it here?', virmalised: 'Are the northern lights visible here?', vanad: 'On an old map', fotod: 'Aerial photos', maapind: 'Ground without trees', meri: 'Sea level here', loomad: 'Who lives here?', parand: 'Heritage nearby', suplus: 'Swimming', saared: 'Nearest islands', koolitee: 'Way to school', laadimine: 'Chargers nearby', muistne: 'Ancient places', moisad: 'Manors here', vabadussoda: 'War sites here', laevad: 'Ships right now', tuletornid: 'Nearest lighthouse', vrakid: 'Nearest wrecks', raudteed: 'Lost railways', vanapilt: 'Old photos here' };
// Järgmise rea kirjutab tooriistad/avaandmed/menyy.py
const SIIA_MARK = { kodu: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', tulevik: '<path fill-rule="evenodd" d="M10 2h2v3h9v3h-3v4h-2V8h-4v11h2v3H6v-3h4V8H7v2H3V5h7zM10 8v1h2V8z"/>', majad: '<path fill-rule="evenodd" d="M3 21V10l5-3.500 5 3.500v2h8v9zm3-9v2.500h2.200V12zm0 4.500V19h2.200v-2.500zm8-2V17h1.800v-2.500zm3.200 0V17H19v-2.500z"/>', paike: '<circle cx="12" cy="12" r="4.600"/><path d="M11 1.500h2V5h-2zm0 17.500h2v3.500h-2zM1.500 11H5v2H1.500zM19 11h3.500v2H19zM4 5.400 5.400 4l2.500 2.500-1.400 1.400zm12.100 12.100 1.400-1.400L20 18.600 18.600 20zM4 18.600l2.500-2.500 1.400 1.400L5.400 20zM16.100 6.500 18.600 4 20 5.400l-2.500 2.500z"/>', maasees: '<path d="M2 3h20v3.500H2zm0 5.500c3.300-1.500 6.700 1.500 10 0s6.700-1.500 10 0V13c-3.300-1.500-6.700-1.500-10 0s-6.700 1.500-10 0zM2 15c3.300 1.500 6.700 1.500 10 0s6.700-1.500 10 0v6H2z"/>', vaade: '<path fill-rule="evenodd" d="M12 5C6.500 5 2.700 9 1.500 12c1.200 3 5 7 10.500 7s9.300-4 10.500-7C21.300 9 17.500 5 12 5zm0 2.800a4.200 4.200 0 1 1 0 8.400 4.200 4.200 0 0 1 0-8.400zm0 2.200a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>', matk: '<path d="M12 2l6 8h-3l4.500 6H13v6h-2v-6H4.500L9 10H6z"/>', oo: '<path d="M14.500 2.500A9.500 9.500 0 1 0 21.500 15 8 8 0 0 1 14.500 2.500zM19 3l.900 2.100L22 6l-2.100.900L19 9l-.900-2.100L16 6l2.100-.900z"/>', virmalised: '<path d="M3 4c2 0 2 2 4 2s2-3 4.500-3S14 6 16.500 6 19 4 21 4v9c-1.500 0-1.500 3-3 3s-1.500-2-3-2-1.500 4-3 4-1.500-3-3-3-1.500 2-3 2-1.500-3-3-3zM3 20h18v2H3z"/>', vanad: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM10.9 6.5h2.2v5l3.7 2.2-1.1 1.9-4.8-2.9z"/>', fotod: '<path fill-rule="evenodd" d="M9 4h6l1.700 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.300zm3 4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 2.200a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z"/>', maapind: '<path fill-rule="evenodd" d="M1.500 17.500 9 5l4.200 7 2.300-3.500 7 9zM2 19.500h20V22H2zM9 9.200l-2.700 4.500 1.700-.7 1.300 1.300 1.700-1.700z"/>', meri: '<path d="M12 2.500l4.200 4.700h-2.700v4h-3v-4H7.800zM2 13.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V16c-2.500 0-2.500-1.500-5-1.500S14.500 16 12 16s-2.500-1.500-5-1.500S4.500 16 2 16zM2 18.500c2.500 0 2.500-1.500 5-1.500s2.500 1.500 5 1.500 2.500-1.500 5-1.500 2.500 1.500 5 1.500V21c-2.500 0-2.500-1.500-5-1.500S14.500 21 12 21s-2.500-1.500-5-1.500S4.500 21 2 21z"/>', loomad: '<path d="M12 11.5c-3 0-6 3.200-6 6 0 1.900 1.300 3 3 3 1.200 0 1.900-.5 3-.5s1.800.5 3 .5c1.700 0 3-1.100 3-3 0-2.800-3-6-6-6z"/><ellipse cx="4.5" cy="11.5" rx="2" ry="2.700"/><ellipse cx="8.800" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="15.200" cy="6.5" rx="2.100" ry="2.900"/><ellipse cx="19.5" cy="11.5" rx="2" ry="2.700"/>', parand: '<path d="M4.3 5.7 5.9 4.1 12 10.2l6.1-6.1 1.6 1.6-6 6h-3.4zM9.7 13h4.6l2.2 9h-9z"/>', suplus: '<path d="M2 15.5c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5V18c-2.5 0-2.5-1.5-5-1.5S14.5 18 12 18s-2.5-1.5-5-1.5S4.5 18 2 18zM2 20c2.5 0 2.5-1.5 5-1.5S9.5 20 12 20s2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.3c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM4.5 12.6l5-3.6-2.4-2.3 5-3 1.2 2-2.4 1.4 5.3 5.3c-1.7 0-2.3 1-4.2 1-2.2 0-2.6-1.5-5-1.5-1.1 0-1.8.3-2.5.7z"/><circle cx="17.5" cy="7.8" r="2.4"/>', saared: '<path d="M2 19c2.5 0 2.5-1.5 5-1.5s2.5 1.5 5 1.5 2.5-1.5 5-1.5 2.5 1.5 5 1.5v2.5c-2.5 0-2.5-1.5-5-1.5s-2.5 1.5-5 1.5-2.5-1.5-5-1.5-2.5 1.5-5 1.5zM3.5 16.200C5.5 12.600 8.300 11 11 10.700L11 7.5H6.800L12 1.5l5.200 6H13v3.200c2.900.3 5.600 2 7.5 5.5-1.200-.3-1.900-.9-3.5-.9-2.5 0-2.5 1.5-5 1.5S9.5 15.300 7 15.300c-1.600 0-2.300.6-3.5.9z"/>', koolitee: '<path d="M12 4 1.5 9.5 12 15l8-4.2V17h2V9.5zM6 13.6V17c0 1.5 3 3 6 3s6-1.5 6-3v-3.4l-6 3.1z"/>', laadimine: '<path fill-rule="evenodd" d="M5 3h8a2 2 0 0 1 2 2v7h1a2 2 0 0 1 2 2v3.5a1 1 0 0 0 2 0V10.300l-2.700-2.700 1.300-1.300 2.900 2.900A1.700 1.700 0 0 1 22 10.400v7.100a3 3 0 0 1-6 0V14h-1v7H3V5a2 2 0 0 1 2-2zm5.300 3L5.700 12.300h2.700L7.600 17l4.700-6.300H9.600z"/>', muistne: '<path d="M3 20c.6-5 2.600-8.500 5-9.500V6h2v2h1V6h2v2h1V6h2v4.500c2.400 1 4.400 4.500 5 9.500zm8-6v4h2v-4z"/>', moisad: '<path fill-rule="evenodd" d="M12 3 3 8v2h18V8zM5 11h2.500v7H5zm5.750 0h2.500v7h-2.500zm5.750 0H19v7h-2.500zM3 19h18v2H3z"/>', vabadussoda: '<path d="M9.800 2h4.400l-.9 6.700L20 7.800v4.400l-6.700-.9.900 10.700H9.800l.9-10.700-6.700.9V7.800l6.700.9z"/>', laevad: '<path d="M11 2h2v3h4v5l4 1.500-2 6.500c-1.500 0-2-1-3.500-1s-2 1-3.500 1-2-1-3.500-1-2 1-3.500 1L3 11.500 7 10V5h4zM9 7v2.300l3-1.100 3 1.100V7zM2 20c2.500 0 2.500-1 5-1s2.500 1 5 1 2.500-1 5-1 2.500 1 5 1v2c-2.500 0-2.500-1-5-1s-2.500 1-5 1-2.500-1-5-1-2.500 1-5 1z"/>', tuletornid: '<path fill-rule="evenodd" d="M9.500 6.500 12 3l2.500 3.500v2h1v2h-.8L16 20h1.500v2h-11v-2H8l1.300-9.500h-.8v-2h1zm1.300 7-.3 2.300h3l-.3-2.300zM2 5l5 1.500v1.500L2 8zm20 0-5 1.500v1.500l5 0z"/>', vrakid: '<path d="M10.500 2 12.400 1.500 14 7.500l4.500 2-5.800 1.200.9 3.300 7.400-2-2.500 6.500c-1.500 0-2-.7-3.500-.7s-2 .7-3.500.7-2-.7-3.500-.7-2 .7-3.500.7L3.500 16l7.200-1.700zM2 20c2.500 0 2.500-1 5-1s2.500 1 5 1 2.500-1 5-1 2.500 1 5 1v2.300c-2.500 0-2.500-1-5-1s-2.500 1-5 1-2.500-1-5-1-2.500 1-5 1z"/>', raudteed: '<path fill-rule="evenodd" d="M8 3h8a3 3 0 0 1 3 3v8.500a3 3 0 0 1-2.600 3L18.500 21H16l-1.300-2H9.300L8 21H5.500l2.100-3.500a3 3 0 0 1-2.600-3V6a3 3 0 0 1 3-3zm-.5 3.500V11h9V6.500zm1 6.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm7 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>', vanapilt: '<path fill-rule="evenodd" d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 4 4zm.700 2.200v11.600H11V6.200zm8.300 0v7.600l2-2.600 4.300 5.300V6.200z"/>' };
const siia = (k, L) => { const x = Math.round(k.x), y = Math.round(k.y); return L.filter(l => SIIA[l.split(':')[0]]).map(l => { const [s, aeg] = l.split(':'); return `<a href="../${s}/en.html#${encodeURIComponent([k.t, x, y, ...(aeg ? [aeg] : [])].join('|'))}" class="${s}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${SIIA_MARK[s]}</svg></i>${SIIA[s]}</a>`; }).join(''); };
/** Kui kaarti ei ole, jääb selgitus alles ka pärast teisi teateid. */
let teateAeg, kaardita = ''; const vaikus = () => { clearTimeout(teateAeg); $('kaarditeade').innerHTML = kaardita; $('kaarditeade').hidden = !kaardita; }, teade = (t, ms = 5000) => { const e = $('kaarditeade'); e.textContent = t; e.hidden = false; clearTimeout(teateAeg); teateAeg = setTimeout(vaikus, ms); };
const allikas = (m, id, data, muu = {}) => { const s = m.getSource(id); if (s) s.setData(data); else m.addSource(id, { type: 'geojson', data, ...muu }); };
const osutab = (m, kiht) => { m.on('mouseenter', kiht, () => { m.getCanvas().style.cursor = 'pointer'; }); m.on('mouseleave', kiht, () => { m.getCanvas().style.cursor = ''; }); };
/** Ajariba lehe päises (`<div id="ajad" class="ajad vaba"></div>`): liugur, selle all vajutatavad märgid [väärtus, tekst] ja soovi korral mängimise nupp.
 * `muutus(v)` tuleb lohistades iga kaadri kohta üks kord. Annab { sea(v), v(), peata(), mangi(), kaib() }. `mangi`: mitu ühikut sekundis. `puhkab`: koht, kust mängimine algab otsast. */
function ajariba({ min, max, samm = 1, v, nimi, tekst, margid = [], mangi = 0, puhkab = max, muutus }) {
  const e = $('ajad'), osa = x => (x - min) / (max - min); let kaader = 0, kaib = 0, t0;
  e.innerHTML = `${mangi ? '<button type="button" class="mangi" aria-label="Play" title="Play"></button>' : ''}<span class="rada"><input type="range" min="${min}" max="${max}" step="${samm}" value="${v}" aria-label="${nimi}"><span class="margid">${margid.map(([x, t]) => `<button type="button" data-v="${x}" style="--x:${osa(x)}">${t}</button>`).join('')}</span></span>`; e.classList.toggle('mangib', !!mangi);
  const inp = e.querySelector('input'), nupp = e.querySelector('.mangi'), PILT = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>'];
  const naita = () => { kaader = 0; if (tekst) inp.setAttribute('aria-valuetext', tekst(+inp.value)); for (const b of e.querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', +b.dataset.v === +inp.value); muutus(+inp.value); }, varsti = () => { kaader ||= requestAnimationFrame(naita); };
  const peata = () => { kaib = 0; if (nupp) { nupp.innerHTML = PILT[0]; nupp.setAttribute('aria-label', 'Play'); nupp.title = 'Play'; } }, sea = x => { inp.value = x; varsti(); };
  const samm2 = t => { if (!kaib) return; const x = +inp.value + (t - t0) / 1000 * mangi; if (t - t0 >= Math.max(33, samm / mangi * 1000)) { t0 = t; if (x >= max) { sea(max); return peata(); } sea(x); } requestAnimationFrame(samm2); };
  const kaivita = () => { if (!nupp || kaib) return; if (+inp.value >= max || +inp.value === puhkab) inp.value = min; kaib = 1; t0 = performance.now(); nupp.innerHTML = PILT[1]; nupp.setAttribute('aria-label', 'Pause'); nupp.title = 'Pause'; requestAnimationFrame(samm2); };
  if (nupp) nupp.addEventListener('click', ev => { ev.stopPropagation(); if (kaib) peata(); else kaivita(); });
  inp.addEventListener('input', () => { peata(); varsti(); }); e.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('[data-v]'); if (b) { peata(); sea(+b.dataset.v); } }); peata(); return { sea: x => { peata(); sea(x); }, v: () => +inp.value, peata, mangi: kaivita, kaib: () => !!kaib };
}
const rahulik = matchMedia('(prefers-reduced-motion: reduce)');
/** Teek liidab uue veerise vanale: pärast aadressi juurde lendamist ei mahuks telefonis enam midagi ära. Enne raamimist viime vana veerise nulli nii, et pilt paigast ei liigu. */
const puhasRaam = m => { const raami = m.fitBounds.bind(m); m.fitBounds = (b, o) => { const p = m.getPadding(), c = m.getContainer(); if (p.top || p.bottom || p.left || p.right) m.jumpTo({ center: m.unproject([c.clientWidth / 2, c.clientHeight / 2]), padding: { top: 0, right: 0, bottom: 0, left: 0 } }); return raami(b, o); }; return m; };
/** Kõik punktid [x, y] jäävad vaatesse, ka siis, kui leht katab poole kaardist. */
const mahutaKohad = (m, P, muu = {}) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(50), maxZoom: 13, duration: rahulik.matches ? 0 : 700, ...muu }); };
const lenda = (m, x, y, zoom) => m.easeTo({ center: LEST.ll(x, y), zoom, padding: varu(20), duration: rahulik.matches ? 0 : 700 });
/** Mida märgid kaardil tähendavad. Rida: [kuju, värv, tekst]; kuju on punkt, ring, ruut, joon, tapid või märgi ikoon. Arvutis on legend lahti, telefonis avab selle nupp. */
let legendike; function legend(m, read) {
  if (!legendike) {
    const d = legendike = document.createElement('details'); d.className = 'maplibregl-ctrl legend'; let oli; try { oli = sessionStorage.getItem('legend'); } catch { /* salvestus keelatud */ }
    d.open = lai.matches && oli !== '0'; d.innerHTML = '<summary title="What the markers mean"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="6" r="1.6"/><path d="M11 6h9M11 12h9M11 18h9"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="18" r="1.6"/></svg><b>On the map</b></summary><ul></ul>';
    d.addEventListener('toggle', () => { if (lai.matches) try { sessionStorage.setItem('legend', d.open ? 1 : 0); } catch { /* salvestus keelatud */ } });
    document.addEventListener('click', e => { if (!lai.matches && !d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', e => { if (e.key === 'Escape') { d.open = false; d.firstChild.focus(); } }); m.addControl({ onAdd: () => d, onRemove: () => d.remove() }, 'top-right');
  }
  legendike.lastChild.innerHTML = read.filter(Boolean).map(([k, v, t]) => `<li><i class="${IKOON[k] ? 'tilgake' : k}" style="--v:${v}">${IKOON[k] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[k]}</svg>` : ''}</i>${t}</li>`).join('');
}
let hypik; const hypikaken = (m, ll, tekst) => { hypik?.remove(); hypik = new maplibregl.Popup({ closeButton: false, offset: 12, maxWidth: '260px' }).setLngLat(ll).setText(tekst).addTo(m); };
/** Mis on kaardil selles kohas: kuni 80 m kaugusel hoone, muidu koht ise koos asula nimega. Väljaspool Eestit null. */
async function kohal(lon, lat) {
  const [x, y] = LEST.xy(lon, lat).map(Math.round), [H, P] = await Promise.all([inads({ x, y, results: 5, nearest: 1, features: 'EHITISHOONE' }), inads({ x, y, results: 5 })]);
  const h = H.map(a => [+a.kaugus, a]).filter(r => r[0] <= 80).sort((p, q) => p[0] - q[0])[0]; if (h) return koht(h[1]);
  const p = P.find(a => a.asustusyksus) || P.find(a => a.omavalitsus); if (!p) return null; const asula = p.asustusyksus || p.omavalitsus;
  return { t: 'Place on the map, ' + (p.omavalitsus === 'Tallinn' ? 'Tallinn' : asula), pikk: '', x, y, lon, lat, asula: p.asustusyksus, kov: p.omavalitsus, mk: p.maakond, maja: true };
}
let kohaNr = 0;
/** Kaardile vajutamine ja „Minu asukoht" kõigil kaartidel: ütleb, et otsib, ja annab leitud koha edasi. */
async function kaardilt(lon, lat, vali) {
  const nr = ++kohaNr, minu = minuKoht; minuKoht = false; teade('Looking up the address …', 15000); let k; try { k = await kohal(lon, lat); } catch { if (nr === kohaNr) teade('Address search is not responding. Please try again soon.'); return; }
  if (nr !== kohaNr) return; if (!k) return teade('This place is outside Estonia.'); if (minu > 1) k.umbes = minu; vaikus(); leheKoht(1); jataKoht(minu ? null : k); onKoht(k); vali(k); // enne kõrgus, siis kaart: vaade arvestab lehe uut kõrgust
}
/** Vajutatud punkt kaardil; sõrmele jääb rohkem ruumi kui hiirele. */
const sormega = matchMedia('(pointer: coarse)');
const vajutatud = (m, p, layers) => { const r = sormega.matches ? 14 : 6, L = m.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers }), d = f => { if (f.geometry.type !== 'Point') return 0; const q = m.project(f.geometry.coordinates); return Math.hypot(q.x - p.x, q.y - p.y); }; return L.sort((a, b) => d(a) - d(b))[0]; };
