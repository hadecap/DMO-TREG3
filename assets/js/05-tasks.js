// ============================================================================
// FITUR: Tasks (Tugas & Realisasi)
// daftar tugas, detail, form tambah/edit, log harian, dan edit realisasi.
// ============================================================================

function renderAllTasks() {
  const tasks=LS.get("dmo_tasks")||[], users=LS.get("dmo_users")||[];
  const teamMembers=users.filter(u=>u.role==="staff"||u.role==="intern"), userMap=Object.fromEntries(users.map(u=>[u.id,u]));
  const filtered=tasks.filter(t=>(state.taskFilterStaff==="all"||t.assignedTo===state.taskFilterStaff)&&(state.taskFilterStatus==="all"||t.status===state.taskFilterStatus)).sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));

  const staffOpts=teamMembers.map(s=>`<option value="${s.id}" ${state.taskFilterStaff===s.id?"selected":""}>${s.name} (${s.role})</option>`).join("");
  const rows=filtered.map(task=>{
    const assignee=userMap[task.assignedTo];
    return `<tr class="row-link" onclick="setSubPage({type:'task-detail',id:'${task.id}'})">
      <td><div style="font-weight:600">${task.title}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${task.kpiParam}</div></td>
      <td><div style="display:flex;align-items:center;gap:7px">${avatarHTML(assignee?.name,"sm")}<span style="font-size:12px">${assignee?.name?.split(" ")[0]||"?"}</span></div></td>
      <td><div class="mono" style="font-size:12px"><span style="color:var(--text2)">${numFmt(task.target)}</span><span style="color:var(--text3);margin:0 4px">→</span><span style="color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"};font-weight:700">${numFmt(task.realisasi)}</span></div></td>
      <td><span class="weight-badge">${task.weight}%</span></td>
      <td><span style="font-size:12px">${fmtDate(task.deadline)}</span>${daysLeft(task.deadline)<0?`<div style="font-size:10px;color:var(--red)">${Math.abs(daysLeft(task.deadline))}h lalu</div>`:""}</td>
      <td style="width:120px"><div class="progress-wrap" style="margin-bottom:3px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div><span class="mono" style="font-size:11px;color:var(--text3)">${task.progress}%</span></td>
      <td>${statusBadgeHTML(task.status)}</td>
    </tr>`;
  }).join("");

  return `
    <div class="page-header">
      <div><div class="page-title">Semua Tasks</div><div class="page-subtitle">${filtered.length} tasks ditampilkan</div></div>
      <button class="btn btn-primary" onclick="openModal('task-form')">+ Task Baru</button>
    </div>
    <div class="filters">
      <select class="filter-select" onchange="setState({taskFilterStaff:this.value})">
        <option value="all" ${state.taskFilterStaff==="all"?"selected":""}>Semua Anggota</option>
        ${staffOpts}
      </select>
      <select class="filter-select" onchange="setState({taskFilterStatus:this.value})">
        <option value="all" ${state.taskFilterStatus==="all"?"selected":""}>Semua Status</option>
        <option value="ongoing" ${state.taskFilterStatus==="ongoing"?"selected":""}>Ongoing</option>
        <option value="completed" ${state.taskFilterStatus==="completed"?"selected":""}>Selesai</option>
        <option value="overdue" ${state.taskFilterStatus==="overdue"?"selected":""}>Overdue</option>
      </select>
    </div>
    <div class="card" style="padding:0"><div class="table-wrap"><table>
      <thead><tr><th>Task / KPI Parameter</th><th>Anggota</th><th>Target vs Realisasi</th><th>Bobot</th><th>Deadline</th><th>Progress</th><th>Status</th></tr></thead>
      <tbody>${filtered.length===0?`<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📋</div><p>Tidak ada task</p></div></td></tr>`:""}${rows}</tbody>
    </table></div></div>`;
}

