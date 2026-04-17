// ============================================================
// app.js — Controler principal CNSI v5
// ============================================================

let appState = {
  page: 'auth', authView: 'login', caseView: null,
  pTab: 'over', aTab: 'users', srch: '', viewingAgent: null
};

window.addEventListener('DOMContentLoaded', () => {
  // Arată loading screen
  document.getElementById('app').innerHTML = buildLoadingScreen();
  // Inițializează Firebase (async) — va apela renderApp() după ce se conectează
  dbInit();
});


// ── Loading screen ────────────────────────────────────────────
function buildLoadingScreen() {
  const logo = typeof CNSI_LOGO_B64 !== 'undefined' ? CNSI_LOGO_B64 : '';
  return `<div style="min-height:100vh;background:#071322;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5rem;font-family:'Barlow',sans-serif">
    ${logo ? `<img src="${logo}" style="width:72px;height:72px;object-fit:contain;animation:loadP 1.5s ease-in-out infinite">` : ''}
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:800;letter-spacing:5px;color:white">CNSI</div>
    <div style="font-size:11px;letter-spacing:2px;color:rgba(255,255,255,0.4);text-transform:uppercase">Se conectează la baza de date...</div>
    <div style="display:flex;gap:6px;margin-top:4px">
      <div style="width:8px;height:8px;background:#FFE066;border-radius:50%;animation:loadD 1.2s 0s infinite ease-in-out"></div>
      <div style="width:8px;height:8px;background:#FFE066;border-radius:50%;animation:loadD 1.2s .2s infinite ease-in-out"></div>
      <div style="width:8px;height:8px;background:#FFE066;border-radius:50%;animation:loadD 1.2s .4s infinite ease-in-out"></div>
    </div>
    <style>
      @keyframes loadP{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(.9)}}
      @keyframes loadD{0%,80%,100%{opacity:.25;transform:scale(.7)}40%{opacity:1;transform:scale(1)}}
    </style>
  </div>`;
}

// ── Main render ───────────────────────────────────────────────
function renderApp() {
  const el = document.getElementById('app');
  if (!CU) {
    el.innerHTML = buildAuthView();
    if (appState.authView === 'register') setTimeout(() => insertCaptcha('captcha-wrap'), 10);
    return;
  }
  el.innerHTML = buildShell() + buildQRModal();
  buildPageContent();
}

// ── AUTH ──────────────────────────────────────────────────────
function buildAuthView() {
  return `<div class="auth-bg">
    <div class="auth-seal-area">
      <div class="auth-seal">${logoHTML(62)}</div>
      <div class="auth-title-big">CNSI</div>
      <div class="auth-sub-big">Centrul Național pentru Securitate și Informații</div>
    </div>
    <div class="auth-card">
      <div class="auth-card-title">
        ${appState.authView === 'login'    ? 'Autentificare Securizată'
          : appState.authView === 'register' ? 'Înregistrare Agent'
          : 'Recuperare Identificator Badge'}
      </div>
      <div id="auth-msg"></div>
      ${appState.authView === 'login'    ? buildLoginForm()
        : appState.authView === 'register' ? buildRegisterForm()
        : buildForgotForm()}
    </div>
    <div class="auth-disclaimer">
      Acces strict restricționat. Utilizarea neautorizată se pedepsește conform Legii nr. 51/1991.
    </div>
  </div>`;
}

function buildLoginForm() {
  return `
    <div class="fg">
      <label>Identificator Badge</label>
      <input type="text" id="li-b" placeholder="ex: A1234"
        style="text-transform:uppercase;letter-spacing:2px;font-weight:700;font-size:15px"
        onkeydown="if(event.key==='Enter')doLogin()">
    </div>
    <div class="fg" style="margin-bottom:1.25rem">
      <label>Parolă</label>
      <input type="password" id="li-p" placeholder="••••••••"
        onkeydown="if(event.key==='Enter')doLogin()">
    </div>
    <button class="btn btn-primary btn-full" onclick="doLogin()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
      Autentificare
    </button>
    <div class="auth-switch-row">
      <a class="auth-switch" onclick="appState.authView='forgot';renderApp()">Am uitat ID-ul de Badge</a>
      <a class="auth-switch" onclick="appState.authView='register';renderApp()">Cont nou</a>
    </div>`;
}

