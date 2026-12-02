# Laporan Proyek SIG Web Tahap 1 & Tahap 2
## Pemetaan Interaktif Fasilitas Pendidikan & Layanan Publik Kota Medan serta Evaluasi Kualitas Data Spasial

| Keterangan | Detail |
| :--- | :--- |
| **Mata Kuliah** | Pengembangan SIG Web |
| **Dosen Pengampu** | Dr. Syahriol Sitorus, M.IT |
| **Sub-CPMK** | Sub-CPMK 7 (Implementasi SIG Web · Proyek Tahap 1) & Sub-CPMK 8 (Evaluasi Kualitas Data & Hasil Analisis · Proyek Tahap 2) |
| **Keterkaitan SDG** | SDG 4 (Pendidikan Berkualitas), SDG 9 (Industri, Inovasi & Infrastruktur), SDG 11 (Kota Berkelanjutan), SDG 12 (Konsumsi & Produksi Bertanggung Jawab) |
| **Nama Mahasiswa** | Habil Rizky Tazir |
| **NIM** | 241712030 |
| **Link Live Demo (GitHub Pages)** | https://habilrizky.github.io/sigweb-medan-sdg/ |
| **Link Repository GitHub** | https://github.com/HabilRizky/sigweb-medan-sdg |

---

## BAGIAN I — PROYEK TAHAP 1: IMPLEMENTASI SIG WEB INTERAKTIF (SUB-CPMK 7)

### 1.1 Tema & Rumusan Masalah Spasial
**Tema:** *SIG Web Pemetaan Fasilitas Pendidikan, Layanan Publik, Zona Rawan Banjir, dan Ruang Terbuka Hijau (RTH) Kota Medan.*

**Rumusan Masalah Spasial (1 Kalimat):**  
Bagaimana menyajikan persebaran fasilitas pendidikan (SD, SMP, SMA/MA, Kampus), layanan publik/kesehatan, serta zona rawan banjir dan RTH di 5 kecamatan Kota Medan secara interaktif berbasis Leaflet agar mendukung analisis pemerataan akses pendidikan (SDG 4), perencanaan infrastruktur digital/drainase (SDG 9), dan ketahanan kota berkelanjutan (SDG 11)?

### 1.2 Data Spasial yang Disiapkan
Seluruh data disimpan dalam sistem koordinat referensi **WGS 84 (`EPSG:4326`)**:
1. **`data/fasilitas_medan.geojson`** — 50 titik fasilitas (12 SD, 10 SMP, 10 SMA/MA, 6 Kampus, 12 Layanan Publik/RS) tersebar berstrata di 5 kecamatan Kota Medan (10 titik/kecamatan: Medan Kota, Medan Baru, Medan Johor, Medan Helvetia, Medan Tembung) lengkap dengan atribut `id`, `nama`, `kategori`, `kecamatan`, `kode_wilayah` (BPS), `alamat`, `kapasitas_pengguna`, `akreditasi_status`, `tahun_update`, `sumber`, dan `sdg_terkait`.
2. **`data/zona_tematik_medan.geojson`** — 5 poligon tematik (3 Zona Rawan Banjir & 2 Ruang Terbuka Hijau) dengan luas terhitung menggunakan algoritma **Spherical Shoelace**.
3. **`data/uji_posisi_50titik.csv`** & **`data/uji_klasifikasi_120sampel.csv`** — Dataset uji kualitas posisi dan klasifikasi untuk Tahap 2.

