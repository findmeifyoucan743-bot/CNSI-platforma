// ============================================================
// qr_scanner.js — Scanner QR cu cameră reală
// Stack: WebRTC nativ + jsQR (cdn.jsdelivr.net)
// Compatibil: localhost, GitHub Pages, orice HTTPS
// ============================================================

let _videoStream  = null;
let _scanRaf      = null;   // requestAnimationFrame handle
let _scanPaused   = false;
let _scanning     = false;

// ── Deschide modalul ─────────────────────────────────────────
function openQRScanner() {
  if (!canUserScanQR(CU)) return;
  const modal = document.getElementById('qr-scanner-modal');
  if (!modal) return;
  _scanPaused = false;
  document.getElementById('qr-scan-result').innerHTML = '';
  modal.style.display = 'flex';
  requestAnimationFrame(() => startCamera());
}

// ── Închide ───────────────────────────────────────────────────
function closeQRScanner() {
  stopCamera();
  const modal = document.getElementById('qr-scanner-modal');
  if (modal) modal.style.display = 'none';
  document.getElementById('qr-scan-result').innerHTML = '';
}

// ── Pornește camera ───────────────────────────────────────────
async function startCamera() {
  const video    = document.getElementById('qr-video');
  const statusEl = document.getElementById('qr-status-msg');

  if (!video) return;

  if (statusEl) { statusEl.textContent = 'Se solicită acces la cameră...'; statusEl.style.display = 'block'; }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showCameraError('Browserul nu suportă camera.', 'Folosiți Chrome, Firefox, Edge sau Safari modern.');
    return;
  }
  if (!window.isSecureContext) {
    showCameraError('Necesită HTTPS.', 'Site-ul trebuie să ruleze pe <strong>localhost</strong> sau <strong>HTTPS</strong> (GitHub Pages funcționează).');
    return;
  }

  stopCamera(); // curăță orice stream anterior

  // Încearcă mai întâi camera din spate (mobil), apoi orice cameră
  let stream = null;
  const attempts = [
    { video: { facingMode: { exact: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
    { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } },
    { video: { width: { ideal: 1280 }, height: { ideal: 720 } } },
    { video: true }
  ];

  for (const constraints of attempts) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ ...constraints, audio: false });
      break;
    } catch (e) {
      if (e.name === 'NotAllowedError') {
        showCameraError('🔒 Acces la cameră refuzat',
          `<strong>Chrome/Edge:</strong> click pe 🔒 din bara de adresă → Cameră → Permitere<br>
           <strong>Firefox:</strong> click pe 🔒 → Cameră → Permite întotdeauna<br>
           <strong>iOS Safari:</strong> Setări → Safari → Cameră → Permite<br><br>
           <a href="javascript:startCamera()" style="color:#93C5FD;font-weight:700">↺ Reîncearcă după ce acorzi permisiunea</a>`);
        return;
      }
      // Dacă a eșuat cu constraints stricte, încearcă varianta mai permisivă
    }
  }

  if (!stream) {
    showCameraError('📷 Nicio cameră disponibilă', 'Nu s-a putut accesa camera. Verificați că nu este folosită de altă aplicație.');
    return;
  }

  _videoStream = stream;
  video.srcObject = stream;
  video.setAttribute('playsinline', true);
  video.muted = true;

  try {
    await video.play();
  } catch (e) {
    // Unele browsere pornesc automat, ignorăm eroarea
  }

  if (statusEl) statusEl.style.display = 'none';

  // Așteptăm ca video să aibă dimensiuni, apoi pornim scanarea
  waitForVideoReady(video);
}

function waitForVideoReady(video) {
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    startScanLoop(video);
  } else {
    video.addEventListener('loadedmetadata', () => startScanLoop(video), { once: true });
    // Fallback dacă evenimentul nu se declanșează
    setTimeout(() => {
      if (!_scanning && _videoStream) startScanLoop(video);
    }, 1000);
  }
}

