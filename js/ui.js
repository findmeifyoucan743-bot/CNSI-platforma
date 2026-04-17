// ============================================================
// ui.js — UI helpers
// ============================================================

// ── Logo using embedded image ────────────────────────────────
function logoHTML(size) {
  size = size||36;
  return `<img src="${CNSI_LOGO_B64}" style="width:${size}px;height:${size}px;object-fit:contain;flex-shrink:0" alt="CNSI Logo">`;
}

// ── Rank Insignia SVG ────────────────────────────────────────
function rankSVG(rank, size) {
  if (rank===null||rank===undefined) return '';
  size=size||48;
  const s=size, cx=s/2;
  const gold1='#C9A227',gold2='#FFE066',blueD='#0A1628',blueL='#1E4DB7';
  const uid='r'+rank+'_'+size+'_'+Math.random().toString(36).slice(2,6);
  const shOuter=`M${cx},${s*.04} L${s*.94},${s*.26} L${s*.94},${s*.54} Q${s*.94},${s*.9} ${cx},${s*.97} Q${s*.06},${s*.9} ${s*.06},${s*.54} L${s*.06},${s*.26} Z`;
  const shInner=`M${cx},${s*.11} L${s*.87},${s*.3} L${s*.87},${s*.55} Q${s*.87},${s*.87} ${cx},${s*.92} Q${s*.13},${s*.87} ${s*.13},${s*.55} L${s*.13},${s*.3} Z`;
  let deco='';
  const ST=`<defs><linearGradient id="sg_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${gold2}"/><stop offset="100%" stop-color="${gold1}"/></linearGradient></defs>`;
  function stripe(y,n){let o='';for(let i=0;i<n;i++){const h=s*.063,ry=y-i*s*.085;o+=`<rect x="${s*.2}" y="${ry}" width="${s*.6}" height="${h}" rx="${h/2}" fill="url(#sg_${uid})"/>`;}return ST+o;}
  function star(cx2,cy2,r){const pts=[];for(let i=0;i<5;i++){const a=(Math.PI*2*i/5)-Math.PI/2,ai=a+Math.PI/5;pts.push(`${(cx2+r*Math.cos(a)).toFixed(1)},${(cy2+r*Math.sin(a)).toFixed(1)}`);pts.push(`${(cx2+r*.42*Math.cos(ai)).toFixed(1)},${(cy2+r*.42*Math.sin(ai)).toFixed(1)}`);}return`<polygon points="${pts.join(' ')}" fill="${gold2}" stroke="${gold1}" stroke-width="0.8"/>`;}
  if(rank===0) deco=`<text x="${cx}" y="${s*.66}" text-anchor="middle" font-size="${s*.22}" font-family="Barlow Condensed,sans-serif" font-weight="700" fill="${gold2}" opacity=".5">—</text>`;
  else if(rank===1) deco=stripe(s*.65,1);
  else if(rank===2) deco=stripe(s*.58,2);
  else if(rank===3) deco=stripe(s*.51,3);
  else if(rank===4) deco=stripe(s*.7,1)+star(cx,s*.45,s*.16);
  else if(rank===5) deco=stripe(s*.72,2)+star(s*.34,s*.48,s*.14)+star(s*.66,s*.48,s*.14);
  else if(rank===6) deco=stripe(s*.75,2)+star(cx,s*.32,s*.15)+star(s*.32,s*.52,s*.13)+star(s*.68,s*.52,s*.13)+`<path d="M${s*.13},${s*.38} Q${s*.06},${s*.28} ${s*.13},${s*.2} Q${s*.22},${s*.14} ${s*.3},${s*.24}" stroke="${gold2}" stroke-width="${s*.04}" fill="none" stroke-linecap="round"/><path d="M${s*.87},${s*.38} Q${s*.94},${s*.28} ${s*.87},${s*.2} Q${s*.78},${s*.14} ${s*.7},${s*.24}" stroke="${gold2}" stroke-width="${s*.04}" fill="none" stroke-linecap="round"/>`;
  return `<svg class="rank-svg" width="${size}" height="${size}" viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;flex-shrink:0">
    <defs>
      <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${blueD}"/><stop offset="100%" stop-color="${blueL}"/></linearGradient>
      <linearGradient id="gd_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${gold2}"/><stop offset="100%" stop-color="${gold1}"/></linearGradient>
    </defs>
    <path d="${shOuter}" fill="url(#gd_${uid})"/>
    <path d="${shInner}" fill="url(#bg_${uid})"/>
    ${deco}
  </svg>`;
}

// ── Stars ────────────────────────────────────────────────────
function renderStars(val, skillName, userId, editable) {
  let h='<div class="stars">';
  for(let i=1;i<=10;i++){
    const f=i<=val;
    const click=editable?`onclick="adminSetSkill('${userId}','${skillName}',${i})" title="${i}/10" style="cursor:pointer"`:'style="cursor:default"';
    h+=`<span class="star-btn" ${click}><svg viewBox="0 0 20 20" width="16" height="16" fill="${f?'#F59E0B':'none'}" stroke="${f?'#F59E0B':'#CBD5E1'}" stroke-width="1.5"><polygon points="10,2 12.5,7.5 18.5,8.2 14,12.5 15.5,18.5 10,15.5 4.5,18.5 6,12.5 1.5,8.2 7.5,7.5"/></svg></span>`;
  }
  return h+'</div>';
}

// ── Avatar ───────────────────────────────────────────────────
function avatarHTML(u, size) {
  size=size||40;
  const ini=u.name.split(' ').map(x=>x[0]).join('').substring(0,2);
  if(u.avatar) return `<img src="${u.avatar}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;flex-shrink:0" alt="${u.name}">`;
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:var(--blue2);display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-size:${Math.round(size*.35)}px;font-weight:700;color:white;flex-shrink:0">${ini}</div>`;
}