### 1.3 Fungsionalitas SIG Web yang Diimplementasikan
Sesuai 9 kartu Kanban & Rubrik Penilaian Proyek Tahap 1:
- **Inisialisasi Peta Stabil (20%):** Menggunakan Leaflet 1.9.4 terpusat di Kota Medan `[3.578, 98.675]`, bebas error konsol, dilengkapi *scale bar* metrik dan pembaca koordinat kursor *real-time*.
- **Data Spasial Terikat & Popup Informatif (25%):** 50 marker berkode warna per jenjang/kategori + 5 poligon tematik terikat dari GeoJSON dengan popup terstruktur dan tooltip.
- **Interaktivitas Lengkap (25%):**
  - `L.control.layers()`: 3 basemap (*OpenStreetMap*, *CARTO Dark*, *Esri Satellite*) + 9 layer overlay tematik.
  - Pencarian teks & filter kategori/kecamatan secara langsung (*live filter*) + daftar lokasi klik-untuk-zoom.
  - **Ukur Jarak (Haversine)** antar titik dalam meter/kilometer.
  - **Ukur Luas Poligon (Spherical Shoelace)** dalam m², hektar, dan km².
  - **Geolocation (`map.locate()`)** yang otomatis menghitung jarak Haversine ke fasilitas pendidikan dan layanan publik/RS terdekat.
  - **Lapor Warga (PPGIS)** untuk menambahkan titik laporan partisipatif yang tersimpan di `localStorage`.
- **Desain, Legenda & Aksesibilitas (15%):** Responsif hingga lebar layar 375 px (*mobile-friendly*), mode Gelap & Terang (*dual theme*), kontras warna tinggi, legenda simbol lengkap, atribusi sumber data, dan atribut `aria-label`.
- **Dokumentasi & Publikasi (15%):** Tersedia `README.md`, `metadata_kualitas.json`, dan struktur proyek statis siap publikasi ke **GitHub Pages**.

---

## BAGIAN II — PROYEK TAHAP 2: EVALUASI KUALITAS DATA & HASIL ANALISIS (SUB-CPMK 8)

### 2.1 Protokol Uji Kualitas Data (6 Tahap)
1. **Tahap 1 — Definisi Kriteria & Toleransi Kualitas:**
   - **Akurasi Posisi (Skala Peta 1:5.000):** $\text{Toleransi CE90} \le 0{,}5\text{ mm} \times 5.000 = \mathbf{2{,}50\text{ m}}$.
   - **Akurasi Klasifikasi Tematik:** Overall Accuracy $(\text{OA}) \ge \mathbf{85\%}$ dan Cohen's Kappa $(\kappa) \ge \mathbf{0{,}80}$.
   - **Kelengkapan (Completeness):** $\ge \mathbf{95\%}$ atribut wajib terisi.
   - **Konsistensi Topologi & Keunikan:** $\mathbf{0}$ sliver, $\mathbf{0}$ gap, $\mathbf{0}$ overlap, dan $\mathbf{0}$ duplikasi entitas.
   - **Skor Kualitas 7 Dimensi Berbobot:** $\ge \mathbf{85}$ (Kategori *Sangat Baik*).
2. **Tahap 2 — Desain Sampling Uji Berstrata:**
   - **Uji Posisi:** $n = 50$ titik uji berstrata pada 5 kecamatan (10 titik per kecamatan) mencakup seluruh kategori fasilitas.
   - **Uji Klasifikasi:** $N = 120$ sampel poligon berstrata pada 3 kelas tutupan/zonasi (40 sampel per kelas: *Permukiman & Pendidikan*, *Ruang Terbuka Hijau*, dan *Komersial & Infrastruktur*).
3. **Tahap 3 — Pengumpulan Ground Truth:**
   - Referensi koordinat titik posisi dibandingkan terhadap survei **GPS Geodetik (RTK)**; referensi kelas poligon diverifikasi terhadap **citra satelit resolusi tinggi** dan observasi lapangan.
4. **Tahap 4 — Perhitungan Metrik Kualitas:** RMSE per sumbu & 2D, CE90, Mean Bias, $\sigma_{\text{acak}}$, OA, PA, UA, $P_e$, $\kappa$, Completeness Ratio, dan audit topologi.
5. **Tahap 5 — Analisis Pola Error & Interpretasi:** Evaluasi rasio $|\text{mean}|/\text{RMSE}$ untuk membedakan bias sistematis vs error acak, serta analisis sebaran spasial per kecamatan.
6. **Tahap 6 — Pelaporan, Metadata & Rekomendasi:** Pembuatan dashboard interaktif (`index.html`), file metadata `metadata_kualitas.json` (mengacu ISO 19157), bagian *Limitations*, dan rekomendasi perbaikan.