function buildRegisterForm() {
  return `
    <div class="row2">
      <div class="fg"><label>Prenume *</label><input type="text" id="reg-fn" placeholder="Ion"></div>
      <div class="fg"><label>Nume *</label><input type="text" id="reg-ln" placeholder="Popescu"></div>
    </div>
    <div class="fg"><label>Email Instituțional *</label>
      <input type="email" id="reg-em" placeholder="agent@cnsi.gov.ro">
    </div>
    <div class="fg"><label>Parolă *</label>
      <input type="password" id="reg-pw" placeholder="Min. 8 caractere">
    </div>
    <div class="fg"><label>Confirmare Parolă *</label>
      <input type="password" id="reg-pw2" placeholder="Repetați parola">
    </div>
    <div class="alert alert-i" style="font-size:11px;margin-bottom:.75rem">
      Parola trebuie să conțină: min 8 caractere, 1 literă mare, 1 literă mică, 1 cifră, 1 caracter special.
    </div>
    <div class="fg">
      <label>Cod de Verificare (CAPTCHA)</label>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <div id="captcha-wrap"></div>
        <button class="btn btn-secondary btn-xs" onclick="insertCaptcha('captcha-wrap')" title="Regenerează" style="padding:6px 10px">🔄</button>
      </div>
      <input type="text" id="reg-cap" placeholder="Introduceți codul din imagine"
        style="text-transform:uppercase;letter-spacing:2px;font-weight:700" maxlength="6">
    </div>
    <button class="btn btn-primary btn-full" style="margin-top:.25rem" onclick="doRegister()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <line x1="19" y1="8" x2="19" y2="14"/>
        <line x1="22" y1="11" x2="16" y2="11"/>
      </svg>
      Solicită Înregistrare
    </button>
    <a class="auth-switch" onclick="appState.authView='login';renderApp()">← Înapoi la autentificare</a>`;
}

function buildForgotForm() {
  return `
    <p style="font-size:13px;color:var(--text2);margin-bottom:1rem;line-height:1.6">
      Introduceți adresa de email asociată contului pentru a recupera Badge-ul.
    </p>
    <div class="fg" style="margin-bottom:1.25rem">
      <label>Adresă Email</label>
      <input type="email" id="fg-em" placeholder="agent@cnsi.gov.ro"
        onkeydown="if(event.key==='Enter')doForgotBadge()">
    </div>
    <button class="btn btn-primary btn-full" onclick="doForgotBadge()">Caută Identificatorul</button>
    <a class="auth-switch" onclick="appState.authView='login';renderApp()">← Înapoi la autentificare</a>`;
}