// ─── INTERN MONITOR (Dashboard Magang Untuk Staff & Manager) ────────────
function renderMyTasks() {
  const u=state.currentUser;
  const tasks=(LS.get("dmo_tasks")||[]).filter(t=>t.assignedTo===u.id);
  const filtered=tasks.filter(t=>state.myTaskFilter==="all"||t.status===state.myTaskFilter).sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));
  const btns=["all","ongoing","completed","overdue"].map(s=>`<button class="btn ${state.myTaskFilter===s?"btn-primary":"btn-ghost"} btn-sm" onclick="setState({myTaskFilter:'${s}'})">${s==="all"?"Semua":s==="ongoing"?"Berjalan":s==="completed"?"Selesai":"Overdue"}</button>`).join("");
  const cards=filtered.map(task=>`
    <div class="card" style="cursor:pointer" onclick="setSubPage({type:'task-detail',id:'${task.id}'})">
      <div style="display:flex;justify-content:space-between;margin-bottom:10px">${statusBadgeHTML(task.status)}<span class="weight-badge">bobot ${task.weight}%</span></div>
      <div style="font-weight:700;font-size:14px;margin-bottom:4px">${task.title}</div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:10px">${task.kpiParam}</div>
      <div class="mono" style="font-size:12px;color:var(--text2);margin-bottom:10px">Target: <b style="color:var(--accent)">${numFmt(task.target)}</b> &nbsp; Realisasi: <b style="color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"}">${numFmt(task.realisasi)}</b></div>
      <div class="progress-wrap" style="margin-bottom:6px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3)">
        <span class="mono" style="font-weight:600;color:var(--text2)">${task.progress}%</span>
        <span style="color:${daysLeft(task.deadline)<0?"var(--red)":"var(--text3)"}">Due ${fmtDate(task.deadline)}</span>
      </div>
    </div>`).join("");
  return `
    <div class="page-header">
      <div><div class="page-title">Daftar Tugas</div><div class="page-subtitle">${filtered.length} tasks</div></div>
      ${u.role==="staff" ? `<button class="btn btn-primary" onclick="openModal('task-form')">+ Task Baru</button>` : ""}
    </div>
    <div class="filters">${btns}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">${cards||`<div class="empty-state"><div class="empty-icon">🎉</div><p>Tidak ada task di sini</p></div>`}</div>`;
}