---

### 2.2 Hasil Uji Akurasi Posisi (RMSE & CE90 · n = 50 Titik)

Dari 50 titik uji berstrata (`data/uji_posisi_50titik.csv`) dengan $dx_i = x_{\text{ref},i} - x_{\text{obs},i}$ dan $dy_i = y_{\text{ref},i} - y_{\text{obs},i}$:

- $\sum_{i=1}^{50} dx_i^2 = 11{,}8499\text{ m}^2 \implies \text{MSE}_x = \frac{11{,}8499}{50} = 0{,}23700\text{ m}^2 \implies \mathbf{\text{RMSE}_x = 0{,}4868\text{ m}}$
- $\sum_{i=1}^{50} dy_i^2 = 10{,}7829\text{ m}^2 \implies \text{MSE}_y = \frac{10{,}7829}{50} = 0{,}21566\text{ m}^2 \implies \mathbf{\text{RMSE}_y = 0{,}4644\text{ m}}$
- $\mathbf{\text{RMSE}_{2D}} = \sqrt{\text{RMSE}_x^2 + \text{RMSE}_y^2} = \sqrt{0{,}23700 + 0{,}21566} = \sqrt{0{,}45266} = \mathbf{0{,}6728\text{ m}}$
- $\mathbf{\text{CE90}} = 1{,}5175 \times \text{RMSE}_{2D} = 1{,}5175 \times 0{,}6728 = \mathbf{1{,}0210\text{ m}}$

**Evaluasi Terhadap Toleransi:**  
Karena $\text{CE90} = 1{,}021\text{ m} \le 2{,}50\text{ m}$ (toleransi skala 1:5.000), maka akurasi posisi data dinyatakan **LULUS (MEMENUHI STANDAR)**.

