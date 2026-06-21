// ============================================================================
// FITUR: Monitor Magang & Staff
// monitor magang, monitor staff, detail staff, dan tambah anggota.
// ============================================================================

function renderInternMonitor() {
  const tasks = LS.get("dmo_tasks")||[], users = LS.get("dmo_users")||[];
  
  // Ambil hanya task milik anak magang (u_intern)
  const internTasks = tasks.filter(t => t.assignedTo === "u_intern").sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));
  const filtered = internTasks.filter(t => state.taskFilterStatus==="all" || t.status===state.taskFilterStatus);

  const kpi = calcKPI(internTasks), grade = getGrade(kpi);
  const completed = internTasks.filter(t=>t.status==="completed").length;
  const ongoing = internTasks.filter(t=>t.status==="ongoing").length;
  const overdue = internTasks.filter(t=>t.status==="overdue").length;

  const rows = filtered.map(task=>{
    return `<tr class="row-link" onclick="setSubPage({type:'task-detail',id:'${task.id}'})">
      <td><div style="font-weight:600">${task.title}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${task.kpiParam}</div></td>
      <td><div class="mono" style="font-size:12px"><span style="color:var(--text2)">${numFmt(task.target)}</span><span style="color:var(--text3);margin:0 4px">→</span><span style="color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"};font-weight:700">${numFmt(task.realisasi)}</span></div></td>
      <td><span class="weight-badge">${task.weight}%</span></td>
      <td><span style="font-size:12px">${fmtDate(task.deadline)}</span>${daysLeft(task.deadline)<0?`<div style="font-size:10px;color:var(--red)">${Math.abs(daysLeft(task.deadline))}h lalu</div>`:""}</td>
      <td style="width:120px"><div class="progress-wrap" style="margin-bottom:3px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div><span class="mono" style="font-size:11px;color:var(--text3)">${task.progress}%</span></td>
      <td>${statusBadgeHTML(task.status)}</td>
    </tr>`;
  }).join("");

  return `
    <div class="page-header">
      <div><div class="page-title">Monitor Kinerja Anak Magang</div><div class="page-subtitle">Pantau KPI dan delegasikan tugas ke Tim Magang</div></div>
      <button class="btn btn-primary" onclick="openModal('task-form')">+ Delegasikan Task</button>
    </div>
    
    <div style="display:grid;grid-template-columns:180px 1fr;gap:14px;margin-bottom:24px">
      <div class="card" style="text-align:center;background:var(--bg3)">
        <div class="metric-label">KPI Tim Magang</div>
        <div class="kpi-score" style="color:${grade.color}">${Math.round(kpi*100)}%</div>
        <div style="margin:8px 0"><span style="background:${grade.bg};color:${grade.color};padding:3px 12px;border-radius:99px;font-size:12px;font-weight:700">${grade.label}</span></div>
        <div style="font-size:11px;color:var(--text3)">Bobot tertimbang</div>
      </div>
      <div class="metric-grid" style="margin-bottom:0">
        <div class="metric-card" style="--m-color:var(--accent)"><div class="metric-label">Total Tugas</div><div class="metric-value" style="color:var(--accent)">${internTasks.length}</div></div>
        <div class="metric-card" style="--m-color:var(--green)"><div class="metric-label">Selesai</div><div class="metric-value" style="color:var(--green)">${completed}</div></div>
        <div class="metric-card" style="--m-color:var(--amber)"><div class="metric-label">Berjalan</div><div class="metric-value" style="color:var(--amber)">${ongoing}</div></div>
        <div class="metric-card" style="--m-color:var(--red)"><div class="metric-label">Overdue</div><div class="metric-value" style="color:var(--red)">${overdue}</div></div>
      </div>
    </div>

    <div class="filters">
      <select class="filter-select" onchange="setState({taskFilterStatus:this.value})">
        <option value="all" ${state.taskFilterStatus==="all"?"selected":""}>Semua Status</option>
        <option value="ongoing" ${state.taskFilterStatus==="ongoing"?"selected":""}>Ongoing</option>
        <option value="completed" ${state.taskFilterStatus==="completed"?"selected":""}>Selesai</option>
        <option value="overdue" ${state.taskFilterStatus==="overdue"?"selected":""}>Overdue</option>
      </select>
    </div>
    <div class="card" style="padding:0"><div class="table-wrap"><table>
      <thead><tr><th>Task / KPI Parameter</th><th>Target vs Realisasi</th><th>Bobot</th><th>Deadline</th><th>Progress</th><th>Status</th></tr></thead>
      <tbody>${filtered.length===0?`<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📋</div><p>Belum ada task yang didelegasikan ke tim magang</p></div></td></tr>`:""}${rows}</tbody>
    </table></div></div>`;
}

