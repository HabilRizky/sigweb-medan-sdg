# Jawaban Lengkap Soal Projek SDG Sumatera Utara
## Integrasi Konsep Geodesi dengan Pembangunan Berkelanjutan (SDG 6 & SDG 15)

| Keterangan | Detail |
| :--- | :--- |
| **Nama Mahasiswa** | Habil Rizky Tazir |
| **NIM** | 241712030 |
| **Mata Kuliah** | Pengembangan SIG Web / Sistem Informasi Geografis |
| **Dosen Pengampu** | Dr. Syahriol Sitorus, M.IT |
| **Topik** | Soal Projek SDG Sumatera Utara — Geodesi & Pembangunan Berkelanjutan |
| **Cakupan Projek** | Projek SDG 6 (PDAM Tirtanadi Kota Medan · Level Menengah) & Projek SDG 15 (Kawasan Danau Toba · Level Sukar) |
| **Link Repository GitHub** | https://github.com/HabilRizky/sigweb-medan-sdg |
| **Link Live Demo WebGIS** | https://habilrizky.github.io/sigweb-medan-sdg/ |

---

## PROJEK 1 — SDG 6: PEMETAAN JARINGAN AIR BERSIH DI KOTA MEDAN (LEVEL MENENGAH)

### Studi Kasus & Pertanyaan
- **Studi Kasus:** PDAM Tirtanadi Medan mengelola jaringan air bersih yang mencakup wilayah dengan topografi bervariasi. Data posisi pipa berasal dari era 1990-an (**datum ID74**), sedangkan data baru menggunakan GPS (**WGS84**). Dibutuhkan integrasi data dengan datum yang konsisten dan pemetaan ketinggian yang akurat.
- **Pertanyaan:** *Rancang strategi integrasi data dan pemetaan jaringan air bersih yang akurat untuk mendukung SDG 6 di Medan.*

---

### 1. Identifikasi Masalah Geodetik
Integrasi data pipa lama (1990-an) dan data survei GPS baru pada jaringan PDAM Tirtanadi Medan menghadapi tiga persoalan geodetik utama:
1. **Perbedaan Datum Horizontal (ID74 vs WGS84 / SRGI2013):**
   - **ID74 (Indonesian Datum 1974)** menggunakan ellipsoid referensi **GRS67** ($a = 6.378.160\text{ m}$, $1/f = 298{,}247$) dengan titik asal lokal (Padang 1884).
   - **WGS84 / SRGI2013** menggunakan ellipsoid geosentris ($a = 6.378.137\text{ m}$, $1/f = 298{,}257223563$) yang berpusat pada pusat massa bumi.
   - Jika kedua layer pipa ditumpangkan (*overlay*) langsung tanpa transformasi datum, akan terjadi **pergeseran horizontal sistematis sebesar 10–30 meter**. Pada skala utilitas perkotaan (1:1.000 – 1:2.500), pergeseran ini menyebabkan salah lokasi penggalian pipa, kesalahan penyambungan (*junction mismatch*), dan rusaknya jaringan utilitas bawah tanah lainnya.
2. **Perbedaan Sistem Tinggi (Tinggi Ellipsoidal vs Tinggi Ortometrik):**
   - Pengukuran GPS menghasilkan **tinggi ellipsoidal ($h$)** terhadap permukaan matematis ellipsoid WGS84, bukan terhadap muka air laut rata-rata (geoid).
   - Air dalam jaringan pipa PDAM mengalir mengikuti gaya gravitasi berdasarkan **tinggi ortometrik ($H$)**! Karena permukaan geoid di wilayah Medan tidak berimpit dengan ellipsoid (undulasi geoid $N \approx -16\text{ s.d. } -18\text{ m}$), penggunaan langsung tinggi GPS ($h$) akan menghasilkan kesalahan arah kemiringan (*slope*) dan kesalahan perhitungan tekanan hidraulik (*head pressure*).
