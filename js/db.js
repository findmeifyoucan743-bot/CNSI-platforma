// ============================================================
// db.js — Strat de date Firebase Firestore
// Înlocuiește localStorage cu bază de date centralizată
// Toți utilizatorii văd aceleași date în timp real
// ============================================================

// ── State local (cache în memorie) ──────────────────────────
let db = {
  users:        [],
  cases:        [],
  notifs:       [],
  news:         [],
  examRequests: []
};

// ── Firebase references (setate după inițializare) ───────────
let _firestore = null;
let _unsubscribers = []; // pentru a opri listeners la logout

// ── Flag pentru a ști dacă Firebase e gata ───────────────────
let _fbReady = false;
let _fbError = false;

// ============================================================
// INIȚIALIZARE FIREBASE
// ============================================================
async function dbInit() {
  try {
    // Inițializează Firebase App
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    _firestore = firebase.firestore();

    // Test rapid de conectivitate
    await _firestore.collection('_ping').doc('test').set({ ts: Date.now() });
    await _firestore.collection('_ping').doc('test').delete();

    _fbReady = true;
    console.log('[CNSI] Firebase conectat cu succes.');

    // Încarcă datele inițiale
    await dbLoadAll();

    // Verifică/creează contul admin
    await dbEnsureAdmin();

    // Pornește listeners în timp real
    dbStartListeners();

    // Ascunde loading screen dacă există
    const ls = document.getElementById('loading-screen');
    if (ls) ls.style.display = 'none';

    // Declanșează render
    renderApp();

  } catch (err) {
    _fbError = true;
    console.error('[CNSI] Eroare Firebase:', err);
    showFirebaseError(err);
  }
}

// ============================================================
// ÎNCĂRCARE DATE (o singură dată la pornire)
// ============================================================
async function dbLoadAll() {
  const collections = ['users', 'cases', 'notifs', 'news', 'examRequests'];
  await Promise.all(collections.map(async col => {
    try {
      const snap = await _firestore.collection(col).get();
      db[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Normalizează ID-ul (Firestore îl pune în d.id)
      db[col].forEach(item => { if (!item.id) item.id = item._id; });
    } catch (e) {
      console.warn(`[CNSI] Nu s-a putut încărca colecția ${col}:`, e);
      db[col] = [];
    }
  }));
}

// ============================================================
// LISTENERS ÎN TIMP REAL
// Actualizează automat db-ul local când altcineva face modificări
// ============================================================
function dbStartListeners() {
  // Oprește listeners anteriori
  _unsubscribers.forEach(fn => fn());
  _unsubscribers = [];

  const collections = ['users', 'cases', 'notifs', 'news', 'examRequests'];
  collections.forEach(col => {
    const unsub = _firestore.collection(col).onSnapshot(snap => {
      db[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Re-render doar dacă utilizatorul e logat și nu e prima încărcare
      if (CU && _fbReady) {
        // Actualizează obiectul CU dacă s-au schimbat datele userului curent
        if (col === 'users') {
          const fresh = db.users.find(u => u.id === CU.id);
          if (fresh) {
            CU.rank    = fresh.rank;
            CU.skills  = fresh.skills;
            CU.avatar  = fresh.avatar;
            CU.status  = fresh.status;
            CU.bio     = fresh.bio;
          }
        }
        buildPageContent && buildPageContent();
      }
    }, err => {
      console.warn(`[CNSI] Listener eroare ${col}:`, err);
    });
    _unsubscribers.push(unsub);
  });
}

function dbStopListeners() {
  _unsubscribers.forEach(fn => fn());
  _unsubscribers = [];
}

// ============================================================
// SCRIERE DATE — dbSave() este acum fire-and-forget async
// Toate apelurile din restul codului rămân IDENTICE
// ============================================================

// dbSave generală — sincronizează întreaga colecție
// NOTĂ: pentru eficiență, fiecare funcție specifică scrie direct documentul
function dbSave() {
  // No-op — scrierile se fac prin dbWrite() individual
  // Păstrat pentru compatibilitate cu codul existent
}

// Scrie/actualizează un singur document
async function dbWrite(collection, docId, data) {
  if (!_firestore) return;
  try {
    // Elimină câmpul 'id' înainte de a scrie (Firestore îl gestionează separat)
    const { id, ...dataWithoutId } = data;
    await _firestore.collection(collection).doc(docId).set(dataWithoutId, { merge: true });
  } catch (e) {
    console.error(`[CNSI] Eroare scriere ${collection}/${docId}:`, e);
  }
}

// Șterge un document
async function dbDelete(collection, docId) {
  if (!_firestore) return;
  try {
    await _firestore.collection(collection).doc(docId).delete();
  } catch (e) {
    console.error(`[CNSI] Eroare ștergere ${collection}/${docId}:`, e);
  }
}

// ============================================================
// HELPERS — identici ca înainte, dar scriu în Firestore
// ============================================================

function genBadge() {
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let t = 0; t < 2000; t++) {
    const b = L[Math.floor(Math.random() * 26)] + String(Math.floor(Math.random() * 9000) + 1000);
    if (!db.users.find(u => u.badge === b)) return b;
  }
  return 'Z' + Date.now().toString().slice(-4);
}

function dbGetUser(id)           { return db.users.find(u => u.id === id); }
function dbGetUserByBadge(badge) { return db.users.find(u => u.badge === badge); }
function dbGetUserByEmail(email) { return db.users.find(u => u.email === email); }
function dbGetAgents()           { return db.users.filter(u => !u.isAdmin); }
function dbGetUnread(userId)     { return db.notifs.filter(n => n.uid === userId && !n.read).length; }

// ── Adaugă notificări ────────────────────────────────────────
function dbAddNotif(uids, text, attachment, senderLabel) {
  const ids    = Array.isArray(uids) ? uids : [uids];
  const label  = senderLabel || 'Sistem CNSI';
  ids.forEach(uid => {
    const notif = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      uid, text,
      senderLabel: label,
      attachment:  attachment || null,
      time:        new Date().toLocaleString('ro-RO'),
      read:        false
    };
    db.notifs.unshift(notif);
    dbWrite('notifs', notif.id, notif);
  });
}

