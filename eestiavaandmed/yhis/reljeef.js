// Varjutatud reljeefiga Eesti pilt kaardi all. Kui kaarti suurendada, kaob pilt sujuvalt ja paistab tavaline kaart. Pildid teeb tooriistad/avaandmed/reljeef.py
const RELJEEF = [[21.3, 59.93], [28.62, 59.93], [28.62, 57.32], [21.3, 57.32]]; // samad nurgad on pilti tegevas failis
function reljeef(m, url, { id = 'reljeef', kuni = [8.8, 10.6], enne = nimedeAlla(m) } = {}) {
  m.addSource(id, { type: 'image', url, coordinates: RELJEEF });
  m.addLayer({ id, type: 'raster', source: id, maxzoom: kuni[1] + .1, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], kuni[0], 1, kuni[1], 0], 'raster-fade-duration': 0 } }, enne);
}
