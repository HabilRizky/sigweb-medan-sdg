/* ==========================================================================
   SIG Web Projek SDG Sumatera Utara — SDG 6 (Medan) & SDG 15 (Danau Toba)
   Habil Rizky Tazir (241712030)
   ========================================================================== */
(function () {
  'use strict';

  const YEARS = ['2000', '2005', '2010', '2015', '2020'];
  let dataset = null;
  let map = null;
  let activeProject = 'sdg6'; // 'sdg6' | 'sdg15'
  let showId74 = true;
  let showShift = true;
  let showUtmGrid = false;
  let currentYearIdx = 4; // 2020
  let playTimer = null;

  // Layer Groups
  let lgSdg6Wgs = null;
  let lgSdg6Id74 = null;
  let lgSdg6Shift = null;
  let lgSdg6Nodes = null;
  let lgSdg15Zones = null;
  let lgSdg15Hotspots = null;
  let lgUtmGrid = null;

  let sdg6MarkerById = {};
  let sdg15BoundsById = {};

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  // Theme Toggle
  const btnTheme = document.getElementById('btnTheme');
  function syncThemeIcon() {
    const t = document.documentElement.getAttribute('data-theme') || 'dark';
    btnTheme.textContent = t === 'light' ? '☀️' : '🌙';
  }
  syncThemeIcon();
  btnTheme.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('medan-sigweb-theme', next); } catch (e) {}
    syncThemeIcon();
    if (dataset) {
      drawElevationChart(dataset.sdg6.summary.profil_elevasi);
      drawTobaTrendChart(dataset.sdg15.summary);
    }
    toast(next === 'light' ? '☀️ Mode Terang aktif' : '🌙 Mode Gelap aktif');
  });

  // Legend Toggle
  document.getElementById('btnLegendToggle').addEventListener('click', function () {
    const collapsed = document.getElementById('legendBody').classList.toggle('collapsed');
    this.textContent = collapsed ? 'Tampilkan ▸' : 'Sembunyikan ▾';
  });

  // Load Data (HTTP fetch with seamless file:// bundle fallback)
  async function loadSumutData() {
    try {
      const [r1, r2] = await Promise.all([
        fetch('data/sdg6_pdam_medan.json'),
        fetch('data/sdg15_toba_deforestasi.json')
      ]);
      if (!r1.ok || !r2.ok) throw new Error('fallback');
      return { sdg6: await r1.json(), sdg15: await r2.json() };
    } catch (e) {
      if (window.SUMUT_SDG_DATA) return window.SUMUT_SDG_DATA;
      throw e;
    }
  }

  function makeNodeIcon(color, label) {
    return L.divIcon({
      className: '',
      html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:2px solid #0b1424;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.5);display:grid;place-items:center;font-size:9px;font-weight:900;color:#04121d">${label}</div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -10]
    });
  }

  // =========================================================================
  // INIT MAP (ZERO API-KEY, ANTI-403 VERIFIED BASEMAPS)
  // =========================================================================
  function initMap(data) {
    map = L.map('sumutMap', { center: [3.578, 98.675], zoom: 12 });

    const osmHot = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
      maxZoom: 19, subdomains: 'abc',
      attribution: '&copy; OpenStreetMap contributors · Humanitarian OSM'
    });
    const osmStd = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    });
    const esriTopo = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri World Topo'
    });
    const esriSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri World Imagery'
    });
    const esriDark = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      attribution: 'Tiles &copy; Esri Dark Gray Canvas'
    });

    let fellBack = false;
    osmStd.on('tileerror', () => {
      if (!fellBack && map.hasLayer(osmStd)) {
        fellBack = true;
        map.removeLayer(osmStd);
        osmHot.addTo(map);
      }
    });

    if (window.location.protocol === 'file:') osmHot.addTo(map);
    else osmStd.addTo(map);

    L.control.scale({ metric: true, imperial: false, position: 'bottomright' }).addTo(map);

    lgSdg6Wgs = L.layerGroup();
    lgSdg6Id74 = L.layerGroup();
    lgSdg6Shift = L.layerGroup();
    lgSdg6Nodes = L.layerGroup();
    lgSdg15Zones = L.layerGroup();
    lgSdg15Hotspots = L.layerGroup();
    lgUtmGrid = L.layerGroup();

    L.control.layers({
      'OpenStreetMap (HOT)': osmHot,
      'OpenStreetMap Standard': osmStd,
      'Esri World Topografi': esriTopo,
      'Esri Satellite (Citra)': esriSat,
      'Esri Dark Canvas': esriDark
    }, {
      '💧 Pipa WGS84 / SRGI2013 (SDG 6)': lgSdg6Wgs,
      '⚠️ Pipa Arsip ID74 1990-an': lgSdg6Id74,
      '🔀 Vektor Pergeseran Helmert': lgSdg6Shift,
      '📍 Simpul IPA/Reservoir/DMA': lgSdg6Nodes,
      '🌲 Sub-DAS Danau Toba (SDG 15)': lgSdg15Zones,
      '🔥 Hotspot Deforestasi Toba': lgSdg15Hotspots,
      '🌐 Grid Zona UTM 47N / 48N': lgUtmGrid
    }, { position: 'topright', collapsed: true }).addTo(map);

    map.on('mousemove', e => {
      document.getElementById('statCoords').textContent = `Lat ${e.latlng.lat.toFixed(5)}, Lng ${e.latlng.lng.toFixed(5)}`;
    });

    buildSdg6Layers(data.sdg6);
    buildSdg15UtmGrid();
    buildSdg15Layers(data.sdg15, YEARS[currentYearIdx]);

    activateProject('sdg6');
  }

  // =========================================================================
  // BUILD SDG 6 LAYERS (PDAM TIRTANADI MEDAN)
  // =========================================================================
  function buildSdg6Layers(sdg6) {
    // WGS84 Corrected Pipes
    sdg6.pipes_wgs84.features.forEach(f => {
      const p = f.properties;
      const latlngs = f.geometry.coordinates.map(c => [c[1], c[0]]);
      L.polyline(latlngs, {
        color: '#22d3ee',
        weight: p.diameter_mm >= 500 ? 5.5 : 4,
        opacity: 0.95
      }).bindPopup(`
        <div class="popup-title">💧 ${p.nama}</div>
        <div class="popup-grid">
          <span class="k">Datum</span><span class="v"><strong>${p.datum}</strong></span>
          <span class="k">Diameter / Bahan</span><span class="v">${p.diameter_mm} mm · ${p.material} (${p.tahun_pasang})</span>
          <span class="k">Panjang</span><span class="v mono">${(p.panjang_m / 1000).toFixed(2)} km (${p.panjang_m} m)</span>
          <span class="k">Elevasi Hulu → Hilir</span><span class="v mono">${p.elevasi_hulu_m} m → ${p.elevasi_hilir_m} m dpl</span>
          <span class="k">Beda Tinggi / Slope</span><span class="v mono">ΔH ${p.beda_tinggi_m} m (${p.kemiringan_pct}%)</span>
          <span class="k">Sumber</span><span class="v">${p.sumber_data}</span>
        </div>
      `).addTo(lgSdg6Wgs);
    });

    // Legacy 1990s ID74 Uncorrected Pipes
    sdg6.pipes_id74.features.forEach(f => {
      const p = f.properties;
      const latlngs = f.geometry.coordinates.map(c => [c[1], c[0]]);
      L.polyline(latlngs, {
        color: '#f87171',
        weight: 3.5,
        dashArray: '7 6',
        opacity: 0.9
      }).bindPopup(`
        <div class="popup-title">⚠️ ${p.nama} (Arsip ID74)</div>
        <div class="popup-grid">
          <span class="k">Status</span><span class="v" style="color:var(--red)"><strong>Belum Transformasi Datum</strong></span>
          <span class="k">Datum Asal</span><span class="v">ID74 (GRS67 · Tahun ${p.tahun_pasang})</span>
          <span class="k">Pergeseran</span><span class="v">±22–28 meter terhadap posisi WGS84 sebenarnya</span>
        </div>
      `).addTo(lgSdg6Id74);
    });

    // Nodes + Helmert Shift Vectors
    const typeColors = { 'IPA': '#38bdf8', 'Reservoir': '#34d399', 'Valve': '#fbbf24', 'Booster': '#a78bfa', 'Junction': '#22d3ee', 'Meter DMA': '#f472b6', 'Distribusi': '#fb923c' };
    sdg6.nodes.features.forEach((f, idx) => {
      const p = f.properties;
      const col = typeColors[p.tipe] || '#22d3ee';
      const marker = L.marker([p.lat_wgs84, p.lng_wgs84], { icon: makeNodeIcon(col, idx + 1) })
        .bindPopup(`
          <div class="popup-title">${p.id} · ${p.nama}</div>
          <div class="popup-grid">
            <span class="k">Tipe / DMA</span><span class="v">${p.tipe} · ${p.dma}</span>
            <span class="k">WGS84 (Lat, Lng)</span><span class="v mono">${p.lat_wgs84.toFixed(5)}, ${p.lng_wgs84.toFixed(5)}</span>
            <span class="k">UTM 47N (E, N)</span><span class="v mono">${p.utm47n_e} E, ${p.utm47n_n} N</span>
            <span class="k">h GPS (Ellipsoid)</span><span class="v mono">${p.h_ellipsoidal_m} m</span>
            <span class="k">N (INAGEOID2020)</span><span class="v mono">${p.N_geoid_m} m</span>
            <span class="k">H Ortometrik</span><span class="v mono"><strong>${p.H_ortometrik_m} m dpl</strong></span>
            <span class="k">Tekanan Pipa</span><span class="v mono">${p.tekanan_bar} bar</span>
            <span class="k">Geser ID74 → Res.</span><span class="v mono">${p.geser_id74_m} m → <strong>${p.residual_helmert_m} m</strong></span>
          </div>
        `)
        .bindTooltip(`${p.nama} (H = ${p.H_ortometrik_m} m dpl)`, { direction: 'top', offset: [0, -10] });
      marker.addTo(lgSdg6Nodes);
      sdg6MarkerById[p.id] = { marker, lat: p.lat_wgs84, lng: p.lng_wgs84 };

      // ID74 legacy dot + shift line to WGS84
      L.circleMarker([p.lat_id74, p.lng_id74], {
        radius: 5, color: '#f87171', weight: 2, fillColor: '#fbbf24', fillOpacity: 0.85
      }).bindTooltip(`Posisi Lama ID74 (${p.id}) · Geser ${p.geser_id74_m} m`, { direction: 'right' }).addTo(lgSdg6Shift);
      L.polyline([[p.lat_id74, p.lng_id74], [p.lat_wgs84, p.lng_wgs84]], {
        color: '#fbbf24', weight: 2.5, dashArray: '3 4'
      }).addTo(lgSdg6Shift);
    });
  }

  // =========================================================================
  // BUILD SDG 15 LAYERS (DEFORESTASI DANAU TOBA 2000–2020)
  // =========================================================================
  function buildSdg15UtmGrid() {
    // Draw UTM 47N central meridian (99°E), 47N/48N boundary (102°E), and Toba AEAC central meridian (98.85°E)
    L.polyline([[1.4, 99.0], [3.8, 99.0]], { color: '#38bdf8', weight: 2, dashArray: '8 6' })
      .bindTooltip('Meridian Sentral UTM 47N (99°00\' BT)', { permanent: true, direction: 'right' }).addTo(lgUtmGrid);
    L.polyline([[1.4, 102.0], [3.8, 102.0]], { color: '#f472b6', weight: 2.5, dashArray: '6 5' })
      .bindTooltip('Batas Zona UTM 47N / 48N (102°00\' BT)', { permanent: true, direction: 'left' }).addTo(lgUtmGrid);
    L.polyline([[1.4, 98.85], [3.8, 98.85]], { color: '#34d399', weight: 2, dashArray: '3 5' })
      .bindTooltip('Meridian Sentral AEAC Toba (98,85° BT)', { direction: 'left' }).addTo(lgUtmGrid);
  }

  function buildSdg15Layers(sdg15, selectedYear) {
    lgSdg15Zones.clearLayers();
    lgSdg15Hotspots.clearLayers();
    sdg15BoundsById = {};
    const yrNum = parseInt(selectedYear, 10);

    sdg15.zones.features.forEach(f => {
      const p = f.properties;
      const curForest = p.forest_ha[selectedYear];
      const baseForest = p.forest_ha['2000'];
      const lossNow = baseForest - curForest;
      const lossRatio = lossNow / baseForest;

      // Dynamic color from deep forest green (2000) -> olive -> amber as loss increases
      let fillCol = '#10b981';
      if (lossRatio >= 0.18) fillCol = '#f59e0b';
      else if (lossRatio >= 0.10) fillCol = '#84cc16';
      else if (lossRatio >= 0.04) fillCol = '#22c55e';

      const layer = L.geoJSON(f, {
        style: {
          color: fillCol,
          weight: 2.5,
          fillColor: fillCol,
          fillOpacity: 0.32
        }
      });
      layer.bindPopup(`
        <div class="popup-title">🌲 ${p.nama}</div>
        <div class="popup-grid">
          <span class="k">Kabupaten</span><span class="v">${p.kabupaten}</span>
          <span class="k">Hutan Tahun ${selectedYear}</span><span class="v mono"><strong>${curForest.toLocaleString('id-ID')} ha</strong></span>
          <span class="k">Hutan Tahun 2000</span><span class="v mono">${baseForest.toLocaleString('id-ID')} ha</span>
          <span class="k">Deforestasi (2000–${selectedYear})</span><span class="v mono" style="color:var(--amber)">−${lossNow.toLocaleString('id-ID')} ha (−${(lossRatio * 100).toFixed(1)}%)</span>
          <span class="k">Laju Puyravaud (20 thn)</span><span class="v mono">${p.puyravaud_rate_pct}% / tahun</span>
          <span class="k">NDVI 2000 → 2020</span><span class="v mono">${p.ndvi_2000} → ${p.ndvi_2020}</span>
          <span class="k">Penyebab Dominan</span><span class="v">${p.penyebab}</span>
        </div>
      `);
      layer.addTo(lgSdg15Zones);
      sdg15BoundsById[p.id] = { layer, bounds: layer.getBounds() };
    });

    // Show all hotspots detected <= selectedYear
    let hsCount = 0;
    sdg15.hotspots.features.forEach(f => {
      const p = f.properties;
      if (p.tahun_deteksi <= yrNum) {
        hsCount++;
        const isLatest = p.tahun_deteksi === yrNum;
        L.geoJSON(f, {
          style: {
            color: isLatest ? '#ef4444' : '#fb923c',
            weight: isLatest ? 2.8 : 2,
            fillColor: isLatest ? '#ef4444' : '#f97316',
            fillOpacity: isLatest ? 0.55 : 0.38
          }
        }).bindPopup(`
          <div class="popup-title">🔥 ${p.nama}</div>
          <div class="popup-grid">
            <span class="k">Tahun Deteksi</span><span class="v mono"><strong>${p.tahun_deteksi}</strong></span>
            <span class="k">Luas Deforestasi</span><span class="v mono">${p.luas_deforestasi_ha.toLocaleString('id-ID')} ha</span>
            <span class="k">Penyebab</span><span class="v">${p.penyebab}</span>
            <span class="k">Metode/Sensor</span><span class="v">${p.sensor}</span>
          </div>
        `).addTo(lgSdg15Hotspots);
      }
    });

    if (activeProject === 'sdg15') {
      const totYr = sdg15.summary.totals_by_year[selectedYear];
      const lossYr = sdg15.summary.totals_by_year['2000'] - totYr;
      document.getElementById('sumutBanner').innerHTML =
        `<b>SDG 15 — Danau Toba (Epoch ${selectedYear}):</b> Hutan tersisa <b>${totYr.toLocaleString('id-ID')} ha</b> · Deforestasi kumulatif <b>−${lossYr.toLocaleString('id-ID')} ha</b> (${hsCount} hotspot aktif · Albers Equal Area).`;
    }
  }

  // =========================================================================
  // PROJECT SWITCHER (SDG 6 vs SDG 15)
  // =========================================================================
  function updateLegend() {
    const title = document.getElementById('legendTitle');
    const body = document.getElementById('legendBody');
    if (activeProject === 'sdg6') {
      title.textContent = 'Legenda SDG 6 (Medan)';
      body.innerHTML = `
        <div>
          <div class="fl-section-title">Jaringan Pipa &amp; Datum</div>
          <div class="fl-item"><span class="swatch poly" style="background:#22d3ee;border-color:#22d3ee;height:5px"></span> Pipa WGS84 / SRGI2013 (Terintegrasi)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#f87171;border-color:#f87171;height:5px"></span> Pipa Lama ID74 1990-an (Belum Koreksi)</div>
          <div class="fl-item"><span class="swatch" style="background:#fbbf24"></span> Vektor Pergeseran Helmert (±22–28 m)</div>
        </div>
        <div>
          <div class="fl-section-title">Simpul &amp; Elevasi Ortometrik</div>
          <div class="fl-item"><span class="swatch" style="background:#38bdf8"></span> IPA (Sunggal &amp; Delitua)</div>
          <div class="fl-item"><span class="swatch" style="background:#34d399"></span> Reservoir Induk Kota</div>
          <div class="fl-item"><span class="swatch" style="background:#a78bfa"></span> Booster / Valve / Meter DMA</div>
        </div>
        <div class="fl-foot">Proyeksi: <strong>UTM Zona 47N (EPSG:32647)</strong> · Geoid: <strong>INAGEOID2020</strong> · RMSE pasca-Helmert: <strong>0,212 m</strong>.</div>
      `;
    } else {
      title.textContent = 'Legenda SDG 15 (Toba)';
      body.innerHTML = `
        <div>
          <div class="fl-section-title">Tutupan Hutan &amp; Perubahan (2000–2020)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#10b981;border-color:#10b981"></span> Sub-DAS Hutan Stabil (&lt; 4% hilang)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#84cc16;border-color:#84cc16"></span> Tekanan Sedang (10–18% hilang)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#f59e0b;border-color:#f59e0b"></span> Tekanan Tinggi (&gt; 18% hilang)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#ef4444;border-color:#ef4444"></span> Hotspot Deforestasi Aktif</div>
        </div>
        <div>
          <div class="fl-section-title">Referensi Geodetik Multi-Zona</div>
          <div class="fl-item"><span class="swatch poly" style="background:#38bdf8;border-color:#38bdf8;height:5px"></span> Meridian Sentral UTM 47N (99°BT)</div>
          <div class="fl-item"><span class="swatch poly" style="background:#f472b6;border-color:#f472b6;height:5px"></span> Batas Zona UTM 47N / 48N (102°BT)</div>
        </div>
        <div class="fl-foot">Proyeksi Luas: <strong>Albers Equal Area Conic (Toba)</strong> · Sensor: Landsat 5/7/8 + Sentinel-2 · Laju: <strong>−1,01%/tahun</strong>.</div>
      `;
    }
  }

  function activateProject(proj) {
    activeProject = proj;
    stopPlay();

    const is6 = proj === 'sdg6';
    document.getElementById('tabSdg6').className = 'tab-pill' + (is6 ? ' active-sdg6' : '');
    document.getElementById('tabSdg15').className = 'tab-pill' + (!is6 ? ' active-sdg15' : '');
    document.getElementById('activeBadge').textContent = is6 ? 'SDG 6 · PDAM Medan' : 'SDG 15 · Danau Toba';

    document.getElementById('btnToggleId74').classList.toggle('hidden-ctrl', !is6);
    document.getElementById('btnToggleShift').classList.toggle('hidden-ctrl', !is6);
    document.getElementById('tobaSliderWrap').classList.toggle('show', !is6);
    document.getElementById('btnToggleUtm').classList.toggle('hidden-ctrl', is6);

    // Clear all thematic layers then add active project layers
    [lgSdg6Wgs, lgSdg6Id74, lgSdg6Shift, lgSdg6Nodes, lgSdg15Zones, lgSdg15Hotspots, lgUtmGrid].forEach(lg => {
      if (map.hasLayer(lg)) map.removeLayer(lg);
    });

    if (is6) {
      lgSdg6Wgs.addTo(map);
      lgSdg6Nodes.addTo(map);
      if (showId74) lgSdg6Id74.addTo(map);
      if (showShift) lgSdg6Shift.addTo(map);
      document.getElementById('sumutBanner').innerHTML =
        '<b>SDG 6 — PDAM Tirtanadi Medan:</b> Transformasi ID74 → WGS84 (Helmert 7-Parameter) menurunkan RMSE dari <b>26,55 m</b> menjadi <b>0,212 m</b> (CE90 = 0,322 m).';
      fitActiveView();
    } else {
      buildSdg15Layers(dataset.sdg15, YEARS[currentYearIdx]);
      lgSdg15Zones.addTo(map);
      lgSdg15Hotspots.addTo(map);
      if (showUtmGrid) lgUtmGrid.addTo(map);
      fitActiveView();
    }
    updateLegend();
  }

  function fitActiveView() {
    if (activeProject === 'sdg6') {
      const pts = dataset.sdg6.nodes.features.map(f => [f.properties.lat_wgs84, f.properties.lng_wgs84]);
      map.fitBounds(pts, { padding: [55, 55], maxZoom: 13 });
    } else {
      map.setView([2.60, 98.86], 10, { animate: true });
    }
  }

  // Controls Wiring
  document.getElementById('tabSdg6').addEventListener('click', () => activateProject('sdg6'));
  document.getElementById('tabSdg15').addEventListener('click', () => activateProject('sdg15'));
  document.getElementById('btnFitActive').addEventListener('click', fitActiveView);

  document.getElementById('btnToggleId74').addEventListener('click', function () {
    showId74 = !showId74;
    this.classList.toggle('active', showId74);
    if (showId74) lgSdg6Id74.addTo(map); else map.removeLayer(lgSdg6Id74);
  });

  document.getElementById('btnToggleShift').addEventListener('click', function () {
    showShift = !showShift;
    this.classList.toggle('active', showShift);
    if (showShift) lgSdg6Shift.addTo(map); else map.removeLayer(lgSdg6Shift);
  });

  document.getElementById('btnToggleUtm').addEventListener('click', function () {
    showUtmGrid = !showUtmGrid;
    this.classList.toggle('active', showUtmGrid);
    if (showUtmGrid) {
      lgUtmGrid.addTo(map);
      map.setView([2.60, 100.3], 8, { animate: true });
      toast('🌐 Menampilkan batas Zona UTM 47N (99°BT) & 48N (102°BT)');
    } else {
      map.removeLayer(lgUtmGrid);
      fitActiveView();
    }
  });

  const yearSlider = document.getElementById('yearSlider');
  const yearLabel = document.getElementById('yearLabel');
  yearSlider.addEventListener('input', () => {
    currentYearIdx = parseInt(yearSlider.value, 10);
    yearLabel.textContent = YEARS[currentYearIdx];
    buildSdg15Layers(dataset.sdg15, YEARS[currentYearIdx]);
  });

  function stopPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      document.getElementById('btnPlayToba').textContent = '▶ Play';
    }
  }
  document.getElementById('btnPlayToba').addEventListener('click', function () {
    if (playTimer) { stopPlay(); return; }
    this.textContent = '⏸ Stop';
    currentYearIdx = 0;
    yearSlider.value = '0';
    yearLabel.textContent = YEARS[0];
    buildSdg15Layers(dataset.sdg15, YEARS[0]);
    playTimer = setInterval(() => {
      currentYearIdx = (currentYearIdx + 1) % YEARS.length;
      yearSlider.value = String(currentYearIdx);
      yearLabel.textContent = YEARS[currentYearIdx];
      buildSdg15Layers(dataset.sdg15, YEARS[currentYearIdx]);
      if (currentYearIdx === YEARS.length - 1) stopPlay();
    }, 1200);
  });

  document.getElementById('btnJumpToba').addEventListener('click', () => {
    activateProject('sdg15');
    document.getElementById('peta-sumut').scrollIntoView({ behavior: 'smooth' });
  });

  // =========================================================================
  // DASHBOARD TABLES, CALCULATOR & CHARTS
  // =========================================================================
  function renderDashboards(data) {
    const s6 = data.sdg6.summary;
    const s15 = data.sdg15.summary;

    // SDG 6 KPIs
    document.getElementById('sdg6Kpis').innerHTML = [
      { lbl: 'RMSE Sebelum (ID74)', val: s6.rmse_sebelum_m.toFixed(2) + ' m', sub: 'Pergeseran datum GRS67 → WGS84', cls: 'info' },
      { lbl: 'RMSE Pasca-Helmert', val: s6.rmse_sesudah_m.toFixed(3) + ' m', sub: '7-Parameter lokal 8 titik sekutu', cls: 'pass' },
      { lbl: 'CE90 Utilitas Pipa', val: s6.ce90_sesudah_m.toFixed(3) + ' m', sub: 'LULUS ≤ 0,75 m (Skala 1:1.000)', cls: 'pass' },
      { lbl: 'Proyeksi Kerja', val: 'UTM 47N', sub: 'EPSG:32647 · SRGI2013 / WGS84', cls: 'accent' },
      { lbl: 'Koreksi Elevasi', val: 'H = h − N', sub: 'INAGEOID2020 (N ≈ −17,2 m)', cls: 'info' }
    ].map(k => `<div class="kpi ${k.cls}"><div class="k-lbl">${k.lbl}</div><div class="k-val">${k.val}</div><div class="k-sub">${k.sub}</div></div>`).join('');

    // SDG 6 Table
    const t6 = document.getElementById('sdg6TableBody');
    t6.innerHTML = data.sdg6.nodes.features.map(f => {
      const p = f.properties;
      return `
        <tr>
          <td class="mono">${p.id}</td>
          <td><strong>${p.nama}</strong></td>
          <td class="mono">${p.utm47n_e}, ${p.utm47n_n}</td>
          <td class="mono">${p.h_ellipsoidal_m.toFixed(2)}</td>
          <td class="mono">${p.N_geoid_m.toFixed(2)}</td>
          <td class="mono"><strong>${p.H_ortometrik_m.toFixed(2)} m</strong></td>
          <td class="mono"><span class="badge warn">${p.geser_id74_m.toFixed(1)} m</span></td>
          <td class="mono"><span class="badge ok">${p.residual_helmert_m.toFixed(2)} m</span></td>
          <td><button type="button" class="btn" style="height:26px;padding:0 8px;font-size:0.71rem" data-zoom6="${p.id}">🔍 Zoom</button></td>
        </tr>
      `;
    }).join('');
    t6.querySelectorAll('button[data-zoom6]').forEach(btn => {
      btn.addEventListener('click', () => {
        activateProject('sdg6');
        const e = sdg6MarkerById[btn.dataset.zoom6];
        document.getElementById('peta-sumut').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => { map.setView([e.lat, e.lng], 16, { animate: true }); e.marker.openPopup(); }, 320);
      });
    });

    // SDG 15 KPIs
    document.getElementById('sdg15Kpis').innerHTML = [
      { lbl: 'Tutupan Hutan 2000', val: s15.totals_by_year['2000'].toLocaleString('id-ID') + ' ha', sub: 'Baseline Landsat 5 TM (AEAC)', cls: 'info' },
      { lbl: 'Tutupan Hutan 2020', val: s15.totals_by_year['2020'].toLocaleString('id-ID') + ' ha', sub: 'Landsat 8 OLI + Sentinel-2', cls: 'info' },
      { lbl: 'Deforestasi 2000–2020', val: '−' + s15.total_loss_ha.toLocaleString('id-ID') + ' ha', sub: `−${s15.loss_pct}% (±${s15.ci95_margin_ha.toLocaleString('id-ID')} ha CI 95%)`, cls: 'accent' },
      { lbl: 'Laju Puyravaud', val: s15.puyravaud_rate_pct + '%/thn', sub: 'Formula r = (1/Δt)·ln(A₂/A₁)', cls: 'accent' },
      { lbl: 'Akurasi Klasifikasi', val: s15.oa_pct + '%', sub: `Cohen's Kappa κ = ${s15.kappa} (Almost Perfect)`, cls: 'pass' }
    ].map(k => `<div class="kpi ${k.cls}"><div class="k-lbl">${k.lbl}</div><div class="k-val">${k.val}</div><div class="k-sub">${k.sub}</div></div>`).join('');

    // SDG 15 Table
    const t15 = document.getElementById('sdg15TableBody');
    t15.innerHTML = data.sdg15.zones.features.map(f => {
      const p = f.properties;
      return `
        <tr>
          <td class="mono">${p.id}</td>
          <td><strong>${p.nama}</strong></td>
          <td class="mono">${p.forest_ha['2000'].toLocaleString('id-ID')}</td>
          <td class="mono">${p.forest_ha['2020'].toLocaleString('id-ID')}</td>
          <td class="mono"><span class="badge warn">−${p.loss_2000_2020_ha.toLocaleString('id-ID')} (−${p.loss_pct}%)</span></td>
          <td class="mono">${p.puyravaud_rate_pct}%/thn</td>
          <td>${p.penyebab}</td>
          <td><button type="button" class="btn" style="height:26px;padding:0 8px;font-size:0.71rem" data-zoom15="${p.id}">🔍 Zoom</button></td>
        </tr>
      `;
    }).join('');
    t15.querySelectorAll('button[data-zoom15]').forEach(btn => {
      btn.addEventListener('click', () => {
        activateProject('sdg15');
        const e = sdg15BoundsById[btn.dataset.zoom15];
        document.getElementById('peta-sumut').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => { map.fitBounds(e.bounds, { padding: [50, 50] }); e.layer.openPopup(); }, 320);
      });
    });

    runGeoCalc();
    drawElevationChart(s6.profil_elevasi);
    drawTobaTrendChart(s15);
  }

  // Interactive Geodetic Calculator (SDG 6)
  function runGeoCalc() {
    const lat = parseFloat(document.getElementById('inLat').value) || 3.5680;
    const lng = parseFloat(document.getElementById('inLng').value) || 98.6580;
    const h = parseFloat(document.getElementById('inH').value) || 11.45;
    const N = parseFloat(document.getElementById('inN').value) || -17.20;

    // Local Medan ID74 -> WGS84 Helmert shift approx (-22.0m E, +14.1m N)
    const dLatDeg = 14.1 / 110574.0;
    const dLngDeg = -22.0 / (111320.0 * Math.cos(lat * Math.PI / 180));
    const latWgs = lat + dLatDeg;
    const lngWgs = lng + dLngDeg;
    const easting = 500000 + (lngWgs - 99.0) * 111320 * Math.cos(latWgs * Math.PI / 180) * 0.9996;
    const northing = latWgs * 110574 * 0.9996;
    const H_ortho = h - N;

    document.getElementById('calcOut').innerHTML = `
      <div>WGS84 (Lat, Lng)<br><b>${latWgs.toFixed(6)}, ${lngWgs.toFixed(6)}</b></div>
      <div>UTM Zona 47N (E, N)<br><b>${easting.toFixed(1)} E, ${northing.toFixed(1)} N</b></div>
      <div>Tinggi Ortometrik (H = h − N)<br><b>${H_ortho.toFixed(2)} m dpl</b></div>
      <div>Koreksi Pergeseran ID74<br><b>26,13 m (terkoreksi)</b></div>
    `;
  }
  document.getElementById('btnCalcGeo').addEventListener('click', () => { runGeoCalc(); toast('🧮 Transformasi geodesi dihitung'); });

  // =========================================================================
  // CANVAS CHARTS
  // =========================================================================
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function drawElevationChart(pts) {
    const c = document.getElementById('elevCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);

    const txt = cssVar('--muted') || '#94a8c7';
    const grid = cssVar('--line') || '#22375c';
    const cyan = cssVar('--cyan') || '#22d3ee';
    const amber = cssVar('--amber') || '#fbbf24';

    const padL = 52, padR = 24, padT = 32, padB = 48;
    const cw = W - padL - padR, ch = H - padT - padB;
    const minY = -20, maxY = 50;
    const toX = km => padL + (km / 20.5) * cw;
    const toY = v => padT + ch - ((v - minY) / (maxY - minY)) * ch;

    ctx.font = '10px Consolas, monospace';
    [-15, 0, 15, 30, 45].forEach(v => {
      const y = toY(v);
      ctx.strokeStyle = v === 0 ? txt : grid;
      ctx.lineWidth = v === 0 ? 1.2 : 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = txt; ctx.fillText(v + 'm', 8, y + 4);
    });

    // Plot H_ortometrik (solid cyan)
    ctx.strokeStyle = cyan; ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((p, i) => { i === 0 ? ctx.moveTo(toX(p.km), toY(p.H)) : ctx.lineTo(toX(p.km), toY(p.H)); });
    ctx.stroke();

    // Plot h_ellipsoidal (dashed amber)
    ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = amber; ctx.lineWidth = 2.2;
    ctx.beginPath();
    pts.forEach((p, i) => { i === 0 ? ctx.moveTo(toX(p.km), toY(p.h)) : ctx.lineTo(toX(p.km), toY(p.h)); });
    ctx.stroke(); ctx.restore();

    // Nodes & Labels
    pts.forEach(p => {
      const x = toX(p.km);
      ctx.fillStyle = cyan; ctx.beginPath(); ctx.arc(x, toY(p.H), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = amber; ctx.beginPath(); ctx.arc(x, toY(p.h), 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = txt; ctx.font = 'bold 9.5px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.label.replace('Medan ', '').replace('Reservoir ', 'Res. '), x, H - 20);
      ctx.fillStyle = cyan; ctx.font = '9.5px Consolas, monospace';
      ctx.fillText(p.H.toFixed(1) + 'm', x, toY(p.H) - 8);
    });

    ctx.textAlign = 'left'; ctx.font = 'bold 10.5px Segoe UI, sans-serif';
    ctx.fillStyle = cyan; ctx.fillRect(padL, 8, 12, 9); ctx.fillStyle = txt; ctx.fillText('Tinggi Ortometrik H (m dpl)', padL + 16, 16);
    ctx.fillStyle = amber; ctx.fillRect(padL + 195, 8, 12, 9); ctx.fillStyle = txt; ctx.fillText('Tinggi Ellipsoidal GPS h (m)', padL + 211, 16);
  }

  function drawTobaTrendChart(s15) {
    const c = document.getElementById('tobaCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);

    const txt = cssVar('--muted') || '#94a8c7';
    const grid = cssVar('--line') || '#22375c';
    const green = cssVar('--green') || '#34d399';
    const red = cssVar('--red') || '#f87171';

    const padL = 58, padR = 24, padT = 32, padB = 46;
    const cw = W - padL - padR, ch = H - padT - padB;
    const maxHa = 160000;

    ctx.font = '10px Consolas, monospace';
    [0, 40000, 80000, 120000, 160000].forEach(v => {
      const y = padT + ch - (v / maxHa) * ch;
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = txt; ctx.fillText((v / 1000) + 'k ha', 6, y + 4);
    });

    const grpW = cw / YEARS.length;
    const barW = Math.min(34, grpW * 0.34);

    YEARS.forEach((yr, i) => {
      const fHa = s15.totals_by_year[yr];
      const lossHa = s15.totals_by_year['2000'] - fHa;
      const gx = padL + i * grpW + grpW / 2;

      const hF = (fHa / maxHa) * ch;
      ctx.fillStyle = green; ctx.fillRect(gx - barW - 2, padT + ch - hF, barW, hF);

      const hL = (lossHa / maxHa) * ch;
      ctx.fillStyle = red; ctx.fillRect(gx + 2, padT + ch - hL, barW, hL);

      ctx.fillStyle = txt; ctx.font = '9.5px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText((fHa / 1000).toFixed(1) + 'k', gx - barW / 2 - 2, padT + ch - hF - 5);
      if (lossHa > 0) ctx.fillText('-' + (lossHa / 1000).toFixed(1) + 'k', gx + barW / 2 + 2, padT + ch - hL - 5);
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText(yr, gx, H - 18);
    });

    ctx.textAlign = 'left'; ctx.font = 'bold 10.5px Segoe UI, sans-serif';
    ctx.fillStyle = green; ctx.fillRect(padL, 8, 12, 9); ctx.fillStyle = txt; ctx.fillText('Tutupan Hutan (ha)', padL + 16, 16);
    ctx.fillStyle = red; ctx.fillRect(padL + 150, 8, 12, 9); ctx.fillStyle = txt; ctx.fillText('Deforestasi Kumulatif (ha)', padL + 166, 16);
  }

  // Boot
  loadSumutData().then(data => {
    dataset = data;
    initMap(data);
    renderDashboards(data);
  }).catch(err => {
    console.error('Gagal memuat data Projek SDG Sumut:', err);
    toast('⚠️ Gagal memuat dataset');
  });
})();