// ─── TASK DETAIL ────────────────────────────────────────────────────────
function renderTaskDetail(taskId) {
  const tasks=LS.get("dmo_tasks")||[], logs=LS.get("dmo_logs")||[], users=LS.get("dmo_users")||[];
  const task=tasks.find(t=>t.id===taskId);
  if (!task) return `<button class="back-btn" onclick="setSubPage(null)">← Kembali</button><p>Task tidak ditemukan.</p>`;
  const taskLogs=logs.filter(l=>l.taskId===taskId).sort((a,b)=>new Date(b.date)-new Date(a.date));
  const assignee=users.find(u=>u.id===task.assignedTo);
  
  // Permission Logic
  const isManager = state.currentUser.role === "manager";
  const isAssignee = state.currentUser.id === task.assignedTo;
  const isInternTask = assignee && assignee.role === "intern";
  const canManage = isManager || (state.currentUser.role === "staff" && isInternTask);
  const canEdit = canManage || isAssignee;

  const kpiScore=calcTaskKPI(task), grade=getGrade(kpiScore);
  const trendPoints=[...taskLogs].reverse().map(l=>({label:fmtDateShort(l.date),y:l.progress}));
  const dl=daysLeft(task.deadline);
  const logsHTML=taskLogs.length===0?`<div class="empty-state"><div class="empty-icon">📝</div><p>Belum ada log</p></div>`:
    taskLogs.map(log=>`<div class="log-entry">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span class="log-date">${fmtDate(log.date)}</span>
        <div style="display:flex;gap:6px">${log.realisasiHariIni!==undefined?`<span class="badge badge-cyan">+${numFmt(log.realisasiHariIni)}</span>`:""}<span class="badge badge-blue">${log.progress}%</span></div>
      </div>
      <p class="log-note">${log.notes}</p>
    </div>`).join("");

  return `
    <button class="back-btn" onclick="setSubPage(null)">← Kembali</button>
    <div class="responsive-two-col responsive-right-small">
      <div>
        <div class="card" style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
            <div>
              <div style="font-size:20px;font-weight:700;margin-bottom:6px">${task.title}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">${statusBadgeHTML(task.status)}<span class="weight-badge">Bobot: ${task.weight}%</span><span class="badge badge-cyan">${task.kpiParam}</span></div>
            </div>
            <div style="display:flex;gap:6px">
              ${canEdit?`<button class="btn btn-ghost btn-sm" onclick="openModal('task-edit','${taskId}')">Edit</button>`:""}
              ${canEdit?`<button class="btn btn-primary btn-sm" onclick="openModal('edit-realisasi','${taskId}')">✏️ Edit Realisasi</button>`:""}
              ${canManage?`<button class="btn btn-danger btn-sm" onclick="deleteTask('${taskId}')">Hapus</button>`:""}
            </div>
          </div>
          <p style="font-size:13px;color:var(--text2);line-height:1.7;margin-bottom:16px">${task.description}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:16px">
            <div style="background:var(--bg3);border-radius:9px;padding:11px 14px"><div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Target Bulan</div><div class="mono" style="font-size:20px;font-weight:700;color:var(--text2)">${numFmt(task.target)}</div></div>
            <div style="background:var(--bg3);border-radius:9px;padding:11px 14px"><div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Realisasi</div><div class="mono" style="font-size:20px;font-weight:700;color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"}">${numFmt(task.realisasi)}</div></div>
            <div style="background:var(--bg3);border-radius:9px;padding:11px 14px"><div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Skor KPI</div><div class="mono" style="font-size:20px;font-weight:700;color:${grade.color}">${Math.round(kpiScore*100)}%</div></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span style="font-size:12px;color:var(--text2)">Progress Keseluruhan</span><span class="mono" style="font-weight:700;color:var(--accent)">${task.progress}%</span></div>
          <div class="progress-wrap" style="height:8px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div class="section-title" style="margin:0">Log Harian</div>
            ${canEdit?`<button class="btn btn-primary btn-sm" onclick="openModal('log-form','${taskId}')">+ Tambah Log</button>`:""}
          </div>
          ${logsHTML}
        </div>
      </div>
      <div>
        <div class="card" style="margin-bottom:12px">
          <div class="section-title">Detail Task</div>
          <div style="font-size:12px;color:var(--text2);line-height:2.2">
            ${[["Ditugaskan ke",assignee?.name],["Role", assignee?.role==="intern"?"Tim Anak Magang":"Staff"], ["Deadline",fmtDate(task.deadline)],["Sisa waktu",dl<0?`${Math.abs(dl)}h overdue`:`${dl}h`],["Jumlah log",taskLogs.length],["Log terakhir",taskLogs[0]?fmtDate(taskLogs[0].date):"—"]].map(([k,v])=>`<div style="display:flex;justify-content:space-between"><span style="color:var(--text3)">${k}</span><span style="font-weight:500;max-width:160px;text-align:right">${v}</span></div>`).join("")}
          </div>
          <div class="divider"></div>
          <div style="text-align:center"><div style="font-size:10px;color:var(--text3);margin-bottom:4px">GRADE</div><div style="background:${grade.bg};color:${grade.color};border-radius:10px;padding:8px 16px;display:inline-block;font-size:20px;font-weight:800">${grade.label}</div></div>
        </div>
        ${trendPoints.length>=2?`<div class="card"><div class="section-title">Tren Progress</div>${lineChartSVG(trendPoints,260,90,"var(--accent)")}</div>`:""}
      </div>
    </div>`;
}

