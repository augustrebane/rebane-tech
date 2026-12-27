// Kaart samade reeglitega nagu bESTway ja KäpaKohting: OpenFreeMapi vaikne aluskaart, klaasist otsing üleval,
// telefonis lohistatav leht all ja arvutis paneel vasakul, tilgakujulised märgid ja valge servaga jooned.
const VARVID = [['background', 'background-color', '#edeeec'], ['road_area_pier', 'fill-color', '#edeeec'], ['road_pier', 'line-color', '#edeeec'], ['park', 'fill-color', '#cfe6c4'], ['landcover_wood', 'fill-color', '#c6dfba'], ['water', 'fill-color', '#b0d1ec'], ['waterway', 'line-color', '#b0d1ec'], ['building', 'fill-color', '#e5e7e4'], ['building', 'fill-outline-color', '#e5e7e4'], ['highway_minor', 'line-color', '#f9faf9'], ['highway_major_subtle', 'line-color', '#ffffff'],
  ['highway_major_casing highway_motorway_casing highway_motorway_bridge_casing tunnel_motorway_casing railway railway_service railway_transit', 'line-color', '#d6dbdc'], ['highway-name-path highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital', 'text-color', '#4b5459'], ['highway-name-minor highway-name-major label_other label_village label_town label_city label_city_capital', 'text-halo-color', 'rgba(249,250,249,.9)']];
const VALJA = /^(landuse_residential|airport|highway-shield.*|road_shield.*)$/;
function eestiStiil(s) {
  const K = s.layers.filter(l => !VALJA.test(l.id)), by = new Map(K.map(l => [l.id, l]));
  for (const [ids, p, v] of VARVID) for (const id of ids.split(' ')) if (by.has(id)) (by.get(id).paint ||= {})[p] = v;
  for (const l of K) if (l.type === 'symbol' && l.layout?.['text-field']) l.layout['text-field'] = ['coalesce', ['get', 'name:et'], ['get', 'name:latin'], ['get', 'name']];
  return { ...s, layers: K };
}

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
const ruut = (x, y, k) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[x, y], [x + k, y], [x + k, y + k], [x, y + k], [x, y]].map(q => LEST.ll(...q))] } });
const ring = (x, y, r) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 73 }, (_, i) => LEST.ll(x + r * Math.cos(i * Math.PI / 36), y + r * Math.sin(i * Math.PI / 36))) } });

const IKOON = {
  kodu: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', kool: '<path d="M12 4 1.5 9.5 12 15l8-4.2V17h2V9.5zM6 13.6V17c0 1.5 3 3 6 3s6-1.5 6-3v-3.4l-6 3.1z"/>',
  vari: '<path d="M12 3 22 20H2z"/>',
  lukk: '<path fill-rule="evenodd" d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"/>',
  auto: '<path fill-rule="evenodd" d="M4 11l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5a2 2 0 0 1 1 2v5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a2 2 0 0 1 1-2zm2 0h12l-1-4H7z"/>', tilk: '<path d="M12 2.5s7 7.7 7 12.2a7 7 0 0 1-14 0C5 10.200 12 2.500 12 2.500z"/>', kula: '<path d="M4 20V10l8-6 8 6v10h-6v-6h-4v6z"/>',
};
/** Fakt lehel sama märgiga, mis on kaardil. */
const fakt = (ikoon, varv, arv, tekst, klass = '') => `<div class="fakt ikooniga"><i style="background:${varv}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[ikoon]}</svg></i><div><b class="${klass}">${arv}</b><p>${tekst}</p></div></div>`;
/** Tilgakujuline märk nagu KäpaKohtingus. */
function mark(m, x, y, { ikoon, varv, nimi, valitud, vajuta }) {
  const el = document.createElement(vajuta ? 'button' : 'div'); el.className = 'mark' + (valitud ? ' valitud' : ''); el.style.setProperty('--v', varv);
  if (vajuta) { el.type = 'button'; el.addEventListener('click', e => { e.stopPropagation(); vajuta(); }); }
  el.setAttribute('aria-label', nimi); el.title = nimi; if (!vajuta) el.setAttribute('role', 'img');
  el.innerHTML = `<i></i><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[ikoon]}</svg>`;
  return new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(LEST.ll(x, y)).addTo(m);
}

const lai = matchMedia('(min-width: 900px)');
const leht = $('leht');
/** Kui palju kaardist on lehe või paneeli all: vaade jääb vabasse ossa. */
const varu = (v = 48) => lai.matches ? { top: v, right: v + 40, bottom: v, left: leht.offsetWidth + v } : { top: 84 + v / 2, right: v, left: v, bottom: Math.min(innerHeight * .55, leht.offsetHeight) + 34 + v / 2 };