// ─── MY TASKS ───────────────────────────────────────────────────────────
function renderStaffMonitor() {
  const users=LS.get("dmo_users")||[], tasks=LS.get("dmo_tasks")||[];
  const staff=users.filter(u=>u.role==="staff");
  const interns=users.filter(u=>u.role==="intern");

  const buildCards = (list) => list.map(s=>{
    const myTasks=tasks.filter(t=>t.assignedTo===s.id);
    const kpi=calcKPI(myTasks); const grade=getGrade(kpi);
    const completed=myTasks.filter(t=>t.status==="completed").length;
    const overdue=myTasks.filter(t=>t.status==="overdue").length;
    return `
    <div class="staff-card" onclick="setSubPage({type:'staff-detail',id:'${s.id}'})">
      <div class="avatar lg" style="background:${avatarColor(s.name)};margin:0 auto">${initials(s.name)}</div>
      <div style="font-weight:700;font-size:14px;margin-top:10px">${s.name}</div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:12px">${s.position}</div>
      <div class="progress-wrap" style="margin-bottom:6px"><div class="progress-fill ${progColor(Math.round(kpi*100))}" style="width:${Math.round(kpi*100)}%"></div></div>
      <div class="mono" style="font-size:22px;font-weight:800;color:${grade.color};margin-bottom:2px">${Math.round(kpi*100)}%</div>
      <div style="background:${grade.bg};color:${grade.color};border-radius:6px;padding:2px 10px;font-size:11px;font-weight:700;display:inline-block;margin-bottom:10px">${grade.label}</div>
      <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">
        <span class="badge badge-blue">${myTasks.length} tasks</span><span class="badge badge-green">${completed} selesai</span>${overdue>0?`<span class="badge badge-red">${overdue} overdue</span>`:""}
      </div>
    </div>`;
  }).join("");

  return `
    <div class="page-header">
      <div><div class="page-title">Staff & Intern Monitor</div><div class="page-subtitle">Pantau performa seluruh tim</div></div>
      <button class="btn btn-primary" onclick="openModal('add-staff')">+ Tambah Karyawan / Magang</button>
    </div>
    <div class="section-title" style="margin-bottom:14px;font-size:16px">Karyawan (Staff)</div>
    <div class="staff-grid" style="margin-bottom:30px">${buildCards(staff)}</div>
    
    <div class="section-title" style="margin-bottom:14px;font-size:16px">Akun Anak Magang (Global)</div>
    <div class="staff-grid">${buildCards(interns)}</div>`;
}

