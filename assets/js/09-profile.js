// ============================================================================
// FITUR: Profil
// edit data diri & ganti password tiap akun.
// ============================================================================

function profMsg(text, ok) {
  const el = document.getElementById("prof-msg");
  if (!el) return;
  el.innerHTML = `<div style="margin-top:4px;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:500;
    background:${ok ? "var(--green-bg)" : "var(--red-bg)"};color:${ok ? "var(--green)" : "var(--red)"}">${text}</div>`;
}

function persistUserUpdate(updated) {
  const users = LS.get("dmo_users") || [];
  const idx = users.findIndex(x => x.id === updated.id);
  if (idx >= 0) users[idx] = updated;
  LS.set("dmo_users", users);
  LS.set("dmo_session", updated);
  state.currentUser = updated;
}

function saveProfileInfo() {
  const u = state.currentUser;
  const name = (document.getElementById("prof-name").value || "").trim();
  const email = (document.getElementById("prof-email").value || "").trim().toLowerCase();
  const position = (document.getElementById("prof-position").value || "").trim();

  if (!name) return profMsg("Nama tidak boleh kosong.", false);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return profMsg("Format email tidak valid.", false);
  const users = LS.get("dmo_users") || [];
  if (users.some(x => x.id !== u.id && (x.email || "").toLowerCase() === email))
    return profMsg("Email itu sudah dipakai akun lain.", false);

  persistUserUpdate({ ...u, name, email, position });
  showToast("Profil berhasil diperbarui!", name);
  render();
}

function changePassword() {
  const u = state.currentUser;
  const cur  = document.getElementById("prof-curpw").value || "";
  const npw  = document.getElementById("prof-newpw").value || "";
  const conf = document.getElementById("prof-confpw").value || "";

  if (cur !== u.password) return profMsg("Password saat ini salah.", false);
  if (npw.length < 4)     return profMsg("Password baru minimal 4 karakter.", false);
  if (npw !== conf)       return profMsg("Konfirmasi password tidak cocok.", false);
  if (npw === cur)        return profMsg("Password baru sama dengan yang lama.", false);

  persistUserUpdate({ ...u, password: npw });
  showToast("Password berhasil diubah!");
  render();
}

function renderProfile() {
  const u = state.currentUser;
  const roleLabel = u.role === "manager" ? "Manager" : u.role === "intern" ? "Magang" : "Staff";
  const roleBadge = u.role === "manager" ? "badge-purple" : u.role === "intern" ? "badge-green" : "badge-blue";

  return `
    <div class="page-header">
      <div>
        <div class="page-title">⚙️ Profil Saya</div>
        <div class="page-subtitle">Kelola data diri & keamanan akunmu.</div>
      </div>
    </div>

    <div class="card" style="display:flex;align-items:center;gap:16px;margin-bottom:18px">
      <div style="transform:scale(1.25);transform-origin:left center;margin-right:8px">${avatarHTML(u.name)}</div>
      <div>
        <div style="font-weight:700;font-size:18px">${u.name}</div>
        <div style="font-size:13px;color:var(--text3);margin-top:2px">${u.email} · <span class="badge ${roleBadge}" style="font-size:10px;padding:2px 8px">${roleLabel}</span></div>
      </div>
    </div>

    <div id="prof-msg"></div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-top:14px">
      <div class="card">
        <div class="section-title" style="font-size:15px;margin-bottom:14px">👤 Data Diri</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Nama Lengkap</label>
            <input id="prof-name" class="dok-search" style="width:100%;margin-top:4px" value="${(u.name||"").replace(/"/g,"&quot;")}" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Email</label>
            <input id="prof-email" type="email" class="dok-search" style="width:100%;margin-top:4px" value="${(u.email||"").replace(/"/g,"&quot;")}" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Jabatan / Posisi</label>
            <input id="prof-position" class="dok-search" style="width:100%;margin-top:4px" value="${(u.position||"").replace(/"/g,"&quot;")}" />
          </div>
          <div style="font-size:11px;color:var(--text3)">Peran akun: <b>${roleLabel}</b> (hanya bisa diubah oleh Manager).</div>
          <button class="btn btn-primary" style="margin-top:4px" onclick="saveProfileInfo()">Simpan Perubahan</button>
        </div>
      </div>

      <div class="card">
        <div class="section-title" style="font-size:15px;margin-bottom:14px">🔒 Ubah Password</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Password Saat Ini</label>
            <input id="prof-curpw" type="password" class="dok-search" style="width:100%;margin-top:4px" placeholder="••••••" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Password Baru</label>
            <input id="prof-newpw" type="password" class="dok-search" style="width:100%;margin-top:4px" placeholder="min. 4 karakter" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--text3);font-weight:600">Konfirmasi Password Baru</label>
            <input id="prof-confpw" type="password" class="dok-search" style="width:100%;margin-top:4px" placeholder="ulangi password baru" />
          </div>
          <button class="btn btn-primary" style="margin-top:4px" onclick="changePassword()">Ubah Password</button>
        </div>
      </div>
    </div>`;
}

// ─── HAK AKSES (Manager Only) ─────────────────────────────────────────────
// Manager mengatur siapa saja yang boleh mengakses section Sosmed DMO & Finance DMO.
