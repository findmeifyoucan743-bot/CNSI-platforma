// ============================================================
// pages/exams.js
// ============================================================

function buildExams() {
  if (CU.isAdmin) return buildAdminExamViewFull();
  const myReqs  = db.examRequests.filter(r => r.userId === CU.id);
  const nextRank = CU.rank + 1;
  const canApply = CU.rank !== null && nextRank < RANKS.length && !NO_EXAM_RANKS.includes(nextRank);
  const cooldown = dbCanSubmitExam(CU.id);

  return `<div class="page on">
    <div class="sec-hdr">${logoHTML(22)}<div class="sec-ttl">Examinare & Promovare</div><div class="sec-line"></div></div>

    <div class="card">
      <div class="ch"><div class="ct">Rangul Tău Actual</div></div>
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        ${CU.rank !== null ? rankSVG(CU.rank, 56) : ''}
        <div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:20px;font-weight:700;color:var(--navy)">${CU.rank !== null ? RANKS[CU.rank] : 'Administrator'}</div>
          <div style="font-size:12px;color:var(--text3);margin-top:4px">
            ${canApply
              ? `Poți aplica pentru: <strong style="color:var(--blue2)">${RANKS[nextRank]}</strong>`
              : CU.rank >= RANKS.length - 1
                ? '🏆 Rang maxim atins.'
                : '⛔ Rangul următor necesită numire directă din conducere.'
            }
          </div>
          ${!cooldown.ok ? `<div style="font-size:12px;color:var(--warn);margin-top:6px">⏳ Trebuie să aștepți <strong>${cooldown.remaining} zile</strong> înainte de o nouă cerere.</div>` : ''}
        </div>
        ${canApply ? `<div style="margin-left:auto">${rankSVG(nextRank, 40)}</div>` : ''}
      </div>
    </div>

    ${canApply && cooldown.ok
      ? buildExamForm(nextRank)
      : canApply && !cooldown.ok
        ? `<div class="card"><div class="alert alert-i">⏳ Poți depune o nouă cerere în <strong>${cooldown.remaining} zile</strong>.</div></div>`
        : ''
    }

    ${myReqs.length > 0 ? `
    <div class="card">
      <div class="ch"><div class="ct">Istoricul Cererilor Mele</div></div>
      ${myReqs.slice().reverse().map(r => buildExamReqItem(r)).join('')}
    </div>` : ''}
  </div>`;
}

function buildAdminExamViewFull() {
  const all = db.examRequests;
  return `<div class="page on">
    <div class="sec-hdr">${logoHTML(22)}<div class="sec-ttl">Cereri Examinare</div><div class="sec-line"></div>
      <span style="font-size:11px;color:var(--text3)">${all.filter(r => r.status === 'În așteptare').length} în așteptare</span>
    </div>
    <div class="card">
      ${all.length === 0
        ? '<div style="color:var(--text3);font-size:12px">Nicio cerere înregistrată.</div>'
        : all.slice().reverse().map(r => buildAdminExamCard(r)).join('')
      }
    </div>
  </div>`;
}

