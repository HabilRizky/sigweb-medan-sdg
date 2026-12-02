# DOKUMEN PENGUMPULAN LENGKAP TUGAS SIG WEB
## Proyek Tahap 1 (SIG Web Interaktif), Proyek Tahap 2 (Evaluasi Kualitas Data), & Jawaban 9 Soal Essay SDG

| Keterangan | Detail |
| :--- | :--- |
| **Nama Mahasiswa** | Habil Rizky Tazir |
| **NIM** | 241712030 |
| **Mata Kuliah** | Pengembangan SIG Web |
| **Dosen Pengampu** | Dr. Syahriol Sitorus, M.IT |
| **Sub-CPMK** | Sub-CPMK 7 (Proyek Tahap 1 · SDG 9 & 11) & Sub-CPMK 8 (Proyek Tahap 2 · SDG 4 & 12) |
| **Link Live Demo (GitHub Pages)** | https://habilrizky.github.io/sigweb-medan-sdg/ |
| **Link Repository GitHub** | https://github.com/HabilRizky/sigweb-medan-sdg |
| **File Pendukung di Repo** | `index.html`, `css/style.css`, `js/app.js`, `data/fasilitas_medan.geojson`, `data/zona_tematik_medan.geojson`, `data/uji_posisi_50titik.csv`, `data/uji_klasifikasi_120sampel.csv`, `metadata_kualitas.json`, `README.md` |

---

| :--- |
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

---

## BAGIAN III — JAWABAN LENGKAP 9 SOAL ESSAY SDG (SUB-CPMK 7 · SDG 9 & 11)

## LEVEL 1: MUDAH (3 Soal)

### Soal 1 · SIG Web untuk Mendukung SDG 9 — Infrastruktur Digital
**Pertanyaan:**  
*Jelaskan bagaimana peta interaktif berbasis Leaflet dapat mendukung SDG 9 (Industri, Inovasi, dan Infrastruktur). Sebutkan minimal dua fungsionalitas peta yang relevan dan berikan contoh penerapannya di Indonesia.*

**Jawaban:**  
Peta interaktif berbasis **Leaflet** mendukung pencapaian **SDG 9 (Industri, Inovasi, dan Infrastruktur)** dengan menyediakan infrastruktur digital spasial yang ringan (~42 KB gzip), terbuka (*open-source*), lintas perangkat, dan mudah diintegrasikan dengan data terbuka (*open data*). Melalui visualisasi spasial di peramban web, pembuat kebijakan, pelaku industri, maupun masyarakat dapat memantau kondisi infrastruktur fisik, mengidentifikasi kesenjangan layanan, serta mempercepat inovasi berbasis lokasi tanpa ketergantungan pada lisensi perangkat lunak berbiaya mahal.

Dua fungsionalitas utama Leaflet yang sangat relevan dengan SDG 9 adalah:
1. **Basemap & Layer Control (`L.tileLayer` dan `L.control.layers`):** Memungkinkan pengguna menumpuk (*overlay*) berbagai layer tematik infrastruktur—seperti jaringan jalan, lokasi gardu listrik, menara BTS, dan kawasan industri—di atas basemap raster (OpenStreetMap atau citra satelit). Fungsionalitas ini membantu perencanaan pembangunan infrastruktur secara terpadu dan mencegah tumpang tindih proyek.
2. **GeoJSON Vector Layer, Marker & Popup Interaktif (`L.geoJSON`, `L.marker`, `.bindPopup()`):** Memungkinkan pengikatan atribut teknis infrastruktur (kapasitas, status operasional, tahun pembangunan, kondisi kerusakan) langsung ke fitur spasial sehingga informasi dapat diakses secara *on-demand* saat pengguna mengklik objek pada peta.

**Contoh Penerapan di Indonesia:**
- **Geoportal Kebijakan Satu Peta (KSP) & INA-Geoportal (BIG):** Mengintegrasikan peta tematik jaringan jalan nasional, pelabuhan, dan kawasan ekonomi khusus (KEK) untuk mempercepat koordinasi pembangunan infrastruktur lintas kementerian.
- **Peta Infrastruktur Jaringan Telekomunikasi & BTS (BAKTI Kominfo) serta SIG Web Monitoring Jalan/Drainase Pemerintah Daerah (seperti JAKI/Jakarta Satu dan Open Data Bandung/Medan):** Memanfaatkan peta web interaktif untuk memantau lokasi *blank spot* internet di wilayah 3T serta status perbaikan jalan dan drainase perkotaan secara transparan.

---

