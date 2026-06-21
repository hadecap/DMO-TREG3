// ============================================================================
// STATE — Global State & Toast
// state aplikasi, setState (memicu render), dan notifikasi toast.
// ============================================================================

let state = {
  currentUser: null,
  page: "dashboard",
  subPage: null,
  reportTab: "daily",
  taskFilterStaff: "all",
  taskFilterStatus: "all",
  myTaskFilter: "all",
  staffDetailFilter: "all",
  calendarDate: new Date(),
  dokFilterUser: "all",
  dokSearch: "",
};

function setState(patch) {
  Object.assign(state, patch);
  render();
}

function showToast(msg, sub="") {
  const existing = document.getElementById("toast-el");
  if (existing) existing.remove();
  const el = document.createElement("div");
  el.id = "toast-el";
  el.className = "toast";
  el.innerHTML = `<span style="font-size:17px">✓</span><div><div class="toast-msg">${msg}</div>${sub?`<div class="toast-sub">${sub}</div>`:""}</div>`;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(), 3000);
}

// ─── LOGIN PAGE ─────────────────────────────────────────────────────────
