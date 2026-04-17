// ============================================================
// pages/profile.js
// ============================================================

function buildProfile(u, selfView) {
  const cases=db.cases.filter(c=>c.agentIds&&c.agentIds.includes(u.id));
  const tabs=[{key:'over',label:'Prezentare'},{key:'skills',label:'Abilități'},{key:'cases',label:`Dosare (${cases.length})`},{key:'card',label:'🪪 Cartela Digitală'}];
  if(selfView) tabs.push({key:'settings',label:'Setări Cont'});
  const tHtml=tabs.map(t=>`<div class="tab ${appState.pTab===t.key?'active':''}" onclick="appState.pTab='${t.key}';buildPageContent()">${t.label}</div>`).join('');
  let content='';
  if(appState.pTab==='over')      content=buildProfOverview(u,selfView);
  else if(appState.pTab==='skills') content=buildProfSkills(u);
  else if(appState.pTab==='cases')  content=buildProfCases(cases);
  else if(appState.pTab==='card')   content=buildProfCard(u);
  else if(appState.pTab==='settings') content=buildProfSettings();
  return `<div>${buildProfileHero(u,selfView)}<div class="tabs">${tHtml}</div>${content}</div>`;
}

function buildProfileHero(u, selfView) {
  const rankLabel=(u.isAdmin||u.rank===null)?'Administrator':RANKS[u.rank];
  const ini=u.name.split(' ').map(x=>x[0]).join('').substring(0,2);
  const avaContent=u.avatar?`<img src="${u.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:`<span>${ini}</span>`;
  return `<div class="prof-hero">
    <div class="ph-top">
      <div class="ava-lg" ${selfView?'onclick="document.getElementById(\'ava-inp\').click()" title="Schimbă poza"':''}>
        ${avaContent}
        ${selfView?`<div class="ava-edit-ov">📷</div><input type="file" id="ava-inp" accept="image/*" onchange="uploadAvatar(this)">`:''}
      </div>
      <div style="flex:1">
        <div style="font-size:9px;letter-spacing:2px;color:rgba(255,255,255,0.4);text-transform:uppercase;margin-bottom:4px">Funcție</div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
          ${u.rank!==null?rankSVG(u.rank,44):''}
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;letter-spacing:1.5px;color:rgba(255,255,255,0.9);text-transform:uppercase">${rankLabel}</span>
        </div>
        <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:800;letter-spacing:1px">${u.name}</h1>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:12px;letter-spacing:2px;background:rgba(255,255,255,0.1);padding:3px 10px;border-radius:20px;display:inline-block;margin-top:6px;border:1px solid rgba(255,255,255,0.15)">ID: ${u.badge}</div>
      </div>
    </div>
    <div class="ph-meta">
      <div class="ph-meta-item"><div class="lbl">Status</div><div class="val" style="display:flex;align-items:center;gap:6px">${statusDot(u.status)}${STATUS_LABELS[u.status||'offline']}</div></div>
      <div class="ph-meta-item"><div class="lbl">Înregistrat</div><div class="val">${fmtDate(u.joinDate)}</div></div>
      <div class="ph-meta-item"><div class="lbl">Email</div><div class="val">${u.email}</div></div>
      ${selfView?`<div style="margin-left:auto;display:flex;gap:7px;flex-wrap:wrap">
        ${['activ','misiune','offline'].map(s=>`<div class="status-opt ${s} ${(u.status||'offline')===s?'sel':''}" onclick="setMyStatus('${s}')">${s==='activ'?'🟢':s==='misiune'?'🟡':'⚫'} ${STATUS_LABELS[s]}</div>`).join('')}
      </div>`:''}
    </div>
  </div>`;
}

function buildProfOverview(u, selfView) {
  return `<div class="card">
    <div class="ch"><div class="ct">Biografie</div></div>
    <p style="font-size:13px;color:var(--text2);line-height:1.75">${u.bio||'<em style="color:var(--text3)">Nicio biografie.</em>'}</p>
    ${selfView?`<div style="margin-top:1rem"><textarea id="bio-ta" placeholder="Adaugă o scurtă biografie...">${u.bio||''}</textarea><button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="saveBio()">Salvează</button></div>`:''}
  </div>
  ${u.rank!==null?`<div class="card">
    <div class="ch"><div class="ct">Galerie Insigne de Rang</div></div>
    <div style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap">
      ${RANKS.map((r,i)=>`<div style="text-align:center;opacity:${u.rank===i?1:.22};transition:opacity .2s" title="${r}">${rankSVG(i,u.rank===i?52:38)}<div style="font-size:8px;font-weight:700;letter-spacing:.5px;color:var(--text3);margin-top:4px;text-transform:uppercase;max-width:56px;line-height:1.2">${r}</div></div>`).join('')}
    </div>
  </div>`:''}`;
}

function buildProfSkills(u) {
  const editable=CU&&CU.isAdmin;
  return `<div class="card">
    <div class="ch"><div class="ct">Abilități Operative</div>${editable?'<span style="font-size:10px;color:var(--text3)">Click pe stele — doar Admin</span>':''}</div>
    ${SKILLS.map(s=>{
      const v=(u.skills&&u.skills[s])?u.skills[s]:0;
      return `<div class="skill-row"><div class="skill-name">${s}</div>${renderStars(v,s,u.id,editable)}<span style="font-size:11px;color:var(--text3);min-width:32px;text-align:right;font-weight:600">${v}/10</span></div>`;
    }).join('')}
  </div>`;
}

function buildProfCases(cases) {
  return `<div class="card"><div class="ch"><div class="ct">Dosare Alocate</div></div>
    ${cases.length===0?'<div style="color:var(--text3);font-size:13px">Niciun dosar alocat.</div>':cases.map(c=>renderCaseFileBrief(c)).join('')}
  </div>`;
}

function buildProfCard(u) {
  return `<div class="card">
    <div class="ch"><div class="ct">Cartela Digitală de Acces</div></div>
    <div style="display:flex;justify-content:center;padding:1rem 0">
      ${buildDigitalCard(u)}
    </div>
    <p style="font-size:12px;color:var(--text3);text-align:center;margin-top:.75rem">
      Cartela se actualizează automat la orice modificare a profilului.<br>
      Codul QR poate fi scanat de Admin, Director și Co-Director CNSI.
    </p>
  </div>`;
}

function buildProfSettings() {
  return `<div class="card"><div class="ch"><div class="ct">Schimbare Parolă</div></div>
    <div class="fg"><label>Parolă Curentă</label><input type="password" id="ps-old" placeholder="••••••••"></div>
    <div class="row2">
      <div class="fg"><label>Parolă Nouă</label><input type="password" id="ps-new" placeholder="Min. 8 caractere"></div>
      <div class="fg"><label>Confirmare</label><input type="password" id="ps-cf" placeholder="Repetați"></div>
    </div>
    <div class="alert alert-i" style="font-size:11px">Parola trebuie: min 8 caractere, o literă mare, o literă mică, o cifră, un caracter special.</div>
    <div id="pw-msg"></div>
    <button class="btn btn-primary btn-sm" onclick="changePassword()">Actualizare Parolă</button>
  </div>`;
}

// ── Case detail ──────────────────────────────────────────────
function buildCaseDetail(cid) {
  const c=db.cases.find(x=>x.id===cid);
  if(!c) return '<div class="page on"><div style="padding:2rem;color:var(--text3)">Dosar negăsit.</div></div>';
  const agents=db.users.filter(u=>c.agentIds&&c.agentIds.includes(u.id));
  const cc={'NECLASIFICAT':'#64748B','CONFIDENȚIAL':'#D97706','SECRET':'#DC2626','TOP SECRET':'#7C3AED'};
  return `<div class="page on">
    <div class="bc"><span onclick="window.history.back?window.history.back():(appState.page='home',buildPageContent())">← Înapoi</span> › <span style="color:var(--text3)">Dosar ${c.id.slice(-6).toUpperCase()}</span></div>
    <div style="background:linear-gradient(135deg,var(--navy) 0%,var(--blue) 100%);border-radius:12px;padding:2rem;color:white;margin-bottom:1.25rem">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap">
        <div>
          <div style="font-size:10px;letter-spacing:2px;color:rgba(255,255,255,0.4);text-transform:uppercase;margin-bottom:8px">Dosar Oficial</div>
          <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:700;letter-spacing:1px">${c.title}</h2>
          <div style="margin-top:6px;font-size:12px;color:rgba(255,255,255,0.55)">${fmtDate(c.date)} · Status: <strong>${c.status}</strong></div>
        </div>
        <div style="background:${cc[c.classification]||'#64748B'}33;border:1px solid ${cc[c.classification]||'#64748B'}66;padding:6px 14px;border-radius:7px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:2px;color:white">${c.classification}</div>
      </div>
    </div>
    <div class="row2">
      <div class="card">
        <div class="ch"><div class="ct">Detalii</div></div>
        <p style="font-size:13px;color:var(--text2);line-height:1.75;margin-bottom:1rem">${c.description||'Nicio descriere.'}</p>
        ${c.pdfName?`<div class="file-item" onclick="openFileData('${c.pdfData}','${c.pdfName}')">
          <div class="file-icon-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
          <div class="file-det"><div class="file-nm">${c.pdfName}</div><div class="file-mt">PDF — Click pentru a deschide</div></div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue3)" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </div>`:'<div style="font-size:12px;color:var(--text3)">Niciun document atașat.</div>'}
      </div>
      <div class="card">
        <div class="ch"><div class="ct">Agenți Asignați</div></div>
        ${agents.length===0?'<div style="color:var(--text3);font-size:12px">Niciun agent.</div>':agents.map(u=>`
<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:8px;border-radius:7px;background:var(--lighter)">
  ${avatarHTML(u,34)}<div style="flex:1"><div style="font-size:12px;font-weight:700">${u.name}</div><div style="font-size:10px;color:var(--text3)">${u.badge} · ${u.rank!==null?RANKS[u.rank]:'Admin'}</div></div>
  ${u.rank!==null?rankSVG(u.rank,28):''}
</div>`).join('')}
      </div>
    </div>
  </div>`;
}

// ── Actions ──────────────────────────────────────────────────
function setMyStatus(st) {
  const u=dbGetUser(CU.id);
  if(u){u.status=st;CU.status=st;dbSaveUser(u);buildPageContent();}
}
function saveBio() {
  const bio=(document.getElementById('bio-ta').value||'').trim();
  const u=dbGetUser(CU.id);
  if(u){u.bio=bio;CU.bio=bio;dbSaveUser(u);dbAddNotif(CU.id,'Biografia ta a fost actualizată.');buildPageContent();}
}
function changePassword() {
  const old=document.getElementById('ps-old').value;
  const nw=document.getElementById('ps-new').value;
  const cf=document.getElementById('ps-cf').value;
  const m=document.getElementById('pw-msg');
  if(old!==CU.password){m.innerHTML=alertHTML('Parola curentă incorectă.','danger');return;}
  const err=validatePassword(nw);
  if(err){m.innerHTML=alertHTML(err,'danger');return;}
  if(nw!==cf){m.innerHTML=alertHTML('Parolele nu coincid.','danger');return;}
  const u=dbGetUser(CU.id);
  if(u){u.password=nw;CU.password=nw;dbSaveUser(u);m.innerHTML=alertHTML('Parola schimbată cu succes.','success');}
}
function uploadAvatar(inp) {
  const f=inp.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=e=>{
    const u=dbGetUser(CU.id);
    if(u){u.avatar=e.target.result;CU.avatar=e.target.result;dbSaveUser(u);dbAddNotif(CU.id,'Poza de profil actualizată.');renderApp();}
  };
  r.readAsDataURL(f);
}
function adminSetSkill(uid, skill, val) {
  if(!CU||!CU.isAdmin) return;
  const u=dbGetUser(uid);
  if(!u) return;
  if(!u.skills) u.skills={};
  u.skills[skill]=val;
  if(CU.id===uid) CU.skills=u.skills;
  dbSaveUser(u);
  dbAddNotif(uid,`⭐ Abilitatea "${skill}" a fost actualizată la ${val}/10.`,null,'Conducere CNSI');
  buildPageContent();
}