// ─── STAFF MONITOR ──────────────────────────────────────────────────────
function renderTaskFormModal() {
  const users=LS.get("dmo_users")||[];
  
  // Logic pembatasan pembuatan task berdasarkan Role
  let assignable = [];
  if(state.currentUser.role === "manager") {
      assignable = users.filter(u => u.role === "staff" || u.role === "intern");
  } else if (state.currentUser.role === "staff") {
      // Staff bisa buat task untuk DIRINYA SENDIRI atau untuk ANAK MAGANG
      assignable = users.filter(u => u.role === "intern" || u.id === state.currentUser.id);
  } else {
      assignable = [state.currentUser];
  }

  const staffOpts=assignable.map(s=>`<option value="${s.id}">${s.name} (${s.role==="intern"?"Tim Magang":"Staff"})</option>`).join("");
  const defDeadline=dOffset(14);
  return `
    <div class="modal-header">
      <div><div class="modal-title">Buat Task Baru</div><div class="modal-subtitle">KPI tertimbang berdasarkan bobot</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Judul Task *</label><input id="tf-title" placeholder="e.g. Desain Aset Visual"/></div>
      <div class="form-group"><label>KPI Parameter</label><input id="tf-kpi" placeholder="e.g. Desain"/></div>
    </div>
    <div class="form-group"><label>Deskripsi</label><textarea id="tf-desc" placeholder="Deskripsi task..."></textarea></div>
    <div class="form-row">
      <div class="form-group"><label>Ditugaskan ke *</label><select id="tf-assign">${staffOpts}</select></div>
      <div class="form-group"><label>Deadline *</label><input type="date" id="tf-deadline" value="${defDeadline}"/></div>
    </div>
    <div class="form-row-3">
      <div class="form-group"><label>Target Bulan</label><input type="number" id="tf-target" value="0" oninput="updateTaskFormKPI()"/></div>
      <div class="form-group"><label>Realisasi</label><input type="number" id="tf-real" value="0" oninput="updateTaskFormKPI()"/></div>
      <div class="form-group"><label>Bobot KPI</label><div class="range-wrap"><input type="range" id="tf-weight" min="5" max="50" step="5" value="10"/><span class="range-val" id="tf-weight-val">10%</span></div></div>
    </div>
    <div class="form-group">
      <label>Skor KPI (otomatis)</label>
      <div id="tf-kpi-preview" style="background:var(--bg3);border-radius:8px;padding:10px 14px;font-size:18px;font-weight:700;color:var(--green);font-family:var(--font-mono)">0%</div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Status</label><select id="tf-status"><option value="ongoing">Berjalan</option><option value="completed">Selesai</option><option value="overdue">Overdue</option></select></div>
    </div>
    <div id="tf-error" style="color:var(--red);font-size:12px;margin-top:8px"></div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="saveTask()">Buat Task</button></div>`;
}

function updateTaskFormKPI() {
  const target=Number(document.getElementById("tf-target")?.value||0);
  const real=Number(document.getElementById("tf-real")?.value||0);
  const kpi = target > 0 ? Math.min(real/target, 1) : 0;
  const preview = document.getElementById("tf-kpi-preview");
  if (preview) {
    const pct = Math.round(kpi*100);
    preview.textContent = pct + "%";
    preview.style.color = pct>=90?"var(--green)":pct>=70?"var(--amber)":"var(--red)";
  }
}

function saveTask() {
  const title=document.getElementById("tf-title").value.trim();
  const kpiParam=document.getElementById("tf-kpi").value.trim();
  const desc=document.getElementById("tf-desc").value.trim();
  const assignedTo=document.getElementById("tf-assign").value;
  const deadline=document.getElementById("tf-deadline").value;
  const target=Number(document.getElementById("tf-target").value);
  const real=Number(document.getElementById("tf-real").value);
  const weight=Number(document.getElementById("tf-weight").value);
  const status=document.getElementById("tf-status").value;
  const progress = target > 0 ? Math.min(Math.round((real/target)*100), 100) : 0;
  if(!title||!assignedTo||!deadline){document.getElementById("tf-error").textContent="Isi semua field wajib.";return;}
  const tasks=LS.get("dmo_tasks")||[];
  tasks.push({id:"t"+Date.now(),title,description:desc,kpiParam,assignedTo,createdBy:state.currentUser.id,deadline,status,progress,weight,target,realisasi:real,createdAt:dOffset(0)});
  LS.set("dmo_tasks",tasks);
  closeModal(); showToast("Task berhasil dibuat!"); render();
}

