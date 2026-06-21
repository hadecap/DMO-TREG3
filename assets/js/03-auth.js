// ============================================================================
// AUTH — Login / Logout
// halaman login dan proses autentikasi sesi.
// ============================================================================

function renderLogin() {
  const users = LS.get("dmo_users")||SEED_USERS;
  const demoItems = users.map(u => {
    const badgeCls = u.role === 'manager' ? 'badge-amber' : u.role === 'intern' ? 'badge-green' : 'badge-blue';
    return `
    <div class="demo-item" onclick="fillLogin('${u.email}','${u.password}')">
      <span class="demo-email">${u.email}</span>
      <span class="badge ${badgeCls}">${u.position||u.role}</span>
    </div>`
  }).join("");
  return `<div class="login-page">
    <div class="login-card">
      <div class="login-logo">
        <div class="logo-icon" style="width:90px;height:90px;margin:0 auto 14px;border-radius:14px;background:#fff;border:1px solid var(--border2);padding:6px;"><img src="Logo Indibiz.png" alt="Indibiz Logo" onerror="this.style.display='none'" style="width:100%;height:100%;object-fit:contain;"/></div>
        <h1>DMO LogBook</h1>
        <p>KPI Monitoring — Digital Marketing Operation</p>
      </div>
      <div class="demo-accounts">
        <div class="demo-title">Akun Demo — klik untuk isi otomatis</div>
        <div style="max-height: 200px; overflow-y: auto; padding-right: 5px;">
            ${demoItems}
        </div>
      </div>
      <div id="login-error"></div>
      <div class="form-group"><label>Email</label><input type="email" id="login-email" placeholder="email@dmo.com" onkeydown="if(event.key==='Enter')doLogin()" /></div>
      <div class="form-group"><label>Password</label><input type="password" id="login-pw" placeholder="••••••••" onkeydown="if(event.key==='Enter')doLogin()" /></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="doLogin()">Masuk →</button>
    </div>
  </div>`;
}

function fillLogin(email, pw) {
  document.getElementById("login-email").value = email;
  document.getElementById("login-pw").value = pw;
}

function doLogin() {
  const email = document.getElementById("login-email").value;
  const pw = document.getElementById("login-pw").value;
  const users = LS.get("dmo_users")||[];
  const user = users.find(u => u.email===email && u.password===pw);
  if (user) { LS.set("dmo_session", user); setState({ currentUser:user, page:"dashboard", subPage:null }); }
  else { document.getElementById("login-error").innerHTML = `<div class="error-msg">Email atau password salah.</div>`; }
}

// ─── SIDEBAR ────────────────────────────────────────────────────────────