// ── SHELL ─────────────────────────────────────────────────────
function buildShell() {
  const unread  = dbGetUnread(CU.id);
  const canScan = canUserScanQR(CU);

  return `<div style="display:flex;flex-direction:column;min-height:100vh">
    <!-- TOPBAR -->
    <div class="topbar">
      <div class="logo-wrap">
        ${logoHTML(36)}
        <div class="topbar-sep"></div>
        <div class="logo-text">
          <div class="logo-main">CNSI</div>
          <div class="logo-sub">Centrul Național pentru Securitate și Informații</div>
        </div>
      </div>
      <div class="topbar-right">
        <div class="sys-stat"><div class="sdot-sys"></div>Sistem Activ</div>
        <div class="notif-bell" onclick="appState.page='notif';buildPageContent()" title="Notificări">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          ${unread > 0 ? `<div class="notif-badge">${unread}</div>` : ''}
        </div>
        <div class="user-chip" onclick="appState.page='profile';appState.pTab='over';buildPageContent()">
          <div class="ava-mini">
            ${CU.avatar
              ? `<img src="${CU.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
              : `<span>${CU.name.split(' ').map(x => x[0]).join('').substring(0, 2)}</span>`
            }
          </div>
          <span style="font-size:11px;color:rgba(255,255,255,0.8);font-weight:600">${CU.name}</span>
          ${CU.rank !== null ? rankSVG(CU.rank, 22) : ''}
        </div>
        <div class="logout-btn" onclick="doLogout()">Ieșire</div>
      </div>
    </div>

    <!-- NAVBAR -->
    <div class="navbar">
      <div class="nb ${appState.page === 'home' ? 'active' : ''}"
        onclick="appState.page='home';appState.srch='';buildPageContent()">Acasă</div>

      <div class="nb ${appState.page === 'profile' || appState.page === 'view_agent' ? 'active' : ''}"
        onclick="appState.page='profile';appState.pTab='over';appState.viewingAgent=null;buildPageContent()">Profilul Meu</div>

      <div class="nb ${appState.page === 'news' ? 'active' : ''}"
        onclick="appState.page='news';buildPageContent()">Știri</div>

      <div class="nb ${appState.page === 'exams' ? 'active' : ''}"
        onclick="appState.page='exams';buildPageContent()">Examene</div>

      <div class="nb ${appState.page === 'notif' ? 'active' : ''}"
        onclick="appState.page='notif';buildPageContent()">
        Notificări${unread > 0 ? ` (${unread})` : ''}
      </div>

      ${canScan
        ? `<div class="nb nb-scanner" onclick="openQRScanner()" title="Scanează cartela digitală a unui agent">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:3px">
               <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
               <rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3m0 0h3m-3 0v3"/>
             </svg>
             Scanează QR
           </div>`
        : ''
      }

      ${CU.isAdmin
        ? `<div class="nb ${appState.page === 'admin' ? 'active' : ''}"
             onclick="appState.page='admin';appState.aTab='users';renderApp()">Administrare</div>`
        : ''
      }
    </div>

    <div id="pc" style="flex:1"></div>
  </div>`;
}

// ── QR SCANNER MODAL ──────────────────────────────────────────
// Folosește <video> nativ + <canvas> ascuns + jsQR pentru decodare
function buildQRModal() {
  return `
  <div id="qr-scanner-modal"
    style="display:none;position:fixed;inset:0;background:rgba(7,19,34,0.88);z-index:500;
           align-items:center;justify-content:center;backdrop-filter:blur(4px);padding:.75rem">

    <div style="background:white;border-radius:14px;padding:0;max-width:460px;width:100%;
                box-shadow:0 24px 60px rgba(0,0,0,0.55);overflow:hidden;
                max-height:calc(100vh - 1.5rem);overflow-y:auto">

      <!-- Header -->
      <div style="background:linear-gradient(135deg,var(--navy),var(--blue));
                  padding:1.1rem 1.25rem;display:flex;align-items:center;
                  justify-content:space-between;position:sticky;top:0;z-index:1">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${CNSI_LOGO_B64}" style="width:28px;height:28px;object-fit:contain" alt="CNSI">
          <div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700;
                        letter-spacing:1.5px;text-transform:uppercase;color:white">Scanner QR</div>
            <div style="font-size:9px;color:rgba(255,255,255,0.5);letter-spacing:1px;
                        text-transform:uppercase;margin-top:1px">Validare Cartelă Digitală</div>
          </div>
        </div>
        <button onclick="closeQRScanner()"
          style="background:rgba(255,255,255,0.15);color:white;border:1px solid rgba(255,255,255,0.25);
                 border-radius:6px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:600;
                 font-family:'Barlow',sans-serif;letter-spacing:.5px">
          ✕ Închide
        </button>
      </div>

      <!-- Camera feed area -->
      <div id="qr-camera-container"
        style="background:#0a0f1a;position:relative;min-height:260px;
               display:flex;align-items:center;justify-content:center;overflow:hidden">

        <!-- Video element — feed live din cameră -->
        <video id="qr-video"
          playsinline muted autoplay
          style="width:100%;max-height:320px;display:block;object-fit:cover">
        </video>

        <!-- Vizor suprapus pe video -->
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
                    pointer-events:none">
          <div style="width:200px;height:200px;border:2px solid rgba(255,255,255,0.6);border-radius:12px;
                      box-shadow:0 0 0 9999px rgba(0,0,0,0.35)">
            <!-- Colțuri decorative -->
            <div style="position:absolute;top:-2px;left:-2px;width:20px;height:20px;
                        border-top:3px solid #FFE066;border-left:3px solid #FFE066;border-radius:10px 0 0 0"></div>
            <div style="position:absolute;top:-2px;right:-2px;width:20px;height:20px;
                        border-top:3px solid #FFE066;border-right:3px solid #FFE066;border-radius:0 10px 0 0"></div>
            <div style="position:absolute;bottom:-2px;left:-2px;width:20px;height:20px;
                        border-bottom:3px solid #FFE066;border-left:3px solid #FFE066;border-radius:0 0 0 10px"></div>
            <div style="position:absolute;bottom:-2px;right:-2px;width:20px;height:20px;
                        border-bottom:3px solid #FFE066;border-right:3px solid #FFE066;border-radius:0 0 10px 0"></div>
          </div>
        </div>

        <!-- Status / erori cameră -->
        <div id="qr-status-msg"
          style="position:absolute;bottom:8px;left:0;right:0;text-align:center;
                 font-size:11px;color:rgba(255,255,255,0.6);padding:0 1rem;display:none">
        </div>
      </div>

      <!-- Canvas ascuns — folosit pentru extragerea frame-urilor -->
      <canvas id="qr-canvas" style="display:none"></canvas>

      <!-- Instrucțiuni + rezultat -->
      <div style="padding:1rem 1.25rem">
        <div style="font-size:11px;color:var(--text3);text-align:center;
                    margin-bottom:.875rem;line-height:1.6">
          Îndreptați camera spre codul QR de pe cartela digitală.<br>
          <span style="color:var(--blue3);font-weight:600">Scanarea este automată.</span>
        </div>

        <!-- Rezultat scanare -->
        <div id="qr-scan-result"></div>

        <!-- Nota acces -->
        <div style="font-size:10px;color:var(--text3);text-align:center;padding-top:.75rem;
                    border-top:1px solid var(--border);letter-spacing:.4px;line-height:1.5">
          🔒 Disponibil pentru: Administrator · Co-Director CNSI · Director CNSI
        </div>
      </div>
    </div>
  </div>`;
}

// ── PAGE CONTENT ROUTER ───────────────────────────────────────
function buildPageContent() {
  const container = document.getElementById('pc');
  if (!container) { renderApp(); return; }

  let html = '';

  try {
    if (appState.page === 'home') {
      html = buildHome();
    } else if (appState.page === 'profile') {
      const u = dbGetUser(CU.id);
      html = `<div class="page on" style="padding:1.5rem;max-width:1200px;margin:0 auto">${buildProfile(u, true)}</div>`;
    } else if (appState.page === 'view_agent') {
      const u = dbGetUser(appState.viewingAgent);
      if (!u) { appState.page = 'home'; html = buildHome(); }
      else {
        html = `<div class="page on" style="padding:1.5rem;max-width:1200px;margin:0 auto">
          <div class="bc">
            <span onclick="appState.page='home';buildPageContent()">← Acasă</span>
            <span style="color:var(--text3)">›</span>
            <span style="color:var(--text3)">Profil Agent</span>
          </div>
          ${buildProfile(u, false)}
        </div>`;
      }
    } else if (appState.page === 'case_detail') {
      html = `<div style="padding:1.5rem;max-width:1200px;margin:0 auto">${buildCaseDetail(appState.caseView)}</div>`;
    } else if (appState.page === 'news') {
      html = buildNews();
    } else if (appState.page === 'exams') {
      html = buildExams();
    } else if (appState.page === 'notif') {
      html = buildNotifications();
    } else if (appState.page === 'admin' && CU.isAdmin) {
      html = buildAdmin();
    } else {
      html = buildHome();
      appState.page = 'home';
    }
  } catch (err) {
    console.error('[CNSI] Eroare buildPageContent:', err);
    html = `<div class="page on" style="padding:2rem;color:red;font-family:monospace;font-size:12px">
      <strong>Eroare:</strong> ${err.message || err}
      <div style="margin-top:1rem">${err.stack || ''}</div>
    </div>`;
  }

  container.innerHTML = html;
}