function renderTaskEditModal(taskId) {
  const tasks=LS.get("dmo_tasks")||[], users=LS.get("dmo_users")||[];
  const task=tasks.find(t=>t.id===taskId);
  if(!task) return "<p>Task tidak ditemukan</p>";
  
  let assignable = [];
  if(state.currentUser.role==="manager") assignable = users.filter(u=>u.role==="staff"||u.role==="intern");
  else if(state.currentUser.role==="staff") assignable = users.filter(u=>u.role==="intern"||u.id===state.currentUser.id);
  else assignable = [state.currentUser];

  const staffOpts=assignable.map(s=>`<option value="${s.id}" ${task.assignedTo===s.id?"selected":""}>${s.name} (${s.role==="intern"?"Tim Magang":"Staff"})</option>`).join("");
  
  const isManagerOrStaffManager = state.currentUser.role==="manager" || (state.currentUser.role==="staff" && assignable.some(u=>u.id===task.assignedTo));
  
  const curKpi=task.target>0?Math.min(Math.round((task.realisasi/task.target)*100),100):task.progress;
  const kpiColor=curKpi>=90?"var(--green)":curKpi>=70?"var(--amber)":"var(--red)";
  const mgFields=isManagerOrStaffManager ? `
    <div class="form-row"><div class="form-group"><label>Judul</label><input id="te-title" value="${task.title}"/></div><div class="form-group"><label>KPI Param</label><input id="te-kpi" value="${task.kpiParam}"/></div></div>
    <div class="form-group"><label>Deskripsi</label><textarea id="te-desc">${task.description}</textarea></div>
    <div class="form-row"><div class="form-group"><label>Ditugaskan ke</label><select id="te-assign">${staffOpts}</select></div><div class="form-group"><label>Deadline</label><input type="date" id="te-deadline" value="${task.deadline}"/></div></div>
    <div class="form-row-3"><div class="form-group"><label>Target</label><input type="number" id="te-target" value="${task.target}" oninput="updateEditTaskKPI('${taskId}')"/></div><div class="form-group"><label>Realisasi</label><input type="number" id="te-real" value="${task.realisasi}" oninput="updateEditTaskKPI('${taskId}')"/></div><div class="form-group"><label>Bobot</label><div class="range-wrap"><input type="range" id="te-weight" min="5" max="50" step="5" value="${task.weight}"/><span class="range-val" id="te-weight-val">${task.weight}%</span></div></div></div>
    <div class="form-group"><label>Skor KPI (otomatis)</label><div id="te-kpi-preview" style="background:var(--bg3);border-radius:8px;padding:10px 14px;font-size:18px;font-weight:700;color:${kpiColor};font-family:var(--font-mono)">${curKpi}%</div></div>`:
    `<input type="hidden" id="te-title" value="${task.title}"/><input type="hidden" id="te-kpi" value="${task.kpiParam}"/><input type="hidden" id="te-desc" value="${task.description}"/><input type="hidden" id="te-assign" value="${task.assignedTo}"/><input type="hidden" id="te-deadline" value="${task.deadline}"/><input type="hidden" id="te-target" value="${task.target}"/><input type="hidden" id="te-real" value="${task.realisasi}"/><input type="hidden" id="te-weight" value="${task.weight}"/>`;
  return `
    <div class="modal-header"><div class="modal-title">Edit Task</div><button class="close-btn" onclick="closeModal()">✕</button></div>
    ${mgFields}
    <div class="form-row">
      <div class="form-group"><label>Status</label><select id="te-status"><option value="ongoing" ${task.status==="ongoing"?"selected":""}>Berjalan</option><option value="completed" ${task.status==="completed"?"selected":""}>Selesai</option><option value="overdue" ${task.status==="overdue"?"selected":""}>Overdue</option></select></div>
    </div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="updateTask('${taskId}')">Simpan</button></div>`;
}

function updateEditTaskKPI(taskId) {
  const target=Number(document.getElementById("te-target")?.value||0);
  const real=Number(document.getElementById("te-real")?.value||0);
  const kpi = target > 0 ? Math.min(real/target, 1) : 0;
  const preview = document.getElementById("te-kpi-preview");
  if (preview) {
    const pct = Math.round(kpi*100);
    preview.textContent = pct + "%";
    preview.style.color = pct>=90?"var(--green)":pct>=70?"var(--amber)":"var(--red)";
  }
}

function updateTask(taskId) {
  const tasks=LS.get("dmo_tasks")||[];
  const status=document.getElementById("te-status").value;
  const newTarget=Number(document.getElementById("te-target").value);
  const newRealisasi=Number(document.getElementById("te-real").value);
  const autoProgress = newTarget > 0 ? Math.min(Math.round((newRealisasi/newTarget)*100), 100) : 0;
  const updated=tasks.map(t=>{
    if(t.id!==taskId) return t;
    let nextStatus = autoProgress>=100 ? "completed" : status;
    return {...t,
      title:document.getElementById("te-title").value,
      kpiParam:document.getElementById("te-kpi").value,
      description:document.getElementById("te-desc").value||t.description,
      assignedTo:document.getElementById("te-assign").value,
      deadline:document.getElementById("te-deadline").value,
      target:newTarget,
      realisasi:newRealisasi,
      weight:Number(document.getElementById("te-weight").value),
      progress:autoProgress,
      status:nextStatus
    };
  });
  LS.set("dmo_tasks",updated); closeModal(); showToast("Task diperbarui!"); render();
}