### Soal 2 · SIG Web Partisipatif untuk SDG 11 — Kota Berkelanjutan
**Pertanyaan:**  
*Bagaimana peta partisipatif berbasis SIG Web dapat membantu warga dan pemerintah kota mewujudkan SDG 11 (Kota dan Permukiman Berkelanjutan)? Jelaskan alur pelaporan sederhana dari warga hingga dinas terkait.*

**Jawaban:**  
Peta partisipatif berbasis SIG Web (*Public Participation GIS* / PPGIS) mewujudkan **SDG 11 (Kota dan Permukiman Berkelanjutan)**—khususnya target **11.3** (perencanaan permukiman partisipatif dan inklusif) serta **11.5–11.7** (ketahanan bencana, pengelolaan lingkungan, dan ruang terbuka publik)—dengan menjadikan warga sebagai sensor aktif (*crowdsourcing*) di lapangan. Pemerintah kota memperoleh data masalah perkotaan yang akurat secara spasial dan *real-time* (seperti titik genangan banjir, sampah liar, lampu jalan mati, atau kerusakan fasilitas publik), sedangkan warga memperoleh transparansi atas status tindak lanjut laporan mereka.

**Alur Pelaporan Sederhana (Warga → Dinas Terkait):**
1. **Deteksi Lokasi oleh Warga:** Warga membuka aplikasi SIG Web melalui ponsel, lalu mengaktifkan fitur **Geolocation (`map.locate()`)** atau mengklik langsung titik kejadian pada peta (`map.on('click')`) untuk menangkap koordinat geografis (`latitude, longitude`).
2. **Pengisian Formulir & Bukti:** Warga memilih kategori masalah (misalnya drainase tersumbat, banjir, fasilitas publik rusak), menuliskan deskripsi singkat, dan melampirkan foto lapangan, lalu mengirimkan laporan.
3. **Penyimpanan & Validasi Awal:** Sistem menyimpan laporan sebagai fitur titik spasial (GeoJSON/PostGIS) dengan status awal *"Menunggu Verifikasi"*. Operator/moderator memeriksa kelengkapan koordinat, kevalidan laporan, dan menghindari duplikasi.
4. **Disposisi Otomatis ke Dinas Terkait:** Berdasarkan kategori dan batas wilayah administratif (analisis *point-in-polygon* kecamatan/kelurahan), sistem meneruskan tiket laporan ke dinas berwenang (misalnya Dinas PU untuk drainase, DLH untuk sampah, atau BPBD untuk banjir).
5. **Tindak Lanjut & Pembaruan Status Publik:** Petugas lapangan menangani masalah, mengunggah bukti penyelesaian, dan memperbarui status marker di peta menjadi *"Selesai"* sehingga seluruh warga dapat memantau progres secara terbuka.

---

### Soal 3 · Marker & Popup untuk Fasilitas Publik
**Pertanyaan:**  
*Tuliskan langkah-langkah menambahkan marker dengan popup pada peta Leaflet yang sudah diinisialisasi. Kaitkan dengan pemanfaatan data fasilitas publik (SDG 11).*

**Jawaban:**  
Dengan asumsi objek peta Leaflet (`map`) sudah diinisialisasi beserta basemap `L.tileLayer()`, langkah-langkah menambahkan marker dengan popup informatif adalah sebagai berikut:

1. **Siapkan koordinat dan data atribut fasilitas publik** (latitude, longitude, nama fasilitas, kategori, alamat, kapasitas/jam layanan).
2. **Buat objek marker** menggunakan `L.marker([lat, lng])` (opsional: tambahkan ikon khusus menggunakan `L.icon` atau `L.divIcon` agar tiap jenis fasilitas mudah dibedakan).
3. **Tambahkan marker ke objek peta atau LayerGroup** dengan method `.addTo(map)`.
4. **Ikat konten HTML ke popup** menggunakan method `.bindPopup(kontenHTML)` agar informasi detail muncul saat pengguna mengklik marker (opsional: tambahkan `.bindTooltip()` untuk label cepat saat kursor diarahkan, atau `.openPopup()` untuk membuka popup secara default).