function buildExamForm(targetRank) {
  const today = todayISO();
  // Generate all 24 hours: 00:00 → 23:00
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');

  return `<div class="card" style="border:2px solid var(--blue2)">
    <div class="ch"><div class="ct">Cerere Examinare — ${RANKS[targetRank]}</div></div>
    <div class="alert alert-i">Completați formularul de mai jos. Agenția vă va contacta pentru confirmarea programării.</div>

    <div class="row2">
      <div class="fg">
        <label>Nume Complet</label>
        <input type="text" value="${CU.name}" readonly style="background:var(--lighter)">
      </div>
      <div class="fg">
        <label>Badge Number</label>
        <input type="text" value="${CU.badge}" readonly style="background:var(--lighter)">
      </div>
    </div>

    <div class="row2">
      <div class="fg">
        <label>Email de Contact *</label>
        <input type="email" id="ex-email" value="${CU.email}">
      </div>
      <div class="fg">
        <label>Număr de Telefon</label>
        <input type="text" id="ex-phone" placeholder="07XX XXX XXX">
      </div>
    </div>

    <div class="row2">
      <div class="fg">
        <label>Data Preferată *</label>
        <input type="date" id="ex-date" min="${today}">
      </div>
      <div class="fg">
        <label>Ora Preferată (00:00 – 23:00)</label>
        <select id="ex-time">
          ${hours.map(h => `<option value="${h}">${h}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="fg">
      <label>Dată Alternativă (opțional)</label>
      <input type="date" id="ex-date2" min="${today}">
    </div>

    <div class="fg">
      <label>Motivație / Observații (opțional)</label>
      <textarea id="ex-notes" placeholder="Descrieți pe scurt de ce considerați că sunteți pregătit pentru acest rang..."></textarea>
    </div>

    <div id="ex-msg"></div>
    <button class="btn btn-primary btn-sm" onclick="submitExamRequest(${targetRank})">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
      Trimite Cererea
    </button>
  </div>`;
}

async function submitExamRequest(targetRank) {
  const date   = document.getElementById('ex-date').value;
  const time   = document.getElementById('ex-time').value;
  const email  = document.getElementById('ex-email').value;
  const phone  = (document.getElementById('ex-phone').value || '').trim();
  const date2  = document.getElementById('ex-date2').value || null;
  const notes  = (document.getElementById('ex-notes').value || '').trim();
  const msgEl  = document.getElementById('ex-msg');

  if (!date)  { msgEl.innerHTML = alertHTML('Selectați o dată preferată.', 'danger'); return; }
  if (!email) { msgEl.innerHTML = alertHTML('Introduceți emailul de contact.', 'danger'); return; }

  const cooldown = dbCanSubmitExam(CU.id);
  if (!cooldown.ok) { msgEl.innerHTML = alertHTML(`Trebuie să aștepți ${cooldown.remaining} zile.`, 'danger'); return; }

  const req = {
    id: 'ex' + Date.now(),
    userId: CU.id, userName: CU.name, userBadge: CU.badge,
    currentRank: CU.rank, targetRank,
    email, phone, date, time, date2, notes,
    status: 'În așteptare',
    submittedAt: new Date().toLocaleString('ro-RO'),
    submittedAtISO: new Date().toISOString()
  };

  db.examRequests.push(req);
  await dbSaveExam(req);
  dbAddAdminNotif(`📋 Cerere examinare: ${CU.name} (${CU.badge}) → "${RANKS[targetRank]}" · ${fmtDate(date)} ${time}`);
  dbAddNotif(CU.id, `✅ Cererea pentru rangul "${RANKS[targetRank]}" a fost înregistrată. Vei fi contactat la ${email}.`);

  msgEl.innerHTML = alertHTML('Cererea a fost trimisă cu succes!', 'success');
  setTimeout(() => buildPageContent(), 1500);
}

function buildExamReqItem(r) {
  const sc = { 'În așteptare': '#D97706', 'Aprobat': '#15803D', 'Respins': '#DC2626', 'Finalizat': '#1E4DB7' };
  return `<div style="padding:12px 0;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;justify-content:space-between;gap:1rem">
    <div>
      <div style="font-size:13px;font-weight:700">${RANKS[r.targetRank]}</div>
      <div style="font-size:11px;color:var(--text3);margin-top:3px">Data: ${fmtDate(r.date)} ${r.time} · Trimisă: ${r.submittedAt}</div>
    </div>
    <span style="font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:4px 12px;border-radius:20px;background:${sc[r.status]||'#64748B'}22;color:${sc[r.status]||'#64748B'};border:1px solid ${sc[r.status]||'#64748B'}44;white-space:nowrap">${r.status}</span>
  </div>`;
}

function buildAdminExamCard(r) {
  const sc = { 'În așteptare': '#D97706', 'Aprobat': '#15803D', 'Respins': '#DC2626' };
  return `<div style="padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;background:${r.status === 'În așteptare' ? '#FFFBEB' : 'white'}">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap">
      <div>
        <div style="font-size:13px;font-weight:700">${r.userName}
          <span style="font-family:monospace;font-size:11px;background:var(--lighter);padding:2px 6px;border-radius:4px;font-weight:400">${r.userBadge}</span>
        </div>
        <div style="font-size:12px;color:var(--text2);margin-top:3px">${RANKS[r.currentRank]} → <strong>${RANKS[r.targetRank]}</strong></div>
        <div style="font-size:11px;color:var(--text3);margin-top:2px">📅 ${fmtDate(r.date)} ${r.time} · 📧 ${r.email}${r.phone ? ' · 📞 ' + r.phone : ''}</div>
        ${r.notes ? `<div style="font-size:12px;color:var(--text2);margin-top:4px;font-style:italic">"${r.notes}"</div>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;align-items:flex-end">
        <span style="font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:3px 10px;border-radius:20px;background:${sc[r.status]||'#64748B'}22;color:${sc[r.status]||'#64748B'}">${r.status}</span>
        ${r.status === 'În așteptare' ? `
          <button class="btn btn-success btn-xs" onclick="updateExamStatus('${r.id}','Aprobat')">✓ Aprobă</button>
          <button class="btn btn-danger btn-xs"  onclick="updateExamStatus('${r.id}','Respins')">✕ Respinge</button>
        ` : ''}
      </div>
    </div>
  </div>`;
}

async function updateExamStatus(reqId, newStatus) {
  const r = db.examRequests.find(x => x.id === reqId);
  if (!r) return;
  r.status = newStatus;
  await dbSaveExam(r);
  const msg = newStatus === 'Aprobat'
    ? `✅ Cererea de examinare pentru "${RANKS[r.targetRank]}" a fost APROBATĂ.`
    : `❌ Cererea de examinare pentru "${RANKS[r.targetRank]}" a fost respinsă.`;
  dbAddNotif(r.userId, msg, null, 'Conducere CNSI');
  buildPageContent();
}