function dbAddAdminNotif(text) {
  const notif = {
    id:   'n' + Date.now() + Math.random().toString(36).slice(2, 6),
    uid:  'ADMIN',
    text,
    time: new Date().toLocaleString('ro-RO'),
    read: false
  };
  db.notifs.unshift(notif);
  dbWrite('notifs', notif.id, notif);
}

// ── Exam cooldown ────────────────────────────────────────────
function dbGetLastExamDate(userId) {
  const reqs = db.examRequests
    .filter(r => r.userId === userId && r.status !== 'Respins')
    .sort((a, b) => new Date(b.submittedAtISO) - new Date(a.submittedAtISO));
  return reqs.length > 0 ? reqs[0].submittedAtISO : null;
}

function dbCanSubmitExam(userId) {
  const last = dbGetLastExamDate(userId);
  if (!last) return { ok: true };
  const diffDays = (Date.now() - new Date(last).getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays < EXAM_COOLDOWN_DAYS) {
    return { ok: false, remaining: Math.ceil(EXAM_COOLDOWN_DAYS - diffDays) };
  }
  return { ok: true };
}

// ── Creare admin implicit ────────────────────────────────────
async function dbEnsureAdmin() {
  const existing = db.users.find(u => u.isAdmin);
  if (existing) return;

  const admin = {
    id:      'admin_001',
    name:    'Administrator CNSI',
    email:   'admin@cnsi.gov.ro',
    password: ADMIN_DEFAULT.password,
    badge:   ADMIN_DEFAULT.badge,
    rank:    null,
    isAdmin: true,
    skills:  {},
    cases:   [],
    joinDate: todayISO(),
    bio:     'Cont administrator sistem.',
    avatar:  null,
    status:  'activ'
  };
  db.users.push(admin);
  await dbWrite('users', admin.id, admin);
}

// ============================================================
// FUNCȚII SPECIALIZATE DE SCRIERE
// Înlocuiesc dbSave() + modificare array pentru fiecare entitate
// ============================================================

// USER
async function dbSaveUser(user) {
  const idx = db.users.findIndex(u => u.id === user.id);
  if (idx >= 0) db.users[idx] = user; else db.users.push(user);
  await dbWrite('users', user.id, user);
}