function deleteTask(taskId) {
  if(!confirm("Hapus task ini?")) return;
  LS.set("dmo_tasks",(LS.get("dmo_tasks")||[]).filter(t=>t.id!==taskId));
  setSubPage(null); showToast("Task dihapus.");
}

function renderLogFormModal(taskId) {
  const task=(LS.get("dmo_tasks")||[]).find(t=>t.id===taskId);
  const curReal = task?.realisasi||0, curTarget = task?.target||0;
  const curProgress = curTarget > 0 ? Math.min(Math.round((curReal/curTarget)*100), 100) : (task?.progress||0);
  const curKpi = curTarget > 0 ? Math.min(Math.round((curReal/curTarget)*100), 100) : curProgress;
  const kpiColor = curKpi>=90?"var(--green)":curKpi>=70?"var(--amber)":"var(--red)";
  return `
    <div class="modal-header">
      <div><div class="modal-title">Tambah Log Harian</div><div class="modal-subtitle">${task?.title}</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Tanggal</label><input type="date" id="lf-date" value="${dOffset(0)}"/></div>
      <div class="form-group"><label>Realisasi Hari Ini (tambahan)</label><input type="number" id="lf-real" value="0" placeholder="Misal: 5 followers" oninput="updateLogFormKPI('${taskId}')"/></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      <div style="background:var(--bg3);border-radius:8px;padding:10px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Realisasi Kumulatif Baru</div>
        <div id="lf-real-cumulative" class="mono" style="font-size:16px;font-weight:700;color:var(--accent)">${numFmt(curReal)} → ${numFmt(curReal)}</div>
      </div>
      <div style="background:var(--bg3);border-radius:8px;padding:10px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Skor KPI Baru (otomatis)</div>
        <div id="lf-kpi-preview" class="mono" style="font-size:16px;font-weight:700;color:${kpiColor}">${curKpi}%</div>
      </div>
    </div>
    <div class="form-group"><label>Catatan Harian *</label><textarea id="lf-notes" placeholder="Apa yang dikerjakan hari ini? Ada hambatan?"></textarea></div>
    <div id="lf-error" style="color:var(--red);font-size:12px;margin-top:4px"></div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="saveLog('${taskId}')">Simpan Log</button></div>`;
}

function updateLogFormKPI(taskId) {
  const task=(LS.get("dmo_tasks")||[]).find(t=>t.id===taskId);
  if (!task) return;
  const addReal = Number(document.getElementById("lf-real")?.value||0);
  const newReal = task.realisasi + addReal;
  const newProgress = task.target > 0 ? Math.min(Math.round((newReal/task.target)*100), 100) : task.progress;
  const newKpi = newProgress;
  const cumulEl = document.getElementById("lf-real-cumulative");
  const kpiEl = document.getElementById("lf-kpi-preview");
  if (cumulEl) cumulEl.textContent = numFmt(task.realisasi) + " → " + numFmt(newReal);
  if (kpiEl) {
    kpiEl.textContent = newKpi + "%";
    kpiEl.style.color = newKpi>=90?"var(--green)":newKpi>=70?"var(--amber)":"var(--red)";
  }
}

function saveLog(taskId) {
  const notes=document.getElementById("lf-notes").value.trim();
  if(!notes){document.getElementById("lf-error").textContent="Tambahkan catatan.";return;}
  const date=document.getElementById("lf-date").value;
  const real=Number(document.getElementById("lf-real").value);
  const logs=LS.get("dmo_logs")||[];
  const tasks=LS.get("dmo_tasks")||[];
  const task=tasks.find(t=>t.id===taskId);
  const newRealisasi = (task?.realisasi||0) + real;
  const newProgress = (task?.target||0) > 0 ? Math.min(Math.round((newRealisasi/task.target)*100), 100) : (task?.progress||0);
  logs.push({id:"l"+Date.now(),taskId,userId:state.currentUser.id,date,progress:newProgress,realisasiHariIni:real,notes});
  LS.set("dmo_logs",logs);
  LS.set("dmo_tasks",tasks.map(t=>{
    if(t.id!==taskId) return t;
    const newStatus = newProgress>=100 ? "completed" : t.status;
    return{...t, progress:newProgress, realisasi:newRealisasi, status:newStatus};
  }));
  closeModal(); showToast("Log ditambahkan!"); render();
}

