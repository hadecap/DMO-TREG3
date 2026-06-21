// ============================================================================
// FITUR: Hak Akses (Manager)
// Manager mengatur akses section Sosmed DMO & Finance DMO per akun.
// ============================================================================

function renderAccessControl() {
  const users = (LS.get("dmo_users") || []).filter(u => u.role !== "manager");
  const acc = getAccess();
  const sosmedCount = acc.sosmed.length;
  const financeCount = acc.finance.length;

  const sw = (uid, section) => {
    const on = (acc[section] || []).includes(uid);
    return `<button class="acc-switch ${on ? "on" : ""}" onclick="toggleAccess('${uid}','${section}')" title="${on ? "Klik untuk mencabut akses" : "Klik untuk memberi akses"}">
      <span class="acc-knob"></span>
    </button>`;
  };

  const rows = users.map(u => {
    const roleBadge = u.role === "intern"
      ? `<span class="badge badge-green" style="font-size:9px;padding:2px 7px">Magang</span>`
      : `<span class="badge badge-blue" style="font-size:9px;padding:2px 7px">Staff</span>`;
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          ${avatarHTML(u.name,"sm")}
          <div>
            <div style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px">${u.name} ${roleBadge}</div>
            <div style="font-size:12px;color:var(--text3)">${u.position || u.role} · ${u.email}</div>
          </div>
        </div>
      </td>
      <td style="text-align:center">${sw(u.id,"sosmed")}</td>
      <td style="text-align:center">${sw(u.id,"finance")}</td>
    </tr>`;
  }).join("");

  return `
    <style>
      .acc-switch { position:relative; width:46px; height:26px; border-radius:99px; border:none; cursor:pointer; background:var(--bg4); transition:background .18s ease; padding:0; vertical-align:middle; }
      .acc-switch.on { background:linear-gradient(135deg,var(--accent),var(--accent2)); }
      .acc-knob { position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 2px 5px rgba(0,0,0,0.25); transition:left .18s ease; }
      .acc-switch.on .acc-knob { left:23px; }
      .acc-table { width:100%; border-collapse:collapse; }
      .acc-table th { padding:12px 16px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.4px; color:var(--text3); border-bottom:1px solid var(--border); white-space:nowrap; }
      .acc-table td { padding:14px 16px; border-bottom:1px solid var(--border); font-size:13px; color:var(--text); vertical-align:middle; }
      .acc-table tr:last-child td { border-bottom:none; }
      .acc-table tr:hover td { background:var(--bg3); }
      .acc-colhead { display:inline-flex; align-items:center; gap:6px; }
    </style>

    <div class="page-header">
      <div>
        <div class="page-title">🔑 Hak Akses</div>
        <div class="page-subtitle">Atur akun mana saja yang boleh mengakses section Sosmed DMO & Finance DMO.</div>
      </div>
    </div>

    <div class="card" style="display:flex;gap:24px;align-items:center;margin-bottom:18px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:22px">📱</span>
        <div><div style="font-size:12px;color:var(--text3)">Punya akses Sosmed DMO</div><div style="font-weight:700;font-size:18px">${sosmedCount} akun</div></div>
      </div>
      <div style="width:1px;height:34px;background:var(--border)"></div>
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:22px">💰</span>
        <div><div style="font-size:12px;color:var(--text3)">Punya akses Finance DMO</div><div style="font-weight:700;font-size:18px">${financeCount} akun</div></div>
      </div>
      <div style="flex:1"></div>
      <div style="font-size:12px;color:var(--text3);max-width:280px">Sebagai Manager, kamu otomatis punya akses penuh ke semua section. Perubahan langsung tersimpan.</div>
    </div>

    <div class="card" style="padding:0;overflow:hidden">
      <div style="overflow-x:auto">
        <table class="acc-table">
          <thead>
            <tr>
              <th style="text-align:left">Anggota</th>
              <th style="text-align:center"><span class="acc-colhead">📱 Sosmed DMO</span></th>
              <th style="text-align:center"><span class="acc-colhead">💰 Finance DMO</span></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

// ─── SOSMED DMO (Afif & Mahdanu) ──────────────────────────────────────────
// Modul Manajemen Engagement & kegiatan lainnya, disematkan sebagai iframe
// mandiri agar lifecycle, Chart.js, dan event listener-nya tetap utuh dan
// tidak ikut ter-reset saat aplikasi utama me-render ulang #root.
