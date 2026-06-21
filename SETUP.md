# 🚀 DMO LOGBOOK - SETUP & DEPLOYMENT GUIDE

**Panduan lengkap untuk deploy DMO Logbook ke GitHub Pages & Firebase**

---

## 📋 DAFTAR ISI
1. [Persyaratan](#persyaratan)
2. [Setup Lokal](#setup-lokal)
3. [GitHub Pages](#github-pages)
4. [Firebase](#firebase)
5. [Keduanya](#keduanya)
6. [Troubleshooting](#troubleshooting)

---

## ✅ PERSYARATAN

- **Git** - Download dari https://git-scm.com
- **GitHub Account** - Daftar di https://github.com (gratis)
- **Node.js** (untuk Firebase) - Download dari https://nodejs.org (LTS version)
- **Google Account** (untuk Firebase) - Sudah punya? Bisa dipakai!
- **Text Editor** - VS Code (https://code.visualstudio.com) recommended
- **Koneksi Internet** - Stabil diperlukan

---

## 🏠 SETUP LOKAL

### Step 1: Extract File
```bash
# File sudah diekstrak, struktur folder:
dmo-logbook/
├── index.html
├── firebase.json
├── .gitignore
├── .nojekyll
├── README.md
├── SETUP.md
├── Logo Indibiz.png
└── assets/
    ├── js/
    ├── styles.css
    └── sosmed/
```

### Step 2: Buka dengan Text Editor
1. Buka VS Code (atau editor favorit Anda)
2. File → Open Folder → Pilih folder `dmo-logbook`
3. Sekarang Anda siap untuk editing

### Step 3: Test Lokal (Optional)
Untuk test website sebelum deploy:
```bash
# Jika punya Python
python -m http.server 8000

# Jika punya Node.js
npx http-server

# Atau cukup double-click index.html di folder
```

Akses di browser: `http://localhost:8000`

---

## 🐙 GITHUB PAGES - STEP BY STEP

### Step 1: Install Git
- Download dari https://git-scm.com
- Jalankan installer (default settings OK)
- Buka Command Prompt baru (close & open ulang)
- Test: `git --version`

### Step 2: Buat Akun GitHub
1. Buka https://github.com
2. Klik "Sign up"
3. Isi email, password, username
4. Verifikasi email Anda
5. **Selesai!**

### Step 3: Konfigurasi Git Lokal
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email@gmail.com"
```

### Step 4: Initialize Repository
```bash
# Masuk ke folder dmo-logbook
cd path/to/dmo-logbook

# Initialize git
git init
git add .
git commit -m "Initial commit - DMO Logbook"
git branch -M main
```

### Step 5: Buat Repository di GitHub
1. Login ke https://github.com
2. Klik **+** di kanan atas → **New repository**
3. Isikan:
   - **Repository name**: `dmo-logbook`
   - **Description**: `DMO Logbook - KPI Monitoring System` (optional)
   - Pilih **Public** (PENTING!)
   - **DON'T** check "Initialize with README"
4. Klik **Create repository**

### Step 6: Push ke GitHub
```bash
git remote add origin https://github.com/USERNAME/dmo-logbook.git
git push -u origin main
```

**Ganti USERNAME dengan GitHub username Anda!**

Jika diminta login, gunakan username GitHub + personal access token:
1. GitHub → Settings → Developer settings → Personal access tokens
2. Generate token dengan scope "repo"
3. Copy token, gunakan sebagai password

### Step 7: Aktifkan GitHub Pages
1. Buka repository di GitHub
2. Klik **Settings** (ikon gear)
3. Di sidebar, klik **Pages**
4. Di bagian "Source":
   - Branch: **main**
   - Folder: **/ (root)**
   - Klik **Save**
5. Tunggu 2-3 menit
6. URL akan muncul: `https://USERNAME.github.io/dmo-logbook/`

**✅ Website sudah LIVE di GitHub Pages!**

### Update Setiap Kali Ada Perubahan
```bash
git add .
git commit -m "Deskripsi perubahan"
git push
```

---

## 🔥 FIREBASE HOSTING - STEP BY STEP

### Step 1: Install Node.js
1. Buka https://nodejs.org
2. Download **LTS version**
3. Install (default settings OK)
4. Buka Command Prompt baru
5. Test: `node --version` dan `npm --version`

### Step 2: Install Firebase Tools
```bash
npm install -g firebase-tools
```

Tunggu sampai selesai (2-5 menit).

### Step 3: Buat Project Firebase
1. Buka https://firebase.google.com
2. Klik **Go to console** (kanan atas)
3. Login dengan Google account
4. Klik **Create a project** atau **+ Add project**
5. Isikan:
   - **Project name**: `dmo-logbook`
   - **Country**: Indonesia
   - Accept terms
6. Klik **Create project**
7. Tunggu proses selesai (~1 menit)
8. Klik **Continue**

### Step 4: Login ke Firebase
```bash
firebase login
```

Browser akan membuka halaman login. Login dengan akun Google Anda dan klik **Allow**.

### Step 5: Initialize Firebase di Folder
```bash
# Pastikan di folder dmo-logbook
cd path/to/dmo-logbook

# Initialize
firebase init
```

Jawab pertanyaan:
```
? Which Firebase features do you want?
→ Pilih: Hosting (gunakan space untuk select)

? Which project do you want to associate?
→ Pilih: dmo-logbook

? What's your public directory?
→ Ketik: . (titik)

? Configure as single-page app?
→ Ketik: y (yes)

? Set up automatic builds and deploys with GitHub?
→ Ketik: n (no)
```

### Step 6: Deploy ke Firebase
```bash
firebase deploy
```

Tunggu sampai selesai. Output akan menunjukkan:
```
✓ Deploy complete!

Project Console: https://console.firebase.google.com/project/dmo-logbook
Hosting URL: https://dmo-logbook.firebaseapp.com
```

**✅ Website sudah LIVE di Firebase!**

### Update Setiap Kali Ada Perubahan
```bash
firebase deploy
```

---

## ⭐ KEDUANYA - RECOMMENDED SETUP

Jika ingin deploy ke GitHub Pages + Firebase:

### Workflow Harian
```bash
# 1. Edit file lokal (index.html, CSS, JS, dll)

# 2. Push ke GitHub Pages
git add .
git commit -m "Deskripsi perubahan"
git push

# 3. Deploy ke Firebase
firebase deploy

# Done! Kedua website terupdate.
```

### Keuntungan:
- ✅ Backup otomatis di 2 tempat
- ✅ GitHub untuk version control & history
- ✅ Firebase untuk kecepatan global + analytics
- ✅ Gratis (dalam batas reasonable)

---

## 🆘 TROUBLESHOOTING

### "git: command not found"
**Solusi**: Git belum terinstall atau tidak di PATH
```bash
# Windows: Install dari https://git-scm.com
# Mac: brew install git
# Linux: sudo apt install git
# Lalu close dan buka Command Prompt baru
```

### "firebase: command not found"
**Solusi**: Firebase Tools belum terinstall atau Node.js belum
```bash
# Install Node.js dari https://nodejs.org
# Lalu install Firebase Tools:
npm install -g firebase-tools
# Buka Command Prompt baru
firebase --version
```

### Website tidak muncul di GitHub Pages
**Solusi**:
1. Tunggu 2-3 menit (GitHub butuh waktu generate)
2. Refresh browser: Ctrl + F5 (force refresh)
3. Cek Settings → Pages → pastikan "main" branch dipilih
4. Cek file index.html ada di root folder

### Website tidak muncul di Firebase
**Solusi**:
1. Refresh browser setelah deploy selesai
2. Cek `firebase.json` sudah benar
3. Cek output firebase deploy, ada error?
4. Coba lagi: `firebase deploy --force`

### "Cannot read property of undefined"
**Solusi**: Masalah di JavaScript file
1. Buka Developer Tools (F12)
2. Cek Console untuk error message
3. Cek apakah semua file JS ter-load (Network tab)
4. Pastikan urutan script loading benar di index.html

### GitHub Pages menunjukkan "File not found"
**Solusi**:
1. Cek Settings → Pages → Source apakah "main"?
2. Cek apakah public file ada di root (bukan subfolder)?
3. Cek case sensitivity (GitHub case-sensitive!)
4. Cek file index.html ada?

### Custom Domain
Jika mau pakai custom domain (nama domain sendiri):

**GitHub Pages:**
1. Beli domain (Niagahoster, Namecheap, dll)
2. Settings → Pages → Custom domain
3. Ikuti DNS setup

**Firebase:**
1. Firebase Console → Hosting
2. Custom domain
3. Ikuti setup CNAME record

---

## 📊 FILE STRUCTURE

```
dmo-logbook/
│
├── index.html                 ← File utama (jangan ubah nama!)
├── firebase.json              ← Config Firebase
├── .gitignore                 ← Git config
├── .nojekyll                  ← GitHub Pages config
├── README.md                  ← Dokumentasi
├── SETUP.md                   ← File ini
├── Logo Indibiz.png           ← Asset
│
└── assets/
    ├── styles.css             ← Styling
    ├── js/                    ← JavaScript modules
    │   ├── 00-data.js
    │   ├── 01-core.js
    │   ├── 02-state.js
    │   ├── 03-auth.js
    │   ├── 04-dashboard.js
    │   ├── 05-tasks.js
    │   ├── 06-monitor.js
    │   ├── 07-reports.js
    │   ├── 08-calendar.js
    │   ├── 09-profile.js
    │   ├── 10-access.js
    │   ├── 11-sosmed.js
    │   ├── 12-finance.js
    │   ├── 13-layout.js
    │   └── 99-boot.js
    │
    └── sosmed/                ← Social media module
        ├── index.html
        ├── style.css
        ├── script.js
        ├── data.js
        └── Logo Indibiz.png
```

---

## 📱 TESTING CHECKLIST

Sebelum share ke public:
- [ ] Test di Chrome, Firefox, Safari
- [ ] Test di mobile (iPhone, Android)
- [ ] Buka DevTools (F12), cek tidak ada error
- [ ] Cek semua link working
- [ ] Cek semua gambar tampil
- [ ] Cek responsive design
- [ ] Cek loading time

---

## 🔐 SECURITY TIPS

1. **Jangan commit sensitive data**
   - API keys, passwords, tokens
   - Gunakan `.gitignore` untuk exclude files

2. **Keep dependencies updated**
   - Regularlycheck untuk updates
   - Update npm packages jika pakai

3. **Use HTTPS**
   - GitHub Pages: Automatic
   - Firebase: Automatic

4. **Backup reguler**
   - Backup local copy
   - GitHub adalah backup juga

---

## 📚 RESOURCES

- **Git**: https://git-scm.com/doc
- **GitHub**: https://docs.github.com
- **Firebase**: https://firebase.google.com/docs
- **MDN Web Docs**: https://developer.mozilla.org
- **Stack Overflow**: https://stackoverflow.com

---

## ❓ FREQUENTLY ASKED QUESTIONS

### Q: Apa perbedaan GitHub Pages dan Firebase?
A: GitHub Pages gratis, mudah, untuk version control. Firebase lebih cepat (CDN global), ada analytics, tapi setup lebih kompleks.

### Q: Biaya hosting berapa?
A: **GRATIS!** GitHub Pages free selamanya. Firebase free dengan limit traffic tinggi.

### Q: Bisa pakai custom domain?
A: Bisa! Tapi itu level selanjutnya. Setup dijelaskan di section [Custom Domain](#custom-domain).

### Q: Bagaimana rollback ke versi sebelumnya?
A: GitHub Pages bisa dengan `git revert` atau `git reset`. Firebase bisa lewat Console (History tab).

### Q: Bisa collaboration/team?
A: **GitHub Pages**: Ya, invite collaborators di Settings.
**Firebase**: Bisa, lewat Firebase Console.

---

## 🎯 NEXT STEPS

1. **Setup lokal** - Ikuti [Setup Lokal](#setup-lokal)
2. **Pilih platform** - GitHub Pages vs Firebase vs Keduanya
3. **Ikuti steps** - Jangan skip langkah
4. **Test** - Pastikan website working
5. **Celebrate** 🎉 - Website Anda sudah LIVE!

---

## 📞 BUTUH BANTUAN?

1. Cek section [Troubleshooting](#troubleshooting)
2. Google error message Anda
3. Stack Overflow - most problems sudah ada solusinya
4. Firebase/GitHub docs - comprehensive guides

---

**Happy hosting! Good luck! 🚀**

Last updated: June 2026