**Contoh Implementasi Kode Leaflet:**
```javascript
// 1. Data fasilitas publik (contoh: layanan kesehatan & ruang publik Kota Medan)
const fasilitas = {
  nama: 'RSUD Dr. Pirngadi Medan',
  kategori: 'Fasilitas Kesehatan Rujukan',
  alamat: 'Jl. Prof. H.M. Yamin No. 47, Medan Kota',
  status: 'IGD 24 Jam · Operasional',
  lat: 3.5938,
  lng: 98.6879
};

// 2 & 3. Membuat marker dan menambahkannya ke peta
const marker = L.marker([fasilitas.lat, fasilitas.lng]).addTo(map);

// 4. Mengikat popup berisi atribut informatif
const kontenPopup = `
  <h4>${fasilitas.nama}</h4>
  <p><b>Kategori:</b> ${fasilitas.kategori}<br>
  <b>Alamat:</b> ${fasilitas.alamat}<br>
  <b>Status:</b> ${fasilitas.status}</p>
`;
marker.bindPopup(kontenPopup).openPopup();
```

**Kaitan dengan SDG 11:**  
Penerapan marker dan popup interaktif meningkatkan **aksesibilitas informasi layanan dasar perkotaan** (rumah sakit, puskesmas, sekolah, halte transportasi umum, ruang terbuka hijau, dan titik evakuasi bencana). Warga—termasuk kelompok rentan—dapat menemukan lokasi fasilitas publik terdekat beserta informasi jam layanan, kapasitas, dan status operasionalnya secara cepat, mendukung terciptanya kota yang inklusif, aman, dan berkelanjutan.

---

## LEVEL 2: MENENGAH (3 Soal)

### Soal 4 · Perhitungan Jarak Haversine untuk Layanan Darurat
**Pertanyaan:**  
*Dua titik fasilitas kesehatan memiliki koordinat (φ₁, λ₁) dan (φ₂, λ₂). Gunakan formula Haversine untuk menghitung jarak antara keduanya, lalu jelaskan bagaimana hasilnya dapat dipakai untuk SDG 11 (akses layanan dasar). Tunjukkan langkah perhitungan dengan contoh angka.*

**Jawaban:**  
**Formula Haversine** digunakan untuk menghitung jarak lingkaran besar (*great-circle distance*) antara dua titik di permukaan bola bumi dengan memperhitungkan kelengkungan bumi ($R \approx 6.371\text{ km} = 6.371.000\text{ m}$):

$$\Delta\varphi = \varphi_2 - \varphi_1, \qquad \Delta\lambda = \lambda_2 - \lambda_1$$

