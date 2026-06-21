// ============================================================================
// FITUR: Dashboard
// dashboard Manager & Staff/Magang.
// ============================================================================

function renderManagerDashboard() {
  const tasks = LS.get("dmo_tasks")||[];
  const users = LS.get("dmo_users")||[];
  const logs = LS.get("dmo_logs")||[];
  const teamMembers = users.filter(u=>u.role==="staff" || u.role==="intern");
  const total=tasks.length, completed=tasks.filter(t=>t.status==="completed").length, overdue=tasks.filter(t=>t.status==="overdue").length, ongoing=tasks.filter(t=>t.status==="ongoing").length;
  const teamKPI=calcKPI(tasks), teamGrade=getGrade(teamKPI);

  const staffKPIs = teamMembers.map(s => {
    const myTasks=tasks.filter(t=>t.assignedTo===s.id); const kpi=calcKPI(myTasks); const grade=getGrade(kpi);
    return {...s,tasks:myTasks,kpi,grade,completed:myTasks.filter(t=>t.status==="completed").length,overdue:myTasks.filter(t=>t.status==="overdue").length};
  });

  const last7 = Array.from({length:7},(_,i)=>{
    const ds=weekAgo(6-i); const dl=logs.filter(l=>l.date===ds);
    const avg=dl.length?Math.round(dl.reduce((s,l)=>s+l.progress,0)/dl.length):null;
    return avg!==null?{label:fmtDateShort(ds),y:avg}:null;
  }).filter(Boolean);

  const donutSegs=[{value:completed,color:"var(--green)",label:"Selesai"},{value:ongoing,color:"var(--accent)",label:"Berjalan"},{value:overdue,color:"var(--red)",label:"Overdue"}];
  const barData=staffKPIs.map(s=>({label:s.name.split(" ")[0],value:Math.round(s.kpi*100)}));

  const staffRows = staffKPIs.map(s=>`
    <div style="cursor:pointer;padding:10px 14px;background:var(--bg3);border-radius:10px;border:1px solid var(--border);margin-bottom:8px" onclick="navigate('staff',{type:'staff-detail',id:'${s.id}'})">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        ${avatarHTML(s.name)}
        <div style="flex:1">
            <div style="font-weight:600;font-size:14px">${s.name} ${s.role==="intern"?"<span class='badge badge-green' style='font-size:9px;padding:2px 6px'>Tim Intern</span>":""}</div>
            <div style="font-size:11px;color:var(--text3)">${s.position}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="mono" style="font-weight:700;font-size:16px;color:${s.grade.color}">${Math.round(s.kpi*100)}%</span>
          <span style="background:${s.grade.bg};color:${s.grade.color};padding:2px 8px;border-radius:6px;font-size:11px;font-weight:700">${s.grade.label}</span>
        </div>
      </div>
      <div class="progress-wrap"><div class="progress-fill ${progColor(Math.round(s.kpi*100))}" style="width:${Math.round(s.kpi*100)}%"></div></div>
      <div style="display:flex;gap:10px;margin-top:6px">
        <span style="font-size:11px;color:var(--text3)">${s.tasks.length} tasks</span>
        <span style="font-size:11px;color:var(--green)">${s.completed} selesai</span>
        ${s.overdue>0?`<span style="font-size:11px;color:var(--red)">${s.overdue} overdue</span>`:""}
      </div>
    </div>`).join("");

  const donutLegend=donutSegs.map(s=>`<div class="legend-item"><div class="legend-dot" style="background:${s.color}"></div><span style="color:var(--text2)">${s.label}</span><span style="margin-left:auto;font-weight:700;color:${s.color};font-family:'JetBrains Mono'">${s.value}</span></div>`).join("");

  return `
    <div class="page-header">
      <div><div class="page-title">KPI Dashboard</div><div class="page-subtitle">DMO Indibiz Regional 3 — Digital Marketing Operation | Maret 2026 (Q1)</div></div>
      <button class="btn btn-primary" onclick="navigate('tasks')">+ Task Baru</button>
    </div>
    <div class="responsive-two-col responsive-left-small" style="margin-bottom:14px">
      <div class="card" style="text-align:center;background:var(--bg3);border:1px solid var(--border2)">
        <div class="metric-label">KPI Tim</div>
        <div class="kpi-score" style="color:${teamGrade.color}">${Math.round(teamKPI*100)}%</div>
        <div style="margin:8px 0"><span style="background:${teamGrade.bg};color:${teamGrade.color};padding:3px 12px;border-radius:99px;font-size:13px;font-weight:700">${teamGrade.label}</span></div>
        <div style="font-size:11px;color:var(--text3)">Weighted avg · Maret 2026</div>
      </div>
      <div class="metric-grid" style="margin-bottom:0">
        <div class="metric-card" style="--m-color:var(--accent)"><div class="metric-label">Total Tasks</div><div class="metric-value" style="color:var(--accent)">${total}</div><div class="metric-sub">Semua tugas tim</div></div>
        <div class="metric-card" style="--m-color:var(--green)"><div class="metric-label">Selesai</div><div class="metric-value" style="color:var(--green)">${completed}</div><div class="metric-sub">${total?Math.round(completed/total*100):0}% dari total</div></div>
        <div class="metric-card" style="--m-color:var(--amber)"><div class="metric-label">Berjalan</div><div class="metric-value" style="color:var(--amber)">${ongoing}</div><div class="metric-sub">Sedang dikerjakan</div></div>
        <div class="metric-card" style="--m-color:var(--red)"><div class="metric-label">Overdue</div><div class="metric-value" style="color:var(--red)">${overdue}</div><div class="metric-sub">Butuh perhatian</div></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:14px">
      <div class="card"><div class="section-title">Distribusi Status</div><div class="donut-wrap">${donutSVG(donutSegs,110)}<div class="donut-legend">${donutLegend}</div></div></div>
      <div class="card"><div class="section-title">KPI per Anggota</div>${barChartHTML(barData,90)}</div>
      <div class="card"><div class="section-title">Tren Progress (7 Hari)</div>${last7.length>=2?lineChartSVG(last7,240,100,"var(--cyan)"):`<div class="empty-state" style="padding:20px"><div class="empty-icon" style="font-size:24px">📈</div><p style="font-size:12px">Data log belum cukup</p></div>`}</div>
    </div>
    <div class="card"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><div class="section-title" style="margin-bottom:0">Performa Tim</div><span style="font-size:11px;color:var(--text3)">Klik anggota untuk detail</span></div>${staffRows}</div>`;
}

