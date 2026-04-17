// ============================================================
// firebase_config.js — Configurare Firebase
// ============================================================
// PAȘI PENTRU CONFIGURARE:
//
// 1. Mergeți la https://console.firebase.google.com
// 2. Creați un proiect nou (ex: "cnsi-platform")
// 3. Adăugați o aplicație Web (</> icon)
// 4. Copiați obiectul firebaseConfig de mai jos
// 5. Activați Firestore: Build → Firestore Database → Create database
//    → Start in TEST MODE (pentru început)
// 6. (Opțional) Setați reguli Firestore pentru securitate
//
// ============================================================

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCzD6qM8fo44GgkgrjDF_FyFs_Vq9X6qXc",
  authDomain: "cnsi-database.firebaseapp.com",
  projectId: "cnsi-database",
  storageBucket: "cnsi-database.firebasestorage.app",
  messagingSenderId: "658480421546",
  appId: "1:658480421546:web:0e6f5acffb499ed0a64ed3",
  measurementId: "G-0F8FDCV847"
};

// ============================================================
// REGULI RECOMANDATE FIRESTORE (paste în Firebase Console):
//
// rules_version = '2';
// service cloud.firestore {
//   match /databases/{database}/documents {
//     match /{document=**} {
//       allow read, write: if true;  // Permite totul (pentru uz intern)
//     }
//   }
// }
// ============================================================