// CASE
async function dbSaveCase(c) {
  const idx = db.cases.findIndex(x => x.id === c.id);
  if (idx >= 0) db.cases[idx] = c; else db.cases.push(c);
  await dbWrite('cases', c.id, c);
}
async function dbDeleteCase(cid) {
  db.cases = db.cases.filter(c => c.id !== cid);
  await dbDelete('cases', cid);
}

// NEWS
async function dbSaveNews(n) {
  const idx = db.news.findIndex(x => x.id === n.id);
  if (idx >= 0) db.news[idx] = n; else db.news.push(n);
  await dbWrite('news', n.id, n);
}
async function dbDeleteNews(nid) {
  db.news = db.news.filter(n => n.id !== nid);
  await dbDelete('news', nid);
}

// NOTIF
async function dbMarkNotifRead(nid) {
  const n = db.notifs.find(x => x.id === nid);
  if (n) { n.read = true; await dbWrite('notifs', nid, n); }
}
async function dbMarkAllRead(userId) {
  const mine = db.notifs.filter(n => n.uid === userId);
  mine.forEach(n => { n.read = true; });
  await Promise.all(mine.map(n => dbWrite('notifs', n.id, n)));
}
async function dbDeleteNotif(nid) {
  db.notifs = db.notifs.filter(n => n.id !== nid);
  await dbDelete('notifs', nid);
}
async function dbClearNotifs(userId) {
  const toDelete = db.notifs.filter(n => n.uid === userId);
  db.notifs = db.notifs.filter(n => n.uid !== userId);
  await Promise.all(toDelete.map(n => dbDelete('notifs', n.id)));
}

// EXAM
async function dbSaveExam(exam) {
  const idx = db.examRequests.findIndex(x => x.id === exam.id);
  if (idx >= 0) db.examRequests[idx] = exam; else db.examRequests.push(exam);
  await dbWrite('examRequests', exam.id, exam);
}

// DELETE USER (cu toate datele asociate)
async function dbDeleteUser(uid) {
  db.users = db.users.filter(u => u.id !== uid);
  await dbDelete('users', uid);
  const notifIds = db.notifs.filter(n => n.uid === uid).map(n => n.id);
  db.notifs = db.notifs.filter(n => n.uid !== uid);
  await Promise.all(notifIds.map(id => dbDelete('notifs', id)));
  const examIds = db.examRequests.filter(r => r.userId === uid).map(r => r.id);
  db.examRequests = db.examRequests.filter(r => r.userId !== uid);
  await Promise.all(examIds.map(id => dbDelete('examRequests', id)));
}

// ============================================================
// AFIȘARE EROARE FIREBASE
// ============================================================
function showFirebaseError(err) {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = `
    <div style="min-height:100vh;background:#071322;display:flex;align-items:center;justify-content:center;padding:2rem;font-family:'Barlow',sans-serif">
      <div style="background:white;border-radius:14px;padding:2.5rem;max-width:500px;width:100%;text-align:center">
        <div style="font-size:48px;margin-bottom:1rem">⚠️</div>
        <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:700;letter-spacing:1px;color:#071322;margin-bottom:.75rem;text-transform:uppercase">
          Eroare Conectare Firebase
        </h2>
        <p style="font-size:13px;color:#6B80A0;line-height:1.7;margin-bottom:1.5rem">
          Nu s-a putut conecta la baza de date. Verificați că ați configurat corect
          <strong>firebase_config.js</strong> cu datele proiectului vostru Firebase.
        </p>
        <div style="background:#FEE2E2;border:1px solid #EF4444;border-radius:8px;padding:1rem;margin-bottom:1.5rem;text-align:left">
          <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#991B1B;margin-bottom:4px">Eroare:</div>
          <div style="font-size:12px;color:#7F1D1D;font-family:monospace;word-break:break-all">${err.message || err}</div>
        </div>
        <div style="background:#DBEAFE;border-radius:8px;padding:1rem;text-align:left;font-size:12px;color:#1E3A8A;line-height:1.8">
          <strong>Pași de urmat:</strong><br>
          1. Deschideți <code>js/firebase_config.js</code><br>
          2. Completați câmpurile cu datele din Firebase Console<br>
          3. Activați Firestore în Firebase Console<br>
          4. Reîncărcați pagina
        </div>
      </div>
    </div>`;
}