3. **Topografi Bervariasi & Ketidakseragaman Proyeksi:**
   - Kota Medan membentang dari kawasan selatan yang lebih tinggi (Medan Johor / Medan Selayang / koridor hulu Sungai Deli–Babura, elevasi $\approx 25\text{–}45\text{ m dpl}$) menuju kawasan utara yang landai/pesisir (Medan Belawan / Medan Marelan, elevasi $\approx 2\text{–}8\text{ m dpl}$). Pemetaan panjang pipa, kemiringan, dan zona tekanan memerlukan proyeksi metrik yang konsisten, yaitu **UTM Zona 47N (`EPSG:32647` / SRGI2013 UTM 47N `EPSG:9477`)**.

---

### 2. Strategi Integrasi Data & Pemetaan Jaringan Air Bersih (6 Tahap)

#### Tahap 1 — Penetapan Standar Datum & Sistem Referensi Tunggal
- Tetapkan **SRGI2013 / WGS84** sebagai datum horizontal tunggal dan **UTM Zona 47N (`EPSG:32647`)** sebagai sistem proyeksi kerja (Kota Medan berada pada bujur $\approx 98{,}67^\circ\text{ BT}$, tepat di tengah Zona 47N yang membentang $96^\circ\text{–}102^\circ\text{ BT}$ dengan meridian sentral $99^\circ\text{ BT}$ sehingga distorsi skala sangat kecil).
- Tetapkan **tinggi ortometrik ($H$) berbasis model geoid nasional INAGEOID2020** (atau EGM2008 bila lokal belum tersedia) yang terikat pada TTG (Tinggi Titik Geodesi / *Benchmark* BIG) di Kota Medan.

#### Tahap 2 — Transformasi Datum Horizontal (ID74 → WGS84 / SRGI2013)
Lakukan transformasi koordinat seluruh peta pipa lama era 1990-an menggunakan **Transformasi Helmert 7-Parameter (Bursa-Wolf)** dari koordinat kartesian geosentris $(X, Y, Z)_{\text{ID74}}$ ke $(X, Y, Z)_{\text{WGS84}}$:

$$\begin{bmatrix} X \\ Y \\ Z \end{bmatrix}_{\text{WGS84}} = \begin{bmatrix} \Delta X \\ \Delta Y \\ \Delta Z \end{bmatrix} + (1 + \Delta s) \begin{bmatrix} 1 & R_z & -R_y \\ -R_z & 1 & R_x \\ R_y & -R_x & 1 \end{bmatrix} \begin{bmatrix} X \\ Y \\ Z \end{bmatrix}_{\text{ID74}}$$

**Langkah Praktis Penentuan Parameter Lokal Kota Medan:**
1. Pilih minimal **6–10 Titik Sekutu (*Common Control Points*)** yang tersebar merata di seluruh wilayah layanan PDAM Tirtanadi (Medan Kota, Baru, Johor, Helvetia, Tembung, hingga Belawan)—berupa titik jaringan kontrol lama (*pillar*/tugu/instalasi pengolahan air) yang diketahui koordinat ID74-nya.
2. Ukur ulang seluruh titik sekutu tersebut menggunakan **GNSS Geodetik (RTK / Statik terikat CORS BIG Medan)** untuk mendapatkan koordinat WGS84/SRGI2013 berketelitian sentimeter.
3. Hitung parameter transformasi lokal ($\Delta X, \Delta Y, \Delta Z, R_x, R_y, R_z, \Delta s$) menggunakan metode **Kuadrat Terkecil (*Least Squares Adjustment*)**. Sebagai referensi awal nasional ID74 → WGS84 (EPSG:1154), translasi 3-parameter rata-rata berada di kisaran $\Delta X \approx -24\text{ m}, \Delta Y \approx -15\text{ m}, \Delta Z \approx +5\text{ m}$, namun **kalibrasi lokal 7-parameter** di Medan wajib dilakukan untuk menekan residual dari orde meter ke **sub-meter (< 0,3 m)**.
4. Transformasikan seluruh layer pipa lama, katup (*valve*), hidran, dan meter induk ke `EPSG:32647`.

