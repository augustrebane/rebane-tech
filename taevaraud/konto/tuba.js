'use strict';
/* Taevaraud, koos mängimine lehel, millel on oma kontod: tuba Firebase Realtime Database'i peal.
   Annab mängule sama liidese nagu Claude'i leht: claude.use('room') → { join(nimi) } → { emit, on, presence, peers, onPeers, connected, onConnection, leave }.
   Mängu koodi (rpg/koos.js, koos-mang.js) ei ole vaja muuta.

   KASUTUS (rebane.tech, konto/konto.js; valmis muudatus on failis rebane-tech.patch, juhend LOE.md):
     const D = await import(SDK + 'database.js'), dbR = D.getDatabase(rakendus, S.databaseURL);
     window.claude.use:  n === 'room' ? KoosTuba.loo({ D, db: dbR, uid: oma.id, kehtib: () => seanss === oma }) : …
     Konto.tuba = true;                       // alles siis näitab mäng nuppu „Mängi koos" (R.koos.olemas)
   Reeglid: tuba-reeglid.json samas kaustas. Testid: tuba-test.js (asendusandmebaas, kiire) ja tuba-emulaator.js (päris Firebase'i emulaator ja SDK).

   ANDMED toad/<tr-kood>/osa/<peer> = { u: uid, p: 'kohaloleku JSON' } ja toad/<tr-kood>/pakk/<peer> = 'viimane pakk JSON'. Iga pakk kirjutab eelmise üle: mäng ise kordab
   kinnitamata sündmusi, seega ei pea andmebaas midagi alles hoidma. Kui side katkeb või leht suletakse, kustutab server mängija mõlemad read ise (onDisconnect).
   Pakid on omaette, et kumbki kuulaks ainult teist: ühisest reast tuleks tagasi ka iga oma pakk ja allalaadimine (selle järgi arvestab Firebase tasuta mahtu) oleks kahekordne.
   KATKESTUS. SDK saadab pärast katkestust pooleli jäänud pakid uuesti, aga rida on siis juba kustutatud ja reeglid keelavad need. See ei ole õiguse puudumine: rida tehakse
   uuesti ja alles siis läheb midagi jälle teele. Päris keeld on see, kui ka oma rida teha ei lasta. */
