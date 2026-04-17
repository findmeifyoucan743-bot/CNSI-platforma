// ============================================================
// config.js
// ============================================================

const RANKS = [
  'Agent Sub Acoperire',
  'Agent Operativ',
  'Ofițer Operativ de Informații',
  'Coordonator Operațional',
  'Specialist în Informații și Tactici Strategice',
  'Co-Director CNSI',
  'Director CNSI'
];

const NO_EXAM_RANKS = [5, 6];
const EXAM_COOLDOWN_DAYS = 60;
const QR_SCANNER_RANKS = [5, 6];

const SKILLS = [
  'Supraveghere','Interceptare','Analiză','Teren',
  'Tehnic','Negociere','Arme','Infiltrare','Conducere'
];

const NEWS_CATS = ['Operațional','Alertă','Informare','Clasificat'];

const STATUS_LABELS = { activ:'Activ', misiune:'În Misiune', offline:'Offline' };

const EMAILJS_CONFIG = { publicKey:'sdPcqOgA3S-pFwDPp', serviceId:'service_tpqaoyd', templateId:'template_lvz2i5o' };

const ADMIN_DEFAULT = { badge:'A0987', password:'Admin2026' };

function validatePassword(pw) {
  if (pw.length < 8)              return 'Parola trebuie să aibă minimum 8 caractere.';
  if (!/[A-Z]/.test(pw))          return 'Parola trebuie să conțină minimum o literă mare (A-Z).';
  if (!/[a-z]/.test(pw))          return 'Parola trebuie să conțină minimum o literă mică (a-z).';
  if (!/[0-9]/.test(pw))          return 'Parola trebuie să conțină minimum o cifră (0-9).';
  if (!/[^A-Za-z0-9]/.test(pw))   return 'Parola trebuie să conțină minimum un caracter special (!@#$%...).';
  return null;
}

function fmtDate(isoOrDate) {
  if (!isoOrDate) return 'N/A';
  const d = new Date(isoOrDate);
  if (isNaN(d)) return isoOrDate;
  return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear();
}

function todayISO() { return new Date().toISOString().split('T')[0]; }

function canUserScanQR(user) {
  if (!user) return false;
  if (user.isAdmin) return true;
  return QR_SCANNER_RANKS.includes(user.rank);
}