#### Tahap 3 — Integrasi Sistem Tinggi & Pemetaan Elevasi Akurat
Untuk mengatasi variasi topografi dan kebutuhan analisis aliran gravitasi/tekanan air:
1. Konversi seluruh tinggi ellipsoidal GPS ($h$) menjadi **tinggi ortometrik ($H$)** menggunakan persamaan geodetik:
   $$H = h - N$$
   *Contoh numerik di wilayah Medan Baru:* jika hasil survei GNSS RTK pada titik sambungan pipa menunjukkan tinggi ellipsoidal $h = +11{,}45\text{ m}$ dan undulasi geoid INAGEOID2020 pada titik tersebut $N = -17{,}20\text{ m}$, maka tinggi ortometrik sebenarnya adalah:
   $$H = 11{,}45 - (-17{,}20) = \mathbf{28{,}65\text{ m dpl}}$$
2. Untuk jalur pipa transmisi utama yang sensitif terhadap kemiringan (*gravity main*) atau elevasi pompa distribusi, lakukan **validasi sipat datar (*spirit levelling* / waterpass)** yang diikatkan pada *Benchmark* (BM) BIG guna memperoleh ketelitian vertikal $\le 2\text{–}5\text{ cm}$.
3. Integrasikan hasil elevasi dengan **DEMNAS (resolusi ~8 m) atau LiDAR/Foto Udara UAV** untuk menghasilkan profil memanjang pipa dan zonasi *District Metered Area* (DMA).

#### Tahap 4 — Pemodelan Basis Data Spasial & Validasi Topologi Jaringan
- Bangun basis data spasial terpusat menggunakan **PostgreSQL + PostGIS** dengan skema terstruktur:
  - `pipa_transmisi_distribusi` (`LINESTRINGZ`, `EPSG:32647`): atribut `id_pipa`, `diameter_mm`, `material` (PVC/HDPE/DCIP), `tahun_pasang`, `elevasi_hulu_m`, `elevasi_hilir_m`, `sumber_datum_awal`, `kondisi`.
  - `simpul_jaringan` (`POINTZ`): IPA (Instalasi Pengolahan Air seperti IPA Sunggal & IPA Delitua), reservoir, pompa, *gate valve*, *air valve*, meter induk DMA.
  - `titik_kebocoran_aduan` (`POINT`): log laporan kebocoran (*Non-Revenue Water* / NRW).
- **Validasi Topologi & QA/QC Kualitas Data:**
  - *Connectivity rules:* setiap ujung pipa harus tersambung tepat pada *node/junction* (`0 dangling nodes`, `0 pseudo-nodes`, `0 self-overlap`).
  - *Uji Akurasi Posisi:* sampling minimal 30–50 titik uji independen di lapangan; target utilitas perkotaan skala 1:1.000–1:2.500 adalah **RMSE₂D ≤ 0,30–0,50 m** dan **CE90 ≤ 0,75 m** (memastikan tidak ada bias sistematis pasca-transformasi ID74).

#### Tahap 5 — Implementasi SIG Web & Integrasi Analisis Hidraulik (EPANET)
- Publikasikan peta jaringan air bersih melalui **GeoServer (WMS/WFS)** dan antarmuka **SIG Web (Leaflet / OpenLayers)** dengan kontrol akses (RBAC):
  - **Dashboard Internal PDAM:** menampilkan peta pipa, elevasi, tekanan tiap DMA, simulasi hidraulik (ekspor ke **EPANET** untuk mendeteksi zona tekanan rendah di wilayah tinggi atau tekanan berlebih pemicu pipa pecah di wilayah rendah), serta *tracking* titik kebocoran.
  - **Portal Layanan Publik (PPGIS):** warga dapat melaporkan pipa bocor atau gangguan aliran berbasis GPS ponsel.

