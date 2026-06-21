// ============================================================================
// BOOT — Inisialisasi Aplikasi
// Dijalankan paling akhir: init storage, pulihkan sesi, render.
// ============================================================================

initStorage();
const saved = LS.get("dmo_session");
if (saved) state.currentUser = saved;
render();