$$a = \sin^2\!\left(\frac{\Delta\varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\!\left(\frac{\Delta\lambda}{2}\right)$$

$$c = 2 \cdot \operatorname{atan2}\!\left(\sqrt{a},\, \sqrt{1 - a}\right), \qquad d = R \cdot c$$

*(Catatan: seluruh sudut $\varphi_1, \lambda_1, \varphi_2, \lambda_2$ harus dikonversi dari derajat ke radian dengan mengalikan $\frac{\pi}{180}$.)*

**Contoh Perhitungan Numerik (Kota Medan):**
- **Titik 1 — RSUD Dr. Pirngadi Medan:** $\varphi_1 = 3{,}5938^\circ$, $\lambda_1 = 98{,}6879^\circ$
- **Titik 2 — Rumah Sakit USU Medan:** $\varphi_2 = 3{,}5625^\circ$, $\lambda_2 = 98{,}6598^\circ$

**Langkah-langkah Perhitungan:**
1. **Konversi ke radian:**
   - $\varphi_1 = 3{,}5938 \times \frac{\pi}{180} = 0{,}0627236\text{ rad}$
   - $\varphi_2 = 3{,}5625 \times \frac{\pi}{180} = 0{,}0621774\text{ rad}$
   - $\Delta\varphi = (3{,}5625 - 3{,}5938)^\circ = -0{,}0313^\circ = -0{,}00054629\text{ rad}$
   - $\Delta\lambda = (98{,}6598 - 98{,}6879)^\circ = -0{,}0281^\circ = -0{,}00049044\text{ rad}$
2. **Hitung suku sinus dan kosinus:**
   - $\sin\!\left(\frac{\Delta\varphi}{2}\right) = \sin(-0{,}00027314) \approx -0{,}00027314 \implies \sin^2\!\left(\frac{\Delta\varphi}{2}\right) \approx 7{,}4608 \times 10^{-8}$
   - $\sin\!\left(\frac{\Delta\lambda}{2}\right) = \sin(-0{,}00024522) \approx -0{,}00024522 \implies \sin^2\!\left(\frac{\Delta\lambda}{2}\right) \approx 6{,}0132 \times 10^{-8}$
   - $\cos(\varphi_1) \approx 0{,}998033$, $\cos(\varphi_2) \approx 0{,}998068 \implies \cos(\varphi_1)\cos(\varphi_2) \approx 0{,}996105$
3. **Hitung nilai $a$:**
   $$a = 7{,}4608 \times 10^{-8} + (0{,}996105)(6{,}0132 \times 10^{-8}) = 1{,}3451 \times 10^{-7}$$
4. **Hitung sudut pusat $c$:**
   $$c = 2 \cdot \operatorname{atan2}\!\left(\sqrt{1{,}3451 \times 10^{-7}},\, \sqrt{1 - 1{,}3451 \times 10^{-7}}\right) \approx 0{,}00073350\text{ rad}$$
5. **Hitung jarak permukaan $d$:**
   $$d = 6.371.000 \times 0{,}00073350 \approx \mathbf{4.673{,}13\text{ meter}} \approx \mathbf{4{,}67\text{ km}}$$

**Pemanfaatan Hasil untuk SDG 11 (Akses Layanan Dasar):**
- **Evaluasi Jangkauan Layanan Darurat:** Jarak Haversine antar-fasilitas kesehatan maupun antara lokasi kejadian (GPS warga) dan rumah sakit rujukan dipakai untuk mengidentifikasi *underserved areas* (wilayah permukiman yang jaraknya melebihi ambang layanan, misalnya > 3–5 km dari faskes terdekat).
- **Rujukan Cepat & Perencanaan Penambahan Faskes:** Dalam kondisi darurat medis, sistem SIG Web dapat langsung mengurutkan fasilitas kesehatan terdekat dari posisi pengguna, sekaligus membantu pemerintah kota merencanakan lokasi puskesmas/klinik baru agar akses layanan dasar merata di seluruh kecamatan.

---

### Soal 5 · Layer Control Peta Fasilitas Pendidikan (SDG 9 & 11)
**Pertanyaan:**  
*Rancang struktur data dan layer control di Leaflet untuk memetakan fasilitas pendidikan (SD, SMP, SMA). Jelaskan bagaimana peta ini dapat mendukung perencanaan infrastruktur (SDG 9) dan pemerataan akses pendidikan (SDG 11).*

**Jawaban:**  
**1. Rancangan Struktur Data (GeoJSON FeatureCollection):**  
Agar interoperabel dan mudah difilter per jenjang, data fasilitas pendidikan disimpan dalam format standar **GeoJSON** (CRS WGS 84 / EPSG:4326) dengan skema properti yang konsisten:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "id": "F01",
        "nama": "SDN 060805 Medan Kota",
        "jenjang": "SD",
        "status": "Negeri",
        "kecamatan": "Medan Kota",
        "kode_wilayah": "12.71.01",
        "jumlah_siswa": 420,
        "akreditasi": "A",
        "tahun_update": 2025
      },
      "geometry": { "type": "Point", "coordinates": [98.6868, 3.5762] }
    }
  ]
}
```

**2. Implementasi Layer Control di Leaflet:**  
Tiap jenjang dipisahkan ke dalam `L.layerGroup()` berbeda dengan simbol warna yang kontras, lalu digabungkan bersama beberapa pilihan basemap melalui `L.control.layers()`:

```javascript
const baseLayers = {
  'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OSM' }),
  'Esri Satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: '&copy; Esri' })
};
baseLayers['OpenStreetMap'].addTo(map);

const layerSD  = L.layerGroup().addTo(map);
const layerSMP = L.layerGroup().addTo(map);
const layerSMA = L.layerGroup().addTo(map);

const targetGroup = { SD: layerSD, SMP: layerSMP, SMA: layerSMA };
const warnaJenjang = { SD: '#38bdf8', SMP: '#34d399', SMA: '#fbbf24' };

fetch('data/fasilitas_medan.geojson')
  .then(res => res.json())
  .then(geojson => {
    geojson.features.forEach(f => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      if (!targetGroup[p.jenjang]) return;
      L.circleMarker([lat, lng], {
        radius: 7, color: '#fff', weight: 2,
        fillColor: warnaJenjang[p.jenjang], fillOpacity: 0.9
      })
      .bindPopup(`<b>${p.nama}</b><br>Jenjang: ${p.jenjang} · Akreditasi ${p.akreditasi}<br>Siswa: ${p.jumlah_siswa}`)
      .addTo(targetGroup[p.jenjang]);
    });
  });