// Alumine leht: kolm kõrgust, lohistatakse käepidemest või päisest
{
  const korgused = () => [118, Math.round(innerHeight * .46), innerHeight - 84]; let koht = 1;
  const sea = k => { koht = k; leht.dataset.koht = k; document.documentElement.style.setProperty('--h', korgused()[k] + 'px'); $('kang').setAttribute('aria-expanded', k > 0); };
  window.leheKoht = k => { if (!lai.matches) sea(k); };
  sea(1); addEventListener('resize', () => sea(koht));
  let y0 = null, h0, vana, kiirus = 0, liikus = false;
  const pea = $('lehepea');
  pea.addEventListener('pointerdown', e => { if (lai.matches || e.target.closest('a,select,input,button:not(#kang)')) return; y0 = vana = e.clientY; h0 = leht.offsetHeight; kiirus = 0; liikus = false; pea.setPointerCapture(e.pointerId); });
  pea.addEventListener('pointermove', e => { if (y0 === null) return; if (Math.abs(e.clientY - y0) > 5) { liikus = true; leht.classList.add('lohistab'); } kiirus = .7 * (e.clientY - vana) + .3 * kiirus; vana = e.clientY; if (liikus) document.documentElement.style.setProperty('--h', Math.max(96, Math.min(innerHeight - 70, h0 + y0 - e.clientY)) + 'px'); });
  const lahti = () => {
    if (y0 === null) return; y0 = null; leht.classList.remove('lohistab'); const H = korgused();
    if (!liikus) return; setTimeout(() => { liikus = false; }); const h = leht.offsetHeight;
    if (Math.abs(kiirus) > 6) { const i = kiirus < 0 ? H.findIndex(v => v > h) : H.findLastIndex(v => v < h); return sea(i < 0 ? (kiirus < 0 ? 2 : 0) : i); } sea(H.reduce((b, v, i) => Math.abs(v - h) < Math.abs(H[b] - h) ? i : b, 0));
  };
  pea.addEventListener('pointerup', lahti); pea.addEventListener('pointercancel', lahti);
  // Vajutus jõuab päisele, sest see hoiab osutit kinni; klaviatuuril tuleb see nupult
  pea.addEventListener('click', e => { if (!lai.matches && !liikus && !e.target.closest('a')) sea(koht === 2 ? 0 : koht + 1); });
}

/** Avab kaardi; lubadus täitub, kui stiil on peal. `asukoht(lon, lat)` saab kasutaja asukoha, kui ta nuppu vajutab. */
async function avaKaart({ keskel = [25.3, 58.7], suum = 6.4, asukoht }) {
  const ei = t => { $('kaarditeade').textContent = t; $('kaarditeade').hidden = false; };
  let stiil; try { stiil = eestiStiil(await hangi('https://tiles.openfreemap.org/styles/positron', 10000)); } catch (e) { ei('Kaarti ei saanud laadida. Otsing ja andmed töötavad ka ilma kaardita.'); throw e; }
  let m; try { m = new maplibregl.Map({ container: 'kaart', style: stiil, center: keskel, zoom: suum, minZoom: 5, maxZoom: 18, maxBounds: [[6, 48], [44, 67]], attributionControl: false, dragRotate: false, pitchWithRotate: false, locale: { 'NavigationControl.ZoomIn': 'Suurenda', 'NavigationControl.ZoomOut': 'Vähenda', 'Map.Title': 'Kaart' } }); } catch (e) { ei('See seade ei näita kaarti. Otsing ja andmed töötavad ka ilma kaardita.'); throw e; }
  m.touchZoomRotate.disableRotation(); m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  if (asukoht) {
    const k = document.createElement('div'); k.className = 'maplibregl-ctrl maplibregl-ctrl-group'; k.innerHTML = '<button type="button" class="siin" aria-label="Minu asukoht" title="Minu asukoht"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></button>';
    const n = k.firstChild; let tapp;
    n.addEventListener('click', () => { if (!navigator.geolocation) return teade('See seade ei jaga asukohta.'); n.classList.add('otsib'); navigator.geolocation.getCurrentPosition(p => { n.classList.remove('otsib'); const c = [p.coords.longitude, p.coords.latitude]; tapp?.remove(); const d = document.createElement('div'); d.className = 'mina'; tapp = new maplibregl.Marker({ element: d }).setLngLat(c).addTo(m); asukoht(...c); }, e => { n.classList.remove('otsib'); teade(e.code === 1 ? 'Asukoha kasutamine on brauseris keelatud. Kirjuta aadress otsingusse.' : 'Asukohta ei õnnestunud määrata. Kirjuta aadress otsingusse.'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); });
    m.addControl({ onAdd: () => k, onRemove: () => k.remove() }, 'top-right');
  }
  await new Promise(r => m.once('style.load', r)); return m;
}
let teateAeg; const teade = t => { const e = $('kaarditeade'); e.textContent = t; e.hidden = false; clearTimeout(teateAeg); teateAeg = setTimeout(() => { e.hidden = true; }, 5000); };
const allikas = (m, id, data, muu = {}) => { const s = m.getSource(id); if (s) s.setData(data); else m.addSource(id, { type: 'geojson', data, ...muu }); };
const osutab = (m, kiht) => { m.on('mouseenter', kiht, () => { m.getCanvas().style.cursor = 'pointer'; }); m.on('mouseleave', kiht, () => { m.getCanvas().style.cursor = ''; }); };
const rahulik = matchMedia('(prefers-reduced-motion: reduce)');
const lenda = (m, x, y, zoom) => m.easeTo({ center: LEST.ll(x, y), zoom, padding: varu(20), duration: rahulik.matches ? 0 : 700 });
let hypik; const hypikaken = (m, ll, tekst) => { hypik?.remove(); hypik = new maplibregl.Popup({ closeButton: false, offset: 12, maxWidth: '260px' }).setLngLat(ll).setText(tekst).addTo(m); };
/** Lähim hoone kaardil vajutatud kohale. */
const hoone = async (lon, lat) => { const [x, y] = LEST.xy(lon, lat), a = (await inads({ x: Math.round(x), y: Math.round(y), results: 1, features: 'EHITISHOONE' }))[0]; const k = a && koht(a); return k && Math.hypot(k.x - x, k.y - y) < 400 ? k : null; };
const aadressid = async q => (await inads({ address: q })).map(koht).filter(k => k.x);