#### Ringkasan Akurasi Posisi per Strata Kecamatan
| Kecamatan | Jumlah Titik ($n$) | Mean $dx$ (m) | Mean $dy$ (m) | $\text{RMSE}_x$ (m) | $\text{RMSE}_y$ (m) | $\text{RMSE}_{2D}$ (m) | **CE90 (m)** | Status ($\le 2{,}50\text{ m}$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Medan Kota | 10 | +0,119 | -0,053 | 0,228 | 0,421 | 0,479 | **0,726** | LULUS |
| Medan Baru | 10 | +0,153 | -0,347 | 0,587 | 0,533 | 0,793 | **1,204** | LULUS |
| Medan Johor | 10 | +0,133 | +0,162 | 0,326 | 0,504 | 0,600 | **0,910** | LULUS |
| Medan Helvetia | 10 | +0,229 | -0,071 | 0,493 | 0,513 | 0,711 | **1,079** | LULUS |
| Medan Tembung | 10 | +0,313 | -0,117 | 0,663 | 0,317 | 0,735 | **1,115** | LULUS |
| **Total Kota Medan** | **50** | **+0,189** | **-0,085** | **0,487** | **0,464** | **0,673** | **1,021** | **LULUS** |

#### Analisis Pola Error: Bias Sistematis vs Error Acak
- Sumbu X: $|\text{mean}_{dx}| / \text{RMSE}_x = 0{,}1894 / 0{,}4868 = \mathbf{0{,}389}$; komponen acak $\sigma_x = \sqrt{0{,}4868^2 - 0{,}1894^2} = \mathbf{0{,}4485\text{ m}}$.
- Sumbu Y: $|\text{mean}_{dy}| / \text{RMSE}_y = 0{,}0852 / 0{,}4644 = \mathbf{0{,}184}$; komponen acak $\sigma_y = \sqrt{0{,}4644^2 - 0{,}0852^2} = \mathbf{0{,}4565\text{ m}}$.
- **Kesimpulan Diagnosis:** Kedua rasio berada jauh di bawah 0,70 dan $\sigma_x \approx \sigma_y \approx 0{,}45\text{ m}$ (sirkular). Artinya, error **didominasi oleh error acak** (tidak ada kesalahan datum/proyeksi sistematis), sehingga asumsi distribusi normal sirkular pada formula **CE90** valid digunakan.

---

### 2.3 Hasil Uji Akurasi Klasifikasi (Matriks Konfusi & Cohen's Kappa · N = 120)

Dari 120 sampel poligon berstrata (`data/uji_klasifikasi_120sampel.csv`):

| Referensi \ Hasil Klasifikasi | Permukiman & Pendidikan | Ruang Terbuka Hijau | Komersial & Infrastruktur | **Total Ref ($R_i$)** | **Producer's Acc (PA)** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Permukiman & Pendidikan** | **36** | 2 | 2 | 40 | **90,00%** |
| **Ruang Terbuka Hijau** | 3 | **35** | 2 | 40 | **87,50%** |
| **Komersial & Infrastruktur** | 2 | 1 | **37** | 40 | **92,50%** |
| **Total Klasifikasi ($C_i$)** | 41 | 38 | 41 | **$N = 120$** | — |
| **User's Acc (UA)** | **87,80%** | **92,11%** | **90,24%** | — | — |

**Langkah Perhitungan Metrik:**
1. **Observed Agreement / Overall Accuracy ($P_o$):**
   $$P_o = \frac{36 + 35 + 37}{120} = \frac{108}{120} = 0{,}9000 = \mathbf{90{,}00\%}$$
2. **Expected Agreement ($P_e$):**
   $$P_e = \frac{(40 \times 41) + (40 \times 38) + (40 \times 41)}{120^2} = \frac{1640 + 1520 + 1640}{14400} = \frac{4800}{14400} = \mathbf{0{,}3333}$$
3. **Cohen's Kappa ($\kappa$):**
   $$\kappa = \frac{P_o - P_e}{1 - P_e} = \frac{0{,}9000 - 0{,}3333}{1 - 0{,}3333} = \frac{0{,}5667}{0{,}6667} = \mathbf{0{,}8500}$$

**Interpretasi Landis & Koch:** $\kappa = 0{,}8500$ masuk kategori **Almost Perfect ($0{,}81 - 1{,}00$)**. Distribusi kelas sangat seimbang ($40:40:40$) dan seluruh PA serta UA berada di atas 87%, sehingga hasil klasifikasi **LULUS** ambang batas ($\text{OA} \ge 85\%$ dan $\kappa \ge 0{,}80$).

---

### 2.4 Uji Kelengkapan (Completeness), Topologi, dan Luas Poligon
- **Completeness Atribut Wajib:** Dari 50 fitur $\times$ 10 atribut wajib = 500 sel, sebanyak **499 sel terisi (99,80%)**. Terdapat 1 nilai kosong pada atribut `kapasitas_pengguna` untuk fitur `F44 (SMPN 37 Medan)` (completeness tingkat record = **98,0%**, lulus ambang $\ge 95\%$).
- **Konsistensi Topologi:** Validasi geometri terhadap 5 poligon tematik menunjukkan **0 sliver, 0 gap, 0 overlap**, dan **0 duplikasi ID/entitas**.
- **Luas Poligon Tematik (Spherical Shoelace):**
  - `Z01` Zona Rawan Banjir DAS Deli: **145,41 ha** (`1,4541 km²`)
  - `Z02` Zona Rawan Genangan Medan Johor (DAS Babura): **163,67 ha** (`1,6367 km²`)
  - `Z03` Zona Rawan Genangan Medan Helvetia: **148,48 ha** (`1,4848 km²`)
  - `Z04` RTH Kampus USU & Arboretum: **97,19 ha** (`0,9719 km²`)
  - `Z05` RTH Taman Cadika & Danau Buatan: **30,30 ha** (`0,3030 km²`)

---

### 2.5 Audit 7 Dimensi Kualitas Data (Skor Berbobot)

| No | Dimensi | Bobot | Skor | Kontribusi | Indikator Terukur |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | Akurasi | 25% | 92 | 23,00 | CE90 = 1,021 m ($\le$ 2,5 m); OA = 90,0%; $\kappa$ = 0,8500 |
| 2 | Kelengkapan | 20% | 98 | 19,60 | 499/500 sel terisi (99,8%); 49/50 record penuh (98,0%) |
| 3 | Konsistensi | 15% | 96 | 14,40 | 0 sliver, 0 gap, 0 overlap; CRS seragam EPSG:4326 |
| 4 | Validitas | 15% | 100 | 15,00 | 100% kode wilayah BPS valid (`12.71.xx`) & koordinat valid |
| 5 | Presisi | 10% | 90 | 9,00 | Koordinat 6 desimal (~0,11 m); $\sigma_{\text{acak}} \approx 0{,}45\text{ m}$ |
| 6 | Ketepatan Waktu | 10% | 95 | 9,50 | 100% data periode 2025–2026 |
| 7 | Keunikan | 5% | 100 | 5,00 | 0 duplikasi ID maupun entitas spasial |
| | **TOTAL** | **100%** | — | **95,50** | **Kategori: Sangat Baik (85–100) — Layak Dianalisis & Dipublikasikan** |

---

### 2.6 Keterbatasan (Limitations) & Rekomendasi Perbaikan

**Keterbatasan (Limitations):**
1. Sampling uji berstrata saat ini mencakup 5 kecamatan prioritas (50 titik posisi dan 120 poligon) dari 21 kecamatan di Kota Medan.
2. Terdapat 1 data atribut sekunder (`kapasitas_pengguna` pada `F44 — SMPN 37 Medan`) yang belum terisi.
3. Terdapat indikasi bias mikro lokal di Medan Tembung (mean $dx = +0{,}313\text{ m}$) akibat efek *multipath* sinyal GPS di area padat bangunan, meski nilai CE90-nya tetap jauh di bawah ambang batas.
4. Fitur laporan warga (PPGIS) pada versi statis GitHub Pages menyimpan data pada `localStorage` klien dan belum terintegrasi dengan basis data PostGIS/WFS-T produksi.

**Rekomendasi Perbaikan:**
1. Melengkapi data kapasitas siswa `F44 (SMPN 37 Medan)` melalui verifikasi Dapodik agar kelengkapan mencapai 100%.
2. Memperluas survei sampling berstrata ke 16 kecamatan lainnya di Kota Medan pada tahap pengembangan lanjutan.
3. Menerapkan waktu pengamatan RTK lebih panjang pada koridor bangunan tinggi/padat untuk meminimalkan *multipath*.
4. Mengintegrasikan backend PostgreSQL/PostGIS + GeoServer WFS-T pada lingkungan produksi agar laporan PPGIS tersentralisasi dan terverifikasi oleh dinas terkait.

---

### 2.7 Keterkaitan dengan Tujuan Pembangunan Berkelanjutan (SDG)
- **SDG 4 (Pendidikan Berkualitas):** Peta persebaran SD, SMP, SMA, dan Kampus dengan akurasi posisi CE90 = 1,021 m memastikan evaluasi zonasi sekolah dan pemerataan akses pendidikan berbasis bukti yang akurat.
- **SDG 9 (Industri, Inovasi & Infrastruktur):** Penggunaan standar terbuka (Leaflet, GeoJSON, ISO 19157) serta pemetaan luas zona banjir (total 457,56 ha di 3 koridor) mendukung perencanaan infrastruktur digital dan sistem drainase kota yang tangguh.
- **SDG 11 (Kota & Permukiman Berkelanjutan):** Fitur pencarian fasilitas publik/darurat (Haversine), pemetaan RTH, dan pelaporan partisipatif warga (PPGIS) mendorong kota yang inklusif, aman, dan tangguh bencana.
- **SDG 12 (Konsumsi & Produksi Bertanggung Jawab):** Dokumentasi protokol audit 7 dimensi dan metadata kualitas (`metadata_kualitas.json`) mewujudkan ketertelusuran (*traceability*) dan tata kelola data spasial yang transparan dan dapat diaudit.