// ── Bucla de scanare optimizată ───────────────────────────────
function startScanLoop(video) {
  if (_scanning) return;
  _scanning = true;

  const canvas = document.getElementById('qr-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true, alpha: false });

  // Scanare la 25 FPS via rAF pentru performanță maximă
  let lastScan = 0;
  const SCAN_INTERVAL_MS = 40; // ~25 FPS

  function scanFrame(timestamp) {
    if (!_scanning) return;
    _scanRaf = requestAnimationFrame(scanFrame);

    if (_scanPaused) return;
    if (timestamp - lastScan < SCAN_INTERVAL_MS) return;
    lastScan = timestamp;

    if (video.readyState < 2 || !video.videoWidth) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    // ── Tentativa 1: frame complet ───────────────────────────
    canvas.width  = vw;
    canvas.height = vh;
    ctx.drawImage(video, 0, 0, vw, vh);

    let result = tryDecode(ctx, vw, vh);
    if (result) { onDetected(result, ctx); return; }

    // ── Tentativa 2: zona centrală (crop 60%) ────────────────
    const cropW = Math.floor(vw * 0.6);
    const cropH = Math.floor(vh * 0.6);
    const cropX = Math.floor((vw - cropW) / 2);
    const cropY = Math.floor((vh - cropH) / 2);
    canvas.width  = cropW;
    canvas.height = cropH;
    ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    result = tryDecode(ctx, cropW, cropH);
    if (result) { onDetected(result, ctx); return; }

    // ── Tentativa 3: frame redimensionat 512px pentru jsQR ───
    const scaled = 512;
    canvas.width  = scaled;
    canvas.height = Math.floor(vh * (scaled / vw));
    ctx.drawImage(video, 0, 0, scaled, canvas.height);
    result = tryDecode(ctx, scaled, canvas.height);
    if (result) { onDetected(result, ctx); return; }

    // ── Tentativa 4: contrast crescut ────────────────────────
    canvas.width  = vw;
    canvas.height = vh;
    ctx.drawImage(video, 0, 0, vw, vh);
    applyContrast(ctx, vw, vh);
    result = tryDecode(ctx, vw, vh);
    if (result) { onDetected(result, ctx); }
  }

  _scanRaf = requestAnimationFrame(scanFrame);
}

// Încearcă decodarea cu toate modurile de inversare
function tryDecode(ctx, w, h) {
  if (typeof jsQR === 'undefined') return null;
  let data;
  try { data = ctx.getImageData(0, 0, w, h); } catch(e) { return null; }

  // Încearcă normal și inversat
  return jsQR(data.data, data.width, data.height, { inversionAttempts: 'attemptBoth' });
}

// Aplică contrast ridicat (ajută la QR-uri printate sau pe ecran)
function applyContrast(ctx, w, h) {
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  const factor = 2.5; // factor de contrast
  const intercept = 128 * (1 - factor);
  for (let i = 0; i < d.length; i += 4) {
    d[i]   = Math.max(0, Math.min(255, d[i]   * factor + intercept)); // R
    d[i+1] = Math.max(0, Math.min(255, d[i+1] * factor + intercept)); // G
    d[i+2] = Math.max(0, Math.min(255, d[i+2] * factor + intercept)); // B
  }
  ctx.putImageData(imageData, 0, 0);
}

function onDetected(result, ctx) {
  _scanPaused = true;
  _scanning   = false;
  if (_scanRaf) { cancelAnimationFrame(_scanRaf); _scanRaf = null; }
  processQRResult(result.data);
}

// ── Oprește camera ────────────────────────────────────────────
function stopCamera() {
  _scanning = false;
  if (_scanRaf) { cancelAnimationFrame(_scanRaf); _scanRaf = null; }
  if (_videoStream) {
    _videoStream.getTracks().forEach(t => t.stop());
    _videoStream = null;
  }
  const video = document.getElementById('qr-video');
  if (video) { video.srcObject = null; }
}

// ── Reia scanarea ─────────────────────────────────────────────
function resumeQRScan() {
  document.getElementById('qr-scan-result').innerHTML = '';
  _scanPaused = false;
  if (!_videoStream) {
    startCamera();
  } else {
    const video = document.getElementById('qr-video');
    if (video && video.videoWidth > 0) {
      _scanning = false;
      startScanLoop(video);
    } else {
      startCamera();
    }
  }
}

// ── Afișează eroare cameră ────────────────────────────────────
function showCameraError(title, body) {
  const container = document.getElementById('qr-camera-container');
  if (!container) return;
  // Păstrează video element, adaugă overlay de eroare
  const existing = container.querySelector('#qr-error-overlay');
  if (existing) existing.remove();
  const div = document.createElement('div');
  div.id = 'qr-error-overlay';
  div.style.cssText = 'position:absolute;inset:0;background:rgba(7,13,25,0.92);display:flex;align-items:center;justify-content:center;padding:1.5rem;z-index:10';
  div.innerHTML = `<div style="text-align:center;max-width:340px">
    <div style="font-size:14px;font-weight:700;color:#FCA5A5;margin-bottom:10px">${title}</div>
    <div style="font-size:11px;color:rgba(255,255,255,0.6);line-height:1.8">${body}</div>
  </div>`;
  container.appendChild(div);
}

// ── Parsează payload CNSI ─────────────────────────────────────
// Format: CNSI|ID:abc123|B:A1234|N:Nume Prenume|R:Agent Operativ
function parseQRPayload(text) {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith('CNSI|')) return null;
  try {
    const result = {};
    trimmed.split('|').slice(1).forEach(part => {
      const colon = part.indexOf(':');
      if (colon > 0) result[part.substring(0, colon)] = part.substring(colon + 1);
    });
    return (result.ID && result.B) ? result : null;
  } catch (e) { return null; }
}