```python
# Contoh Pipeline Transformasi ID74 -> WGS84 UTM 47N + Koreksi Geoid (PyProj)
from pyproj import Transformer

# Transformasi 7-parameter (contoh parameter terkalibrasi lokal Medan)
# Menggunakan pipeline PROJ dari ID74 (EPSG:4238) ke WGS84 UTM 47N (EPSG:32647)
pipeline = (
    "+proj=pipeline "
    "+step +proj=unitconvert +xy_in=deg +xy_out=rad "
    "+step +proj=cart +ellps=GRS67 "
    "+step +proj=helmert +x=-24.0 +y=-15.0 +z=5.0 +rx=0.0 +ry=0.0 +rz=0.0 +s=0.0 +convention=position_vector "
    "+step +inv +proj=cart +ellps=WGS84 "
    "+step +proj=utm +zone=47 +datum=WGS84"
)
tf = Transformer.from_pipeline(pipeline)
easting, northing = tf.transform(98.6722, 3.5952)  # lon, lat (ID74) -> E, N (UTM 47N)

# Konversi Tinggi Ellipsoidal (h) ke Tinggi Ortometrik (H)
h_gps = 11.45        # meter (dari GNSS RTK)
N_geoid = -17.20     # meter (dari INAGEOID2020 Medan)
H_ortometrik = h_gps - N_geoid  # = 28.65 m dpl
```

#### Tahap 6 — Dukungan Nyata terhadap SDG 6 di Kota Medan
- **Target 6.1 (Akses Universal Air Minum Aman & Terjangkau):** Peta jaringan akurat yang dioverlay dengan kepadatan penduduk mempermudah PDAM Tirtanadi mengidentifikasi wilayah pinggiran Medan yang belum terlayani sambungan perpipaan.
- **Target 6.4 (Efisiensi Penggunaan Air & Pengurangan Kebocoran/NRW):** Integrasi data posisi akurat dan elevasi ortometrik memungkinkan pemodelan tekanan pipa yang presisi, mempercepat penemuan lokasi kebocoran bawah tanah, menekan kehilangan air (*Non-Revenue Water*), dan menghemat energi pemompaan.

---

## PROJEK 2 — SDG 15: PEMANTAUAN DEFORESTASI DI KAWASAN TOBA (LEVEL SUKAR)

### Studi Kasus & Pertanyaan
- **Studi Kasus:** Kawasan Danau Toba mengalami tekanan deforestasi akibat perluasan perkebunan dan pemukiman. Data tutupan hutan multi-temporal (**2000–2020**) perlu dianalisis dengan konsistensi datum dan proyeksi. Kawasan Toba mencakup beberapa zona UTM (**47N dan 48N**).
- **Pertanyaan:** *Rancang sistem pemantauan deforestasi multi-temporal yang akurat dan berkelanjutan untuk kawasan Toba.*

---

### 1. Identifikasi Masalah Geodetik & Multi-Temporal Kawasan Toba
Pemantauan perubahan tutupan hutan rentang 20 tahun (2000–2020) di Daerah Tangkapan Air (DTA) Danau Toba dan kawasan penyangganya menghadapi tantangan geodetik serta penginderaan jauh yang kompleks:
1. **Masalah Multi-Zona UTM (47N vs 48N):**
   - Zona **UTM 47N (`EPSG:32647`)** mencakup bujur $96^\circ\text{–}102^\circ\text{ BT}$ dan **UTM 48N (`EPSG:32648`)** mencakup $102^\circ\text{–}108^\circ\text{ BT}$ (serta pada dataset regional lintas batas zona atau proyeksi lokal/arsip lama). Ketika analisis spasial menggabungkan dua zona UTM secara terpisah:
     - Terjadi **diskontinuitas koordinat** di batas meridian zona ($102^\circ\text{ BT}$) sehingga mosaik raster tidak menyatu sempurna (*gap* atau *overlap* piksel).
     - Proyeksi UTM bersifat **konformal** (mempertahankan sudut, **bukan luas**!). Makin jauh dari meridian sentral zona, faktor skala $k$ membesar (hingga $+0{,}1\%$ di tepi zona, bahkan lebih besar jika dipaksa melintasi batas zona), sehingga perhitungan luas deforestasi dan estimasi emisi karbon menjadi bias.
