# CNSI — Centrul Național pentru Securitate și Informații
## Platformă de Management Agenți — v5.0

---

## 📁 Structura Proiectului

```
cnsi/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── logo_data.js       ← Logo CNSI embed (generat automat)
│   ├── config.js          ⚙️  Rankuri, abilități, constante
│   ├── db.js              💾  Baza de date (localStorage)
│   ├── auth.js            🔐  Autentificare & CAPTCHA
│   ├── ui.js              🎨  Componente UI (insigne, carduri)
│   ├── app.js             🚀  Controler principal & routing
│   └── pages/
│       ├── home.js
│       ├── profile.js
│       ├── news.js
│       ├── exams.js
│       ├── admin.js
│       └── notifications.js
└── assets/
    └── logo.png
```

---

## 🚀 Rulare Proiect

1. Deschide folderul `cnsi/` în **VS Code**
2. Instalează extensia **Live Server** (Ritwick Dey)
3. Click dreapta pe `index.html` → **Open with Live Server**
4. Browser: `http://127.0.0.1:5500`

---

## 🔑 Credențiale Implicite

| Cont | Badge | Parolă |
|------|-------|--------|
| Administrator | `A0987` | `Admin2026` |

> **Adminul nu are rang** — este cont tehnic de administrare.

---

## ⚙️ Configurare Rapidă — `js/config.js`

### Rankuri
```javascript
const RANKS = [
  'Agent Sub Acoperire',    // rank 0
  'Agent Operativ',         // rank 1
  'Ofițer Operativ de Informații',  // rank 2
  'Coordonator Operațional',        // rank 3
  'Specialist în Informații și Tactici Strategice', // rank 4
  'Co-Director CNSI',       // rank 5
  'Director CNSI'           // rank 6
];
```
- Adăugați/eliminați linii după nevoie.
- **Director & Co-Director** (rank 5, 6) nu se pot obține prin examen — se asignează manual de admin.

### Rankuri fără examen
```javascript
const NO_EXAM_RANKS = [5, 6];
```

### Cooldown examene
```javascript
const EXAM_COOLDOWN_DAYS = 60; // zile între cereri
```

### Cine poate scana QR
```javascript
const QR_SCANNER_RANKS = [5, 6]; // Co-Director, Director + Admin automat
```

### Parola — reguli
Parola trebuie să conțină: min 8 caractere, 1 literă mare, 1 literă mică, 1 cifră, 1 caracter special.

### Format dată
Toate datele se afișează în format `zi.luna.an` (ex: `14.04.2026`). Modificați funcția `fmtDate()` din `config.js` pentru alt format.

---

## 👤 Gestionare Agenți (Admin)

### Schimbare rang
1. **Administrare → Agenți** → dropdown în coloana "Schimbă Rang"
2. La schimbare de rang:
   - Agentul primește **notificare** automată
   - Se postează automat o **știre de felicitări** cu insigna de rang atașată
   - Toți ceilalți agenți sunt notificați

### Ștergere cont
- Butonul **🗑 Șterge** din tabel
- Se șterg automat: notificările, cererile de examen ale agentului

### Setare abilități (stele)
- Click pe **numele agentului** → tab **Abilități** → click pe stele (1-10)
- Doar adminul poate modifica stelele
- Agentul primește notificare la fiecare modificare

---

## 🪪 Cartela Digitală

Fiecare agent are o cartelă digitală accesibilă din **Profilul Meu → Cartela Digitală**.

**Pe cartelă apare:**
- Logo CNSI
- Poza de profil (se actualizează automat)
- Nume complet
- Funcție/Rang (se actualizează automat la schimbare de rang)
- Badge Number
- Cod QR (conține datele de identificare)

**Scanare QR:**
- Butonul **🔍 Scanează QR** apare în navbar doar pentru: Admin, Co-Director, Director
- Copiați conținutul codului QR în câmpul de validare
- Rezultat **verde** = valid, **roșu** = invalid

---

## 📋 Examene & Promovare

### Reguli
- Un agent poate da examen **doar pentru rangul imediat următor**
- Rankurile **Co-Director** și **Director** nu se obțin prin examen
- Cooldown: **60 de zile** între cereri (modificabil în `config.js`)
- Dacă o cerere este **Respinsă**, cooldown-ul se resetează

### Flux
1. Agentul completează formularul din **Examene**
2. Adminul primește notificare → **Administrare → Examene**
3. Adminul aprobă/respinge
4. Agentul primește notificare cu rezultatul
5. Promovarea efectivă: manual din **Administrare → Agenți → Schimbă Rang**

---

## 📰 Știri

- Adminul publică din **Administrare → Publică Știre**
- Suportă: imagini (afișate complet), video (player integrat), PDF (link deschidere)
- La publicare, toți agenții primesc notificare automată
- La schimbarea rangului unui agent → știre automată de felicitări

---

## 🔔 Notificări

- Butonul **✓ Marchează citit** pe fiecare notificare
- Butonul **🗑** pentru ștergere individuală
- **"Marchează toate citite"** și **"Șterge toate"** în header

---

## 🎨 Personalizare

### Logo
Logo-ul este inclus automat din fișierul `js/logo_data.js` (generat la setup).
Pentru a actualiza logo-ul: înlocuiți `assets/logo.png` și regenerați `logo_data.js` cu:
```python
import base64
with open('assets/logo.png','rb') as f:
    data = base64.b64encode(f.read()).decode()
with open('js/logo_data.js','w') as f:
    f.write("const CNSI_LOGO_B64 = 'data:image/png;base64," + data + "';")
```

### Culori principale
```css
/* css/style.css */
:root {
  --navy:  #071322;  /* topbar, fundal dark */
  --blue2: #1E4DB7;  /* butoane, accente */
  --blue3: #2D6BE4;  /* link-uri, highlights */
}
```

---

## 💾 Baza de Date

Folosește **localStorage** al browser-ului.

### Resetare completă
1. F12 → Application → Local Storage → Clear
2. Reîncarcă pagina

### Export backup
```javascript
// Consolă browser (F12):
console.log(localStorage.getItem('cnsi_v5_db'));
```

### Import
```javascript
localStorage.setItem('cnsi_v5_db', '...json...');
location.reload();
```

---

## 📝 Referință Rapidă

| Ce modific | Fișier | Unde |
|-----------|--------|------|
| Rankuri | `js/config.js` | Array `RANKS` |
| Abilități | `js/config.js` | Array `SKILLS` |
| Cooldown examene | `js/config.js` | `EXAM_COOLDOWN_DAYS` |
| Cine scanează QR | `js/config.js` | `QR_SCANNER_RANKS` |
| Reguli parolă | `js/config.js` | `validatePassword()` |
| Format dată | `js/config.js` | `fmtDate()` |
| Credențiale admin | `js/config.js` | `ADMIN_DEFAULT` |
| Culori | `css/style.css` | `:root` |
| EmailJS | `js/config.js` | `EMAILJS_CONFIG` |

---

*CNSI Platform v5.0 — Documentație internă*