// ── Procesează și validează QR ────────────────────────────────
function processQRResult(decodedText) {
  const resultEl = document.getElementById('qr-scan-result');
  if (!resultEl) return;

  const parsed = parseQRPayload(decodedText);
  const user   = parsed ? db.users.find(u => u.id === parsed.ID && u.badge === parsed.B) : null;

  if (user) {
    const rankLabel = (user.isAdmin || user.rank === null) ? 'Administrator' : RANKS[user.rank];
    const statusCol = { activ:'#15803D', misiune:'#D97706', offline:'#64748B' }[user.status||'offline'];
    resultEl.innerHTML = `
      <div class="qr-result-valid">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
          <div style="font-size:40px;line-height:1">✅</div>
          <div>
            <div class="qr-access-label" style="color:#166534">ACCES PERMIS</div>
            <div style="font-size:11px;color:#15803D;margin-top:2px">Identitate verificată · ${new Date().toLocaleTimeString('ro-RO')}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;background:rgba(255,255,255,0.75);border-radius:9px;padding:10px 12px">
          ${avatarHTML(user, 54)}
          <div style="flex:1">
            <div style="font-size:15px;font-weight:700;color:var(--navy)">${user.name}</div>
            <div style="font-size:12px;font-weight:600;color:var(--blue2);margin-top:2px">${rankLabel}</div>
            <div style="font-size:11px;color:var(--text3);margin-top:3px">Badge: <strong>${user.badge}</strong></div>
            <div style="display:flex;align-items:center;gap:5px;margin-top:5px">
              <div class="sdot ${user.status||'offline'}"></div>
              <span style="font-size:11px;color:${statusCol};font-weight:600">${STATUS_LABELS[user.status||'offline']}</span>
            </div>
          </div>
          ${user.rank !== null ? rankSVG(user.rank, 32) : ''}
        </div>
        <button class="btn btn-secondary btn-sm btn-full" style="margin-top:12px" onclick="resumeQRScan()">🔄 Scanează Alt Cod</button>
      </div>`;
  } else {
    resultEl.innerHTML = `
      <div class="qr-result-invalid">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <div style="font-size:40px;line-height:1">❌</div>
          <div>
            <div class="qr-access-label" style="color:#991B1B">ACCES INTERZIS</div>
            <div style="font-size:11px;color:#b91c1c;margin-top:2px">Cod QR invalid sau nerecunoscut în sistem</div>
          </div>
        </div>
        <div style="font-size:10px;color:#7F1D1D;background:rgba(255,255,255,0.6);border-radius:6px;padding:8px;word-break:break-all;font-family:monospace;max-height:48px;overflow:hidden">${decodedText.substring(0,100)}</div>
        <button class="btn btn-secondary btn-sm btn-full" style="margin-top:12px" onclick="resumeQRScan()">🔄 Scanează Alt Cod</button>
      </div>`;
  }
}