2. **Konsistensi Datum Multi-Temporal (2000–2020) & Dinamika Tektonik Sumatera:**
   - Dalam rentang 20 tahun (2000–2020), Sumatera Utara mengalami pergerakan lempeng tektonik (Lempeng Sunda/Sumatera) serta deformasi koseismik besar (termasuk gempa Sumatera 2004/2005). Citra arsip Landsat tahun 2000 yang menggunakan realisasi datum lama (ITRF96/WGS84 lama) dapat bergeser secara spasial terhadap citra Sentinel-2 / Landsat 8 tahun 2020 (ITRF2014/SRGI2013), menyebabkan **deforestasi semu (*sliver / false change*)** di tepi batas hutan.
3. **Topografi Curam Kaldera Toba & Tutupan Awan Tinggi:**
   - Dinding kaldera Danau Toba memiliki kemiringan lereng sangat curam (> 40°), menimbulkan bayangan topografi (*topographic shadowing*) yang sering salah diklasifikasikan sebagai perubahan tutupan hutan jika tidak dilakukan koreksi topografi.

---

### 2. Arsitektur & Strategi Sistem Pemantauan Deforestasi Berkelanjutan (7 Tahap)

#### Tahap 1 — Unifikasi Datum & Pemilihan Proyeksi Equal-Area (Solusi Multi-Zona UTM)
Untuk menghilangkan persoalan lintas zona UTM (47N & 48N) sekaligus menjamin **akurasi luas deforestasi 100% bebas distorsi area**:
1. **Datum Tunggal:** Standarisasi seluruh citra dan vektor batas administrasi/DTA ke **SRGI2013 / WGS 84 (ITRF2014)** dengan melakukan **ko-registrasi citra-ke-citra (*image-to-image co-registration*)** menggunakan citra referensi ortorektifikasi tahun 2020 (target ketelitian sub-piksel **RMSE < 0,5 piksel ≈ < 15 m** untuk Landsat).
2. **Proyeksi Equal-Area Kustom Kawasan Toba — Albers Equal Area Conic (AEAC):**
   Alih-alih memaksakan UTM 47N/48N (yang bersifat konformal dan terpecah dua zona), seluruh analisis perhitungan luas dilakukan dalam proyeksi **Albers Equal Area Conic** yang berpusat langsung pada Kawasan Danau Toba:
   - **Datum:** WGS 84 / SRGI2013
   - **Meridian Sentral ($\lambda_0$):** $98{,}85^\circ\text{ BT}$ (atau $100{,}5^\circ\text{ BT}$ bila mencakup koridor luas hingga zona 48N)
   - **Lintang Asal ($\varphi_0$):** $2{,}60^\circ\text{ LU}$
   - **Paralel Standar ($\varphi_1, \varphi_2$):** $1{,}80^\circ\text{ LU}$ dan $3{,}40^\circ\text{ LU}$
   - **Keunggulan:** Mempertahankan **luas sejati (*equal-area*)** secara eksak melintasi batas UTM 47N & 48N tanpa perlu memotong poligon hutan di batas zona.

| Kriteria | UTM 47N & 48N Terpisah | Forced Single-Zone UTM | **Albers Equal Area Conic (Rekomendasi)** |
| :--- | :--- | :--- | :--- |
| **Kesatuan Wilayah** | Terpecah 2 zona (ada batas) | Satu zona | **Satu kesatuan mulus lintas 47N–48N** |
| **Akurasi Luas (Deforestasi)** | Distorsi skala di tepi zona | Distorsi membesar di luar zona | **Eksak (0% distorsi luas / Equal-Area)** |
| **Kemudahan Mosaik Raster** | Rumit (reproyeksi ulang) | Mudah | **Sangat mudah & konsisten 2000–2020** |
| **Penggunaan Utama** | Peta kerja lokal per blok | Navigasi cepat | **Analisis luas hutan, karbon & pelaporan SDG 15** |

