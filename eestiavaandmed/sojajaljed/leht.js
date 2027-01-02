// Sõja jäljed maastikul (kohad.json teeb tooriistad/avaandmed/sojajaljed.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'linnus', margid: ['linnus', 'punker', 'punker', 'torn', 'parand', 'moogad'], varv: '#5f5233', nimetus: ['sõja jälg', 'sõja jälge'], raadius: 10, siia: ['parand', 'vanad:1935', 'fotod'], juhu: 'Juhuslik lugu',
  ryhmad: [['Linnused ja vanad kindlustused', 'Linnus või vana kindlustus', '#8a6200'], ['Esimene maailmasõda ja merekindlus', 'Esimene maailmasõda', '#1f6fb2'], ['Teine maailmasõda', 'Teine maailmasõda', '#3d7a45'], ['Nõukogude sõjavägi', 'Nõukogude sõjavägi', '#c8324a'], ['Pelgupaigad', 'Pelgupaik', '#7b4bb3'], ['Muud jäljed', 'Muu jälg', '#6d727b']],
  andmed: async () => { const d = await kakskeelsed(); LEHT.lood = true; return d; }, koht: (r, d) => (d.n ? `<p>Siin on lähestikku ${d.n} kaitse all olevat ehitist.</p>` : '') + parandiKoht(d), avanes: (r, d, kehtib) => parandiLugu(d, kehtib),
  algus: K => `Kaardil on ${nf(K.length)} kohta, kus sõda või sõjavägi on jälje jätnud: linnused, kaevikud, patareid, raketibaasid ja rahva pelgupaigad.`,
};
