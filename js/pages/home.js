// ============================================================
// pages/home.js
// ============================================================

function buildHome() {
  const agents=dbGetAgents().length;
  const q=(appState.srch||'').toLowerCase();
  let results=[];
  if(q.length>0) results=dbGetAgents().filter(u=>u.name.toLowerCase().includes(q)||u.badge.toLowerCase().includes(q));

  return `<div class="page on">
    <div class="sec-hdr">${logoHTML(24)}<div class="sec-ttl">Tablou de Bord — CNSI</div><div class="sec-line"></div></div>
    <div class="stats-row">
      <div class="stat-c"><div class="stat-n">${agents}</div><div class="stat-l">Agenți</div></div>
      <div class="stat-c"><div class="stat-n">${db.cases.length}</div><div class="stat-l">Dosare</div></div>
      <div class="stat-c"><div class="stat-n">${db.examRequests.length}</div><div class="stat-l">Cereri Examen</div></div>
      <div class="stat-c"><div class="stat-n">${db.news.length}</div><div class="stat-l">Știri</div></div>
    </div>
    <div class="card">
      <div class="ch"><div class="ct">Căutare Agenți</div></div>
      <div class="search-wrap">
        <div class="search-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg></div>
        <input type="text" id="home-search" placeholder="Caută după nume sau badge number..."
          value="${appState.srch||''}"
          oninput="appState.srch=this.value;renderSearchResults()">
      </div>
      <div id="search-results-container">
        ${q.length>0 ? renderSearchResultsHTML(results) : '<div style="text-align:center;color:var(--text3);font-size:12px;padding:.75rem">Introduceți un termen de căutare.</div>'}
      </div>
    </div>
    <div class="card">
      <div class="ch"><div class="ct">Dosare Recente</div></div>
      ${db.cases.length===0?'<div style="color:var(--text3);font-size:13px">Nu există dosare.</div>':db.cases.slice(-4).reverse().map(c=>renderCaseFileBrief(c)).join('')}
    </div>
  </div>`;
}

function renderSearchResults() {
  const q=(appState.srch||'').toLowerCase();
  const results=q.length>0?dbGetAgents().filter(u=>u.name.toLowerCase().includes(q)||u.badge.toLowerCase().includes(q)):[];
  const el=document.getElementById('search-results-container');
  if(el) el.innerHTML=q.length>0?renderSearchResultsHTML(results):'<div style="text-align:center;color:var(--text3);font-size:12px;padding:.75rem">Introduceți un termen de căutare.</div>';
}

function renderSearchResultsHTML(results) {
  if(results.length===0) return '<div style="text-align:center;padding:1.5rem;color:var(--text3)">Niciun agent găsit.</div>';
  return results.map(u=>`
<div class="s-result" onclick="viewAgentProfile('${u.id}')">
  ${avatarHTML(u,40)}
  <div style="flex:1">
    <div style="font-size:13px;font-weight:700">${u.name}</div>
    <div style="font-size:11px;color:var(--text3);margin-top:2px">Badge: ${u.badge} · ${u.rank!==null?RANKS[u.rank]:'N/A'}</div>
  </div>
  ${u.rank!==null?rankSVG(u.rank,28):''}
  <div style="display:flex;align-items:center;gap:5px;margin-left:8px">
    ${statusDot(u.status)}<span style="font-size:10px;color:var(--text3)">${STATUS_LABELS[u.status||'offline']}</span>
  </div>
</div>`).join('');
}

function viewAgentProfile(uid) {
  appState.viewingAgent=uid;
  appState.page='view_agent';
  appState.pTab='over';
  buildPageContent();
}