L.control.layers(baseLayers, {
  '🔵 Sekolah Dasar (SD)': layerSD,
  '🟢 Sekolah Menengah Pertama (SMP)': layerSMP,
  '🟡 Sekolah Menengah Atas (SMA)': layerSMA
}, { collapsed: false }).addTo(map);
```

**3. Dukungan terhadap SDG 9 & SDG 11:**
- **Perencanaan Infrastruktur (SDG 9):** Memisahkan layer SD, SMP, dan SMA memungkinkan perencana membandingkan sebaran jenjang pendidikan terhadap jaringan jalan, transportasi umum, dan konektivitas internet (citra satelit/OSM) untuk menentukan prioritas pembangunan gedung sekolah baru, rehabilitasi ruang kelas, dan penyediaan akses jalan yang aman.
- **Pemerataan Akses Pendidikan & Kota Inklusif (SDG 11 & SDG 4):** Dengan menyalakan/mematikan tiap layer jenjang, pembuat kebijakan segera melihat kawasan permukiman padat yang hanya memiliki SD tetapi minim SMP/SMA (ketimpangan zonasi PPDB), sehingga kebijakan pemerataan sekolah dan rute angkutan pelajar dapat dirancang tepat sasaran.

---

### Soal 6 · Analisis Luas Kawasan Rawan Banjir
**Pertanyaan:**  
*Anda memiliki poligon kawasan rawan banjir dengan 5 titik. Jelaskan metode spherical shoelace untuk menghitung luasnya. Kaitkan hasilnya dengan SDG 11 (ketahanan kota terhadap bencana) dan SDG 9 (infrastruktur drainase).*

**Jawaban:**  
**Metode Spherical Shoelace (Chamberlain–Duquette):**  
Untuk poligon yang dinyatakan dalam koordinat geografis lintang–bujur $(\varphi_i, \lambda_i)$ pada permukaan bola bumi berjari-jari $R = 6.378.137\text{ m}$ (jari-jari ekuator WGS 84), kita tidak dapat langsung memakai rumus shoelace planar (karena jarak 1 derajat bujur menyempit mengikuti $\cos\varphi$). Metode **Spherical Shoelace** mengintegrasikan elemen luas pada bola sepanjang setiap tepi poligon:

$$A = \left|\frac{R^2}{2} \sum_{i=0}^{n-1} \left(\lambda_{(i+1)\bmod n} - \lambda_i\right) \cdot \left(2 + \sin\varphi_i + \sin\varphi_{(i+1)\bmod n}\right)\right|$$

dengan $\varphi_i, \lambda_i$ dalam satuan **radian**. (Suku konstan $2$ menjaga stabilitas numerik dan secara matematis saling menghilangkan pada lintasan tertutup $\sum \Delta\lambda_i = 0$.)

**Contoh Penerapan 5 Titik (Poligon Z01 — Zona Rawan Banjir DAS Deli, Kota Medan):**
Koordinat 5 verteks $(\text{lat}, \text{lng})$:
1. $P_0 = (3{,}5715^\circ,\, 98{,}6780^\circ)$
2. $P_1 = (3{,}5720^\circ,\, 98{,}6858^\circ)$
3. $P_2 = (3{,}5818^\circ,\, 98{,}6872^\circ)$
4. $P_3 = (3{,}5865^\circ,\, 98{,}6815^\circ)$
5. $P_4 = (3{,}5802^\circ,\, 98{,}6762^\circ)$

Dengan memasukkan kelima titik secara berurutan dan mengonversi ke radian ke dalam formula di atas ($R = 6.378.137\text{ m}$), diperoleh hasil terverifikasi:
$$A \approx \mathbf{1.454.090{,}49\text{ m}^2} = \mathbf{145{,}41\text{ hektar}} \approx \mathbf{1{,}4541\text{ km}^2}$$

**Kaitan dengan SDG 11 & SDG 9:**
- **SDG 11 (Ketahanan Kota terhadap Bencana — Target 11.5):** Informasi luas kawasan rawan banjir (145,41 ha) dapat dioverlay dengan kepadatan penduduk serta lokasi sekolah/fasilitas publik di dalamnya untuk menghitung jumlah warga terdampak, merancang rute evakuasi, dan menetapkan sempadan sungai yang aman.
- **SDG 9 (Infrastruktur Drainase Tangguh — Target 9.1):** Luas daerah genangan menjadi parameter utama dalam perhitungan hidrologi debit limpasan ($Q = C \cdot I \cdot A$) guna menentukan dimensi saluran drainase, kapasitas pompa pengendali banjir, serta kebutuhan sumur resapan atau kolam retensi yang proporsional.

---

## LEVEL 3: SUKAR (3 Soal)

### Soal 7 · Optimasi Render 10.000 Titik untuk Smart City
**Pertanyaan:**  
*Anda membangun SIG Web monitoring fasilitas publik kota (SDG 11) dengan 10.000 titik. Analisis kompleksitas render marker dan query spasial. Usulkan strategi optimasi berlapis (canvas renderer, clustering, R-tree, server-side WFS) dan kaitkan dengan SDG 9 (infrastruktur digital) dan SDG 11 (kota inklusif).*

**Jawaban:**  
**1. Analisis Kompleksitas (Tanpa Optimasi):**
- **Render DOM/SVG Marker (`L.marker` default):** Setiap marker membuat beberapa node DOM (`<img>`, shadow, event listener). Untuk $n = 10.000$ titik, pembuatan dan *reflow/repaint* DOM saat pan/zoom memiliki kompleksitas waktu **$O(n)$** dan konsumsi memori tinggi (~200–400 MB), menyebabkan *frame rate* anjlok (< 10 FPS) hingga *browser freeze* pada perangkat seluler.
- **Query Spasial Naif (Linear Scan):** Pencarian titik dalam *viewport* (*bounding box*) atau pencarian fasilitas terdekat dengan iterasi seluruh array memiliki kompleksitas **$O(n)$** setiap kali pengguna menggeser peta atau mengetik filter.

**2. Strategi Optimasi Berlapis (Layered Optimization):**
1. **Lapisan Rendering — Canvas Renderer (`L.canvas({ preferCanvas: true })`):** Mengganti puluhan ribu elemen DOM/SVG menjadi satu elemen `<canvas>` HTML5 menggunakan `L.circleMarker`. Beban DOM turun dari $O(n)$ menjadi **$O(1)$** node DOM, mempercepat proses *pan/zoom* hingga 10–30× lipat.
2. **Lapisan Agregasi Visual — Marker Clustering (Supercluster / `Leaflet.markercluster`):** Mengelompokkan titik yang berdekatan pada level zoom rendah menjadi satu klaster bernomor. Jumlah objek yang dirender di layar dibatasi hanya puluhan/ratusan klaster ($k \ll n$), sekaligus menghilangkan *visual clutter*.
3. **Lapisan Indeks Spasial Klien — R-Tree (`RBush` / `Flatbush`):** Mengindeks seluruh koordinat dalam struktur pohon bounding-box hierarkis. Query *viewport* (*bbox*) maupun pencarian terdekat (*k-NN*) turun dari $O(n)$ menjadi **$O(\log n + k)$** (dengan $k$ jumlah hasil yang cocok), sehingga interaksi *hover*, klik, dan filter terasa instan.
4. **Lapisan Server — Server-Side Spatial Filtering (WFS / PostGIS + Vector Tiles MVT):** Tidak mengirim seluruh 10.000 fitur sekaligus saat awal memuat halaman. Klien mengirim parameter `bbox` dan `zoom` ke backend (GeoServer WFS / PostGIS dengan indeks **GiST** atau tile server **Mapbox Vector Tiles / MVT**). Payload jaringan turun dari belasan MB menjadi puluhan KB saja.

**3. Kaitan dengan SDG 9 & SDG 11:**
- **SDG 9 (Infrastruktur Digital Tangguh & Efisien):** Arsitektur optimasi berlapis mencerminkan efisiensi rekayasa sistem informasi geospasial yang hemat bandwidth, hemat energi komputasi, dan skalabel untuk pertumbuhan data *smart city*.
- **SDG 11 (Kota Inklusif):** Tidak semua warga memiliki ponsel flagship atau koneksi internet berkecepatan tinggi. Optimasi render dan payload memastikan aplikasi tetap lancar di ponsel kelas menengah/bawah dengan kuota terbatas, sehingga akses informasi kota benar-benar inklusif bagi seluruh lapisan masyarakat.

---

### Soal 8 · Poligon Antimeridian untuk Kawasan Konservasi
**Pertanyaan:**  
*Sebuah kawasan konservasi (SDG 11 – ruang terbuka hijau) melintasi antimeridian 180° dengan 4 titik. Jelaskan penanganan wrap-around Δλ, hitung luasnya dengan metode spherical shoelace, dan diskusikan mengapa normalisasi Δλ krusial untuk data spasial global.*

**Jawaban:**  
**1. Masalah Antimeridian & Penanganan Wrap-Around $\Delta\lambda$:**  
Garis antimeridian ($\pm 180^\circ$) merupakan batas diskontinuitas sistem bujur geografis: bujur melompat dari $+179{,}5^\circ$ ke $-179{,}5^\circ$. Jika selisih bujur dihitung secara naif:
$$\Delta\lambda_{\text{naif}} = -179{,}5^\circ - 179{,}5^\circ = -359{,}0^\circ$$
seolah-olah tepi poligon melingkari hampir seluruh bola bumi ke arah berlawanan, padahal jarak sebenarnya hanya $+1{,}0^\circ$ ke arah timur!

**Aturan Normalisasi Wrap-Around $\Delta\lambda$ ke rentang $(-180^\circ, +180^\circ]$:**
```javascript
let dLon = lon2 - lon1;
if (dLon > 180) dLon -= 360;
else if (dLon < -180) dLon += 360;
```
Dengan normalisasi ini, $-359{,}0^\circ + 360^\circ = \mathbf{+1{,}0^\circ}$ (searah timur yang sebenarnya).

**2. Perhitungan Luas Poligon 4 Titik (Spherical Shoelace):**  
Misalkan kawasan konservasi berbentuk segiempat geografis melintasi antimeridian pada lintang selatan ($R = 6.378.137\text{ m}$):
- $P_1 = (-16{,}0^\circ,\, +179{,}5^\circ)$
- $P_2 = (-16{,}0^\circ,\, -179{,}5^\circ)$
- $P_3 = (-17{,}0^\circ,\, -179{,}5^\circ)$
- $P_4 = (-17{,}0^\circ,\, +179{,}5^\circ)$

Hitung setiap segmen tepi $T_i = \Delta\lambda_{\text{rad}} \cdot (2 + \sin\varphi_i + \sin\varphi_{i+1})$:
1. **Segmen $P_1 \to P_2$:** $\Delta\lambda = -179{,}5 - 179{,}5 = -359^\circ \xrightarrow{\text{norm}} +1{,}0^\circ = +0{,}01745329\text{ rad}$; $\sin(-16^\circ) = -0{,}275637$.
   $$T_1 = 0{,}01745329 \times (2 - 0{,}275637 - 0{,}275637) = 0{,}01745329 \times 1{,}448725 = +0{,}02528503$$
2. **Segmen $P_2 \to P_3$:** $\Delta\lambda = -179{,}5 - (-179{,}5) = 0^\circ \implies T_2 = 0$.
3. **Segmen $P_3 \to P_4$:** $\Delta\lambda = 179{,}5 - (-179{,}5) = +359^\circ \xrightarrow{\text{norm}} -1{,}0^\circ = -0{,}01745329\text{ rad}$; $\sin(-17^\circ) = -0{,}292372$.
   $$T_3 = -0{,}01745329 \times (2 - 0{,}292372 - 0{,}292372) = -0{,}01745329 \times 1{,}415257 = -0{,}02470089$$
4. **Segmen $P_4 \to P_1$:** $\Delta\lambda = 179{,}5 - 179{,}5 = 0^\circ \implies T_4 = 0$.

**Jumlah total & Luas:**
$$\sum T_i = 0{,}02528503 + 0 - 0{,}02470089 + 0 = 0{,}00058414$$
$$A = \left|\frac{R^2}{2} \sum T_i\right| = \frac{(6.378.137)^2}{2} \times 0{,}00058414 \approx \mathbf{11.881.571.182{,}57\text{ m}^2} \approx \mathbf{11.881{,}57\text{ km}^2}$$

*(Verifikasi intuisi: $1^\circ\text{ lintang} \approx 111{,}3\text{ km}$, lebar $1^\circ\text{ bujur}$ pada $-16{,}5^\circ$ adalah $111{,}3 \times \cos(16{,}5^\circ) \approx 106{,}7\text{ km}$, sehingga $111{,}3 \times 106{,}7 \approx 11.876\text{ km}^2$ — hasil sangat konsisten!)*

**3. Mengapa Normalisasi $\Delta\lambda$ Krusial untuk Data Spasial Global:**
- **Mencegah Error Katastrofik pada Analisis Luas & Indikator SDG:** Tanpa normalisasi, luas kawasan konservasi akan terhitung ratusan kali lipat lebih besar (mengelilingi bumi), merusak statistik global konservasi, pelaporan karbon, dan evaluasi target SDG 11/14/15.
- **Validitas Rendering & Query Spasial:** Tanpa pemotongan antimeridian (sesuai spesifikasi **RFC 7946 GeoJSON**) dan normalisasi $\Delta\lambda$, peta web akan menarik garis horizontal melintasi seluruh dunia, dan query *bounding box* atau *point-in-polygon* akan menghasilkan *false positive* di belahan bumi yang salah.

---

### Soal 9 · Arsitektur SIG Web Partisipatif untuk SDG 11
**Pertanyaan:**  
*Rancang arsitektur sistem SIG Web partisipatif (PPGIS) untuk pelaporan lingkungan kota. Bahas komponen frontend (Leaflet/OpenLayers), backend (WFS/PostGIS), keamanan data, dan tata kelola partisipasi. Kaitkan dengan SDG 9 (inovasi digital) dan SDG 11 (kota berkelanjutan).*

**Jawaban:**  
**1. Gambaran Arsitektur Sistem PPGIS (4 Lapisan):**

```
[Warga / Petugas (Browser Mobile & Desktop)]
        │  HTTPS (TLS 1.3) + Auth Token (JWT/OAuth2)
        ▼