#### Tahap 2 — Harmonisasi Data Multi-Sensor & Pra-Pemrosesan (2000–2020)
- **Dataset Multi-Temporal (5 Epoch: 2000, 2005, 2010, 2015, 2020):**
  - **Landsat 5 TM** (2000–2010), **Landsat 7 ETM+ SLC-on/off** (pengisi celah), dan **Landsat 8 OLI** (2015–2020) — Collection 2 Level-2 (*Surface Reflectance*, resolusi 30 m) untuk konsistensi spektral jangka panjang.
  - **Sentinel-2 MSI (10 m)** (2016–2020+) dan citra resolusi sangat tinggi (Planet/SPOT/Google Earth) sebagai referensi validasi dan peringatan dini modern.
- **Pra-Pemrosesan Wajib:**
  1. **Cloud & Shadow Masking:** memakai band `QA_PIXEL` (CFMask) + komposit median tahunan (*annual cloud-free composite*).
  2. **Harmonisasi Lintas Sensor (Roy et al., 2016):** kalibrasi reflektan band Landsat 5/7 ke Landsat 8 OLI agar nilai indeks vegetasi konsisten antar-dekade.
  3. **Koreksi Topografi (C-Correction / SCS+C):** menggunakan **DEMNAS / SRTM 30 m** untuk menghilangkan efek bayangan lereng curam di kaldera Danau Toba.
  4. **Reproyeksi & Snap Raster:** seluruh citra direproyeksi ke **Albers Equal Area Toba** dengan *pixel grid* seragam (`30 m × 30 m`) dan *resampling* bikubik/bilinear untuk reflektan (serta *nearest neighbor* untuk peta kelas).

#### Tahap 3 — Ekstraksi Fitur & Deteksi Perubahan Multi-Temporal (*Change Detection*)
1. **Indeks Spektral Kunci:**
   - **NDVI** $= \frac{\text{NIR} - \text{Red}}{\text{NIR} + \text{Red}}$ (kerapatan vegetasi)
   - **NBR** (*Normalized Burn Ratio*) $= \frac{\text{NIR} - \text{SWIR2}}{\text{NIR} + \text{SWIR2}}$ (sensitif terhadap kebakaran lahan & pembukaan hutan)
   - **NDMI** $= \frac{\text{NIR} - \text{SWIR1}}{\text{NIR} + \text{SWIR1}}$ (kelembapan kanopi, membedakan hutan primer vs perkebunan muda/semak)
   - Fitur tambahan: elevasi & kemiringan lereng (DEM) untuk memisahkan kebun/permukiman dari hutan pegunungan.
2. **Klasifikasi & Analisis Deret Waktu Hibrida:**
   - **Klasifikasi Terbimbing (*Random Forest* / *Gradient Boosted Trees*):** mengelompokkan tutupan lahan per epoch menjadi 6 kelas: *(1) Hutan Primer/Sekunder, (2) Perkebunan (Kopi/Sawit/HTI), (3) Pertanian Lahan Kering, (4) Permukiman/Terbangun, (5) Lahan Terbuka/Terbakar, (6) Badan Air (Danau Toba)*.
   - **Segmentasi Deret Waktu (LandTrendr / CCDC di Google Earth Engine):** mendeteksi tahun tepat terjadinya deforestasi (*year of disturbance*), membedakan deforestasi permanen (konversi ke permukiman/perkebunan) dari gangguan sementara (siklus panen HTI/ladang).
3. **Perhitungan Laju Deforestasi Tahunan (Formula Puyravaud, 2003):**
   $$r = \frac{1}{t_2 - t_1} \ln\!\left(\frac{A_2}{A_1}\right) \times 100\%$$
   *Contoh ilustrasi kuantitatif (2000–2020):* jika luas tutupan hutan di sub-DAS prioritas Toba menurun dari $A_1 = 145.000\text{ ha}$ (tahun 2000) menjadi $A_2 = 118.500\text{ ha}$ (tahun 2020, $\Delta t = 20\text{ tahun}$), maka kehilangan bersih sebesar **$26.500\text{ ha}$ ($-18{,}28\%$)** dengan laju perubahan tahunan rata-rata:
   $$r = \frac{1}{20} \ln\!\left(\frac{118.500}{145.000}\right) \times 100\% = \mathbf{-1{,}01\%\text{ per tahun}}$$

