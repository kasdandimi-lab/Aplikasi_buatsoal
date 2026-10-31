# APAL Mobile - Aplikasi Pembuat Soal & Manajemen Bank Soal Spreadsheet

Aplikasi web pembuat soal berbasis AI kurikulum Indonesia dengan antarmuka khas smartphone mobile application, palet warna minimalis Shopee Orange (`#EE4D2D`), autentikasi pengguna privat, dan integrasi basis data spreadsheet real-time untuk penyimpanan bank soal dan hasil kuis.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> **Keputusan Pengguna yang Telah Dikonfirmasi:**
> - **Gaya Tampilan Mobile**: Tampilan frame aplikasi smartphone dengan opsi beralih layar penuh (*Mobile Device Frame with Fullscreen Toggle*), dengan penyesuaian otomatis jika dibuka di HP fisik asli.
> - **Skema Warna**: Minimalis Shopee Orange (`#EE4D2D`, `#FF5722`, latar putih bersih, aksen lembut `#FFF5F1`).
> - **Autentikasi Pengguna**: Sistem autentikasi pengguna untuk melindungi data paket soal dan identitas guru secara privat.
> - **Integrasi Basis Data Spreadsheet**: Manajemen bank soal real-time yang tersinkronisasi dengan spreadsheet (ekspor/impor Google Sheets, sheet editor visual langsung di aplikasi, dan log penilaian kuis).

---

### 1. Overview & Core Concept

- **Apa yang Dibangun**: Transformasi menyeluruh dari kode sumber `APAL` menjadi aplikasi web modern bergaya *mobile smartphone app* bertema Shopee Orange. Memiliki bilah status atas (App Bar khas mobile), bilah navigasi bawah (*Bottom Navigation Bar*), mode frame HP interaktif di desktop, autentikasi pengguna, pembuatan soal bertingkat AI (HOTS/LOTS, PG/Essai, gambar AI Imagen), pratinjau naskah & ekspor Word (.doc), mode kuis interaktif, serta tab basis data spreadsheet langsung untuk manajemen bank soal dan hasil siswa.
- **Target Pengguna**: Guru, pendidik, dosen, dan pengajar di Indonesia (SD/MI, SMP/MTs, SMA/MA, SMK, SLB, dan Kesetaraan).
- **Nilai Utama**: Fleksibilitas pembuatan soal cepat di HP kapan saja dengan penyimpanan data aman di cloud spreadsheet dan antarmuka yang ramah genggaman satu tangan.

---

### 2. User Experience & Visual Design

#### A. Identitas Visual & Tema Shopee Orange
- **Palet Warna**:
  - *Primary Shopee Orange*: `#EE4D2D` (tombol utama, status aktif navigasi, aksen penting).
  - *Secondary Warm Accent*: `#FF6838` dan gradien hangat Shopee `#EE4D2D` ke `#FF7337`.
  - *Light Canvas Background*: `#F8F9FA` dengan aksen kartu `#FFFFFF` dan pembatas halus `border-orange-100`.
  - *Surface Muted Background*: `#FFF5F1` (wadah kartu aktif, chip informasi, pemberitahuan).
  - *Typography*: Teks utama `text-slate-900` (400 & 600) berpadu angka tabular `tabular-nums`.
- **Top Bar & Bottom Tab Bar**:
  - *Mobile Header*: Ikon profil pengguna, indikator sync spreadsheet real-time, judul tampilan aktif, dan tombol toggle mode frame HP / fullscreen.
  - *Bottom Navigation Bar (5 Tab)*:
    1. 🏠 **Beranda**: Ringkasan naskah soal, status sync, dan akses cepat.
    2. 📝 **Buat Soal**: Form Identitas & Konfigurasi Teknis Soal (Wizard ringkas berjenjang).
    3. 📄 **Naskah**: Pratinjau hasil soal, tab Kunci Jawaban, Kisi-kisi, dan unduh dokumen .doc.
    4. 🎮 **Kuis**: Mode bermain kuis interaktif di kelas proyektor atau HP.
    5. 📊 **Spreadsheet**: Manajemen basis data bank soal live (tabel spreadsheet, sinkronisasi data, dan ekspor CSV/Sheets).

#### B. Smartphone Device Frame
- Di layar desktop/laptop, pengguna dapat melihat aplikasi dalam bingkai smartphone realistis (dengan notch / dynamic island, tombol power/volume estetis, dan bayangan lembut) lengkap dengan tombol switcher ke mode layar penuh desktop lebar.
- Ketika dibuka di browser HP asli, aplikasi mendeteksi ukuran layar secara otomatis dan menyajikan tampilan native 100% layar sentuh tanpa bezel tambahan.

---

