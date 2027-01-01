// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mängude ühine andmebaas: mitu korda on iga küsimust õigesti vastatud ning edetabelid: selle nädala ja läbi aegade parimad. Reeglid on failis haldus/database.rules.json, haru „mangud“.
// Saadame ainult arvud: ei nime, seadet ega tunnust. Mängunimi on üks kahest loendist, seda ise kirjutada ei saa. Kui andmebaas ei vasta, töötab mäng ilma selleta.
const TABEL = (() => {
  let S; const valmis = async () => { for (let i = 0; i < 40 && !window.TAGASISIDE_SEADED; i++) await new Promise(r => setTimeout(r, 150)); S = window.TAGASISIDE_SEADED; return !!S && (location.hostname === 'rebane.tech' || !!S.ns); }; // seaded laeb moot.js pärast lehte
  const paev = () => Math.floor(Date.now() / 864e5), nadal = () => Math.floor((paev() + 3) / 7), LISA = { '.sv': { increment: 1 } };
  const OMADUS = ['Swift', 'Sharp', 'Curious', 'Brave', 'Cheerful', 'Clever', 'Wise', 'Calm', 'Lively', 'Skilled', 'Precise', 'Bold', 'Kind', 'Determined', 'Perky', 'Bright', 'Thoughtful', 'Nimble', 'Witty', 'Jolly', 'Cunning', 'Busy', 'Keen', 'Quick', 'Sunny', 'Quiet', 'Zesty', 'Friendly', 'Inventive', 'Strong', 'Wandering', 'Singing', 'Dancing', 'Laughing', 'Nocturnal', 'Northern', 'Gentle', 'Golden', 'Silver', 'Snowy'];
  const LOOM = ['Lynx', 'Hedgehog', 'Fox', 'Bear', 'Wolf', 'Moose', 'Badger', 'Hare', 'Squirrel', 'Otter', 'Beaver', 'Weasel', 'Stoat', 'Deer', 'Seal', 'Eagle', 'Owl', 'Crane', 'Stork', 'Swan', 'Thrush', 'Tit', 'Bullfinch', 'Swallow', 'Woodpecker', 'Raven', 'Gull', 'Goose', 'Capercaillie', 'Grouse', 'Lark', 'Nightingale', 'Starling', 'Magpie', 'Pike', 'Perch', 'Salmon', 'Eel', 'Bumblebee', 'Butterfly', 'Dragonfly', 'Ant', 'Ladybird', 'Frog', 'Lizard', 'Grass Snake', 'Flying Squirrel', 'Bat', 'Roe Deer', 'Bleak'];
  const aadress = (tee, q = '') => `${S.databaseURL}/mangud/${tee}.json?${S.ns ? `ns=${S.ns}&` : ''}${q}`, paring = async (u, v = {}) => { const r = await fetch(u, { referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout?.(6000), ...v }); if (!r.ok) throw Error(`andmebaas ${r.status}`); return r.json(); };
  const saada = m => paring(aadress('').replace('/mangud/.json', '/mangud.json'), { method: 'PATCH', body: JSON.stringify(m), keepalive: true });
  const jarjest = V => { const N = new Set(); return [...V].sort((a, b) => b.p - a.p || a.a - b.a).filter(r => !N.has(r.n) && N.add(r.n)); };
  return {
    suurim: 10,
    /** Mängu kõigi küsimuste seis: { küsimus: { k: mitu korda vastatud, o: neist õigesti, s: pakkumiste summa } }. `algus`: ainult need, mille tunnus algab nii. */
    async arvud(mang, algus) { if (!await valmis()) return null; try { return await paring(aadress(`arv/${mang}`, algus ? `orderBy="$key"&startAt="${algus}"&endAt="${algus}z"` : '')) || {}; } catch { return null; } },
    /** Üks vastus juurde. Kui brauser palub mitte jälgida (Global Privacy Control), me midagi ei saada. */
    async vastus(mang, kysimus, oige, pakkumine = 0) {
      if (navigator.globalPrivacyControl || !await valmis()) return false; const t = `arv/${mang}/${kysimus}/`, p = `paev/${paev()}/`;
      return saada({ [t + 'k']: LISA, [t + 'o']: { '.sv': { increment: oige ? 1 : 0 } }, [t + 's']: { '.sv': { increment: Math.round(piir(0, 3000, pakkumine)) } }, [p + 'n']: LISA, [p + 'v']: `${mang}/${kysimus}` }).then(() => true, () => false);
    },
    /** Selle nädala ja läbi aegade parimad, igal nimel üks rida: { nadal: [{ n, p }], koik: [{ n, p }] }; null, kui andmebaas ei vasta. */
    async parimad(mang) { if (!await valmis()) return null; try { const [nad, koik] = await Promise.all([nadal(), 'koik'].map(async k => Object.values(await paring(aadress(`tabel/${mang}/${k}`, 'orderBy="p"&limitToLast=50')) || {}))); return { nadal: jarjest(nad), koik: jarjest([...nad, ...koik]) }; } catch { return null; } },
    /** Tulemus nädala tabelisse ja `koik` korral ka läbi aegade tabelisse. Kui andmebaas teist ei luba, jääb ainult nädal. */
    async lisa(mang, n, p, koik) {
      if (!await valmis()) return false; const id = Array.from(crypto.getRandomValues(new Uint8Array(20)), b => 'abcdefghijklmnopqrstuvwxyz012345'[b % 32]).join(''), d = `paev/${paev()}/`, rida = k => { const t = `tabel/${mang}/${k}/${id}/`; return { [t + 'n']: n, [t + 'p']: p, [t + 'a']: { '.sv': 'timestamp' } }; }, proovi = m => saada({ ...m, [d + 't']: LISA, [d + 'tv']: id }).then(() => true, () => false);
      return koik && await proovi({ ...rida(nadal()), ...rida('koik') }) || proovi(rida(nadal()));
    },
    nadal, nimi: n => `${OMADUS[Math.floor(n / 100)]} ${LOOM[n % 100]}`, uusNimi: () => Math.floor(Math.random() * OMADUS.length) * 100 + Math.floor(Math.random() * LOOM.length)
  };
})();
