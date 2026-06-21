# ⚡ QUICK START - 5 MENIT

Panduan tercepat untuk mendeploy DMO Logbook.

---

## 🎯 PILIH OPSI

### Opsi A: GitHub Pages (Paling Mudah)
**Waktu: 5-10 menit**

```bash
# 1. Install Git (jika belum)
# Download: https://git-scm.com

# 2. Setup Git
git config --global user.name "Nama Anda"
git config --global user.email "email@gmail.com"

# 3. Initialize & Push
cd dmo-logbook
git init
git add .
git commit -m "Deploy DMO Logbook"
git branch -M main
git remote add origin https://github.com/NAMA/dmo-logbook.git
git push -u origin main
```

**4. Enable Pages:**
- Buka GitHub repository
- Settings → Pages
- Branch: main → Save
- ✅ Done! URL: `https://NAMA.github.io/dmo-logbook/`

---

### Opsi B: Firebase Hosting
**Waktu: 10-15 menit**

```bash
# 1. Install Node.js (jika belum)
# Download: https://nodejs.org (LTS)

# 2. Install Firebase Tools
npm install -g firebase-tools

# 3. Login
firebase login

# 4. Setup & Deploy
cd dmo-logbook
firebase init
# Jawab: Hosting, pilih project, public: ., SPA: y

firebase deploy
# ✅ Done! URL: https://dmo-logbook.firebaseapp.com
```

---

### Opsi C: Keduanya (Recommended)
**Waktu: 20 menit total**

Lakukan Opsi A, kemudian Opsi B.

**Workflow selanjutnya:**
```bash
# Edit file lokal...

# Push ke GitHub
git add . && git commit -m "Update" && git push

# Deploy ke Firebase
firebase deploy

# ✅ Kedua website terupdate!
```

---

## ✨ SELESAI!

Website Anda sekarang **LIVE** dan bisa diakses dari mana saja! 🎉

---

## 🔗 NEXT LINKS

- **Detail Setup?** → Baca [SETUP.md](SETUP.md)
- **Ada Error?** → Cek [SETUP.md#-troubleshooting](SETUP.md#-troubleshooting)
- **Update Website?** → Baca section "Update Setelah Deploy" di [DEPLOYMENT.md](DEPLOYMENT.md)

---

## 💡 TIPS

✓ **Jangan lupa:** Ganti `NAMA` dengan username GitHub/Firebase Anda
✓ **Error "command not found"?** Close dan buka Command Prompt baru
✓ **Website tidak muncul?** Tunggu 2-3 menit, lalu refresh browser (Ctrl+F5)

---

Good luck! 🚀