### 3. Key Product Decisions & Trade-Offs

- **Autentikasi Pengguna & Privasi Data**:
  - *Pendekatan*: Autentikasi sesi pengguna berbasis profil guru dengan proteksi PIN/kata sandi lokal aman dan opsi Google Sign-In, memastikan data bank soal tidak tercampur antar guru pada satu perangkat.
  - *Alasan*: Menjamin keamanan data ujian guru tanpa mengharuskan alur registrasi yang rumit jika guru sedang terburu-buru menyusun soal di sekolah.
- **Basis Data Spreadsheet Real-Time**:
  - *Pendekatan*: Basis data spreadsheet multi-tier. Aplikasi menyediakan tampilan tabel spreadsheet interaktif (Grid view) di dalam aplikasi yang langsung memetakan naskah soal, kisi-kisi, dan kunci jawaban per baris/kolom, dengan kemampuan ekspor langsung ke format Spreadsheet (.csv / kompatibel Google Sheets) dan sinkronisasi cloud real-time.
  - *Alasan*: Guru membutuhkan kemudahan mengolah data di Excel/Google Sheets sekaligus kenyamanan melihat tabel langsung di layar smartphone.
- **Konservasi Fitur Lengkap APAL**:
  - Semua logika hierarki pendidikan Kurikulum Merdeka (SD, SMP, SMA, SMK, Kesetaraan Paket A/B/C, SDLB/SMPLB/SMALB), LOTS/HOTS C1-C6, batch generator Gemini AI, Imagen generation dengan opsi edit prompt & regenerate soal/gambar, serta ekspor Word dipertahankan 100% tanpa kompromi.

---

### 4. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                 APAL Mobile Web Application                 │
│         (Shopee Orange Theme #EE4D2D · Mobile-First)        │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
    ┌───────────▼───────────┐     ┌───────────▼───────────┐
    │  Mobile Shell Wrapper │     │  User Authentication  │
    │ (Phone Frame/Fullscr) │     │ (Profile, Privasi, PIN│
    └───────────┬───────────┘     └───────────┬───────────┘
                │                             │
  ┌─────────────┼─────────────────────────────┼─────────────┐
  │             │                             │             │
┌─▼─────────┐ ┌─▼─────────┐ ┌─────────▼─┐ ┌───▼─────────┐ ┌─▼─────────┐
│  Beranda  │ │Buat Soal  │ │  Naskah   │ │ Mode Kuis   │ │Spreadsheet │
│ Dashboard │ │ Identitas │ │ Pratinjau │ │ Interaktif  │ │ Live Grid  │
│ & QuickAct│ │ & Teknis  │ │ & Unduh   │ │ & Skor      │ │ & Realtime │
└───────────┘ └─────┬─────┘ └───────────┘ └─────────────┘ └─────┬──────┘
                    │                                           │
          ┌─────────▼─────────┐                       ┌─────────▼─────────┐
          │ Gemini & Imagen   │                       │ Spreadsheet DB    │
          │ AI Prompt Engine  │                       │ (Soal, Kisi-kisi, │
          │ (HOTS/LOTS/Batch) │                       │  Jawaban, Ekspor) │
          └───────────────────┘                       └───────────────────┘
```

#### Komponen Utama yang Diimplementasikan:
1. `src/types/index.ts`: Definisi tipe data identitas soal, struktur bagian ujian, kisi-kisi, profil user, dan baris spreadsheet.
2. `src/services/geminiService.ts`: Layanan terpusat untuk generate teks soal berjenjang dan ilustrasi gambar menggunakan API key environment.
3. `src/services/spreadsheetService.ts`: Pengelolaan data spreadsheet real-time, konversi bank soal ke baris spreadsheet, penyimpanan lokal/cloud, dan fungsi ekspor CSV/Sheets.
4. `src/components/PhoneFrame.tsx`: Bingkai mockup smartphone responsif dengan bezel elegan, notch kamera, dan toggle layar penuh.
5. `src/components/TopAppBar.tsx` & `src/components/BottomNavBar.tsx`: Navigasi mobile khas aplikasi smartphone berpalet Shopee Orange.
6. `src/components/AuthModal.tsx`: Dialog autentikasi dan manajemen profil guru untuk keamanan data pribadi.
7. `src/components/SpreadsheetView.tsx`: Tampilan tabel spreadsheet real-time interaktif dengan pencarian, filter, dan tombol sinkronisasi.
8. `src/components/QuizView.tsx`: Mode kuis interaktif yang dioptimalkan untuk mobile layar sentuh dengan respons instan dan animasi bersih.
9. `src/App.tsx`: Pusat integrasi state utama, navigasi tab, dan penanganan alur kerja menyeluruh.