(function (G) {
const LAGI = 4096, TEEMA = /^[a-z][a-z0-9_.-]{0,47}$/, NIMI = /^[a-z0-9][a-z0-9_.-]{0,47}$/, baite = s => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : Buffer.byteLength(s));
const juhu = () => { const c = G.crypto, v = new Uint32Array(3); if (c && c.getRandomValues) c.getRandomValues(v); else for (let i = 0; i < 3; i++) v[i] = Math.random() * 4294967296; return 'p' + [...v].map(q => q.toString(36).padStart(7, '0')).join('').slice(0, 18); };
const KOOD = { PERMISSION_DENIED: 'not_permitted', 'permission-denied': 'not_permitted' }, viga = e => ({ code: KOOD[e && (e.code || '').replace(/^database\//, '')] || KOOD[String(e && e.message).match(/PERMISSION_DENIED/) ? 'PERMISSION_DENIED' : ''] || 'upstream_error', message: String((e && e.message) || '') }), loe = s => { try { return typeof s === 'string' ? JSON.parse(s) : null; } catch (e) { return null; } };

/* Ühendus on lahti ainult seni, kuni mõni tuba on lahti: tasuta paketis on korraga 100 ühendust ja üksi mängija seda ei vaja */
const LAHTI = new WeakMap(), ava = (D, db) => { const n = (LAHTI.get(db) || 0) + 1; LAHTI.set(db, n); if (n === 1 && D.goOnline) D.goOnline(db); }, sule = (D, db) => { const n = (LAHTI.get(db) || 1) - 1; LAHTI.set(db, n); if (!n && D.goOffline) D.goOffline(db); };

/* SDK ootab ilma võrguta (või vale andmebaasi aadressiga) lõputult: meie ei oota */
const aegub = (p, ms) => new Promise((ok, ei) => { const t = setTimeout(() => ei({ code: 'unavailable', message: 'timeout' }), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); ei(e); }); });

function loo(o) {
  const { D, db, uid } = o, kehtib = o.kehtib || (() => true), ise = juhu();
  return { async join(nimi) {
    if (!NIMI.test(nimi)) throw { code: 'invalid_argument', message: 'room name' }; if (!kehtib()) throw { code: 'revoked', message: 'signed out' };
    const tee = 'toad/' + nimi, minu = D.ref(db, tee + '/osa/' + ise), minuP = D.ref(db, tee + '/pakk/' + ise), teised = new Map(), kuul = [], pk = [], yh = [], valja = []; let olemas = {}, kinni = false, korras = true, plaan = 0, kord = 0, taastan = false, ootel = 0;
    const lopp = e => { if (kinni) return; const v = viga(e); kinni = true; vaikseks(); for (const q of kuul.concat(pk, yh)) if (q.viga) q.viga(v); koristan().then(() => sule(D, db)); };
    const vaikseks = () => { for (const f of valja.concat([...teised.values()].map(q => q.lahti))) try { f(); } catch (x) { /* juba kinni */ } }, koristan = () => Promise.allSettled([D.remove(minuP), D.remove(minu)]), hoiatus = async () => { await Promise.all([D.onDisconnect(minuP).remove(), D.onDisconnect(minu).remove()]); };
    const loend = () => Object.freeze([Object.freeze({ peer: ise, sameTab: true, isMe: true, by: uid, kind: 'viewer', guest: false, presence: olemas, updatedAt: Date.now() })].concat([...teised.values()].map(q => q.avalik)));
    const jaga = () => { if (plaan || kinni) return; plaan = 1; Promise.resolve().then(() => { plaan = 0; if (kinni) return; const L = loend(); for (const q of pk.slice()) q.f({ peers: L, joined: [], left: [], updated: [] }); }); };
    const sonum = (peer, s) => { const q = teised.get(peer), m = loe(s); if (!q || !m || typeof m.t !== 'string') return; for (const z of kuul.slice()) if (z.teema === m.t) z.f({ topic: m.t, data: m.d, peer, sameTab: false, isMe: q.avalik.isMe, by: q.avalik.by, kind: 'viewer', guest: false }); };
    const muuda = on => { if (on === korras) return; korras = on; for (const q of yh.slice()) q.f(on); }, rida = () => ({ u: uid, p: JSON.stringify(olemas) });
    /* Meie rida uuesti. kord: kui side vahepeal jälle katkeb, siis pooleli jäänud katse enam ei loe (SDK ei pruugi sellele kunagi vastata). */
    const taasta = async () => { if (taastan || kinni) return; const k = ++kord; taastan = true; muuda(false); try { await hoiatus(); if (k !== kord || kinni) return; await D.set(minu, rida()); if (k === kord && !kinni) { taastan = false; muuda(true); } } catch (e) { if (k === kord) lopp(e); } finally { if (k === kord) taastan = false; } };
    /* Kirjutus: pakk või kohalolek. Keeld tähendab, et rida on vahepeal kustutatud: pakk läheb kaduma (mäng kordab ise) ja rida tehakse uuesti. */
    const kirjuta = async (kuhu, s) => { const k = kord; ootel++; try { await D.set(kuhu, s); } catch (e) { const v = viga(e); if (v.code !== 'not_permitted') throw v; if (k === kord) taasta(); } finally { ootel--; } };
    ava(D, db); try { await aegub((async () => { await hoiatus(); await D.set(minu, rida()); })(), o.ootab || 12000); } catch (e) { kinni = true; koristan(); sule(D, db); throw viga(e); }
    const kohal = s => { const peer = s.key, v = s.val(); if (peer === ise || !v || typeof v !== 'object') return; const vana = teised.get(peer), p = loe(v.p) || {}; if (!vana || vana.p !== v.p) { teised.set(peer, { p: v.p, lahti: vana ? vana.lahti : D.onValue(D.ref(db, tee + '/pakk/' + peer), z => { if (!kinni) sonum(peer, z.val()); }, () => {}), avalik: Object.freeze({ peer, sameTab: false, isMe: v.u === uid, by: typeof v.u === 'string' ? v.u : null, kind: 'viewer', guest: false, presence: Object.freeze(p), updatedAt: Date.now() }) }); jaga(); } };
    const juur = D.ref(db, tee + '/osa'); valja.push(D.onChildAdded(juur, kohal, lopp), D.onChildChanged(juur, kohal, lopp), D.onChildRemoved(juur, s => { const q = teised.get(s.key); if (!q) return; teised.delete(s.key); q.lahti(); jaga(); }, lopp));
    let esimene = true; valja.push(D.onValue(D.ref(db, '.info/connected'), s => { if (kinni) return; if (!s.val()) { kord++; taastan = false; muuda(false); } else if (esimene) esimene = false; else taasta(); }));
    const lisa = (L, q) => { L.push(q); return () => { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); }; };
    return {
      name: nimi,
      async emit(teema, d) { if (kinni) throw { code: 'invalid_argument', message: 'left' }; if (!kehtib()) { lopp({ code: 'permission-denied' }); throw { code: 'revoked' }; } if (!TEEMA.test(teema)) throw { code: 'invalid_argument', message: 'topic' }; const s = JSON.stringify(d); if (baite(s) > LAGI) throw { code: 'invalid_argument', message: 'over 4 KiB' }; if (!korras || ootel > 14) return; await kirjuta(minuP, JSON.stringify({ t: teema, d })); },      // side on maas või võrk seisab: pakk läheb kaduma, muidu saadaks SDK hiljem kõik vanad korraga
      on: (teema, f, ei) => lisa(kuul, { teema, f, viga: ei }),
      async presence(p) { if (kinni) throw { code: 'invalid_argument', message: 'left' }; const uus = Object.assign({}, olemas); for (const k in p) if (p[k] === null) delete uus[k]; else uus[k] = p[k]; const s = JSON.stringify(uus); if (baite(s) > 600) throw { code: 'invalid_argument', message: 'presence over 600 bytes' }; olemas = Object.freeze(uus); jaga(); if (korras) await kirjuta(D.ref(db, tee + '/osa/' + ise + '/p'), s); },      // kui side on maas, viib kohaloleku taasta()
      peers: loend, onPeers: (f, ei) => { const v = lisa(pk, { f, viga: ei }); jaga(); return v; }, connected: () => korras && !kinni, onConnection: (f, ei) => { const v = lisa(yh, { f, viga: ei }); Promise.resolve().then(() => f(korras && !kinni)); return v; },
      async leave() { if (kinni) return; kinni = true; vaikseks(); kuul.length = pk.length = yh.length = 0; await Promise.race([koristan(), new Promise(f => setTimeout(f, 3000))]); sule(D, db); }      // kui side on maas, kustutab read server ise
    };
  } };
}
G.KoosTuba = { loo }; if (typeof module !== 'undefined' && module.exports) module.exports = { loo };
})(typeof window !== 'undefined' ? window : globalThis);
