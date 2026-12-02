# SIG Web Pemetaan Fasilitas Pendidikan & Layanan Publik Kota Medan
**Proyek Tahap 1 (Sub-CPMK 7) & Proyek Tahap 2 (Sub-CPMK 8) — Pengembangan SIG Web**  
Mahasiswa: **Habil Rizky Tazir (NIM: 241712030)** · Dosen Pengampu: **Dr. Syahriol Sitorus, M.IT** · Keterkaitan: **SDG 4, SDG 9, SDG 11, SDG 12**  
🌐 **Live Demo Utama (Tahap 1 & 2 — Medan):** https://habilrizky.github.io/sigweb-medan-sdg/  
🌋 **Live Demo Projek SDG Sumatera Utara (SDG 6 PDAM Medan & SDG 15 Danau Toba):** https://habilrizky.github.io/sigweb-medan-sdg/sumut-sdg.html

---

## 🎯 Masalah Spasial & Tujuan Peta
Memetakan persebaran **50 fasilitas pendidikan (SD, SMP, SMA/MA, Kampus) dan layanan publik/kesehatan** beserta **5 poligon zona rawan banjir & ruang terbuka hijau (RTH)** di 5 kecamatan Kota Medan secara interaktif menggunakan Leaflet, sekaligus memvalidasi kualitas data spasial (RMSE, CE90, OA, PA, UA, Cohen's Kappa, kelengkapan, dan topologi) agar layak digunakan untuk perencanaan pembangunan berkelanjutan.

---

## ✨ Fitur Utama

### Proyek Tahap 1 — Peta Interaktif SIG Web (Sub-CPMK 7 · SDG 9 & 11)
- **Peta Leaflet Stabil & Responsif** (teruji hingga lebar layar 375 px) dengan mode **Gelap & Terang**.
- **Layer Control Lengkap:** 3 basemap (*OpenStreetMap*, *CARTO Dark*, *Esri Satellite*) + 9 layer tematik (SD, SMP, SMA, Kampus, Layanan Publik/RS, Zona Rawan Banjir, RTH, Laporan PPGIS, dan Sebaran Error Posisi Tahap 2).
- **Filter & Pencarian Langsung:** Cari nama sekolah/jalan, filter berdasarkan kategori dan kecamatan, serta klik daftar lokasi untuk zoom otomatis.
- **Alat Analisis Spasial Interaktif:**
  - **Ukur Jarak (Formula Haversine)** antar titik.
  - **Ukur Luas Poligon (Spherical Shoelace)** untuk area banjir/RTH.
  - **Geolocation (`map.locate()`)** + deteksi otomatis jarak Haversine ke sekolah dan rumah sakit terdekat.
  - **Lapor Warga (PPGIS)** untuk menambahkan laporan partisipatif yang tersimpan otomatis di `localStorage`.
- **Legenda & Atribusi Sumber Data** yang jelas.

### Proyek Tahap 2 — Dashboard Evaluasi Kualitas Data (Sub-CPMK 8 · SDG 4 & 12)
- **Uji Akurasi Posisi (50 Titik Berstrata):**
  - `RMSE_x = 0,487 m`, `RMSE_y = 0,464 m`, **`RMSE_2D = 0,673 m`**, **`CE90 = 1,021 m`** → **LULUS** toleransi skala 1:5.000 (`≤ 2,50 m`).
  - Dilengkapi **Scatter Plot Residual (`dx` vs `dy`)**, **Grafik Batang per Kecamatan**, **Layer Sebaran Error di Peta**, dan analisis **Bias Sistematis vs Error Acak**.
- **Uji Akurasi Klasifikasi (120 Sampel Poligon Berstrata):**
  - Matriks Konfusi 3×3: **`Overall Accuracy = 90,0%`**, **`Cohen's Kappa = 0,8500` (*Almost Perfect*)**, PA & UA seluruh kelas ≥ 87,5%.
- **Kelengkapan, Topologi & Audit 7 Dimensi:**
  - Completeness atribut **99,8%** (`499/500`), **0 sliver / 0 gap / 0 overlap**, **0 duplikasi**, **Skor Kualitas Berbobot = 95,5 / 100 (*Sangat Baik*)**.
- **Bagian Keterbatasan (*Limitations*) & Rekomendasi Perbaikan** terdokumentasi di web maupun laporan.

---

## 📁 Struktur Proyek

```text
.
├── index.html                        # Aplikasi SIG Web Interaktif (Tahap 1 + Dashboard Tahap 2)
├── css/
│   └── style.css                     # Stylesheet responsif (dark/light theme, aksesibel)
├── js/
│   ├── app.js                        # Logika Leaflet, Haversine, Shoelace, PPGIS & Grafik Kualitas
│   └── data-bundle.js                # Fallback bundle agar tetap jalan tanpa error via file://
├── data/
│   ├── fasilitas_medan.geojson       # 50 fitur titik fasilitas pendidikan & layanan publik Medan
│   ├── zona_tematik_medan.geojson    # 5 poligon zona rawan banjir & RTH Kota Medan
│   ├── uji_posisi_50titik.csv        # Data 50 titik uji akurasi posisi (Obs vs RTK)
│   ├── uji_klasifikasi_120sampel.csv # Data 120 sampel uji klasifikasi berstrata
│   └── evaluasi_summary.json         # Ringkasan metrik terverifikasi
├── metadata_kualitas.json            # Metadata kualitas data standar ISO 19157
├── LAPORAN_PROYEK_TAHAP_1_DAN_2.md   # Laporan lengkap proyek Tahap 1 & Tahap 2
├── JAWABAN_ESSAY_SDG.md              # Jawaban lengkap 9 soal Essay SDG (Mudah, Menengah, Sukar)
└── README.md                         # Dokumentasi proyek & panduan GitHub Pages
```

---

## 🚀 Cara Menjalankan & Publikasi ke GitHub Pages

### 1. Menjalankan Secara Lokal
- **Cara termudah:** Klik dua kali `index.html` langsung di peramban (data otomatis termuat tanpa error CORS berkat `js/data-bundle.js`).
- **Dengan server lokal (disarankan):**
  ```bash
  python -m http.server 8000
  ```
  Lalu buka `http://localhost:8000`.

### 2. Publikasi ke GitHub Pages (Live Demo)
1. Buat repositori baru di GitHub (misalnya `sigweb-medan-sdg`).
2. Unggah seluruh file di folder proyek ini ke branch `main`.
3. Buka **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**.
4. Tunggu 1–2 menit, lalu salin tautan live demo: **https://habilrizky.github.io/sigweb-medan-sdg/**.

---

## 📄 Sumber Data & Lisensi
- Basemap: © OpenStreetMap Contributors, © CARTO, Tiles © Esri.
- Data Tematik & Survei Uji: Referensi Dapodik Kemendikbud, OpenStreetMap Kota Medan, dan data uji kualitas spasial (2025–2026) dalam CRS WGS 84 (`EPSG:4326`).

