# Configurare Firebase — Bază de Date Centralizată

Urmați pașii de mai jos. Durează ~10 minute.

---

## Pasul 1 — Creare Proiect Firebase

1. Mergeți la **[https://console.firebase.google.com](https://console.firebase.google.com)**
2. Click **"Add project"** → introduceți un nume (ex: `cnsi-platform`)
3. Dezactivați Google Analytics (nu e necesar) → **"Create project"**
4. Așteptați ~30 secunde → **"Continue"**

---

## Pasul 2 — Adăugare Aplicație Web

1. Pe pagina proiectului, click iconița **`</>`** (Web)
2. **App nickname:** `CNSI Web`
3. ❌ Nu bifați Firebase Hosting (folosim GitHub Pages)
4. Click **"Register app"**
5. Vi se afișează un obiect `firebaseConfig` — **copiați-l** (va arăta astfel):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "cnsi-platform.firebaseapp.com",
  projectId: "cnsi-platform",
  storageBucket: "cnsi-platform.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

6. Click **"Continue to console"**

---

## Pasul 3 — Activare Firestore

1. În meniul stâng: **Build → Firestore Database**
2. Click **"Create database"**
3. Alegeți **"Start in test mode"** → **"Next"**
4. Alegeți regiunea cea mai apropiată (ex: `europe-west1`) → **"Enable"**
5. Așteptați ~1 minut să se creeze

---

## Pasul 4 — Configurare în Cod

Deschideți fișierul **`js/firebase_config.js`** și înlocuiți valorile cu cele copiate la Pasul 2:

```javascript
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSy...",           // ← de la voi
  authDomain:        "cnsi-platform.firebaseapp.com",
  projectId:         "cnsi-platform",
  storageBucket:     "cnsi-platform.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123def456"
};
```

---

## Pasul 5 — Reguli Firestore (Securitate)

În Firebase Console → **Firestore Database → Rules**, înlocuiți tot conținutul cu:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Ping collection — pentru test conectivitate
    match /_ping/{doc} {
      allow read, write: if true;
    }
    // Toate documentele — acces complet (uz intern restricționat)
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

Click **"Publish"**

> ⚠️ Regulile de mai sus permit acces total — potrivit pentru uz intern.
> Dacă platforma devine publică, restricționați regulile.

---

## Pasul 6 — Deploy pe GitHub Pages

1. Încărcați toate fișierele în repository-ul GitHub
2. Settings → Pages → Source: **Deploy from branch → main → / (root)**
3. Așteptați ~2 minute → site-ul e live la `https://username.github.io/repo-name/`

**Important pentru GitHub Pages:** Adăugați domeniul GitHub Pages în Firebase:
- Firebase Console → **Authentication → Settings → Authorized domains**
- Click **"Add domain"** → introduceți `username.github.io`

---

## Pasul 7 — Verificare

1. Deschideți platforma în browser
2. Ar trebui să vedeți **loading screen** cu animație (câteva secunde)
3. Apare **pagina de login** → autentificați-vă cu `A0987` / `Admin2026`
4. În Firebase Console → **Firestore Database → Data** → ar trebui să vedeți colecția `users` cu contul admin

Dacă totul funcționează, datele sunt acum **sincronizate în timp real** între toate dispozitivele!

---

## Structura Colecțiilor Firestore

| Colecție | Conținut |
|----------|----------|
| `users` | Conturi agenți și admin |
| `cases` | Dosare cazuri |
| `news` | Știri publicate |
| `notifs` | Notificări |
| `examRequests` | Cereri de examinare |
| `_ping` | Test conectivitate (se șterge automat) |

---

## Depanare

**Eroare: "Firebase App named '[DEFAULT]' already exists"**
→ Reîncărcați pagina (Ctrl+R)

**Eroare: "Missing or insufficient permissions"**
→ Verificați că ați publicat regulile Firestore (Pasul 5)

**Datele nu apar pe alt dispozitiv**
→ Verificați că `projectId` din `firebase_config.js` e corect

**Loading screen nu dispare**
→ Deschideți consola (F12) și verificați erorile
