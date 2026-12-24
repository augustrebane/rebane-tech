'use strict';
/* Taevaraud, koos mängimine lehel, millel on oma kontod: tuba Firebase Realtime Database'i peal.
   Annab mängule sama liidese nagu Claude'i leht: claude.use('room') → { join(nimi) } → { emit, on, presence, peers, onPeers, connected, onConnection, leave }.
   Mängu koodi (rpg/koos.js, koos-mang.js) ei ole vaja muuta.

   KASUTUS (rebane.tech, konto/konto.js):
     const D = await import(SDK + 'database.js'), dbR = D.getDatabase(rakendus, S.databaseURL);
     window.claude.use:  n === 'room' ? KoosTuba.loo({ D, db: dbR, uid: oma.id, kehtib: () => seanss === oma }) : …
     Konto.tuba = true;                       // alles siis näitab mäng nuppu „Mängi koos" (R.koos.olemas)
   Reeglid: tuba-reeglid.json samas kaustas. Test: node rpg/koos/tuba-test.js

   ANDMED toad/<tr-kood>/<peer> = { u: uid, p: 'kohaloleku JSON', m: 'viimane pakk JSON' }. Iga pakk kirjutab eelmise üle: mäng ise kordab kinnitamata sündmusi,
   seega ei pea andmebaas midagi alles hoidma. Kui side katkeb või leht suletakse, kustutab server mängija rea ise (onDisconnect). */
