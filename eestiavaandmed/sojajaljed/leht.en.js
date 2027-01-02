// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sõja jäljed maastikul (kohad.json teeb tooriistad/avaandmed/sojajaljed.py; kaart ja otsing yhis/kohad.js)
const LEHT = {
  ikoon: 'linnus', margid: ['linnus', 'punker', 'punker', 'torn', 'parand', 'moogad'], varv: '#5f5233', nimetus: ['trace of war', 'traces of war'], raadius: 10, siia: ['parand', 'vanad:1935', 'fotod'], juhu: 'Random story',
  ryhmad: [['Castles and old fortifications', 'Castle or old fortification', '#8a6200'], ['First World War and the naval fortress', 'First World War', '#1f6fb2'], ['Second World War', 'Second World War', '#3d7a45'], ['Soviet army', 'Soviet army', '#c8324a'], ['Hideouts', 'Hideout', '#7b4bb3'], ['Other traces', 'Other trace', '#6d727b']],
  andmed: async () => { const d = await kakskeelsed(); LEHT.lood = true; return d; }, koht: (r, d) => (d.n ? `<p>Close together here: ${d.n} protected structures.</p>` : '') + parandiKoht(d), avanes: (r, d, kehtib) => parandiLugu(d, kehtib),
  algus: K => `The map shows ${nf(K.length)} places where war or the military left a trace: castles, trenches, batteries, missile bases and people’s hideouts.`,
};