function renderEditRealisasiModal(taskId) {
  const task=(LS.get("dmo_tasks")||[]).find(t=>t.id===taskId);
  if (!task) return "<p>Task tidak ditemukan</p>";
  const curKpi = task.target > 0 ? Math.min(Math.round((task.realisasi/task.target)*100), 100) : task.progress;
  const kpiColor = curKpi>=90?"var(--green)":curKpi>=70?"var(--amber)":"var(--red)";
  return `
    <div class="modal-header">
      <div><div class="modal-title">✏️ Edit Realisasi</div><div class="modal-subtitle">${task.title}</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      <div style="background:var(--bg3);border-radius:8px;padding:10px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Target</div>
        <div class="mono" style="font-size:20px;font-weight:700;color:var(--text2)">${numFmt(task.target)}</div>
      </div>
      <div style="background:var(--bg3);border-radius:8px;padding:10px 14px">
        <div style="font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Realisasi Saat Ini</div>
        <div class="mono" style="font-size:20px;font-weight:700;color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"}">${numFmt(task.realisasi)}</div>
      </div>
    </div>
    <div class="form-group">
      <label>Realisasi Baru *</label>
      <input type="number" id="er-real" value="${task.realisasi}" oninput="updateEditRealisasiKPI('${taskId}')"/>
      <div style="font-size:11px;color:var(--text3);margin-top:4px">Masukkan total realisasi kumulatif (bukan tambahan)</div>
    </div>
    <div class="form-group">
      <label>Skor KPI (otomatis, read-only)</label>
      <div id="er-kpi-preview" style="background:var(--bg3);border-radius:8px;padding:12px 14px;font-size:22px;font-weight:700;color:${kpiColor};font-family:var(--font-mono);display:flex;align-items:center;gap:10px">
        <span id="er-kpi-value">${curKpi}%</span>
        <div style="flex:1;height:6px;background:var(--bg5);border-radius:3px;overflow:hidden"><div id="er-kpi-bar" style="height:100%;border-radius:3px;background:${kpiColor};width:${curKpi}%;transition:width .3s"></div></div>
      </div>
    </div>
    <div id="er-error" style="color:var(--red);font-size:12px;margin-top:8px"></div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="saveEditRealisasi('${taskId}')">Simpan Realisasi</button></div>`;
}

function updateEditRealisasiKPI(taskId) {
  const task=(LS.get("dmo_tasks")||[]).find(t=>t.id===taskId);
  if (!task) return;
  const newReal = Number(document.getElementById("er-real")?.value||0);
  const kpi = task.target > 0 ? Math.min(newReal/task.target, 1) : 0;
  const pct = Math.round(kpi*100);
  const color = pct>=90?"var(--green)":pct>=70?"var(--amber)":"var(--red)";
  const valEl = document.getElementById("er-kpi-value");
  const barEl = document.getElementById("er-kpi-bar");
  const previewEl = document.getElementById("er-kpi-preview");
  if (valEl) valEl.textContent = pct + "%";
  if (barEl) { barEl.style.width = pct + "%"; barEl.style.background = color; }
  if (previewEl) previewEl.style.color = color;
}

function saveEditRealisasi(taskId) {
  const newReal = Number(document.getElementById("er-real").value);
  if (isNaN(newReal) || newReal < 0) { document.getElementById("er-error").textContent="Masukkan nilai realisasi yang valid."; return; }
  const tasks=LS.get("dmo_tasks")||[];
  const updated=tasks.map(t=>{
    if(t.id!==taskId) return t;
    const newProgress = t.target > 0 ? Math.min(Math.round((newReal/t.target)*100), 100) : t.progress;
    const newStatus = newProgress>=100 ? "completed" : t.status;
    return {...t, realisasi:newReal, progress:newProgress, status:newStatus};
  });
  LS.set("dmo_tasks", updated);
  closeModal(); showToast("Realisasi berhasil diperbarui!"); render();
}
