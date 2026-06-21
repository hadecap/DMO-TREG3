# 📊 DMO LogBook — KPI Monitoring System

**Aplikasi web modular untuk monitoring KPI, manajemen tugas, dan pelaporan.**

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Ready-green)](https://pages.github.com/)
[![Firebase Hosting](https://img.shields.io/badge/Firebase%20Hosting-Ready-blue)](https://firebase.google.com/docs/hosting)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 🚀 QUICK START

### 1️⃣ **Local Testing**
```bash
# Cara paling mudah: double-click index.html
# Atau gunakan Python HTTP server:
python -m http.server 8000
# Akses: http://localhost:8000
```

### 2️⃣ **Login Credentials**
- **Email:** `arika@dmo.com`
- **Password:** `admin123`
- **Role:** Manager

### 3️⃣ **Deploy**
Pilih salah satu:

**GitHub Pages:** Ikuti [SETUP.md](SETUP.md#-github-pages---step-by-step)

**Firebase:** Ikuti [SETUP.md](SETUP.md#-firebase-hosting---step-by-step)

---

## 📋 FEATURES

✅ **Authentication** - Login dengan email & password
✅ **Dashboard** - Real-time KPI monitoring
✅ **Task Management** - Manage tasks dan progress
✅ **Reports** - Generate dan export reports
✅ **Calendar** - Planning & scheduling
✅ **Staff Monitor** - Kelola anggota tim
✅ **Access Control** - Role-based permissions
✅ **Social Media Module** - Integrated sosmed analytics
✅ **Finance Module** - Financial tracking (for authorized users)
✅ **Responsive Design** - Works on desktop & mobile
✅ **LocalStorage Data** - Data tersimpan di browser (offline-capable)

---

## 📁 PROJECT STRUCTURE

```
dmo-logbook/
│
├── index.html                 ← Main entry point
├── firebase.json              ← Firebase configuration
├── .gitignore                 ← Git ignore rules
├── .nojekyll                  ← GitHub Pages config
├── README.md                  ← This file
├── SETUP.md                   ← Complete setup guide
├── Logo Indibiz.png           ← Brand asset
│
└── assets/
    ├── styles.css             ← Main stylesheet
    ├── js/                    ← JavaScript modules (modular)
    │   ├── 00-data.js         ← Data initialization (empty)
    │   ├── 01-core.js         ← Core utilities & helpers
    │   ├── 02-state.js        ← Global state management
    │   ├── 03-auth.js         ← Authentication module
    │   ├── 04-dashboard.js    ← Dashboard view
    │   ├── 05-tasks.js        ← Tasks management
    │   ├── 06-monitor.js      ← Staff monitoring
    │   ├── 07-reports.js      ← Reporting module
    │   ├── 08-calendar.js     ← Calendar view
    │   ├── 09-profile.js      ← User profile
    │   ├── 10-access.js       ← Access control
    │   ├── 11-sosmed.js       ← Social media module
    │   ├── 12-finance.js      ← Finance module
    │   ├── 13-layout.js       ← Layout & routing
    │   └── 99-boot.js         ← Initialization (runs last)
    │
    └── sosmed/                ← Social media sub-app
        ├── index.html         ← Sosmed entry point
        ├── style.css          ← Sosmed styling
        ├── script.js          ← Sosmed logic
        ├── data.js            ← Sosmed data (empty)
        └── Logo Indibiz.png   ← Brand asset
```

---

## 🔄 MODULE LOADING ORDER

**CRITICAL:** Modules must load in this exact order:

```
00-data → 01-core → 02-state → 03-12 (features) → 13-layout (router) → 99-boot
```

- `00-data.js` - Inisialisasi data kosong
- `01-core.js` - Core functions (storage, utils, helpers)
- `02-state.js` - Global state & toast notifications
- `03-auth.js` - Authentication & login
- `04-dashboard.js` - Dashboard view
- `05-tasks.js` - Task management & details
- `06-monitor.js` - Staff monitoring & add members
- `07-reports.js` - Reporting functionality
- `08-calendar.js` - Calendar view
- `09-profile.js` - User profile & settings
- `10-access.js` - Access control management
- `11-sosmed.js` - Social media module (iframe)
- `12-finance.js` - Finance module (restricted)
- `13-layout.js` - Main layout & router
- `99-boot.js` - Initialization (runs last, after all modules loaded)

Semua function bersifat global dan dapat diakses dari mana saja.

---

## 👥 USER ROLES

### Manager
- ✅ Akses semua fitur
- ✅ Lihat dashboard
- ✅ Kelola staff & magang
- ✅ Lihat laporan
- ✅ Kelola hak akses

### Staff / Magang
- ✅ Lihat dashboard pribadi
- ✅ Input tugas & realisasi
- ✅ Akses module sesuai permission
- ❌ Tidak bisa kelola akses

---

## 💾 DATA STORAGE

Aplikasi menggunakan **localStorage** browser untuk penyimpanan data:

```javascript
// Struktur data utama
localStorage.setItem('users', JSON.stringify([...]))
localStorage.setItem('tasks', JSON.stringify([...]))
localStorage.setItem('reports', JSON.stringify([...]))
// dll...
```

**Keuntungan:**
- ✅ Offline-capable (works tanpa internet)
- ✅ Instant response (no server lag)
- ✅ No backend needed

**Catatan:**
- Data only stored di device lokal
- Clear browser data = clear app data
- Setiap device punya data terpisah

---

## 🔧 DEVELOPMENT

### Edit Files Locally
```bash
# Buka dengan text editor favorit
code . # VS Code
# atau text editor apapun
```

### Hot Reload (Optional)
```bash
# Install live-server globally
npm install -g live-server

# Run in folder
cd dmo-logbook
live-server
```

Setiap perubahan file akan auto-refresh di browser.

---

## 📤 DEPLOYMENT OPTIONS

### Option 1: GitHub Pages (Recommended)
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
# Settings → Pages → Source: main
```

**Pros:**
- ✅ Free forever
- ✅ Easy setup
- ✅ Built-in CI/CD
- ✅ Perfect for versioning

**URL:** `https://username.github.io/dmo-logbook/`

### Option 2: Firebase Hosting
```bash
firebase init
firebase deploy
```

**Pros:**
- ✅ Free tier generous
- ✅ Global CDN (faster)
- ✅ Analytics & monitoring
- ✅ Automatic SSL

**URL:** `https://dmo-logbook.firebaseapp.com`

### Option 3: Both (Recommended ⭐)
Deploy ke keduanya untuk:
- ✅ Redundancy & backup
- ✅ GitHub untuk version control
- ✅ Firebase untuk performance

---

## 🔐 SECURITY

**Best Practices Implemented:**
- ✅ XSS Protection (sanitized inputs)
- ✅ Role-based access control
- ✅ Session management
- ✅ Password hashing (basic)

**⚠️ Notes:**
- Data stored locally (tidak ada server)
- Tidak ada enkripsi password tingkat enterprise
- Ini adalah development template, bukan production-ready

---

## 🐛 TROUBLESHOOTING

### Halaman blank/kosong
1. Buka DevTools (F12)
2. Cek Console tab untuk errors
3. Cek network tab, pastikan semua file ter-load
4. Coba refresh (Ctrl+F5)

### Data tidak tersimpan
1. Cek localStorage sudah enabled di browser
2. Cek quota storage tidak penuh
3. Cek browser private/incognito mode?

### Login tidak work
1. Pastikan data bersih, clear localStorage:
   - DevTools → Application → LocalStorage → Delete all
2. Refresh halaman
3. Login dengan credentials bawaan

### Module load error
1. Pastikan file path benar
2. Cek urutan loading di index.html
3. Buka DevTools console untuk error details

Lebih detail: Lihat [SETUP.md](SETUP.md#-troubleshooting)

---

## 📚 DOCUMENTATION

- **Setup & Deployment:** [SETUP.md](SETUP.md)
- **Architecture:** Built modular, each feature in separate JS file
- **Data Structure:** localStorage-based, see 00-data.js

---

## 📝 TODO / ROADMAP

- [ ] Add test coverage
- [ ] Implement backend API (optional)
- [ ] Add PWA capabilities
- [ ] Dark mode theme
- [ ] Multi-language support
- [ ] Advanced export (PDF, Excel)

---

## 📄 LICENSE

MIT License - Feel free to use & modify

---

## 👨‍💼 CREDITS

**Created for:** Living in Telkom - Business Analytics Team

**Tech Stack:**
- Vanilla JavaScript (No frameworks)
- HTML5 & CSS3
- LocalStorage API
- XLSX library (export)

---

## 🤝 SUPPORT

Untuk bantuan:

1. **Local Issues?**
   - Cek [SETUP.md](SETUP.md#-troubleshooting)
   - Clear browser cache (Ctrl+Shift+Del)
   - Buka DevTools console untuk error details

2. **Deployment Issues?**
   - GitHub: Check workflow status
   - Firebase: Check Firebase Console
   - Both: Follow steps di [SETUP.md](SETUP.md)

3. **Feature Requests?**
   - Edit files sesuai kebutuhan
   - Modular structure memudahkan customization

---

## 🚀 GETTING STARTED

**Next Steps:**

1. **Local Testing** - Buka `index.html` di browser
2. **Read SETUP.md** - Pahami deployment options
3. **Choose Platform** - GitHub Pages, Firebase, atau keduanya
4. **Deploy** - Follow steps di SETUP.md
5. **Test** - Pastikan semua berfungsi
6. **Celebrate** 🎉 - Website Anda LIVE!

---

**Happy coding! Good luck! 🚀**

Last Updated: June 2026
