// ============================================================
// pages/news.js
// ============================================================

function buildNews() {
  return `<div class="page on">
    <div class="sec-hdr">
      ${logoHTML(22)}<div class="sec-ttl">Știri & Rapoarte Operaționale</div><div class="sec-line"></div>
      ${CU.isAdmin?`<button class="btn btn-primary btn-sm" onclick="appState.aTab='addnews';appState.page='admin';buildPageContent()">+ Adaugă Știre</button>`:''}
    </div>
    ${db.news.length===0
      ?`<div class="card" style="text-align:center;padding:3rem;color:var(--text3)"><div style="font-size:40px;margin-bottom:12px">📰</div><div style="font-size:14px;font-weight:600">Nicio știre publicată.</div></div>`
      :db.news.slice().reverse().map(n=>buildNewsCard(n)).join('')}
  </div>`;
}

function buildNewsCard(n) {
  const catColor={'Operațional':'var(--blue2)','Alertă':'var(--danger)','Informare':'var(--success)','Clasificat':'#7C3AED'};
  let mediaHtml='';
  if(n.media&&n.media.length>0){
    mediaHtml=n.media.map(m=>{
      if(m.type.startsWith('image/'))
        return `<div style="width:100%;overflow:hidden;max-height:420px;background:#000;display:flex;align-items:center;justify-content:center"><img src="${m.data}" alt="${m.name}" style="width:100%;height:auto;max-height:420px;object-fit:contain;display:block"></div>`;
      if(m.type.startsWith('video/'))
        return `<video src="${m.data}" controls style="width:100%;max-height:420px;display:block;background:#000"></video>`;
      return `<div style="padding:0 1.25rem .5rem"><div class="file-item" onclick="openFileData('${m.data}','${m.name}')">
        <div class="file-icon-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
        <div class="file-det"><div class="file-nm">${m.name}</div><div class="file-mt">Click pentru a deschide</div></div>
      </div></div>`;
    }).join('');
  }
  return `<div class="news-card">
    ${mediaHtml}
    <div class="news-body">
      <div style="font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${catColor[n.category]||'var(--blue2)'};margin-bottom:6px">${n.category}</div>
      <div class="news-ttl">${n.title}</div>
      <div class="news-content">${(n.content||'').replace(/\n/g,'<br>')}</div>
      <div class="news-footer">
        <span>${n.author} · ${n.date}</span>
        ${CU.isAdmin?`<button class="btn btn-danger btn-xs" onclick="deleteNews('${n.id}');event.stopPropagation()">🗑 Șterge</button>`:''}
      </div>
    </div>
  </div>`;
}

async function deleteNews(nid) {
  if(!confirm('Șterge această știre?')) return;
  await dbDeleteNews(nid);
  buildPageContent();
}
