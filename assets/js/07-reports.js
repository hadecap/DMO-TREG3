// ============================================================================
// FITUR: Laporan
// halaman laporan / rekap.
// ============================================================================

function renderReports() {
  const tasks=LS.get("dmo_tasks")||[], logs=LS.get("dmo_logs")||[], users=LS.get("dmo_users")||[];
  const isManager=state.currentUser.role==="manager";
  const userMap=Object.fromEntries(users.map(u=>[u.id,u]));
  const myTasks=isManager?tasks:tasks.filter(t=>t.assignedTo===state.currentUser.id);
  const myLogs=isManager?logs:logs.filter(l=>l.userId===state.currentUser.id);
  const teamMembers=users.filter(u=>u.role==="staff"||u.role==="intern");
  const todayStr=dOffset(0);
  const weekDates=Array.from({length:7},(_,i)=>weekAgo(6-i));
  const monthDates=Array.from({length:30},(_,i)=>weekAgo(29-i));
  const tabs=[["daily","📅 Harian"],["weekly","📆 Mingguan"],["monthly","📈 Bulanan"]].map(([k,l])=>`<button class="tab ${state.reportTab===k?"active":""}" onclick="setState({reportTab:'${k}'})">${l}</button>`).join("");

  let content="";
  if (state.reportTab==="daily") {
    const todayLogs=myLogs.filter(l=>l.date===todayStr||l.date===dOffset(-1));
    const teamStatus=isManager?`<div class="card" style="margin-bottom:14px"><div class="section-title">Status Tim Hari Ini</div>${teamMembers.map(s=>{
      const sLogs=logs.filter(l=>l.userId===s.id&&l.date===todayStr);
      const sTasks=tasks.filter(t=>t.assignedTo===s.id&&t.status==="ongoing");
      return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
        ${avatarHTML(s.name,"sm")}<div style="flex:1"><div style="font-weight:600;font-size:13px">${s.name}</div><div style="font-size:11px;color:var(--text3)">${s.position}</div></div>
        <div style="display:flex;gap:8px"><span class="badge ${sLogs.length>0?"badge-green":"badge-gray"}">${sLogs.length>0?`✓ ${sLogs.length} log`:"Belum log"}</span><span class="badge badge-blue">${sTasks.length} aktif</span></div>
      </div>`;}).join("")}</div>`:"";;
    const logsHTML=todayLogs.length===0?`<div class="empty-state"><div class="empty-icon">📝</div><p>Belum ada log hari ini</p><p style="font-size:12px;margin-top:4px">Buka task dan tambahkan daily log</p></div>`:
      todayLogs.map(log=>{const task=myTasks.find(t=>t.id===log.taskId);const user=userMap[log.userId];return `<div class="log-entry">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px">
          <div><span style="font-weight:600;font-size:13px;cursor:pointer;color:var(--accent)" onclick="setSubPage({type:'task-detail',id:'${log.taskId}'})">${task?.title||"Task dihapus"}</span>${isManager?`<span style="margin-left:8px;font-size:11px;color:var(--text3)">· ${user?.name}</span>`:""}</div>
          <div style="display:flex;gap:6px"><span class="log-date">${fmtDate(log.date)}</span><span class="badge badge-blue">${log.progress}%</span></div>
        </div><p class="log-note">${log.notes}</p></div>`;}).join("");
    content=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px">
        <div class="metric-card" style="--m-color:var(--cyan)"><div class="metric-label">Log Hari Ini</div><div class="metric-value" style="color:var(--cyan)">${myLogs.filter(l=>l.date===todayStr).length}</div></div>
        <div class="metric-card" style="--m-color:var(--green)"><div class="metric-label">Task Aktif</div><div class="metric-value" style="color:var(--green)">${myTasks.filter(t=>t.status==="ongoing").length}</div></div>
        <div class="metric-card" style="--m-color:var(--red)"><div class="metric-label">Overdue</div><div class="metric-value" style="color:var(--red)">${myTasks.filter(t=>t.status==="overdue").length}</div></div>
      </div>${teamStatus}<div class="card"><div class="section-title">Log Hari Ini & Kemarin</div>${logsHTML}</div>`;
  } else if (state.reportTab==="weekly") {
    const weekLogs=myLogs.filter(l=>weekDates.includes(l.date));
    const weekProgress=weekDates.map(ds=>{const dl=myLogs.filter(l=>l.date===ds);return{label:fmtDateShort(ds),value:dl.length?Math.round(dl.reduce((s,l)=>s+l.progress,0)/dl.length):0};});
    const staffSummary=isManager?teamMembers.map(s=>{const sTasks=tasks.filter(t=>t.assignedTo===s.id);const kpi=calcKPI(sTasks);const grade=getGrade(kpi);const wl=logs.filter(l=>l.userId===s.id&&weekDates.includes(l.date));return `<tr><td><div style="display:flex;align-items:center;gap:8px">${avatarHTML(s.name,"sm")}<div><div style="font-weight:700">${s.name}</div><div style="font-size:10px;color:var(--text3)">${s.position}</div></div></div></td><td class="mono" style="text-align:center">${wl.length}</td><td class="mono" style="text-align:center;color:var(--green);font-weight:700">${sTasks.filter(t=>t.status==="completed").length}</td><td class="mono" style="text-align:center;font-weight:700;color:${grade.color}">${Math.round(kpi*100)}%</td><td><span style="background:${grade.bg};color:${grade.color};padding:2px 8px;border-radius:6px;font-size:12px;font-weight:700">${grade.label}</span></td></tr>`}).join(""):"";
    const weekLogsHTML=weekLogs.length===0?`<div class="empty-state"><div class="empty-icon">📋</div><p>Belum ada log minggu ini</p></div>`:
      [...weekLogs].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(log=>{const task=myTasks.find(t=>t.id===log.taskId);const user=userMap[log.userId];return `<div class="log-entry"><div style="display:flex;justify-content:space-between;margin-bottom:3px"><div><span style="font-weight:600;font-size:12px">${task?.title||"?"}</span>${isManager?`<span style="margin-left:6px;font-size:11px;color:var(--text3)">· ${user?.name?.split(" ")[0]}</span>`:""}</div><div style="display:flex;gap:5px"><span class="log-date">${fmtDate(log.date)}</span><span class="badge badge-blue" style="font-size:10px">${log.progress}%</span></div></div><p class="log-note" style="font-size:12px">${log.notes}</p></div>`;}).join("");
    content=`
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px">
        <div class="metric-card" style="--m-color:var(--cyan)"><div class="metric-label">Total Log</div><div class="metric-value" style="color:var(--cyan)">${weekLogs.length}</div><div class="metric-sub">7 hari terakhir</div></div>
        <div class="metric-card" style="--m-color:var(--green)"><div class="metric-label">Task Selesai</div><div class="metric-value" style="color:var(--green)">${myTasks.filter(t=>t.status==="completed").length}</div></div>
        <div class="metric-card" style="--m-color:var(--amber)"><div class="metric-label">Task Berjalan</div><div class="metric-value" style="color:var(--amber)">${myTasks.filter(t=>t.status==="ongoing").length}</div></div>
        <div class="metric-card" style="--m-color:var(--red)"><div class="metric-label">Overdue</div><div class="metric-value" style="color:var(--red)">${myTasks.filter(t=>t.status==="overdue").length}</div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px">
        <div class="card"><div class="section-title">Progress Harian (7 Hari)</div>${barChartHTML(weekProgress,90)}</div>
        <div class="card"><div class="section-title">Tren Mingguan</div>${weekProgress.filter(d=>d.value>0).length>=2?lineChartSVG(weekProgress.filter(d=>d.value>0).map(d=>({label:d.label,y:d.value})),260,100,"var(--purple)"):`<div class="empty-state" style="padding:20px"><p style="font-size:12px">Data belum cukup</p></div>`}</div>
      </div>
      ${isManager?`<div class="card" style="margin-bottom:14px"><div class="section-title">Ringkasan Mingguan per Anggota</div><div class="table-wrap"><table><thead><tr><th>Anggota</th><th>Log Minggu Ini</th><th>Task Selesai</th><th>KPI</th><th>Grade</th></tr></thead><tbody>${staffSummary}</tbody></table></div></div>`:""}
      <div class="card"><div class="section-title">Log Minggu Ini</div>${weekLogsHTML}</div>`;
  } else {
    const staffSummary=teamMembers.map(s=>{const sTasks=tasks.filter(t=>t.assignedTo===s.id);const kpi=calcKPI(sTasks);const grade=getGrade(kpi);const logCount=(LS.get("dmo_logs")||[]).filter(l=>l.userId===s.id&&monthDates.includes(l.date)).length;return{...s,tasks:sTasks,kpi,grade,logCount,completed:sTasks.filter(t=>t.status==="completed").length};});
    const teamTable=isManager?`<div class="card" style="margin-bottom:14px;border:1px solid var(--border2)"><div style="display:flex;align-items:center;gap:10px;margin-bottom:16px"><span style="font-size:16px">📊</span><div class="section-title" style="margin-bottom:0">Total Skor Tertimbang Per Anggota</div></div><div class="table-wrap"><table><thead><tr><th>Nama Anggota</th><th>Role / Posisi</th><th>Total Tasks</th><th>Selesai</th><th>Total Skor</th><th>Grade</th><th>Total Log</th></tr></thead><tbody>${staffSummary.map(s=>{const pct=Math.round(s.kpi*100);return`<tr><td><div style="display:flex;align-items:center;gap:10px">${avatarHTML(s.name,"sm")}<div><div style="font-weight:700">${s.name} ${s.role==="intern"?"(Intern)":""}</div></div></div></td><td style="font-size:12px;color:var(--text2);font-style:italic">${s.position}</td><td class="mono" style="text-align:center">${s.tasks.length}</td><td class="mono" style="text-align:center;color:var(--green);font-weight:700">${s.completed}</td><td><div style="display:flex;align-items:center;gap:8px"><div class="progress-wrap" style="flex:1;min-width:80px"><div class="progress-fill ${progColor(pct)}" style="width:${pct}%"></div></div><span class="mono" style="font-weight:800;color:${s.grade.color};font-size:14px;min-width:40px">${pct}%</span></div></td><td><span style="display:inline-flex;align-items:center;gap:4px;background:${s.grade.bg};color:${s.grade.color};padding:3px 12px;border-radius:99px;font-size:12px;font-weight:700">${s.grade.label}</span></td><td class="mono" style="text-align:center">${s.logCount}</td></tr>`}).join("")}</tbody></table></div><div style="border-top:1px solid var(--border);margin-top:10px;padding-top:10px;font-size:10px;color:var(--text3);display:flex;gap:16px;flex-wrap:wrap"><span>📌 Skor dihitung berdasarkan weighted progress per task KPI masing-masing anggota</span><span>|</span><span>Grade: ⭐A ≥90% · ✅B ≥80% · 🟡C ≥70% · 🔴D &lt;70%</span></div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px">
        <div class="card"><div class="section-title">KPI Score per Anggota</div>${barChartHTML(staffSummary.map(s=>({label:s.name.split(" ")[0],value:Math.round(s.kpi*100)})),90)}</div>
        <div class="card"><div class="section-title">Distribusi Task</div><div class="donut-wrap">${donutSVG([{value:tasks.filter(t=>t.status==="completed").length,color:"var(--green)"},{value:tasks.filter(t=>t.status==="ongoing").length,color:"var(--accent)"},{value:tasks.filter(t=>t.status==="overdue").length,color:"var(--red)"}],120)}<div class="donut-legend">${[["Selesai","var(--green)",tasks.filter(t=>t.status==="completed").length],["Berjalan","var(--accent)",tasks.filter(t=>t.status==="ongoing").length],["Overdue","var(--red)",tasks.filter(t=>t.status==="overdue").length]].map(([l,c,v])=>`<div class="legend-item"><div class="legend-dot" style="background:${c}"></div><span style="color:var(--text2);font-size:12px">${l}</span><span style="margin-left:auto;font-weight:700;color:${c};font-family:'JetBrains Mono'">${v}</span></div>`).join("")}</div></div></div>
      </div>`:
      `<div style="display:grid;grid-template-columns:180px 1fr;gap:14px;margin-bottom:14px"><div class="card" style="text-align:center;background:var(--bg3)"><div class="metric-label">KPI Bulanan</div><div class="kpi-score" style="color:${getGrade(calcKPI(myTasks)).color}">${Math.round(calcKPI(myTasks)*100)}%</div><div style="margin:8px 0"><span style="background:${getGrade(calcKPI(myTasks)).bg};color:${getGrade(calcKPI(myTasks)).color};padding:3px 12px;border-radius:99px;font-size:12px;font-weight:700">${getGrade(calcKPI(myTasks)).label}</span></div></div><div class="metric-grid" style="margin-bottom:0">${[["Total Log",(LS.get("dmo_logs")||[]).filter(l=>l.userId===state.currentUser.id&&monthDates.includes(l.date)).length,"var(--cyan)"],["Selesai",myTasks.filter(t=>t.status==="completed").length,"var(--green)"],["Berjalan",myTasks.filter(t=>t.status==="ongoing").length,"var(--amber)"],["Overdue",myTasks.filter(t=>t.status==="overdue").length,"var(--red)"]].map(([l,v,c])=>`<div class="metric-card" style="--m-color:${c}"><div class="metric-label">${l}</div><div class="metric-value" style="color:${c}">${v}</div></div>`).join("")}</div></div>`;
    const kpiRows=myTasks.map(task=>{const capai=task.target>0?Math.min(task.realisasi/task.target,1):0;const skor=(capai*task.weight).toFixed(1);return `<tr class="row-link" onclick="setSubPage({type:'task-detail',id:'${task.id}'})"><td style="font-weight:600;font-size:13px">${task.title}</td><td><span class="badge badge-cyan" style="font-size:10px">${task.kpiParam}</span></td><td><span class="weight-badge">${task.weight}%</span></td><td class="mono" style="font-size:12px">${numFmt(task.target)}</td><td class="mono" style="font-size:12px;color:${task.realisasi>=task.target?"var(--green)":"var(--amber)"};font-weight:700">${numFmt(task.realisasi)}</td><td><div style="display:flex;align-items:center;gap:6px"><div class="progress-wrap" style="width:50px"><div class="progress-fill ${progColor(Math.round(capai*100))}" style="width:${Math.round(capai*100)}%"></div></div><span class="mono" style="font-size:11px">${Math.round(capai*100)}%</span></div></td><td class="mono" style="font-weight:700;color:var(--accent)">${skor}%</td><td>${statusBadgeHTML(task.status)}</td></tr>`}).join("");
    const totalKpi=calcKPI(myTasks), totalGrade=getGrade(totalKpi);
    content=`${teamTable}<div class="card"><div class="section-title">Detail KPI per Task (Bulan Ini)</div><div class="table-wrap"><table><thead><tr><th>Task</th><th>KPI Param</th><th>Bobot</th><th>Target</th><th>Realisasi</th><th>% Capai</th><th>Skor Tertimbang</th><th>Status</th></tr></thead><tbody>${kpiRows}</tbody></table></div><div style="border-top:1px solid var(--border);margin-top:8px;padding-top:12px;display:flex;justify-content:flex-end;gap:16px"><span style="font-size:13px;color:var(--text2)">Total KPI Score:</span><span class="mono" style="font-weight:800;font-size:16px;color:${totalGrade.color}">${Math.round(totalKpi*100)}% — ${totalGrade.label}</span></div></div>`;
  }
  return `
    <div class="page-header"><div><div class="page-title">Laporan KPI</div><div class="page-subtitle">Harian · Mingguan · Bulanan</div></div></div>
    <div class="tabs">${tabs}</div>
    ${content}`;
}

// ─── CALENDAR ───────────────────────────────────────────────────────────
