// ============================================================
// pages/admin.js
// ============================================================
let _selAgents=[],_pendPdf=null,_pendNotifAtt=null,_newMedia=[];

function buildAdmin() {
  const tabs=[
    {key:'users',label:`Agenți (${dbGetAgents().length})`},
    {key:'cases',label:`Dosare (${db.cases.length})`},
    {key:'addnews',label:'Publică Știre'},
    {key:'send',label:'Trimite Notificări'},
    {key:'exams',label:`Examene (${db.examRequests.filter(r=>r.status==='În așteptare').length})`},
    {key:'notifs',label:'Notificări Admin'}
  ];
  return `<div class="page on">
    <div class="sec-hdr">${logoHTML(22)}<div class="sec-ttl">Panou Administrare</div><div class="sec-line"></div></div>
    <div class="tabs">${tabs.map(t=>`<div class="tab ${appState.aTab===t.key?'active':''}" onclick="appState.aTab='${t.key}';buildPageContent()">${t.label}</div>`).join('')}</div>
    ${appState.aTab==='users'?buildAdminUsers():appState.aTab==='cases'?buildAdminCases():appState.aTab==='addnews'?buildAdminAddNews():appState.aTab==='send'?buildAdminSendNotif():appState.aTab==='exams'?buildAdminExams():buildAdminNotifs()}
  </div>`;
}

// ── Users ─────────────────────────────────────────────────────
function buildAdminUsers() {
  const users=dbGetAgents();
  return `<div class="card" style="padding:0;overflow:hidden">
    <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border)"><div class="ct">Toți Agenții Înregistrați</div></div>
    <div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table>
      <thead><tr><th>Agent</th><th>Badge</th><th>Status</th><th>Rang</th><th>Schimbă Rang</th><th>Înregistrat</th><th>Acțiuni</th></tr></thead>
      <tbody>${users.length===0?'<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:2rem">Niciun agent.</td></tr>':users.map(u=>buildUserRow(u)).join('')}</tbody>
    </table></div>
  </div>`;
}

function buildUserRow(u) {
  return `<tr>
    <td><div style="display:flex;align-items:center;gap:8px">${avatarHTML(u,30)}<span style="font-weight:700;cursor:pointer;color:var(--blue2)" onclick="viewAgentProfile('${u.id}')">${u.name}</span></div></td>
    <td><span style="font-family:monospace;font-size:11px;background:var(--lighter);padding:2px 7px;border-radius:4px;font-weight:700">${u.badge}</span></td>
    <td><div style="display:flex;align-items:center;gap:5px">${statusDot(u.status)}<span style="font-size:11px">${STATUS_LABELS[u.status||'offline']}</span></div></td>
    <td><div style="display:flex;align-items:center;gap:6px">${rankSVG(u.rank,26)}<span style="font-size:11px;font-weight:600">${u.rank!==null?RANKS[u.rank]:'—'}</span></div></td>
    <td>
      <select style="font-size:11px;padding:4px 8px;width:auto;border-radius:5px;border:1.5px solid var(--border)" onchange="adminChangeRank('${u.id}',this.value)">
        <option value="">— fără rang —</option>
        ${RANKS.map((r,i)=>`<option value="${i}" ${u.rank===i?'selected':''}>${r}</option>`).join('')}
      </select>
    </td>
    <td style="color:var(--text3)">${fmtDate(u.joinDate)}</td>
    <td><button class="btn btn-danger btn-xs" onclick="adminDeleteUser('${u.id}')">🗑 Șterge</button></td>
  </tr>`;
}

async function adminChangeRank(uid, rankVal) {
  const u=dbGetUser(uid); if(!u) return;
  const oldRank=u.rank;
  u.rank = rankVal===''?null:parseInt(rankVal);
  await dbSaveUser(u);
  if(u.rank!==null && u.rank!==oldRank) {
    const newRankLabel=RANKS[u.rank];
    const oldRankLabel=oldRank!==null?RANKS[oldRank]:'—';
    dbAddNotif(uid,`🏅 Rangul tău a fost actualizat: "${oldRankLabel}" → "${newRankLabel}"`,null,'Conducere CNSI');
    // Auto-post felicitare știre
    const rankIcon=rankSVGDataURL(u.rank);
    const newsItem={
      id:'nws_'+Date.now(),
      title:`Felicitări — ${u.name} a fost avansat/ă în rang!`,
      category:'Operațional',
      content:`Conducerea CNSI anunță cu mândrie că ${u.name} (Badge: ${u.badge}) a fost ${oldRank===null?'învestit/ă în funcția de':'avansat/ă din rangul "'+oldRankLabel+'" la rangul'} "${newRankLabel}".\n\nFelicitări și mult succes în noua funcție!`,
      media:[{name:`Insigna_${newRankLabel}.svg`,type:'image/svg+xml',data:rankIcon}],
      author:'Conducere CNSI',
      date:new Date().toLocaleDateString('ro-RO')
    };
    db.news.push(newsItem);
    const allIds=dbGetAgents().map(x=>x.id).filter(id=>id!==uid);
    if(allIds.length>0) dbAddNotif(allIds,`📣 ${u.name} a fost avansat/ă la rangul "${newRankLabel}"!`,null,'Conducere CNSI');
    await dbSaveNews(newsItem);
  }
  buildPageContent();
}

