# MyPsiko - Standalone Offline PAPI Kostick Assessment App (v2.2.0)

Aplikasi tes psikologi **PAPI Kostick (Personality and Preference Inventory)** 90 soal yang telah direka ulang agar dapat berjalan **100% mandiri secara offline langsung di perangkat Android tanpa memerlukan server web atau koneksi internet**.

---

## 🚀 Keunggulan Versi Baru Ini
1. **100% Offline (Zero Web Server):**
   * Tidak membutuhkan login ke server remote yang sudah mati.
   * Pertanyaan, algoritma penilaian (*scoring engine*), grafik psikogram, dan penyimpanan riwayat berjalan secara lokal di perangkat.
2. **Kesesuaian Standar Psikometrik PAPI Kostick:**
   * 90 butir soal lengkap berpasangan (*forced choice* A vs B) dalam Bahasa Indonesia baku.
   * Menghitung **20 Dimensi Kepribadian** secara otomatis:
     * **10 Peran (Roles - Total 45 Poin):** G, L, I, T, V, S, R, D, C, E.
     * **10 Kebutuhan (Needs - Total 45 Poin):** N, A, P, X, B, O, Z, K, F, W.
     * **Total Akumulasi = 90 Poin (Validitas Terjamin).**
3. **Diagram Roda PAPI (PAPI Wheel) Interaktif:**
   * Diagram jaring laba-laba / radar 20 sumbu dengan lingkaran konsentris skor 0 hingga 9.
   * Pewarnaan zona tingkat skor: Rendah (0–3), Sedang (4–5), Tinggi (6–9).
4. **Laporan Psikologis Lengkap:**
   * Analisis 7 Bidang Sikap Kerja (*Work Direction, Leadership, Activity, Social Nature, Work Style, Temperament, Followership*).
   * Interpretasi deskriptif perilaku kerja untuk setiap dimensi.
5. **Ekspor & Cetak Fleksibel:**
   * **Cetak / Simpan PDF:** Format tata letak dokumen standar A4 untuk laporan asesmen HRD.
   * **Unduh Data CSV / Excel:** Rekap data kandidat, skor, dan audit jawaban 90 soal.
   * **Riwayat Lokal:** Menyimpan hasil tes kandidat di memori perangkat sehingga dapat ditinjau kembali sewaktu-waktu.

---

## 📱 Cara Menjalankan di Android

### Cara 1: Buka & Pasang Langsung sebagai Aplikasi Mandiri (PWA - Paling Mudah)
1. Salin seluruh folder `app/` ke perangkat Android Anda, atau buka file `index.html` menggunakan browser Google Chrome di Android.
2. Pada menu Chrome (titik tiga `⋮` di pojok kanan atas), pilih **"Tambahkan ke Layar Utama" (Add to Home screen)** atau **"Instal Aplikasi" (Install app)**.
3. Aplikasi akan terpasang di menu utama Android dengan ikon **MyPsiko PAPI**, dan akan berjalan satu layar penuh layaknya aplikasi native tanpa bilah peramban (*address bar*).

---

### Cara 2: Bangun Menjadi File APK Native (Capacitor)
Jika Anda ingin menghasilkan file installer `.apk` secara langsung:
1. Pastikan Anda memiliki Node.js dan Android Studio terpasang.
2. Buka folder `app/` di terminal:
   ```bash
   cd app
   npm install
   npx cap add android
   npx cap copy
   npx cap open android
   ```
3. Android Studio akan terbuka secara otomatis. Pilih menu **Build > Build Bundle(s) / APK(s) > Build APK(s)** untuk membuat file `.apk`.

---

## 📂 Struktur File
* `index.html` - Halaman antarmuka utama (Beranda, Lembar Tes, Laporan Hasil, Riwayat).
* `css/app.css` - Desain tampilan responsif seluler dan cetak lembar kerja A4.
* `js/papi_data.js` - Basis data 90 soal dan kamus interpretasi 20 dimensi PAPI Kostick.
* `js/engine.js` - Mesin kalkulasi skor, penggambaran grafik kanvas radar, dan penyimpanan riwayat.
* `js/app.js` - Pengendali alur navigasi dan interaksi pengguna.
* `manifest.json` & `sw.js` - Konfigurasi Progressive Web App untuk kemampuan luring (offline caching).
* `assets/images/` - Aset visual asli yang diekstrak dari APK lama `mypsiko`.
