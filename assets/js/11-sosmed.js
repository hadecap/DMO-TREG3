// ============================================================================
// FITUR: Sosmed DMO (embed)
// host iframe modul Sosmed DMO (Manajemen Engagement).
// ============================================================================

function renderSosmedDMO() {
  return `
    <style>
      /* Buat halaman ini full-bleed: hapus padding & max-width container .page */
      .page:has(.sosmed-embed-wrap){ padding:0 !important; max-width:none !important; }
      .sosmed-embed-wrap{ width:100%; height:100vh; line-height:0; }
      .sosmed-embed{ width:100%; height:100%; border:0; display:block; background:#ffffff; }
    </style>
    <div class="sosmed-embed-wrap">
      <iframe class="sosmed-embed"
              src="assets/sosmed/index.html"
              title="Sosmed DMO — Manajemen Engagement & Kegiatan"
              loading="lazy"></iframe>
    </div>`;
}

// ─── FINANCE DMO (Taufiq Only) ────────────────────────────────────────────

// Finance data helpers (isolated namespace with fin_ prefix)