#### Tahap 4 — Uji Akurasi & Estimasi Luas Tak Bias (Olofsson et al., 2014)
- Lakukan **Stratified Random Sampling** pada stratum *Hutan Stabil*, *Non-Hutan Stabil*, *Deforestasi*, dan *Reforestasi* (minimal 100–150 sampel per stratum).
- Evaluasi **Matriks Konfusi** untuk setiap epoch & peta perubahan:
  - Target lulus: **Overall Accuracy (OA) ≥ 85%**, **Cohen's Kappa (κ) ≥ 0,80**, serta User's & Producer's Accuracy kelas deforestasi ≥ 80%.
- Terapkan **Error-Adjusted Area Estimation (Olofsson et al., 2014)** untuk melaporkan luas deforestasi beserta **interval kepercayaan 95%** ($\pm \text{margin of error}$) sehingga angka deforestasi dapat dipertanggungjawabkan secara ilmiah.

#### Tahap 5 — Arsitektur Sistem Berkelanjutan & Peringatan Dini (WebGIS + Cloud)
```text
[Citra Satelit Berkala: Landsat 8/9 + Sentinel-2 (5 hari) + RADD Radar]
        │  Automated Cloud Processing (Google Earth Engine / Python GDAL)
        ▼
[Reproyeksi Albers Equal Area + C-Correction + LandTrendr / Alert Bulanan]
        │  Ekspor Poligon Deforestasi & Statistik Sub-DAS (GeoJSON / COG)
        ▼
[Spatial Database: PostgreSQL + PostGIS (Indeks GiST, Riwayat 2000-Sekarang)]
        │  OGC WMS / WFS / REST API
        ▼
[Dashboard WebGIS Pemantauan Toba (Leaflet/OpenLayers)]
  ├── Time-Slider Tutupan Hutan 2000 -> 2005 -> 2010 -> 2015 -> 2020 -> Kini
  ├── Peta Hotspot Deforestasi & Overlay Batas KPH / Hutan Lindung / DTA Toba
  └── Modul Verifikasi Lapangan (PPGIS oleh KPH, BPODT, & Masyarakat Adat)
```

```python
# Contoh Definisi Proyeksi Kustom Albers Equal Area Kawasan Toba (GDAL / PyProj)
from pyproj import CRS, Transformer

crs_toba_aea = CRS.from_proj4(
    "+proj=aea +lat_0=2.6 +lon_0=98.85 +lat_1=1.8 +lat_2=3.4 "
    "+x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs"
)
# Reproyeksi mulus baik titik dari UTM 47N (EPSG:32647) maupun UTM 48N (EPSG:32648)
tf_47_to_aea = Transformer.from_crs("EPSG:32647", crs_toba_aea, always_xy=True)
tf_48_to_aea = Transformer.from_crs("EPSG:32648", crs_toba_aea, always_xy=True)
```

#### Tahap 6 — Tata Kelola Keberlanjutan & Dukungan terhadap SDG 15
1. **Keberlanjutan Teknis:** Penggunaan platform terbuka (*open-source*: GEE, GDAL, PostGIS, Leaflet) dan citra publik gratis (Landsat/Sentinel) menjamin biaya operasional rendah dan pembaruan otomatis tanpa henti.
2. **Keberlanjutan Kelembagaan:** Integrasi hasil deteksi perubahan ke **KPH (Kesatuan Pengelolaan Hutan) Sumatera Utara, Dinas LHK, BPODT (Badan Pelaksana Otorita Danau Toba)**, dan kelompok masyarakat sekitar danau untuk patroli verifikasi cepat serta program rehabilitasi hutan dan lahan (RHL).
3. **Kontribusi Langsung terhadap SDG 15:**
   - **Target 15.1:** Menjaga kelestarian ekosistem hutan pegunungan dan ekosistem air tawar Danau Toba (mencegah erosi, sedimentasi, dan penurunan kualitas air danau).
   - **Target 15.2:** Menyediakan bukti spasial terukur untuk menghentikan laju deforestasi, memprioritaskan reboisasi di sub-DAS kritis, serta mendukung pengelolaan hutan berkelanjutan di Sumatera Utara.
