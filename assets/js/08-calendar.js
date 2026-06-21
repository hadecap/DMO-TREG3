// ============================================================================
// FITUR: Kalender
// kalender kegiatan.
// ============================================================================

function renderCalendar() {
  const allTasks=LS.get("dmo_tasks")||[];
  const tasks=state.currentUser.role!=="manager"?allTasks.filter(t=>t.assignedTo===state.currentUser.id):allTasks;
  const year=state.calendarDate.getFullYear(), month=state.calendarDate.getMonth();
  const firstDay=new Date(year,month,1).getDay(), daysInMonth=new Date(year,month+1,0).getDate();
  const cells=[]; for(let i=0;i<firstDay;i++)cells.push(null); for(let d2=1;d2<=daysInMonth;d2++)cells.push(d2); while(cells.length%7!==0)cells.push(null);
  const tasksByDate={};
  tasks.forEach(t=>{if(t.deadline){if(!tasksByDate[t.deadline])tasksByDate[t.deadline]=[];tasksByDate[t.deadline].push(t);}});
  const todayStr=new Date().toISOString().split("T")[0];
  const months=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const days=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
  const pillColor={completed:"#16a34a",ongoing:"#2563eb",overdue:"#dc2626"};
  const dayHeaders=days.map(d=>`<div style="background:var(--bg3);padding:8px;text-align:center;font-size:11px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:.04em">${d}</div>`).join("");
  const cellsHTML=cells.map(day=>{
    if(!day) return `<div style="background:var(--bg);min-height:90px"></div>`;
    const dateStr=`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const dayTasks=tasksByDate[dateStr]||[];
    const isToday=dateStr===todayStr;
    const pillsHTML=dayTasks.slice(0,2).map(t=>`<div style="font-size:9px;padding:2px 5px;border-radius:4px;margin-bottom:2px;background:${pillColor[t.status]||"#888"}22;color:${pillColor[t.status]};cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" onclick="setSubPage({type:'task-detail',id:'${t.id}'})">${t.title}</div>`).join("");
    const more=dayTasks.length>2?`<div style="font-size:9px;color:var(--text3)">+${dayTasks.length-2}</div>`:"";
    return `<div style="background:${isToday?"var(--accent-glow)":"var(--bg2)"};min-height:90px;padding:7px;${isToday?"border:1px solid var(--accent)":""}">
      <div style="font-size:12px;font-weight:${isToday?800:500};color:${isToday?"var(--accent)":"var(--text2)"};margin-bottom:4px">${day}</div>
      ${pillsHTML}${more}
    </div>`;
  }).join("");
  const legend=Object.entries(pillColor).map(([s,c])=>`<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2)"><div style="width:8px;height:8px;border-radius:2px;background:${c}"></div>${s==="completed"?"Selesai":s==="ongoing"?"Berjalan":"Overdue"}</div>`).join("");
  return `
    <div class="page-header">
      <div><div class="page-title">Kalender Deadline</div><div class="page-subtitle">Task berdasarkan deadline</div></div>
      <div style="display:flex;align-items:center;gap:10px">
        <button class="btn btn-ghost btn-sm" onclick="changeCalMonth(-1)">←</button>
        <span style="font-weight:700;font-size:14px;min-width:160px;text-align:center">${months[month]} ${year}</span>
        <button class="btn btn-ghost btn-sm" onclick="changeCalMonth(1)">→</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1px;background:var(--border);border-radius:12px;overflow:hidden">${dayHeaders}${cellsHTML}</div>
    <div style="display:flex;gap:14px;margin-top:14px">${legend}</div>`;
}

// ─── MODALS ─────────────────────────────────────────────────────────────