[Frontend WebGIS: Leaflet / OpenLayers + PWA]
  - Basemap Tile (OSM/Satelit), Form Laporan + Geolocation,
  - Layer Status (Menunggu / Diproses / Selesai), Clustering
        │  REST API / GeoJSON / WFS-T (Transactional WFS)
        ▼
[API Gateway & Backend Application Server (Node.js / FastAPI / GeoServer)]
  - Validasi Skema & Geometri, Sanitasi Input, Rate Limiting,
  - Routing Disposisi ke Dinas, Upload Media (Object Storage)
        │  SQL Spasial (ST_Within, ST_DWithin, GiST Index)
        ▼
[Spatial Database: PostgreSQL + PostGIS]
  - Tabel laporan_warga (POINT, EPSG:4326), batas_administrasi (POLYGON),
  - Tabel audit_log, pengguna, & riwayat_tindak_lanjut
```

**2. Pembahasan Komponen Utama:**
- **Frontend (Leaflet / OpenLayers):** Menyediakan antarmuka responsif (*mobile-first* / PWA dengan dukungan antrean *offline* saat sinyal lemah). Leaflet unggul untuk aplikasi pelaporan warga yang ringan dan cepat dimuat, sedangkan OpenLayers ideal untuk dashboard analis dinas yang membutuhkan proyeksi lokal/UTM, editing vektor kompleks, dan standar OGC (WMS/WFS) penuh.
- **Backend (API Service, GeoServer WFS/WMS, PostgreSQL + PostGIS):**
  - **PostGIS** menyimpan data geometri beserta indeks spasial **GiST** sehingga sistem dapat melakukan *spatial join* otomatis (`ST_Within` untuk menentukan kelurahan/kecamatan dan `ST_DWithin` untuk mendeteksi laporan duplikat dalam radius 25 m).
  - **WFS-T / REST GeoJSON API** melayani transaksi tambah/ubah fitur spasial dan menyajikan *Vector Tiles* atau *WMS* untuk ribuan data historis.
- **Keamanan Data & Privasi:**
  - **Enkripsi & Autentikasi:** Komunikasi wajib HTTPS, autentikasi menggunakan OAuth2/JWT, dan kontrol akses berbasis peran (**RBAC**: Warga, Moderator, Petugas Dinas, Admin).
  - **Integritas & Anti-Serangan:** *Parameterized queries* (mencegah SQL Injection), sanitasi HTML pada konten popup (mencegah Stored XSS), *rate limiting* & verifikasi CAPTCHA/akun (mencegah spam/flooding titik palsu), serta validasi geometri (`ST_IsValid`) agar koordinat berada dalam batas administratif kota.
  - **Privasi Pelapor:** Metadata EXIF sensitif pada foto dihapus di server, dan identitas pelapor disamarkan (*anonymized*) pada peta publik.
- **Tata Kelola Partisipasi (*Participatory Governance*):**
  - **Moderasi & SLA Jelas:** Alur verifikasi transparan dengan *Service Level Agreement* (misalnya verifikasi ≤ 24 jam, respons lapangan ≤ 3 hari kerja).
  - **Umpan Balik Dua Arah:** Notifikasi otomatis ke pelapor saat status berubah + publikasi dasbor kinerja dinas dan data terbuka bulanan (GeoJSON/CSV) agar warga percaya bahwa partisipasinya berdampak nyata.

**3. Kaitan dengan SDG 9 & SDG 11:**
- **SDG 9 (Inovasi Digital & Infrastruktur):** Arsitektur berbasis standar terbuka OGC (WFS/WMS/GeoJSON) dan PostGIS menciptakan ekosistem inovasi layanan publik digital yang interoperabel antar-instansi pemerintah.
- **SDG 11 (Kota Berkelanjutan & Inklusif):** Tata kelola PPGIS yang aman, transparan, dan akuntabel menjembatani warga dengan pemerintah kota dalam menjaga kebersihan lingkungan, mitigasi banjir, dan kualitas fasilitas publik secara berkelanjutan.