(function (G) {
const LAGI = 4096, TEEMA = /^[a-z][a-z0-9_.-]{0,47}$/, NIMI = /^[a-z0-9][a-z0-9_.-]{0,47}$/, baite = s => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : Buffer.byteLength(s));
const juhu = () => { const c = G.crypto, v = new Uint32Array(3); if (c && c.getRandomValues) c.getRandomValues(v); else for (let i = 0; i < 3; i++) v[i] = Math.random() * 4294967296; return 'p' + [...v].map(q => q.toString(36).padStart(7, '0')).join('').slice(0, 18); };
const KOOD = { PERMISSION_DENIED: 'not_permitted', 'permission-denied': 'not_permitted' }, viga = e => ({ code: KOOD[e && (e.code || '').replace(/^database\//, '')] || KOOD[String(e && e.message).match(/PERMISSION_DENIED/) ? 'PERMISSION_DENIED' : ''] || 'upstream_error', message: String((e && e.message) || '') }), loe = s => { try { return typeof s === 'string' ? JSON.parse(s) : null; } catch (e) { return null; } };

function loo(o) {
  const { D, db, uid } = o, kehtib = o.kehtib || (() => true), ise = juhu();
  return { async join(nimi) {
    if (!NIMI.test(nimi)) throw { code: 'invalid_argument', message: 'room name' }; if (!kehtib()) throw { code: 'revoked', message: 'signed out' };
    const tee = 'toad/' + nimi, minu = D.ref(db, tee + '/' + ise), teised = new Map(), kuul = [], pk = [], yh = [], valja = []; let olemas = {}, kinni = false, korras = true, plaan = 0;
    const lopp = e => { if (kinni) return; const v = viga(e); kinni = true; for (const f of valja) try { f(); } catch (x) { /* juba kinni */ } for (const q of kuul.concat(pk, yh)) if (q.viga) q.viga(v); };
    const loend = () => Object.freeze([Object.freeze({ peer: ise, sameTab: true, isMe: true, by: uid, kind: 'viewer', guest: false, presence: olemas, updatedAt: Date.now() })].concat([...teised.values()].map(q => q.avalik)));
    const jaga = () => { if (plaan || kinni) return; plaan = 1; Promise.resolve().then(() => { plaan = 0; if (kinni) return; const L = loend(); for (const q of pk.slice()) q.f({ peers: L, joined: [], left: [], updated: [] }); }); };
    const sonum = (peer, s) => { const q = teised.get(peer), m = loe(s); if (!q || !m || typeof m.t !== 'string') return; for (const z of kuul.slice()) if (z.teema === m.t) z.f({ topic: m.t, data: m.d, peer, sameTab: false, isMe: q.avalik.isMe, by: q.avalik.by, kind: 'viewer', guest: false }); };
    try { await D.onDisconnect(minu).remove(); await D.set(minu, { u: uid, p: '{}' }); } catch (e) { throw viga(e); }
    const kohal = s => { const peer = s.key, v = s.val(); if (peer === ise || !v || typeof v !== 'object') return; const vana = teised.get(peer), p = loe(v.p) || {}; if (!vana || vana.p !== v.p) { teised.set(peer, { p: v.p, m: vana ? vana.m : v.m, avalik: Object.freeze({ peer, sameTab: false, isMe: v.u === uid, by: typeof v.u === 'string' ? v.u : null, kind: 'viewer', guest: false, presence: Object.freeze(p), updatedAt: Date.now() }) }); jaga(); } const q = teised.get(peer); if (v.m !== undefined && v.m !== q.m) { q.m = v.m; sonum(peer, v.m); } };
    const juur = D.ref(db, tee); valja.push(D.onChildAdded(juur, kohal, lopp), D.onChildChanged(juur, kohal, lopp), D.onChildRemoved(juur, s => { if (teised.delete(s.key)) jaga(); }, lopp));
    /* Side tuli tagasi: server kustutas vahepeal meie rea, paneme uuesti */
    let esimene = true; valja.push(D.onValue(D.ref(db, '.info/connected'), s => { const on = !!s.val(); if (on !== korras) { korras = on; for (const q of yh.slice()) q.f(on); } if (on && !esimene && !kinni) Promise.resolve(D.onDisconnect(minu).remove()).then(() => D.set(minu, { u: uid, p: JSON.stringify(olemas) })).catch(lopp); if (on) esimene = false; }));
    const lisa = (L, q) => { L.push(q); return () => { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); }; };
    return {
      name: nimi,
      async emit(teema, d) { if (kinni) throw { code: 'invalid_argument', message: 'left' }; if (!kehtib()) { lopp({ code: 'permission-denied' }); throw { code: 'revoked' }; } if (!TEEMA.test(teema)) throw { code: 'invalid_argument', message: 'topic' }; const s = JSON.stringify(d); if (baite(s) > LAGI) throw { code: 'invalid_argument', message: 'over 4 KiB' }; if (!korras) return; try { await D.set(D.ref(db, tee + '/' + ise + '/m'), JSON.stringify({ t: teema, d })); } catch (e) { throw viga(e); } },
      on: (teema, f, ei) => lisa(kuul, { teema, f, viga: ei }),
      async presence(p) { if (kinni) throw { code: 'invalid_argument', message: 'left' }; const uus = Object.assign({}, olemas); for (const k in p) if (p[k] === null) delete uus[k]; else uus[k] = p[k]; const s = JSON.stringify(uus); if (baite(s) > 600) throw { code: 'invalid_argument', message: 'presence over 600 bytes' }; olemas = Object.freeze(uus); jaga(); try { await D.set(D.ref(db, tee + '/' + ise + '/p'), s); } catch (e) { throw viga(e); } },
      peers: loend, onPeers: (f, ei) => { const v = lisa(pk, { f, viga: ei }); jaga(); return v; }, connected: () => korras && !kinni, onConnection: (f, ei) => { const v = lisa(yh, { f, viga: ei }); Promise.resolve().then(() => f(korras && !kinni)); return v; },
      async leave() { if (kinni) return; kinni = true; for (const f of valja) try { f(); } catch (e) { /* juba kinni */ } kuul.length = pk.length = yh.length = 0; try { await D.remove(minu); await D.onDisconnect(minu).cancel(); } catch (e) { /* server kustutab rea ise, kui side katkeb */ } }
    };
  } };
}
G.KoosTuba = { loo }; if (typeof module !== 'undefined' && module.exports) module.exports = { loo };
})(typeof window !== 'undefined' ? window : globalThis);
