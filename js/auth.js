// ============================================================
// auth.js
// ============================================================

let CU = null;
let captchaCode = '';

function generateCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  captchaCode = '';
  for (let i=0;i<6;i++) captchaCode += chars[Math.floor(Math.random()*chars.length)];
  return captchaCode;
}

function renderCaptchaCanvas(code) {
  const canvas = document.createElement('canvas');
  canvas.width=180; canvas.height=52;
  canvas.style.cssText='border-radius:6px;display:block';
  const ctx = canvas.getContext('2d');
  ctx.fillStyle='#0D1F3C'; ctx.fillRect(0,0,180,52);
  for(let i=0;i<8;i++){
    ctx.strokeStyle=`rgba(${100+Math.random()*100},${150+Math.random()*80},${200+Math.random()*55},0.3)`;
    ctx.lineWidth=1; ctx.beginPath();
    ctx.moveTo(Math.random()*180,Math.random()*52);
    ctx.lineTo(Math.random()*180,Math.random()*52); ctx.stroke();
  }
  for(let i=0;i<40;i++){
    ctx.fillStyle=`rgba(255,255,255,${Math.random()*0.25})`;
    ctx.fillRect(Math.random()*180,Math.random()*52,2,2);
  }
  const colors=['#FFE066','#7DD3FC','#86EFAC','#FCA5A5','#C4B5FD','#FDE68A'];
  code.split('').forEach((ch,i)=>{
    ctx.save();
    ctx.font=`bold ${24+Math.floor(Math.random()*7)}px 'Barlow Condensed',monospace`;
    ctx.fillStyle=colors[i%colors.length];
    ctx.translate(20+i*26,36+(Math.random()*6-3));
    ctx.rotate((Math.random()-0.5)*0.45);
    ctx.fillText(ch,0,0); ctx.restore();
  });
  return canvas;
}

function insertCaptcha(containerId) {
  const code = generateCaptcha();
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML='';
  el.appendChild(renderCaptchaCanvas(code));
}

function doLogin() {
  const badge = (document.getElementById('li-b').value||'').trim().toUpperCase();
  const pass  = document.getElementById('li-p').value;
  const u = db.users.find(x=>x.badge===badge&&x.password===pass);
  if (!u) { showAuthMsg('Identificator Badge sau parolă incorectă.','danger'); return; }
  CU = u;
  appState.page='home';
  renderApp();
}

async function doRegister() {
  const fn  = (document.getElementById('reg-fn').value||'').trim();
  const ln  = (document.getElementById('reg-ln').value||'').trim();
  const em  = (document.getElementById('reg-em').value||'').trim();
  const pw  = document.getElementById('reg-pw').value;
  const pw2 = document.getElementById('reg-pw2').value;
  const cap = (document.getElementById('reg-cap').value||'').trim().toUpperCase();

  if (!fn||!ln||!em||!pw) { showAuthMsg('Completați toate câmpurile.','danger'); return; }

  const pwErr = validatePassword(pw);
  if (pwErr) { showAuthMsg(pwErr,'danger'); return; }
  if (pw!==pw2) { showAuthMsg('Parolele nu coincid.','danger'); return; }
  if (cap!==captchaCode) {
    showAuthMsg('Codul CAPTCHA este incorect.','danger');
    insertCaptcha('captcha-wrap');
    document.getElementById('reg-cap').value='';
    return;
  }
  if (dbGetUserByEmail(em)) { showAuthMsg('Email deja înregistrat.','danger'); return; }

  const badge = genBadge();
  const nu = {
    id:'u'+Date.now(), name:fn+' '+ln, email:em, password:pw, badge,
    rank:0, isAdmin:false, skills:{}, cases:[],
    joinDate:todayISO(), bio:'', avatar:null, status:'activ',
    cardCreatedAt:new Date().toISOString()
  };
  db.users.push(nu);
  dbAddAdminNotif(`🆕 Înregistrare nouă: ${fn} ${ln} — Badge: ${badge}`);
  await dbSaveUser(nu);
  sendWelcomeEmail(fn+' '+ln, em, badge);
  showAuthMsg(`✅ Cont creat! <strong>Badge: ${badge}</strong><br>Email de confirmare trimis la ${em}.`,'success');
  setTimeout(()=>{ appState.authView='login'; renderApp(); },4000);
}

function doForgotBadge() {
  const em = (document.getElementById('fg-em').value||'').trim();
  const u  = dbGetUserByEmail(em);
  if (!u) { showAuthMsg('Email negăsit.','danger'); return; }
  showAuthMsg(`Badge Number: <span style="font-family:monospace;font-size:20px;font-weight:800;letter-spacing:3px">${u.badge}</span>`,'success');
}

function doLogout() {
  CU=null;
  appState={page:'auth',authView:'login',caseView:null,pTab:'over',aTab:'users',srch:'',viewingAgent:null,notifCount:0,scannerOpen:false};
  renderApp();
}

function sendWelcomeEmail(name,email,badge) {
  try {
    if(typeof emailjs==='undefined') return;
    emailjs.init(EMAILJS_CONFIG.publicKey);
    emailjs.send(EMAILJS_CONFIG.serviceId,EMAILJS_CONFIG.templateId,{
      to_name:name, to_email:email, badge_number:badge,
      message:`Bun venit în sistemul CNSI! Badge-ul tău este: ${badge}.`
    }).then(
      (response) => {
        console.log('Email trimis cu succes!', response.status, response.text);
      },
      (error) => {
        console.error('Eroare la trimiterea emailului:', error);
      }
    );
  } catch(e){
    console.error('Eroare în sendWelcomeEmail:', e);
  }
}

function showAuthMsg(text,type) {
  const el=document.getElementById('auth-msg');
  if (el) el.innerHTML=`<div class="alert alert-${type==='danger'?'d':type==='success'?'s':'i'}">${text}</div>`;
}