// Generate a data URL for rank insignia (SVG string → blob URL)
function rankSVGDataURL(rank) {
  const s=200,cx=s/2;
  const gold1='#C9A227',gold2='#FFE066',blueD='#0A1628',blueL='#1E4DB7';
  const shOuter=`M${cx},${s*.04} L${s*.94},${s*.26} L${s*.94},${s*.54} Q${s*.94},${s*.9} ${cx},${s*.97} Q${s*.06},${s*.9} ${s*.06},${s*.54} L${s*.06},${s*.26} Z`;
  const shInner=`M${cx},${s*.11} L${s*.87},${s*.3} L${s*.87},${s*.55} Q${s*.87},${s*.87} ${cx},${s*.92} Q${s*.13},${s*.87} ${s*.13},${s*.55} L${s*.13},${s*.3} Z`;
  function stripe(y,n){let o='';for(let i=0;i<n;i++){const h=s*.063,ry=y-i*s*.085;o+=`<rect x="${s*.2}" y="${ry}" width="${s*.6}" height="${h}" rx="${h/2}" fill="url(#sg)"/>`;}return o;}
  function star(cx2,cy2,r){const pts=[];for(let i=0;i<5;i++){const a=(Math.PI*2*i/5)-Math.PI/2,ai=a+Math.PI/5;pts.push(`${(cx2+r*Math.cos(a)).toFixed(1)},${(cy2+r*Math.sin(a)).toFixed(1)}`);pts.push(`${(cx2+r*.42*Math.cos(ai)).toFixed(1)},${(cy2+r*.42*Math.sin(ai)).toFixed(1)}`);}return`<polygon points="${pts.join(' ')}" fill="${gold2}" stroke="${gold1}" stroke-width="1.5"/>`;}
  let deco='';
  if(rank===0) deco=`<text x="${cx}" y="${s*.66}" text-anchor="middle" font-size="${s*.22}" fill="${gold2}" opacity=".5">—</text>`;
  else if(rank===1) deco=stripe(s*.65,1);
  else if(rank===2) deco=stripe(s*.58,2);
  else if(rank===3) deco=stripe(s*.51,3);
  else if(rank===4) deco=stripe(s*.7,1)+star(cx,s*.45,s*.16);
  else if(rank===5) deco=stripe(s*.72,2)+star(s*.34,s*.48,s*.14)+star(s*.66,s*.48,s*.14);
  else if(rank===6) deco=stripe(s*.75,2)+star(cx,s*.32,s*.15)+star(s*.32,s*.52,s*.13)+star(s*.68,s*.52,s*.13);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${blueD}"/><stop offset="100%" stop-color="${blueL}"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${gold2}"/><stop offset="100%" stop-color="${gold1}"/></linearGradient><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${gold2}"/><stop offset="100%" stop-color="${gold1}"/></linearGradient></defs><path d="${shOuter}" fill="url(#gd)"/><path d="${shInner}" fill="url(#bg)"/>${deco}</svg>`;
  return 'data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));
}

async function adminDeleteUser(uid) {
  const u=dbGetUser(uid); if(!u) return;
  if(!confirm(`Ștergi contul lui ${u.name}? Acțiune ireversibilă.`)) return;
  await dbDeleteUser(uid);
  buildPageContent();
}

// ── Cases ─────────────────────────────────────────────────────
function buildAdminCases() {
  return `<div>
    <div class="card">
      <div class="ch"><div class="ct">Adaugă Dosar Nou</div></div>
      <div class="row2">
        <div class="fg"><label>Titlu *</label><input type="text" id="c-title" placeholder="Operațiunea Aurora"></div>
        <div class="fg"><label>Clasificare</label><select id="c-cls"><option>NECLASIFICAT</option><option>CONFIDENȚIAL</option><option>SECRET</option><option>TOP SECRET</option></select></div>
      </div>
      <div class="row2">
        <div class="fg"><label>Status</label><select id="c-status"><option>Activ</option><option>Suspendat</option><option>Închis</option></select></div>
        <div class="fg"><label>Data</label><input type="date" id="c-date" value="${todayISO()}"></div>
      </div>
      <div class="fg"><label>Descriere</label><textarea id="c-desc" placeholder="Detalii..."></textarea></div>
      <div class="fg">
        <label>Document PDF</label>
        <div class="pdf-drop" onclick="document.getElementById('c-pdf').click()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" stroke-width="1.5" style="margin-bottom:8px"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <div style="font-size:13px;font-weight:600;color:var(--text2)">Click pentru a alege PDF</div>
          <div id="c-pdf-name" style="font-size:12px;color:var(--blue3);margin-top:4px;font-weight:600"></div>
        </div>
        <input type="file" id="c-pdf" accept="application/pdf" onchange="onCasePdfSelect(this)">
      </div>
      <div class="fg">
        <label>Agenți Asignați</label>
        <div id="ag-tags" class="tag-wrap" onclick="toggleAgentPicker(event)"><span style="color:var(--text3);font-size:11px">Click pentru a adăuga agenți...</span></div>
        <div id="ag-picker" style="display:none;border:1px solid var(--border);border-radius:7px;padding:8px;margin-top:4px;max-height:150px;overflow-y:auto;background:white;box-shadow:0 4px 12px rgba(0,0,0,.08)">
          ${dbGetAgents().map(u=>`<div style="padding:6px 8px;cursor:pointer;border-radius:5px;font-size:12px;display:flex;align-items:center;gap:8px;transition:background .15s" onmouseover="this.style.background='var(--lighter)'" onmouseout="this.style.background=''" onclick="toggleAgent('${u.id}','${u.name.replace(/'/g,"\\'")}',event)"><span id="chk-${u.id}" style="font-size:14px">☐</span>${u.name} <span style="color:var(--text3);font-size:10px">${u.badge}</span></div>`).join('')}
        </div>
      </div>
      <div id="c-msg"></div>
      <button class="btn btn-primary btn-sm" onclick="submitCase()">Adaugă Dosar</button>
    </div>
    <div class="card" style="padding:0;overflow:hidden">
      <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border)"><div class="ct">Dosare Existente</div></div>
      ${db.cases.length===0?'<div style="padding:2rem;text-align:center;color:var(--text3);font-size:12px">Niciun dosar.</div>':db.cases.map(c=>`
<div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:1rem">
  <div><div style="font-size:13px;font-weight:700">${c.title}</div><div style="font-size:11px;color:var(--text3)">${fmtDate(c.date)} · ${c.classification} · ${c.status}</div></div>
  <div style="display:flex;gap:6px;flex-shrink:0">
    <button class="btn btn-secondary btn-xs" onclick="appState.caseView='${c.id}';appState.page='case_detail';buildPageContent()">Vizualizare</button>
    <button class="btn btn-danger btn-xs" onclick="adminDeleteCase('${c.id}')">🗑 Șterge</button>
  </div>
</div>`).join('')}
    </div>
  </div>`;
}

function onCasePdfSelect(inp){const f=inp.files[0];if(!f)return;const l=document.getElementById('c-pdf-name');if(l)l.textContent='📄 '+f.name;const r=new FileReader();r.onload=e=>{_pendPdf={name:f.name,data:e.target.result};};r.readAsDataURL(f);}
function toggleAgentPicker(e){e.stopPropagation();const p=document.getElementById('ag-picker');if(p)p.style.display=p.style.display==='none'?'block':'none';}
document.addEventListener('click',()=>{const p=document.getElementById('ag-picker');if(p)p.style.display='none';});
function toggleAgent(uid,name,e){e.stopPropagation();const idx=_selAgents.findIndex(a=>a.id===uid);const chk=document.getElementById('chk-'+uid);if(idx>=0){_selAgents.splice(idx,1);if(chk)chk.textContent='☐';}else{_selAgents.push({id:uid,name});if(chk)chk.textContent='☑';}refreshAgentTags();}
function removeAgent(uid,e){e.stopPropagation();_selAgents=_selAgents.filter(a=>a.id!==uid);const chk=document.getElementById('chk-'+uid);if(chk)chk.textContent='☐';refreshAgentTags();}
function refreshAgentTags(){const w=document.getElementById('ag-tags');if(!w)return;w.innerHTML=_selAgents.map(a=>`<span class="tag">${a.name}<span class="tag-x" onclick="removeAgent('${a.id}',event)">×</span></span>`).join('')+`<span style="color:var(--text3);font-size:11px;padding:2px 4px">Adaugă...</span>`;}
async function submitCase(){const title=(document.getElementById('c-title').value||'').trim();const m=document.getElementById('c-msg');if(!title){m.innerHTML=alertHTML('Introduceți titlul.','danger');return;}const nc={id:'caz_'+Date.now(),title,classification:document.getElementById('c-cls').value,status:document.getElementById('c-status').value,date:document.getElementById('c-date').value,description:(document.getElementById('c-desc').value||'').trim(),agentIds:_selAgents.map(a=>a.id),pdfName:_pendPdf?_pendPdf.name:null,pdfData:_pendPdf?_pendPdf.data:null};db.cases.push(nc);_selAgents.forEach(a=>dbAddNotif(a.id,`📁 Ai fost asignat la dosarul: "${title}"`,null,'Conducere CNSI'));_selAgents=[];_pendPdf=null;dbSaveCase(nc);m.innerHTML=alertHTML('✅ Dosar adăugat.','success');setTimeout(()=>buildPageContent(),1500);}
async function adminDeleteCase(cid){if(!confirm('Ștergi dosarul?'))return;await dbDeleteCase(cid);buildPageContent();}

// ── Add News ──────────────────────────────────────────────────
function buildAdminAddNews() {
  return `<div class="card">
    <div class="ch"><div class="ct">Publică Știre</div></div>
    <div class="row2">
      <div class="fg"><label>Titlu *</label><input type="text" id="n-title" placeholder="Titlul știrii..."></div>
      <div class="fg"><label>Categorie</label><select id="n-cat">${NEWS_CATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
    </div>
    <div class="fg"><label>Conținut</label><textarea id="n-content" style="min-height:140px" placeholder="Corpul știrii..."></textarea></div>
    <div class="fg">
      <label>Media & Fișiere</label>
      <div class="pdf-drop" onclick="document.getElementById('n-media').click()">
        <div style="font-size:13px;font-weight:600;color:var(--text2)">📎 Click pentru a adăuga fișiere</div>
        <div style="font-size:11px;color:var(--text3);margin-top:4px">Imagini, video, PDF</div>
      </div>
      <input type="file" id="n-media" multiple accept="image/*,video/*,application/pdf" onchange="onNewsMedia(this)">
      <div id="n-media-list" style="margin-top:8px"></div>
    </div>
    <div id="n-msg"></div>
    <button class="btn btn-primary btn-sm" onclick="publishNews()">Publică Știrea</button>
  </div>`;
}
function onNewsMedia(inp){Array.from(inp.files).forEach(f=>{const r=new FileReader();r.onload=e=>{_newMedia.push({name:f.name,type:f.type,data:e.target.result});refreshNewsMediaList();};r.readAsDataURL(f);});}
function refreshNewsMediaList(){const el=document.getElementById('n-media-list');if(!el)return;el.innerHTML=_newMedia.map((m,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:var(--lighter);border-radius:6px;margin-bottom:4px;font-size:12px"><span>${m.type.startsWith('image/')?'🖼':m.type.startsWith('video/')?'🎬':'📄'}</span><span style="flex:1;font-weight:600">${m.name}</span><span style="cursor:pointer;color:var(--danger);font-size:16px" onclick="_newMedia.splice(${i},1);refreshNewsMediaList()">×</span></div>`).join('');}
function publishNews(){const title=(document.getElementById('n-title').value||'').trim();const m=document.getElementById('n-msg');if(!title){m.innerHTML=alertHTML('Introduceți titlul.','danger');return;}const news={id:'nws_'+Date.now(),title,category:document.getElementById('n-cat').value,content:(document.getElementById('n-content').value||'').trim(),media:[..._newMedia],author:CU.name,date:new Date().toLocaleDateString('ro-RO')};db.news.push(news);_newMedia=[];const ids=dbGetAgents().map(u=>u.id);if(ids.length>0) dbAddNotif(ids,`📰 Știre nouă: "${title}"`,null,'Redacție CNSI');dbSaveNews(news);m.innerHTML=alertHTML('✅ Publicată.','success');setTimeout(()=>{appState.page='news';buildPageContent();},1200);}

