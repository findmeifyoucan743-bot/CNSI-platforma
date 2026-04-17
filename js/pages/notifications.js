// ============================================================
// pages/notifications.js
// ============================================================

function buildNotifications() {
  const myN = db.notifs.filter(n =>
    n.uid === CU.id || (CU.isAdmin && n.uid === 'ADMIN')
  ).sort((a, b) => new Date(b.time) - new Date(a.time));
  const unread = myN.filter(n => !n.read).length;

  return `<div class="page on">
    <div class="sec-hdr">
      ${logoHTML(22)}
      <div class="sec-ttl">Notificări</div>
      <div class="sec-line"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${unread > 0 ? `<button class="btn btn-secondary btn-sm" onclick="doMarkAllRead()">✓ Toate citite</button>` : ''}
        ${myN.length > 0 ? `<button class="btn btn-danger btn-sm" onclick="doClearAllNotif()">🗑 Șterge toate</button>` : ''}
      </div>
    </div>
    <div class="card" style="padding:0;overflow:hidden">
      ${myN.length === 0
        ? '<div style="padding:3rem;text-align:center;color:var(--text3);font-size:13px">Nicio notificare.</div>'
        : myN.map(n => buildNotifItem(n)).join('')
      }
    </div>
  </div>`;
}

function buildNotifItem(n) {
  return `<div class="notif-item ${n.read ? '' : 'unread'}" id="ni-${n.id}">
    <div class="ni-dot ${n.read ? 'read' : ''}"></div>
    <div class="ni-body">
      ${n.senderLabel ? `<div style="font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--blue3);margin-bottom:3px">${n.senderLabel}</div>` : ''}
      <div class="ni-txt">${n.text}</div>
      ${n.attachment ? `
        <div style="margin-top:7px">
          <div class="file-item" style="max-width:300px;padding:8px 12px"
            onclick="openFileData('${n.attachment.data}','${n.attachment.name}')">
            <div class="file-icon-wrap" style="width:28px;height:28px">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue2)" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div class="file-det"><div class="file-nm" style="font-size:11px">${n.attachment.name}</div></div>
          </div>
        </div>` : ''
      }
      <div class="ni-time">${n.time}</div>
    </div>
    <div style="display:flex;gap:6px;align-items:flex-start;flex-shrink:0">
      ${!n.read ? `<button class="btn btn-secondary btn-xs" onclick="doMarkOneRead('${n.id}')">✓ Citit</button>` : ''}
      <button class="btn btn-danger btn-xs" onclick="doDeleteNotif('${n.id}')">🗑</button>
    </div>
  </div>`;
}

async function doMarkOneRead(nid) {
  await dbMarkNotifRead(nid);
  buildPageContent();
}
async function doMarkAllRead() {
  await dbMarkAllRead(CU.isAdmin ? 'ADMIN' : CU.id);
  buildPageContent();
}
async function doDeleteNotif(nid) {
  await dbDeleteNotif(nid);
  buildPageContent();
}
async function doClearAllNotif() {
  if (!confirm('Ștergeți toate notificările?')) return;
  const uid = CU.isAdmin ? 'ADMIN' : CU.id;
  await dbClearNotifs(uid);
  buildPageContent();
}
