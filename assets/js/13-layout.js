// ============================================================================
// APP SHELL — Sidebar, Modal, Router
// sidebar/menu, infrastruktur modal, navigasi, dan router render() utama.
// ============================================================================

function renderSidebar() {
  const u = state.currentUser;
  const isManager = u.role==="manager";
  const navItems = [];
  
  if (isManager) {
    // MANAGER sekarang juga punya menu Monitor Magang
    navItems.push(
      {id:"dashboard",label:"Dashboard",icon:"◉"},
      {id:"tasks",label:"Semua Tasks",icon:"◈"},
      {id:"intern-monitor",label:"Monitor Magang",icon:"🎓"},
      {id:"staff",label:"Staff Monitor",icon:"◫"},
      {id:"reports",label:"Laporan",icon:"◑"},
      {id:"calendar",label:"Kalender",icon:"▦"},
      {id:"finance",label:"Finance DMO",icon:"💰"},
      {id:"sosmed",label:"Sosmed DMO",icon:"📱"},
      {id:"akses",label:"Hak Akses",icon:"🔑"}
    );
  } else if (u.role === "staff") {
    // STAFF
    navItems.push(
      {id:"dashboard",label:"Dashboard Saya",icon:"◉"},
      {id:"tasks",label:"Tasks Saya",icon:"◈"},
      {id:"intern-monitor",label:"Monitor Magang",icon:"🎓"},
      {id:"reports",label:"Laporan",icon:"◑"},
      {id:"calendar",label:"Kalender",icon:"▦"}
    );
    // Finance DMO & Sosmed DMO — akses diatur Manager via halaman "Hak Akses"
    if (userHasAccess(u, "finance")) {
      navItems.push({id:"finance",label:"Finance DMO",icon:"💰"});
    }
    if (userHasAccess(u, "sosmed")) {
      navItems.push({id:"sosmed",label:"Sosmed DMO",icon:"📱"});
    }
  } else {
    // INTERN
    navItems.push(
      {id:"dashboard",label:"Dashboard Magang",icon:"◉"},
      {id:"tasks",label:"Daftar Tugas",icon:"◈"},
      {id:"reports",label:"Laporan",icon:"◑"},
      {id:"calendar",label:"Kalender",icon:"▦"}
    );
    // Akses tambahan bila diberikan Manager
    if (userHasAccess(u, "finance")) {
      navItems.push({id:"finance",label:"Finance DMO",icon:"💰"});
    }
    if (userHasAccess(u, "sosmed")) {
      navItems.push({id:"sosmed",label:"Sosmed DMO",icon:"📱"});
    }
  }
  
  const items = navItems.map(item => `
    <button class="nav-item ${state.page===item.id&&!state.subPage?'active':''}" onclick="navigate('${item.id}')">
      <span class="nav-icon">${item.icon}</span>${item.label}
    </button>`).join("");
    
  return `<aside class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-icon"><img src="Logo Indibiz.png" alt="Indibiz Logo" onerror="this.style.display='none'"></div>
      <div><div class="logo-text">DMO LogBook</div><div class="logo-sub">Regional 3 — Indibiz</div></div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section">Menu</div>
      ${items}
    </nav>
    <div class="sidebar-footer">
      <div class="user-card" onclick="navigate('profil')" style="cursor:pointer" title="Buka & edit profil">
        ${avatarHTML(u.name)}
        <div class="user-info"><div class="uname">${u.name.split(" ")[0]}</div><div class="urole">${u.position||u.role}</div></div>
        <span style="margin-left:auto;color:var(--text3);font-size:13px">⚙️</span>
      </div>
      <button class="logout-btn" onclick="doLogout()">Keluar</button>
    </div>
  </aside>`;
}

// ─── MANAGER DASHBOARD ──────────────────────────────────────────────────
function openModal(type, id="") {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "modal-overlay";
  overlay.onclick = e => { if(e.target===overlay) closeModal(); };

  let inner = "";
  if (type==="task-form") inner = renderTaskFormModal();
  else if (type==="task-edit") inner = renderTaskEditModal(id);
  else if (type==="log-form") inner = renderLogFormModal(id);
  else if (type==="edit-realisasi") inner = renderEditRealisasiModal(id);
  else if (type==="add-staff") inner = renderAddStaffModal();

  overlay.innerHTML = `<div class="modal">${inner}</div>`;
  document.body.appendChild(overlay);
  overlay.querySelectorAll("input[type=range]").forEach(r => {
    r.oninput = () => { const display = r.nextElementSibling; if(display) display.textContent = r.value+"%"; };
  });
}

function closeModal() {
  const el = document.getElementById("modal-overlay");
  if (el) el.remove();
}

function navigate(page, subPage=null) {
  setState({page, subPage, reportTab:"daily", taskFilterStaff:"all", taskFilterStatus:"all", myTaskFilter:"all", staffDetailFilter:"all", dokFilterUser:"all", dokSearch:""});
}
function setSubPage(subPage) { setState({subPage}); }
function doLogout() { LS.set("dmo_session",null); setState({currentUser:null,page:"dashboard",subPage:null}); }
function changeCalMonth(dir) { const d=new Date(state.calendarDate); d.setMonth(d.getMonth()+dir); setState({calendarDate:d}); }

// ─── MAIN RENDER ────────────────────────────────────────────────────────
function render() {
  const root = document.getElementById("root");
  if (!state.currentUser) { root.innerHTML = renderLogin(); return; }
  const u = state.currentUser, isManager = u.role==="manager";

  let pageContent = "";
  if (state.subPage) {
    if (state.subPage.type==="task-detail") pageContent = renderTaskDetail(state.subPage.id);
    else if (state.subPage.type==="staff-detail") pageContent = renderStaffDetail(state.subPage.id);
  } else if (state.page==="dashboard") {
    // Intern & Staff sama-sama menggunakan renderStaffDashboard
    pageContent = isManager ? renderManagerDashboard() : renderStaffDashboard();
  } else if (state.page==="tasks") {
    pageContent = isManager ? renderAllTasks() : renderMyTasks();
  } else if (state.page==="intern-monitor" && (u.role==="staff" || isManager)) {
    // Menu spesifik untuk Staff DAN Manager untuk memantau & mendelegasikan tugas ke anak magang
    pageContent = renderInternMonitor();
  } else if (state.page==="staff" && isManager) {
    pageContent = renderStaffMonitor();
  } else if (state.page==="reports") {
    pageContent = renderReports();
  } else if (state.page==="calendar") {
    pageContent = renderCalendar();
  } else if (state.page==="finance" && userHasAccess(u, "finance")) {
    pageContent = renderFinanceDMO();
  } else if (state.page==="sosmed" && userHasAccess(u, "sosmed")) {
    pageContent = renderSosmedDMO();
  } else if (state.page==="akses" && isManager) {
    pageContent = renderAccessControl();
  } else if (state.page==="profil") {
    pageContent = renderProfile();
  }

  root.innerHTML = `
    <div class="app-shell">
      ${renderSidebar()}
      <main class="main"><div class="page">${pageContent}</div></main>
    </div>`;
}

// ─── PROFIL (Semua Akun) ──────────────────────────────────────────────────
// Setiap akun bisa mengubah data dirinya sendiri: nama, email, jabatan & password.