function statusDot(status) {
  return `<div class="sdot ${status||'offline'}"></div>`;
}

function alertHTML(text,type) {
  const c={success:'s',danger:'d',info:'i'};
  return `<div class="alert alert-${c[type]||'i'}">${text}</div>`;
}

function openFileData(data,name) {
  const w=window.open('','_blank');
  if(w) w.document.write(`<html><head><title>${name}</title></head><body style="margin:0;background:#111"><iframe src="${data}" width="100%" height="100%" style="border:none;position:fixed;inset:0"></iframe></body></html>`);
}

// ── Case file brief ──────────────────────────────────────────
function renderCaseFileBrief(c) {
  const cc={'NECLASIFICAT':'#64748B','CONFIDENȚIAL':'#D97706','SECRET':'#DC2626','TOP SECRET':'#7C3AED'};
  return `<div class="file-item" onclick="appState.caseView='${c.id}';appState.page='case_detail';buildPageContent()">
    <div class="file-icon-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--blue2)" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
    <div class="file-det"><div class="file-nm">${c.title}</div><div class="file-mt">${fmtDate(c.date)} · <span style="color:${cc[c.classification]||'#64748B'};font-weight:700">${c.classification}</span> · ${c.status}</div></div>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
  </div>`;
}


// ============================================================
// QR Code generator — PNG via Canvas (scanabil de cameră)
// Folosește qrcode-generator (cdn.jsdelivr.net)
// Format: CNSI|ID:xxx|B:badge|N:nume|R:rank
// ============================================================

function buildQRPayload(u) {
  const rankLabel = (u.isAdmin || u.rank === null) ? 'Administrator' : RANKS[u.rank];
  // Format pipe-separated, fără caractere speciale problematice
  return 'CNSI|ID:' + u.id + '|B:' + u.badge + '|N:' + u.name + '|R:' + rankLabel;
}

function generateQRPNG(text) {
  // Generăm QR ca PNG pe canvas — format raster, clar la orice zoom
  // Dimensiune mare (400px) asigură claritate maximă la fotografiere
  const CELL_PX = 12;  // pixeli per modul QR — mai mare = mai scanabil
  const MARGIN  = 4;   // module de margine (standard QR = 4)

  if (typeof qrcode === 'undefined') {
    return _qrLoadingDataURI();
  }

  try {
    const qr = qrcode(0, 'M'); // type 0 = dimensiune auto; M = 15% error correction
    qr.addData(text);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const totalModules = moduleCount + MARGIN * 2;
    const canvasSize   = totalModules * CELL_PX;

    const canvas = document.createElement('canvas');
    canvas.width  = canvasSize;
    canvas.height = canvasSize;
    const ctx = canvas.getContext('2d');

    // Fundal alb
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    // Module negre
    ctx.fillStyle = '#000000';
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qr.isDark(row, col)) {
          const x = (col + MARGIN) * CELL_PX;
          const y = (row + MARGIN) * CELL_PX;
          ctx.fillRect(x, y, CELL_PX, CELL_PX);
        }
      }
    }

    // Returnează PNG — format raster, perfect pentru scanare cu camera
    return canvas.toDataURL('image/png');

  } catch (e) {
    console.error('QR generation failed:', e);
    return _qrLoadingDataURI();
  }
}

function _qrLoadingDataURI() {
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 200, 200);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Se încarcă QR...', 100, 105);
  return c.toDataURL();
}

// ============================================================
// Digital ID Card — cartelă de acces cu QR real
// ============================================================
function buildDigitalCard(u) {
  const rankLabel = (u.isAdmin || u.rank === null) ? 'Administrator' : RANKS[u.rank];
  const qrPayload = buildQRPayload(u);
  const qrSrc     = generateQRPNG(qrPayload);

  return `<div class="id-card" id="id-card-${u.id}">
    <div class="id-card-top">
      <img src="${CNSI_LOGO_B64}" class="id-card-logo" alt="CNSI">
      <div>
        <div class="id-card-org">CNSI</div>
        <div class="id-card-org-sub">Centrul Național pentru<br>Securitate și Informații</div>
      </div>
    </div>
    <div class="id-card-body">
      <div class="id-card-photo-wrap">
        ${u.avatar
          ? `<img src="${u.avatar}" class="id-card-photo" alt="${u.name}">`
          : `<div class="id-card-photo id-card-photo-placeholder">${u.name.split(' ').map(x=>x[0]).join('').substring(0,2)}</div>`
        }
      </div>
      <div class="id-card-info">
        <div class="id-card-name">${u.name}</div>
        <div class="id-card-role">${rankLabel}</div>
        <div class="id-card-field"><span>Badge:</span> ${u.badge}</div>
        <div class="id-card-field"><span>Email:</span> ${u.email}</div>
        <div class="id-card-field"><span>Din:</span> ${fmtDate(u.joinDate)}</div>
      </div>
    </div>
    <div class="id-card-qr-row">
      <div style="background:white;padding:6px;border-radius:8px;border:2px solid rgba(201,162,39,0.3);display:inline-block">
        <img src="${qrSrc}" class="id-card-qr" alt="QR Code"
          style="display:block;width:130px;height:130px;image-rendering:crisp-edges;image-rendering:pixelated">
      </div>
      <div class="id-card-qr-label">Scanați pentru validare accces</div>
    </div>
    <div class="id-card-footer">
      <div class="id-card-strips">
        <div class="id-strip"></div><div class="id-strip"></div><div class="id-strip"></div>
      </div>
    </div>
  </div>`;
}

// ── QR Scanner functions moved to js/qr_scanner.js ──────────