// ─── STAFF / INTERN DASHBOARD ───────────────────────────────────────────
function renderStaffDashboard() {
  const u = state.currentUser;
  const tasks=(LS.get("dmo_tasks")||[]).filter(t=>t.assignedTo===u.id);
  const logs=(LS.get("dmo_logs")||[]).filter(l=>l.userId===u.id);
  const kpi=calcKPI(tasks), grade=getGrade(kpi);
  const completed=tasks.filter(t=>t.status==="completed").length, overdue=tasks.filter(t=>t.status==="overdue").length, ongoing=tasks.filter(t=>t.status==="ongoing").length;
  const upcoming=tasks.filter(t=>t.status!=="completed").sort((a,b)=>new Date(a.deadline)-new Date(b.deadline)).slice(0,4);
  const trendPoints=Array.from({length:7},(_,i)=>{const ds=weekAgo(6-i);const dl=logs.filter(l=>l.date===ds);return dl.length?{label:fmtDateShort(ds),y:Math.round(dl.reduce((s,l)=>s+l.progress,0)/dl.length)}:null;}).filter(Boolean);

  const upcomingHTML = upcoming.length===0 ? `<div class="empty-state"><div class="empty-icon">🎉</div><p>Semua task selesai!</p></div>` :
    upcoming.map(task=>{const dl=daysLeft(task.deadline);return `
      <div style="display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border);cursor:pointer" onclick="setSubPage({type:'task-detail',id:'${task.id}'})">
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><span style="font-weight:600;font-size:13px">${task.title}</span><span class="weight-badge">bobot ${task.weight}%</span></div>
          <div class="progress-wrap" style="margin-bottom:4px"><div class="progress-fill ${progColor(task.progress)}" style="width:${task.progress}%"></div></div>
          <span style="font-size:11px;color:var(--text3)">${task.progress}% selesai</span>
        </div>
        <div style="text-align:right;flex-shrink:0">${statusBadgeHTML(task.status)}<div style="font-size:11px;color:${dl<0?"var(--red)":dl<=2?"var(--amber)":"var(--text3)"};margin-top:4px">${dl<0?`${Math.abs(dl)}h terlambat`:dl===0?"Hari ini!":dl+"h lagi"}</div></div>
      </div>`}).join("");

  return `
    <div class="page-header"><div><div class="page-title">Hai, ${u.name.split(" ")[0]} 👋</div><div class="page-subtitle">${u.position} — DMO Indibiz Regional 3</div></div></div>
    <div style="display:grid;grid-template-columns:180px 1fr;gap:14px;margin-bottom:14px">
      <div class="card" style="text-align:center;background:var(--bg3)">
        <div class="metric-label">KPI Saya</div>
        <div class="kpi-score" style="color:${grade.color}">${Math.round(kpi*100)}%</div>
        <div style="margin:8px 0"><span style="background:${grade.bg};color:${grade.color};padding:3px 12px;border-radius:99px;font-size:12px;font-weight:700">${grade.label}</span></div>
        <div style="font-size:11px;color:var(--text3)">Bobot tertimbang</div>
      </div>
      <div class="metric-grid" style="margin-bottom:0">
        <div class="metric-card" style="--m-color:var(--accent)"><div class="metric-label">Total Tasks</div><div class="metric-value" style="color:var(--accent)">${tasks.length}</div></div>
        <div class="metric-card" style="--m-color:var(--green)"><div class="metric-label">Selesai</div><div class="metric-value" style="color:var(--green)">${completed}</div></div>
        <div class="metric-card" style="--m-color:var(--amber)"><div class="metric-label">Berjalan</div><div class="metric-value" style="color:var(--amber)">${ongoing}</div></div>
        <div class="metric-card" style="--m-color:var(--red)"><div class="metric-label">Overdue</div><div class="metric-value" style="color:var(--red)">${overdue}</div></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div class="card"><div class="section-title">Deadline Terdekat</div>${upcomingHTML}</div>
      <div class="card"><div class="section-title">Tren Progress Saya</div>${trendPoints.length>=2?lineChartSVG(trendPoints,280,100,"var(--green)"):`<div class="empty-state" style="padding:24px"><p style="font-size:12px">Belum ada log minggu ini</p></div>`}<div style="font-size:11px;color:var(--text3);margin-top:8px;text-align:center">Progress dari log harian</div></div>
    </div>`;
}

// ─── ALL TASKS (Manager) ────────────────────────────────────────────────