// ─── STAFF DETAIL ───────────────────────────────────────────────────────
function renderStaffDetail(staffId) {
  const users=LS.get("dmo_users")||[], tasks=(LS.get("dmo_tasks")||[]).filter(t=>t.assignedTo===staffId);
  const staff=users.find(u=>u.id===staffId);
  const kpi=calcKPI(tasks), grade=getGrade(kpi);
  const filtered=tasks.filter(t=>state.staffDetailFilter==="all"||t.status===state.staffDetailFilter);
  const btns=["all","ongoing","completed","overdue"].map(s=>`<button class="btn ${state.staffDetailFilter===s?"btn-primary":"btn-ghost"} btn-sm" onclick="setState({staffDetailFilter:'${s}'})">${s==="all"?"Semua":s==="ongoing"?"Berjalan":s==="completed"?"Selesai":"Overdue"}</button>`).join("");
  const rows=filtered.map(task=>`<tr class="row-link" onclick="setSubPage({type:'task-detail',id:'${task.id}'})">
    <td><div style="font-weight:600">${task.title}</div></td>
    <td><span class="badge badge-cyan" style="font-size:10px">${task.kpiParam}</span></td>
    <td><span class="weight-badge">${task.weight}%</span></td>
    <td class="mono" style="font-size:12px"><span style="color:var(--text3)">${numFmt(task.target)}</span><span style="margin:0 3px;color:var(--text3)">→</span><span style="color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"};font-weight:700">${numFmt(task.realisasi)}</span></td>
    <td style="width:110px"><div class="progress-wrap" style="margin-bottom:2px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div><span style="font-size:10px" class="mono">${task.progress}%</span></td>
    <td>${statusBadgeHTML(task.status)}</td>
  </tr>`).join("");
  return `
    <button class="back-btn" onclick="setSubPage(null)">← Kembali ke Monitor</button>
    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:16px">
        <div class="avatar lg" style="background:${avatarColor(staff?.name)}">${initials(staff?.name)}</div>
        <div style="flex:1"><div style="font-size:20px;font-weight:700">${staff?.name} ${staff?.role==="intern"?"<span class='badge badge-green'>Intern</span>":""}</div><div style="font-size:13px;color:var(--text2)">${staff?.position}</div><div style="font-size:12px;color:var(--text3)">${staff?.email}</div></div>
        <div style="text-align:center"><div class="mono" style="font-size:36px;font-weight:800;color:${grade.color}">${Math.round(kpi*100)}%</div><span style="background:${grade.bg};color:${grade.color};padding:3px 14px;border-radius:99px;font-size:14px;font-weight:700">${grade.label}</span></div>
      </div>
      <div class="divider"></div>
      <div class="progress-wrap" style="height:8px"><div class="progress-fill ${progColor(Math.round(kpi*100))}" style="width:${Math.round(kpi*100)}%"></div></div>
    </div>
    <div class="filters">${btns}</div>
    <div class="card" style="padding:0"><table>
      <thead><tr><th>Task</th><th>KPI Param</th><th>Bobot</th><th>Target→Realisasi</th><th>Progress</th><th>Status</th></tr></thead>
      <tbody>${rows||`<tr><td colspan="6"><div class="empty-state"><p>Tidak ada task</p></div></td></tr>`}</tbody>
    </table></div>`;
}

// ─── REPORTS ────────────────────────────────────────────────────────────
function renderAddStaffModal() {
  return `
    <div class="modal-header"><div><div class="modal-title">Tambah Karyawan / Magang</div></div><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div id="as-error"></div>
    <div class="form-row">
      <div class="form-group"><label>Nama Lengkap *</label><input id="as-name" placeholder="Nama anggota"/></div>
      <div class="form-group"><label>Email *</label><input type="email" id="as-email" placeholder="email@dmo.com"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Posisi / Role</label><input id="as-pos" placeholder="e.g. Content Creator"/></div>
      <div class="form-group">
        <label>Akses Sistem</label>
        <select id="as-role">
          <option value="staff">Staff</option>
          <option value="intern">Intern / Anak Magang</option>
          <option value="manager">Manager</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>Password Default</label><input id="as-pw" value="demo123"/></div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="saveStaff()">Tambah Anggota</button></div>`;
}

function saveStaff() {
  const name=document.getElementById("as-name").value.trim();
  const email=document.getElementById("as-email").value.trim();
  const pos=document.getElementById("as-pos").value.trim();
  const role=document.getElementById("as-role").value;
  const pw=document.getElementById("as-pw").value;
  if(!name||!email){document.getElementById("as-error").innerHTML=`<div class="error-msg">Nama dan email wajib diisi.</div>`;return;}
  const users=LS.get("dmo_users")||[];
  if(users.find(u=>u.email.toLowerCase()===email.toLowerCase())){document.getElementById("as-error").innerHTML=`<div class="error-msg">Email sudah terdaftar.</div>`;return;}
  users.push({id:"u"+Date.now(),name,email,password:pw,position:pos,role});
  LS.set("dmo_users",users); closeModal(); showToast("Anggota ditambahkan!",name); render();
}

// ─── DOKUMENTASI ────────────────────────────────────────────────────────
