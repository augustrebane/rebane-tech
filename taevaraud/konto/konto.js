'use strict';
/* Taevaraua kontod: Firebase Authentication (Google või e-post ja parool) ja Firestore.
   Mäng (rpg/konto.js) küsib kontot liidesest window.claude: use('db') ja use('user'). Siin annab selle Firestore; mängu enda koodi ei muudeta.
   Kui seadeid ei ole (seaded.js) või Firebase ei lae, töötab mäng edasi ja salvestab ainult seadmesse.
   Koos mängimine: use('room') annab toa Firebase Realtime Database'i peal (tuba.js, koopia mängu repost). Nupp on näha ainult siis, kui seadetes on databaseURL. */
window.Konto = (() => {
  const S = window.KONTO_SEADED, SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', K = { sees: !!S, tuba: !!(S && S.databaseURL), kasutaja: null, valmis: false, viga: null, muutus: false };
  if (!S) return K;
  let keel = 'et';                                            // keel, milles mängitakse: veateated, Firebase'i kirjad ja Google'i aken
  let A = null, F = null, rakendus = null, auth = null, db = null, toimub = 0;
  let toad = null;                                            // koos mängimise ühendus, laeb alles esimesel kasutusel
  let seanss = null;                                          // praegune kontoühendus; vana ühendus enam ei loe ega kirjuta
  const pooleli = new Set(), kuulajad = new Set(), oota = ms => new Promise(f => setTimeout(f, ms));
  const teata = () => { for (const f of kuulajad) try { f(); } catch (e) { console.warn('Konto', e); } };
  K.keel = k => { keel = k; if (auth) auth.languageCode = k; };
  K.kuula = f => { kuulajad.add(f); return () => kuulajad.delete(f); };
  const mina = u => (u ? { id: u.uid, epost: u.email || '', kinnitatud: !!u.emailVerified, parooliga: u.providerData.some(p => p.providerId === 'password') } : null);
  const vota = u => { K.kasutaja = mina(u); if (toad && (u ? u.uid : null) !== (seanss ? seanss.id : null)) toad.kinni(); seanss = u ? { id: u.uid } : null; };

  const algus = (async () => {
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(SDK + n + '.js'))); A = a; F = f;
    const { emulaator, ...s } = S; rakendus = app.initializeApp(s); auth = A.getAuth(rakendus); db = F.getFirestore(rakendus); auth.languageCode = keel;
    if (emulaator) { A.connectAuthEmulator(auth, 'http://localhost:' + emulaator.auth, { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', emulaator.firestore); }
    await auth.authStateReady(); vota(auth.currentUser); K.valmis = true; teata();
    A.onAuthStateChanged(auth, u => { if (toimub || (u ? u.uid : null) === (K.kasutaja ? K.kasutaja.id : null)) return; vota(u); K.muutus = true; teata(); });      // teisel kaardil logiti sisse või välja
  })().catch(e => { K.viga = e; console.warn('Konto: Firebase ei avanenud', e); teata(); });

  /* ---------- Firestore mängule sobival kujul ---------- */
  const KOOD = { 'permission-denied': 'not_granted', unauthenticated: 'revoked', 'invalid-argument': 'invalid_argument', 'resource-exhausted': 'resource_exhausted' };
  const viga = e => ({ code: KOOD[e && e.code] || (e && e.code) || 'unavailable', message: (e && e.message) || '' });
  const pilt = s => ({ exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites } });
  const viide = (id, nimi) => F.doc(db, 'kasutajad', id, 'mangud', nimi);
  const dok = oma => tee => {
    const r = viide(oma.id, tee.split('/').pop()), kehtib = () => { if (seanss !== oma) throw { code: 'revoked', message: 'konto on suletud' }; };
    return {
      async get() { kehtib(); try { return pilt(await F.getDocFromServer(r)); } catch (e) { throw viga(e); } },
      /* Tehing, mitte setDoc: setDoc jääks ilma võrguta järjekorda ja kirjutaks hiljem teise seadme uuema seisu üle. */
      async set(v) { kehtib(); const t = F.runTransaction(db, async q => { q.set(r, v); }, { maxAttempts: 1 }); pooleli.add(t); try { await t; } catch (e) { throw viga(e); } finally { pooleli.delete(t); } },
      onSnapshot(f, ei) { kehtib(); return F.onSnapshot(r, { includeMetadataChanges: true }, s => { if (seanss === oma) f(pilt(s)); }, e => ei(viga(e))); }
    };
  };

  /* ---------- Koos mängimise tuba ----------
     Ühendus on lahti ainult siis, kui keegi on toas. Selle sulgemisel kustutab server mängija rea ise, aga kontrollib enne uuesti õigust:
     sellepärast peab ühendus kinni olema enne väljalogimist, ka teistel kaartidel. */
  const LIITUB = 15000; let toadP = null;
  const avaToad = () => toadP || (toadP = (async () => {
    const [D] = await Promise.all([import(SDK + 'database.js'), import('./tuba.js')]), dbR = D.getDatabase(rakendus, S.databaseURL), sees = new Set(); if (S.emulaator) D.connectDatabaseEmulator(dbR, '127.0.0.1', S.emulaator.andmebaas); D.goOffline(dbR);
    const lahti = m => { sees.delete(m); if (!sees.size) D.goOffline(dbR); };
    toad = {
      kinni() { sees.clear(); D.goOffline(dbR); },
      async astu(oma, nimi) {
        const m = {}; let hilja = false; if (/^#koos-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);      // kutse on kasutatud
        sees.add(m); D.goOnline(dbR);
        const tulek = KoosTuba.loo({ D, db: dbR, uid: oma.id, kehtib: () => seanss === oma }).join(nimi).then(t => { const lahku = t.leave; t.leave = async () => { try { await Promise.race([lahku(), oota(3000)]); } finally { lahti(m); } }; if (hilja) t.leave(); return t; });
        try { return await Promise.race([tulek, oota(LIITUB).then(() => { hilja = true; throw { code: 'upstream_error', message: 'andmebaas ei vasta' }; })]); } catch (e) { tulek.catch(() => {}); lahti(m); throw e; }
      }
    };
    return toad;
  })().catch(e => { toadP = null; console.warn('Konto: koos mängimine ei avanenud', e); return null; }));
  const kaardid = K.tuba && typeof BroadcastChannel === 'function' ? new BroadcastChannel('taevaraud-konto') : null; if (kaardid) kaardid.onmessage = () => { if (toad) toad.kinni(); };
  const toastValja = async () => { if (!K.tuba) return; if (toad) toad.kinni(); if (kaardid) kaardid.postMessage('valja'); await oota(400); };
  const ruum = async oma => { const t = K.tuba ? await avaToad() : null; return t && seanss === oma ? { join: nimi => t.astu(oma, nimi) } : null; };
  window.claude = { async use(n) { await algus; const oma = seanss; return !oma ? null : n === 'db' ? { doc: dok(oma) } : n === 'user' ? { id: () => oma.id } : n === 'room' ? ruum(oma) : null; } };

  /* ---------- Toimingud. Õnnestumise järel algab mäng avalehelt uuesti, et võtta konto seis. ---------- */
  const toiming = async f => { if (K.viga) throw { code: 'ei-lae' }; await algus; if (K.viga) throw { code: 'ei-lae' }; toimub++; try { return await f(); } finally { toimub--; } };
  const sees = r => { vota(r.user); K.muutus = false; Arcade.uuesti(); };
  K.google = () => { if (!K.valmis) return Promise.reject({ code: K.viga ? 'ei-lae' : 'oota' }); const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); toimub++; return A.signInWithPopup(auth, p).then(sees).finally(() => { toimub--; }); };      // aken peab avanema kohe klõpsu peale, muidu brauser keelab selle
  K.sisse = (epost, parool) => toiming(async () => sees(await A.signInWithEmailAndPassword(auth, epost, parool)));
  K.uus = (epost, parool) => toiming(async () => { const r = await A.createUserWithEmailAndPassword(auth, epost, parool); A.sendEmailVerification(r.user).catch(e => console.warn('Konto: kinnituskiri', e.code)); sees(r); });
  K.unustas = epost => toiming(() => A.sendPasswordResetEmail(auth, epost));
  K.kinnita = () => toiming(async () => { await auth.currentUser.reload(); vaata(); if (!auth.currentUser.emailVerified) await A.sendEmailVerification(auth.currentUser); return auth.currentUser.emailVerified; });
  const vaata = () => { if (auth.currentUser && K.kasutaja) K.kasutaja = mina(auth.currentUser); };
  const mang = () => { const g = Arcade._dbg().inst; return g ? g.peek().mang : null; };
  K.valja = () => toiming(async () => {
    const m = mang(); if (m) { m.lahkumas(); await oota(300); await Promise.race([Promise.allSettled([...pooleli]), oota(4000)]); }      // viimane seis kontole; seadmes on see niikuinii
    await toastValja(); await A.signOut(auth); vota(null); K.muutus = false; Arcade.uuesti();
  });
  K.kustuta = parool => toiming(async () => {
    const u = auth.currentUser; if (K.kasutaja.parooliga) await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, parool)); else await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
    const id = u.uid; seanss = null; await toastValja(); await Promise.race([Promise.allSettled([...pooleli]), oota(8000)]);
    try {
      await F.setDoc(F.doc(db, 'kasutajad', id), { kustutatud: true }); await F.deleteDoc(viide(id, 'taevaraud')); await F.deleteDoc(viide(id, 'taevaraud-katki')); await A.deleteUser(u);
    } catch (e) { vota(auth.currentUser); Arcade.uuesti(); throw e; }
    vota(null); K.muutus = false; Arcade.uuesti(d => { const p = d.load(); if (p) { p.konto = {}; d.save(p); } });      // seadmes jäävad kangelased alles, aga side kontoga kaob
  });
  /* Teisel kaardil muutus sisselogimine: võtame uue seisu siis, kui oleme avalehel. */
  K.varskenda = () => { if (!K.muutus) return; K.muutus = false; setTimeout(() => Arcade.uuesti(), 0); };

  const VALE = 'E-post või parool ei ole õige. Kui tegid konto Google’iga, logi sisse Google’iga.';      // sama lause ka siis, kui kontot ei ole: nii ei saa teada, kes on mängija
  const LAUSED = {
    'auth/invalid-credential': VALE, 'auth/wrong-password': VALE, 'auth/user-not-found': VALE,
    'auth/invalid-email': 'See ei ole korrektne e-posti aadress.', 'auth/missing-email': 'Kirjuta oma e-post.', 'auth/missing-password': 'Kirjuta parool.', 'auth/email-already-in-use': 'Selle e-postiga konto on juba olemas. Logi sisse.',
    'auth/weak-password': 'Parool on liiga lihtne. Vali vähemalt 8 tähemärki.', 'auth/password-does-not-meet-requirements': 'Parool on liiga lihtne. Vali pikem ja lisa numbreid.', 'auth/too-many-requests': 'Liiga palju katseid. Oota mõni minut ja proovi uuesti.',
    'auth/network-request-failed': 'Võrku ei ole. Kontrolli ühendust ja proovi uuesti.', unavailable: 'Võrku ei ole. Kontrolli ühendust ja proovi uuesti.', 'auth/popup-blocked': 'Brauser ei lubanud Google’i akent. Luba hüpikaknad või logi sisse e-postiga.',
    'auth/operation-not-supported-in-this-environment': 'Selles brauseris Google’iga sisse logida ei saa. Ava leht Safaris või Chrome’is või kasuta e-posti.', 'auth/web-storage-unsupported': 'Brauser ei luba sisselogimist meeles pidada. Luba küpsised või kasuta teist brauserit.',
    'auth/user-disabled': 'See konto on suletud.', 'auth/user-mismatch': 'Valisid teise Google’i konto. Vali see, millega oled sisse logitud.', 'ei-lae': 'Sisselogimine ei avanenud. Kontrolli võrku ja lae leht uuesti.', oota: 'Üks hetk, sisselogimine alles laeb.'
  };
  const VALE_EN = 'The email or password is not correct. If you created your account with Google, sign in with Google.';
  const LAUSED_EN = {
    'auth/invalid-credential': VALE_EN, 'auth/wrong-password': VALE_EN, 'auth/user-not-found': VALE_EN,
    'auth/invalid-email': 'That is not a valid email address.', 'auth/missing-email': 'Enter your email.', 'auth/missing-password': 'Enter your password.', 'auth/email-already-in-use': 'There is already an account with this email. Sign in.',
    'auth/weak-password': 'The password is too simple. Choose at least 8 characters.', 'auth/password-does-not-meet-requirements': 'The password is too simple. Choose a longer one and add numbers.', 'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
    'auth/network-request-failed': 'No connection. Check your network and try again.', unavailable: 'No connection. Check your network and try again.', 'auth/popup-blocked': 'The browser blocked the Google window. Allow pop-ups or sign in with email.',
    'auth/operation-not-supported-in-this-environment': 'You cannot sign in with Google in this browser. Open the page in Safari or Chrome, or use email.', 'auth/web-storage-unsupported': 'The browser does not allow the sign-in to be remembered. Allow cookies or use another browser.',
    'auth/user-disabled': 'This account is closed.', 'auth/user-mismatch': 'You chose a different Google account. Choose the one you are signed in with.', 'ei-lae': 'Sign-in did not open. Check your network and reload the page.', oota: 'One moment, sign-in is still loading.'
  };
  K.lause = e => { const k = (e && e.code) || ''; if (k === 'auth/popup-closed-by-user' || k === 'auth/cancelled-popup-request') return ''; const en = keel === 'en', L = en ? LAUSED_EN : LAUSED; if (!L[k]) console.warn('Konto', e); return L[k] || (en ? 'Something went wrong. Try again.' : 'Midagi läks valesti. Proovi uuesti.') + (k ? ' (' + k + ')' : ''); };
  return K;
})();