// ── Send Notif ────────────────────────────────────────────────
function buildAdminSendNotif() {
  const agents=dbGetAgents();
  return `<div class="card">
    <div class="ch"><div class="ct">Trimite Notificare</div></div>
    <div class="fg"><label>Afișat ca (expeditor)</label><input type="text" id="notif-sender" value="Conducere CNSI" placeholder="ex: Departament Operațional"></div>
    <div class="fg">
      <label>Destinatari</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:.5rem">
        <button class="btn btn-secondary btn-sm" onclick="selAllN()">Selectează Toți</button>
        <button class="btn btn-secondary btn-sm" onclick="deselAllN()">Deselectează</button>
      </div>
      <div style="max-height:180px;overflow-y:auto;border:1.5px solid var(--border);border-radius:7px;padding:8px">
        ${agents.map(u=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 8px;cursor:pointer;border-radius:5px;transition:background .15s;text-transform:none;letter-spacing:0;font-size:12px;font-weight:500;color:var(--text)" onmouseover="this.style.background='var(--lighter)'" onmouseout="this.style.background=''"><input type="checkbox" id="nr-${u.id}" style="width:auto"> ${u.name} <span style="color:var(--text3);font-size:10px">${u.badge}</span></label>`).join('')}
      </div>
    </div>
    <div class="fg"><label>Mesaj *</label><textarea id="notif-msg" style="min-height:100px" placeholder="Mesajul notificării..."></textarea></div>
    <div class="fg">
      <label>Fișier Atașat</label>
      <div class="pdf-drop" onclick="document.getElementById('notif-att').click()" style="padding:1rem">
        <div style="font-size:12px;color:var(--text3)">📎 Click pentru a atașa</div>
        <div id="notif-att-name" style="font-size:11px;color:var(--blue3);margin-top:4px;font-weight:600"></div>
      </div>
      <input type="file" id="notif-att" onchange="onNotifAttach(this)">
    </div>
    <div id="send-msg"></div>
    <button class="btn btn-primary btn-sm" onclick="sendAdminNotif()">Trimite</button>
  </div>`;
}
function onNotifAttach(inp){const f=inp.files[0];if(!f)return;const l=document.getElementById('notif-att-name');if(l)l.textContent='📎 '+f.name;const r=new FileReader();r.onload=e=>{_pendNotifAtt={name:f.name,data:e.target.result};};r.readAsDataURL(f);}
function selAllN(){dbGetAgents().forEach(u=>{const c=document.getElementById('nr-'+u.id);if(c)c.checked=true;});}
function deselAllN(){dbGetAgents().forEach(u=>{const c=document.getElementById('nr-'+u.id);if(c)c.checked=false;});}
function sendAdminNotif(){const msg=(document.getElementById('notif-msg').value||'').trim();const sender=(document.getElementById('notif-sender').value||'Conducere CNSI').trim();const m=document.getElementById('send-msg');if(!msg){m.innerHTML=alertHTML('Scrieți un mesaj.','danger');return;}const recips=dbGetAgents().filter(u=>{const c=document.getElementById('nr-'+u.id);return c&&c.checked;});if(recips.length===0){m.innerHTML=alertHTML('Selectați cel puțin un destinatar.','danger');return;}dbAddNotif(recips.map(u=>u.id),msg,_pendNotifAtt,sender);_pendNotifAtt=null;m.innerHTML=alertHTML(`✅ Trimisă la ${recips.length} agent(i).`,'success');setTimeout(()=>buildPageContent(),1500);}

// ── Exams ─────────────────────────────────────────────────────
function buildAdminExams() {
  const all=db.examRequests;
  return `<div class="card"><div class="ch"><div class="ct">Cereri Examinare</div><span style="font-size:11px;color:var(--text3)">${all.filter(r=>r.status==='În așteptare').length} în așteptare</span></div>
    ${all.length===0?'<div style="color:var(--text3);font-size:12px">Nicio cerere.</div>':all.slice().reverse().map(r=>buildAdminExamCard(r)).join('')}
  </div>`;
}

// ── Admin Notifs ──────────────────────────────────────────────
function buildAdminNotifs() {
  const notifs=db.notifs.filter(n=>n.uid==='ADMIN');
  return `<div class="card" style="padding:0;overflow:hidden">
    <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
      <div class="ct">Notificări Sistem</div>
      ${notifs.length>0?`<button class="btn btn-danger btn-sm" onclick="clearAdminNotifs()">🗑 Șterge toate</button>`:''}
    </div>
    ${notifs.length===0?'<div style="padding:3rem;text-align:center;color:var(--text3)">Nicio notificare.</div>':notifs.map(n=>`
<div class="notif-item">
  <div class="ni-dot"></div>
  <div class="ni-body"><div class="ni-txt">${n.text}</div><div class="ni-time">${n.time}</div></div>
  <button class="btn btn-danger btn-xs" onclick="doDeleteNotif('${n.id}')">🗑</button>
</div>`).join('')}
  </div>`;
}
async function clearAdminNotifs(){if(!confirm('Ștergi toate notificările admin?'))return;await dbClearNotifs('ADMIN');buildPageContent();}
