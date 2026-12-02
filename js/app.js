/* ==========================================================================
   SIG Web Kota Medan — Full-Viewport Map + QA Dashboard Logic
   Proyek Tahap 1 (Sub-CPMK 7) & Proyek Tahap 2 (Sub-CPMK 8)
   ========================================================================== */
(function () {
  'use strict';

  const CAT_COLORS = {
    'SD': '#38bdf8',
    'SMP': '#34d399',
    'SMA': '#fbbf24',
    'Kampus': '#a78bfa',
    'Layanan Publik': '#f87171',
    'PPGIS': '#f472b6'
  };

  let appData = null;
  let map = null;
  let mode = 'explore';
  let activeCat = 'ALL';
  let activeKec = 'ALL';
  let searchQuery = '';
  let showErrorLayer = false;

  let categoryLayers = {};
  let floodLayer = null;
  let rthLayer = null;
  let errorLayer = null;
  let measureLayer = null;
  let ppgisLayer = null;
  let locateLayer = null;
  let markerById = {};

  let measurePoints = [];
  let pendingPpgisLatLng = null;

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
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
    if (appData) {
      drawScatterChart(appData.fasilitas.features, appData.evaluasi.uji_posisi);
      drawDistrictBarChart(appData.evaluasi.uji_posisi);
    }
    toast(next === 'light' ? '☀️ Mode Terang aktif' : '🌙 Mode Gelap aktif');
  });

  // Collapsible Legend Toggle
  const btnLegendToggle = document.getElementById('btnLegendToggle');
  const legendBody = document.getElementById('legendBody');
  btnLegendToggle.addEventListener('click', () => {
    const collapsed = legendBody.classList.toggle('collapsed');
    btnLegendToggle.textContent = collapsed ? 'Tampilkan ▸' : 'Sembunyikan ▾';
  });

  // Load Data (HTTP fetch with seamless file:// fallback)
  async function loadAllData() {
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch('data/fasilitas_medan.geojson'),
        fetch('data/zona_tematik_medan.geojson'),
        fetch('data/evaluasi_summary.json')
      ]);
      if (!r1.ok || !r2.ok || !r3.ok) throw new Error('HTTP fallback');
      return {
        fasilitas: await r1.json(),
        zona: await r2.json(),
        evaluasi: await r3.json()
      };
    } catch (e) {
      if (window.SIG_DATA) return window.SIG_DATA;
      throw e;
    }
  }

  // Geometry Calculations
  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = d => d * Math.PI / 180;
    const p1 = toRad(lat1), p2 = toRad(lat2);
    const dp = toRad(lat2 - lat1), dl = toRad(lon2 - lon1);
    const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function sphericalShoelaceArea(latlngs) {
    const R = 6378137;
    let area = 0;
    const n = latlngs.length;
    for (let i = 0; i < n; i++) {
      const p1 = latlngs[i];
      const p2 = latlngs[(i + 1) % n];
      let dLon = p2.lng - p1.lng;
      if (dLon > 180) dLon -= 360;
      else if (dLon < -180) dLon += 360;
      area += (dLon * Math.PI / 180) * (2 + Math.sin(p1.lat * Math.PI / 180) + Math.sin(p2.lat * Math.PI / 180));
    }
    return Math.abs(area * R * R / 2);
  }

  function fmtDist(m) {
    return m >= 1000 ? (m / 1000).toFixed(2) + ' km' : m.toFixed(0) + ' m';
  }

  function fmtArea(m2) {
    if (m2 >= 1e6) return (m2 / 1e6).toFixed(3) + ' km² (' + (m2 / 10000).toFixed(2) + ' ha)';
    if (m2 >= 10000) return (m2 / 10000).toFixed(2) + ' ha (' + m2.toFixed(0) + ' m²)';
    return m2.toFixed(0) + ' m²';
  }

  function makeCircleIcon(color, size) {
    const s = size || 15;
    return L.divIcon({
      className: '',
      html: `<div style="width:${s}px;height:${s}px;border-radius:50%;background:${color};border:2px solid #0b1424;box-shadow:0 0 0 2px rgba(255,255,255,0.85),0 2px 6px rgba(0,0,0,.45)"></div>`,
      iconSize: [s, s],
      iconAnchor: [s / 2, s / 2],
      popupAnchor: [0, -s / 2 - 2]
    });
  }

  // =========================================================================
  // STAGE 1: FULL-VIEWPORT LEAFLET MAP (WITH AUTO-FALLBACK ANTI-403 BASEMAP)
  // =========================================================================
  function initMap(data) {
    map = L.map('map', {
      center: [3.578, 98.675],
      zoom: 13,
      zoomControl: true
    });

    // Tested basemaps (100% free, NO API key, working on BOTH file:// and HTTPS GitHub Pages!)
    const osmHot = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: 'abc',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, Tiles style by Humanitarian OSM'
    });

    const osmStandard = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    });

    const esriStreet = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri — Source: Esri, OpenStreetMap &amp; GIS Community'
    });

    const esriDark = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      attribution: 'Tiles &copy; Esri — Dark Gray Canvas'
    });

    const esriSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri — World Imagery'
    });

    // Auto-fallback: if OSM Standard ever errors (e.g. 403 on file://), switch seamlessly to OSM HOT
    let osmFallbackTriggered = false;
    osmStandard.on('tileerror', () => {
      if (!osmFallbackTriggered && map.hasLayer(osmStandard)) {
        osmFallbackTriggered = true;
        map.removeLayer(osmStandard);
        osmHot.addTo(map);
        toast('🗺️ Beralih otomatis ke OSM Humanitarian');
      }
    });

    // Use OSM HOT on file:// (no Referer block, no API key); use OSM Standard on HTTPS/localhost
    const isFileProtocol = window.location.protocol === 'file:';
    if (isFileProtocol) {
      osmHot.addTo(map);
    } else {
      osmStandard.addTo(map);
    }

    const basemaps = {
      'OpenStreetMap (HOT)': osmHot,
      'OpenStreetMap Standard': osmStandard,
      'Esri World Street': esriStreet,
      'Esri Dark Canvas': esriDark,
      'Esri Satellite': esriSat
    };

    L.control.scale({ metric: true, imperial: false, position: 'bottomright' }).addTo(map);

    ['SD', 'SMP', 'SMA', 'Kampus', 'Layanan Publik'].forEach(cat => {
      categoryLayers[cat] = L.layerGroup().addTo(map);
    });
    floodLayer = L.layerGroup().addTo(map);
    rthLayer = L.layerGroup().addTo(map);
    ppgisLayer = L.layerGroup().addTo(map);
    errorLayer = L.layerGroup();
    locateLayer = L.layerGroup().addTo(map);
    measureLayer = L.layerGroup().addTo(map);

    // Polygon Zones
    data.zona.features.forEach(feat => {
      const p = feat.properties;
      const isFlood = p.tipe === 'Kawasan Rawan Banjir';
      const color = isFlood ? '#f87171' : '#34d399';
      const poly = L.geoJSON(feat, {
        style: {
          color: color,
          weight: 2.2,
          fillColor: color,
          fillOpacity: isFlood ? 0.18 : 0.24,
          dashArray: isFlood ? '6 5' : null
        }
      });
      poly.bindPopup(`
        <div class="popup-title">${p.nama}</div>
        <div class="popup-grid">
          <span class="k">Tipe</span><span class="v">${p.tipe}</span>
          <span class="k">Status</span><span class="v">${p.risiko}</span>
          <span class="k">Luas (Shoelace)</span><span class="v mono">${p.luas_ha} ha (${p.luas_km2} km²)</span>
          <span class="k">SDG</span><span class="v">${p.sdg_terkait}</span>
        </div>
        <p style="margin-top:6px;font-size:0.75rem;color:var(--muted-2)">${p.keterangan}</p>
      `);
      poly.addTo(isFlood ? floodLayer : rthLayer);
    });

    // Stage 2 Error Circles Layer (50 points)
    data.fasilitas.features.forEach(feat => {
      const p = feat.properties;
      const [lngObs, latObs] = feat.geometry.coordinates;
      const errColor = p.radial_err_m <= 0.7 ? '#34d399' : (p.radial_err_m <= 1.021 ? '#fbbf24' : '#f472b6');
      L.circleMarker([latObs, lngObs], {
        radius: Math.max(7, Math.min(20, p.radial_err_m * 11)),
        color: errColor,
        weight: 2,
        fillColor: errColor,
        fillOpacity: 0.3
      }).bindPopup(`
        <div class="popup-title">🎯 Uji Posisi: ${p.id} — ${p.nama}</div>
        <div class="popup-grid">
          <span class="k">Kecamatan</span><span class="v">${p.kecamatan}</span>
          <span class="k">Obs (Lat, Lng)</span><span class="v mono">${latObs.toFixed(6)}, ${lngObs.toFixed(6)}</span>
          <span class="k">Ref RTK</span><span class="v mono">${p.lat_ref.toFixed(6)}, ${p.lng_ref.toFixed(6)}</span>
          <span class="k">dx / dy</span><span class="v mono">${p.dx_m >= 0 ? '+' : ''}${p.dx_m} m / ${p.dy_m >= 0 ? '+' : ''}${p.dy_m} m</span>
          <span class="k">Error Radial</span><span class="v mono"><strong>${p.radial_err_m} m</strong> (Toleransi ≤ 2,50 m)</span>
        </div>
      `).addTo(errorLayer);
    });

    L.control.layers(basemaps, {
      '🔵 SD (Sekolah Dasar)': categoryLayers['SD'],
      '🟢 SMP': categoryLayers['SMP'],
      '🟡 SMA / SMK / MA': categoryLayers['SMA'],
      '🟣 Kampus / Perguruan Tinggi': categoryLayers['Kampus'],
      '🔴 Layanan Publik & RS': categoryLayers['Layanan Publik'],
      '🌊 Zona Rawan Banjir': floodLayer,
      '🌳 Ruang Terbuka Hijau (RTH)': rthLayer,
      '📌 Laporan Warga (PPGIS)': ppgisLayer,
      '🎯 Sebaran Error Posisi (50 Titik)': errorLayer
    }, { position: 'topright', collapsed: true }).addTo(map);

    const statCoords = document.getElementById('statCoords');
    map.on('mousemove', e => {
      statCoords.textContent = `Lat ${e.latlng.lat.toFixed(5)}, Lng ${e.latlng.lng.toFixed(5)}`;
    });

    map.on('click', handleMapClick);
    loadSavedPpgis();
    renderFacilities();

    // Frame all 50 Medan points cleanly in the viewport
    const allLatLngs = data.fasilitas.features.map(f => [f.geometry.coordinates[1], f.geometry.coordinates[0]]);
    if (allLatLngs.length) {
      map.fitBounds(allLatLngs, { padding: [55, 55], maxZoom: 13 });
    }
  }

  function renderFacilities() {
    Object.values(categoryLayers).forEach(lg => lg.clearLayers());
    markerById = {};

    const q = searchQuery.trim().toLowerCase();
    const totalAll = appData.fasilitas.features.length;
    const filtered = appData.fasilitas.features.filter(feat => {
      const p = feat.properties;
      if (activeCat !== 'ALL' && p.kategori !== activeCat) return false;
      if (activeKec !== 'ALL' && p.kecamatan !== activeKec) return false;
      if (q) {
        const hay = `${p.id} ${p.nama} ${p.kategori} ${p.kecamatan} ${p.alamat}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.forEach(feat => {
      const p = feat.properties;
      const [lng, lat] = feat.geometry.coordinates;
      const color = CAT_COLORS[p.kategori] || '#22d3ee';
      const kapTxt = p.kapasitas_pengguna !== null
        ? p.kapasitas_pengguna.toLocaleString('id-ID') + ' org'
        : '<em style="color:var(--amber)">Belum terisi (missing)</em>';

      const size = p.kategori === 'Kampus' ? 18 : 14;
      const m = L.marker([lat, lng], { icon: makeCircleIcon(color, size) })
        .bindPopup(`
          <div class="popup-title">${p.nama}</div>
          <div class="popup-grid">
            <span class="k">ID / Kategori</span><span class="v">${p.id} · ${p.kategori}</span>
            <span class="k">Kecamatan</span><span class="v">${p.kecamatan} (${p.kode_wilayah})</span>
            <span class="k">Alamat</span><span class="v">${p.alamat}</span>
            <span class="k">Kapasitas</span><span class="v">${kapTxt}</span>
            <span class="k">Akreditasi/Status</span><span class="v">${p.akreditasi_status}</span>
            <span class="k">Update / Sumber</span><span class="v">${p.tahun_update} · ${p.sumber}</span>
            <span class="k">SDG</span><span class="v">${p.sdg_terkait}</span>
            <span class="k">Error Posisi</span><span class="v mono">${p.radial_err_m} m (dx:${p.dx_m}, dy:${p.dy_m})</span>
          </div>
        `)
        .bindTooltip(`${p.nama} (${p.kategori})`, { direction: 'top', offset: [0, -8] });

      if (categoryLayers[p.kategori]) m.addTo(categoryLayers[p.kategori]);
      markerById[p.id] = { marker: m, lat, lng, feat };
    });

    document.getElementById('statVisible').textContent = `${filtered.length} / ${totalAll} fasilitas`;
    if (mode === 'explore') {
      document.getElementById('mapBanner').innerHTML =
        `Menampilkan <b>${filtered.length} fasilitas</b> &amp; <b>50 titik uji posisi</b> Kota Medan (CE90 = 1,021 m · Kappa = 0,850).`;
    }
  }

  // Filter Events
  document.getElementById('catFilter').addEventListener('change', e => {
    activeCat = e.target.value;
    renderFacilities();
  });
  document.getElementById('kecFilter').addEventListener('change', e => {
    activeKec = e.target.value;
    renderFacilities();
  });
  document.getElementById('searchInput').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderFacilities();
  });

  // Toolbar Modes
  const mapBanner = document.getElementById('mapBanner');
  function setMode(m) {
    mode = m;
    document.querySelectorAll('.gis-controls .btn[data-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === m);
    });
    measureLayer.clearLayers();
    measurePoints = [];
    if (m === 'explore') {
      renderFacilities();
    } else if (m === 'distance') {
      mapBanner.innerHTML = 'Mode <b>Ukur Jarak (Haversine)</b>: Klik 2 titik atau lebih di peta.';
    } else if (m === 'area') {
      mapBanner.innerHTML = 'Mode <b>Ukur Luas (Spherical Shoelace)</b>: Klik minimal 3 titik untuk membentuk poligon.';
    } else if (m === 'ppgis') {
      mapBanner.innerHTML = 'Mode <b>Lapor Warga (PPGIS)</b>: Klik lokasi di peta untuk menambahkan titik partisipatif.';
    }
  }

  document.querySelectorAll('.gis-controls .btn[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  function handleMapClick(e) {
    const ll = e.latlng;
    if (mode === 'distance') {
      measurePoints.push(ll);
      measureLayer.clearLayers();
      L.polyline(measurePoints, { color: '#fbbf24', weight: 4, dashArray: '7 6' }).addTo(measureLayer);
      measurePoints.forEach(pt => {
        L.circleMarker(pt, { radius: 5, color: '#fbbf24', fillColor: '#fbbf24', fillOpacity: 1 }).addTo(measureLayer);
      });
      let total = 0;
      for (let i = 1; i < measurePoints.length; i++) {
        total += haversineMeters(measurePoints[i - 1].lat, measurePoints[i - 1].lng, measurePoints[i].lat, measurePoints[i].lng);
      }
      if (measurePoints.length >= 2) {
        L.tooltip({ permanent: true, direction: 'top' })
          .setLatLng(ll)
          .setContent('Haversine: ' + fmtDist(total))
          .addTo(measureLayer);
        mapBanner.innerHTML = `Total jarak Haversine: <b>${fmtDist(total)}</b> (${measurePoints.length} titik).`;
      } else {
        mapBanner.innerHTML = 'Titik awal diletakkan — klik titik berikutnya untuk mengukur jarak.';
      }
    } else if (mode === 'area') {
      measurePoints.push(ll);
      measureLayer.clearLayers();
      measurePoints.forEach(pt => {
        L.circleMarker(pt, { radius: 4, color: '#34d399', fillColor: '#34d399', fillOpacity: 1 }).addTo(measureLayer);
      });
      if (measurePoints.length >= 3) {
        const poly = L.polygon(measurePoints, { color: '#34d399', weight: 3, fillColor: '#34d399', fillOpacity: 0.24 }).addTo(measureLayer);
        const area = sphericalShoelaceArea(measurePoints);
        poly.bindTooltip('Luas: ' + fmtArea(area), { permanent: true, direction: 'center' }).openTooltip();
        mapBanner.innerHTML = `Luas Spherical Shoelace: <b>${fmtArea(area)}</b> (${measurePoints.length} titik).`;
      } else {
        mapBanner.innerHTML = `Tambahkan <b>${3 - measurePoints.length} titik lagi</b> untuk membentuk poligon.`;
      }
    } else if (mode === 'ppgis') {
      pendingPpgisLatLng = ll;
      document.getElementById('ppgisCoords').textContent = `${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`;
      document.getElementById('ppgisModal').classList.add('open');
      document.getElementById('ppgisName').focus();
    }
  }

  // PPGIS Persistence
  const PPGIS_KEY = 'medan-sigweb-ppgis-v1';
  function loadSavedPpgis() {
    let items = [];
    try { items = JSON.parse(localStorage.getItem(PPGIS_KEY)) || []; } catch (e) {}
    ppgisLayer.clearLayers();
    items.forEach(it => addPpgisMarker(it));
  }
  function addPpgisMarker(it) {
    L.marker([it.lat, it.lng], { icon: makeCircleIcon(CAT_COLORS['PPGIS'], 16) })
      .bindPopup(`
        <div class="popup-title">📌 ${it.name}</div>
        <div class="popup-grid">
          <span class="k">Kategori</span><span class="v">${it.cat}</span>
          <span class="k">Keterangan</span><span class="v">${it.note}</span>
          <span class="k">Koordinat</span><span class="v mono">${it.lat.toFixed(5)}, ${it.lng.toFixed(5)}</span>
          <span class="k">Waktu</span><span class="v">${it.time}</span>
        </div>
      `)
      .addTo(ppgisLayer);
  }
  document.getElementById('btnCancelPpgis').addEventListener('click', () => {
    document.getElementById('ppgisModal').classList.remove('open');
  });
  document.getElementById('ppgisForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!pendingPpgisLatLng) return;
    const item = {
      name: document.getElementById('ppgisName').value.trim(),
      cat: document.getElementById('ppgisCat').value,
      note: document.getElementById('ppgisNote').value.trim(),
      lat: pendingPpgisLatLng.lat,
      lng: pendingPpgisLatLng.lng,
      time: new Date().toLocaleString('id-ID')
    };
    let items = [];
    try { items = JSON.parse(localStorage.getItem(PPGIS_KEY)) || []; } catch (err) {}
    items.push(item);
    try { localStorage.setItem(PPGIS_KEY, JSON.stringify(items)); } catch (err) {}
    addPpgisMarker(item);
    document.getElementById('ppgisForm').reset();
    document.getElementById('ppgisModal').classList.remove('open');
    toast('📌 Laporan partisipatif tersimpan di peta');
  });

  // Geolocation
  document.getElementById('btnLocate').addEventListener('click', () => {
    mapBanner.innerHTML = '🛰️ Mencari posisi GPS perangkat Anda…';
    map.locate({ setView: true, maxZoom: 14, timeout: 8000 });
  });

  function bindMapAuxEvents() {
    map.on('locationfound', e => {
      locateLayer.clearLayers();
      let nearSchool = null, minSchool = Infinity;
      let nearPub = null, minPub = Infinity;
      appData.fasilitas.features.forEach(f => {
        const [lng, lat] = f.geometry.coordinates;
        const d = haversineMeters(e.latlng.lat, e.latlng.lng, lat, lng);
        if (['SD', 'SMP', 'SMA', 'Kampus'].includes(f.properties.kategori) && d < minSchool) {
          minSchool = d; nearSchool = f.properties.nama;
        }
        if (f.properties.kategori === 'Layanan Publik' && d < minPub) {
          minPub = d; nearPub = f.properties.nama;
        }
      });
      L.marker(e.latlng, { icon: makeCircleIcon('#22d3ee', 16) })
        .addTo(locateLayer)
        .bindPopup(`
          <div class="popup-title">🛰️ Lokasi Anda</div>
          <div class="popup-grid">
            <span class="k">Akurasi GPS</span><span class="v">±${Math.round(e.accuracy)} m</span>
            <span class="k">Pendidikan Terdekat</span><span class="v">${nearSchool} (${fmtDist(minSchool)})</span>
            <span class="k">Publik/RS Terdekat</span><span class="v">${nearPub} (${fmtDist(minPub)})</span>
          </div>
        `).openPopup();
      L.circle(e.latlng, { radius: Math.min(e.accuracy, 500), color: '#22d3ee', weight: 1.5, fillColor: '#22d3ee', fillOpacity: 0.14 }).addTo(locateLayer);
      mapBanner.innerHTML = `Lokasi ditemukan · Pendidikan terdekat: <b>${nearSchool} (${fmtDist(minSchool)})</b>.`;
      toast('🛰️ Lokasi Anda ditemukan');
    });

    map.on('locationerror', () => {
      mapBanner.innerHTML = '⚠️ Izin geolocation tidak aktif pada peramban ini.';
      toast('⚠️ Izin lokasi tidak aktif');
    });
  }

  // Toggle Error Layer
  document.getElementById('btnToggleError').addEventListener('click', function () {
    showErrorLayer = !showErrorLayer;
    this.classList.toggle('active', showErrorLayer);
    if (showErrorLayer) {
      errorLayer.addTo(map);
      mapBanner.innerHTML = '🎯 Layer <b>Sebaran Error Posisi (50 Titik Uji Tahap 2)</b> aktif — klik lingkaran untuk detail dx/dy.';
      toast('🎯 Sebaran error posisi aktif');
    } else {
      map.removeLayer(errorLayer);
      renderFacilities();
    }
  });

  // Reset Map Measure & Filters
  document.getElementById('btnResetMap').addEventListener('click', () => {
    measureLayer.clearLayers();
    locateLayer.clearLayers();
    measurePoints = [];
    activeCat = 'ALL';
    activeKec = 'ALL';
    searchQuery = '';
    document.getElementById('catFilter').value = 'ALL';
    document.getElementById('kecFilter').value = 'ALL';
    document.getElementById('searchInput').value = '';
    setMode('explore');
    map.setView([3.578, 98.675], 13, { animate: true });
    toast('↺ Peta & filter dibersihkan');
  });

  // =========================================================================
  // STAGE 2: DATA QUALITY EVALUATION DASHBOARD
  // =========================================================================
  function renderQualityDashboard(data) {
    const pos = data.evaluasi.uji_posisi;
    const cls = data.evaluasi.uji_klasifikasi;
    const comp = data.evaluasi.kelengkapan_dan_topologi;
    const aud = data.evaluasi.audit_7_dimensi;

    const kpiGrid = document.getElementById('kpiGrid');
    const kpis = [
      { lbl: 'RMSE 2D (n=50)', val: pos.rmse_2d.toFixed(3) + ' m', sub: `RMSE_x ${pos.rmse_x.toFixed(3)} m · RMSE_y ${pos.rmse_y.toFixed(3)} m`, cls: 'info' },
      { lbl: 'CE90 Posisi', val: pos.ce90.toFixed(3) + ' m', sub: `LULUS ≤ ${pos.toleransi_ce90_m.toFixed(2)} m (Skala 1:5.000)`, cls: 'pass' },
      { lbl: 'Overall Accuracy', val: cls.overall_accuracy_pct.toFixed(1) + '%', sub: `${cls.diagonal}/${cls.n_sampel} sampel benar (≥ 85%)`, cls: 'pass' },
      { lbl: "Cohen's Kappa (κ)", val: cls.kappa.toFixed(4), sub: cls.interpretasi_landis_koch, cls: 'pass' },
      { lbl: 'Completeness & Topo', val: comp.completeness_atribut_pct.toFixed(1) + '%', sub: `${comp.sel_terisi}/${comp.total_sel_atribut} sel · 0 error topologi`, cls: 'info' },
      { lbl: 'Skor Audit 7 Dimensi', val: aud.skor_terbobot.toFixed(1) + '/100', sub: 'Kategori: Sangat Baik', cls: 'accent' }
    ];
    kpiGrid.innerHTML = kpis.map(k => `
      <div class="kpi ${k.cls}">
        <div class="k-lbl">${k.lbl}</div>
        <div class="k-val">${k.val}</div>
        <div class="k-sub">${k.sub}</div>
      </div>
    `).join('');

    document.getElementById('txtCe90').textContent = pos.ce90.toFixed(3) + ' m';
    document.getElementById('txtWeightedScore').textContent = aud.skor_terbobot.toFixed(1) + ' / 100';

    document.getElementById('biasAnalysisBox').innerHTML = `
      <strong>Diagnosis Pola Error (Bias vs Acak):</strong>
      Mean dx = <span class="mono">+${pos.mean_dx.toFixed(3)} m</span> (|mean|/RMSE_x = ${pos.rasio_bias_x.toFixed(2)}),
      Mean dy = <span class="mono">${pos.mean_dy.toFixed(3)} m</span> (|mean|/RMSE_y = ${pos.rasio_bias_y.toFixed(2)}).
      Deviasi acak: σ_x = <span class="mono">${pos.sigma_acak_x.toFixed(3)} m</span>, σ_y = <span class="mono">${pos.sigma_acak_y.toFixed(3)} m</span>.
      Didominasi <strong>${pos.dominasi_error}</strong>.
    `;

    document.getElementById('districtNote').innerHTML = `
      <strong>Kesimpulan Spasial Berstrata:</strong> Seluruh 5 kecamatan lulus toleransi CE90 ≤ 2,50 m.
      Terbaik di <strong>Medan Kota</strong> (CE90 = ${pos.per_kecamatan['Medan Kota'].ce90.toFixed(3)} m)
      dan tertinggi di <strong>Medan Baru</strong> (CE90 = ${pos.per_kecamatan['Medan Baru'].ce90.toFixed(3)} m).
    `;

    drawScatterChart(data.fasilitas.features, pos);
    drawDistrictBarChart(pos);

    // Confusion Matrix
    const cmWrap = document.getElementById('cmTableWrap');
    let cmHtml = `<table class="data-table"><thead><tr><th>Ref \\ Klasifikasi</th>`;
    cls.kelas.forEach(k => cmHtml += `<th>${k}</th>`);
    cmHtml += `<th>Total Ref</th><th>PA (%)</th></tr></thead><tbody>`;
    cls.kelas.forEach((k, r) => {
      cmHtml += `<tr><td><strong>${k}</strong></td>`;
      cls.matriks_konfusi[r].forEach((val, c) => {
        cmHtml += `<td class="mono ${r === c ? 'diag-cell' : ''}">${val}</td>`;
      });
      cmHtml += `<td class="mono"><strong>${cls.row_totals[r]}</strong></td><td class="mono">${cls.producers_accuracy_pct[r].toFixed(1)}%</td></tr>`;
    });
    cmHtml += `<tr><td><strong>Total Klasifikasi</strong></td>`;
    cls.col_totals.forEach(v => cmHtml += `<td class="mono"><strong>${v}</strong></td>`);
    cmHtml += `<td class="mono"><strong>N = ${cls.n_sampel}</strong></td><td>—</td></tr>`;
    cmHtml += `<tr><td><strong>User's Acc (UA)</strong></td>`;
    cls.users_accuracy_pct.forEach(v => cmHtml += `<td class="mono"><strong>${v.toFixed(1)}%</strong></td>`);
    cmHtml += `<td colspan="2"><span class="badge ok">OA ${cls.overall_accuracy_pct.toFixed(1)}% · κ ${cls.kappa.toFixed(3)}</span></td></tr></tbody></table>`;
    cmWrap.innerHTML = cmHtml;

    document.getElementById('cmSummary').innerHTML = `
      <strong>Perhitungan Kappa:</strong> Po = ${cls.diagonal}/${cls.n_sampel} = <span class="mono">${cls.overall_accuracy.toFixed(4)}</span>;
      Pe = ${cls.pe_numerator}/${cls.n_sampel * cls.n_sampel} = <span class="mono">${cls.pe.toFixed(4)}</span>;
      κ = (Po − Pe)/(1 − Pe) = <span class="mono"><strong>${cls.kappa.toFixed(4)}</strong></span> → <strong>${cls.interpretasi_landis_koch}</strong>.
    `;

    // Audit 7 Dimensions
    document.getElementById('dimBars').innerHTML = aud.dimensi.map(d => `
      <div class="dim-bar-row">
        <div class="dim-bar-top">
          <span><strong>${d.dimensi}</strong> <span style="color:var(--muted)">(bobot ${d.bobot}%)</span></span>
          <span class="mono" style="color:var(--cyan);font-weight:800">${d.skor}/100</span>
        </div>
        <div class="dim-bar-track"><i style="width:${d.skor}%"></i></div>
        <div style="font-size:0.72rem;color:var(--muted);margin-top:2px">${d.metrik}</div>
      </div>
    `).join('');

    document.getElementById('topoSummary').innerHTML = `
      <strong>Kelengkapan &amp; Topologi:</strong>
      Atribut wajib terisi <strong>${comp.sel_terisi}/${comp.total_sel_atribut} (${comp.completeness_atribut_pct}%)</strong>
      (1 kosong pada <code>F44 — SMPN 37 Medan</code>). Topologi 5 poligon: <strong>0 sliver, 0 gap, 0 overlap</strong>, 0 duplikasi.
    `;

    // Zona Area Table
    document.getElementById('zonaTableWrap').innerHTML = `
      <table class="data-table">
        <thead><tr><th>ID</th><th>Nama Zona Tematik</th><th>Tipe</th><th>Luas (m²)</th><th>Luas (ha)</th><th>Luas (km²)</th></tr></thead>
        <tbody>
          ${data.evaluasi.zona_luas.map(z => `
            <tr>
              <td class="mono">${z.id}</td>
              <td><strong>${z.nama}</strong></td>
              <td><span class="badge ${z.tipe === 'Kawasan Rawan Banjir' ? 'warn' : 'ok'}">${z.tipe}</span></td>
              <td class="mono">${z.luas_m2.toLocaleString('id-ID')}</td>
              <td class="mono">${z.luas_ha.toFixed(2)} ha</td>
              <td class="mono">${z.luas_km2.toFixed(4)} km²</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    renderTestPointsTable('ALL');
    document.getElementById('tblKecFilter').addEventListener('change', e => renderTestPointsTable(e.target.value));
  }

  function renderTestPointsTable(kec) {
    const body = document.getElementById('testPointsBody');
    const rows = appData.fasilitas.features.filter(f => kec === 'ALL' || f.properties.kecamatan === kec);
    body.innerHTML = rows.map(f => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      return `
        <tr>
          <td class="mono">${p.id}</td>
          <td><strong>${p.nama}</strong></td>
          <td>${p.kecamatan}</td>
          <td class="mono">${lat.toFixed(5)}, ${lng.toFixed(5)}</td>
          <td class="mono">${p.dx_m >= 0 ? '+' : ''}${p.dx_m.toFixed(3)}</td>
          <td class="mono">${p.dy_m >= 0 ? '+' : ''}${p.dy_m.toFixed(3)}</td>
          <td class="mono"><span class="badge ${p.radial_err_m <= 1.021 ? 'ok' : 'warn'}">${p.radial_err_m.toFixed(3)} m</span></td>
          <td><button type="button" class="btn" style="height:28px;padding:0 9px;font-size:0.72rem" data-zoom="${p.id}">🔍 Zoom</button></td>
        </tr>
      `;
    }).join('');

    body.querySelectorAll('button[data-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const entry = markerById[btn.dataset.zoom];
        if (!entry) return;
        if (!showErrorLayer) document.getElementById('btnToggleError').click();
        document.getElementById('peta-interaktif').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          map.setView([entry.lat, entry.lng], 16, { animate: true });
          entry.marker.openPopup();
        }, 350);
      });
    });
  }

  // =========================================================================
  // CANVAS CHARTS
  // =========================================================================
  function getThemeColor(varName) {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  }

  function drawScatterChart(features, pos) {
    const canvas = document.getElementById('scatterCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const txtCol = getThemeColor('--muted') || '#94a8c7';
    const gridCol = getThemeColor('--line') || '#22375c';
    const cyanCol = getThemeColor('--cyan') || '#22d3ee';
    const greenCol = getThemeColor('--green') || '#34d399';
    const amberCol = getThemeColor('--amber') || '#fbbf24';
    const pinkCol = getThemeColor('--pink') || '#f472b6';

    const cx = W / 2, cy = H / 2;
    const scale = (Math.min(W, H) * 0.43) / 2.8;

    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    [-2, -1, 1, 2].forEach(v => {
      ctx.beginPath(); ctx.moveTo(cx + v * scale, 22); ctx.lineTo(cx + v * scale, H - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, cy - v * scale); ctx.lineTo(W - 30, cy - v * scale); ctx.stroke();
    });

    ctx.strokeStyle = txtCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(30, cy); ctx.lineTo(W - 30, cy); ctx.moveTo(cx, 22); ctx.lineTo(cx, H - 22); ctx.stroke();

    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = amberCol;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, pos.toleransi_ce90_m * scale, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = greenCol;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(52,211,153,0.1)';
    ctx.beginPath(); ctx.arc(cx, cy, pos.ce90 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    features.forEach(f => {
      const px = cx + f.properties.dx_m * scale;
      const py = cy - f.properties.dy_m * scale;
      ctx.fillStyle = cyanCol;
      ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
    });

    const bx = cx + pos.mean_dx * scale;
    const by = cy - pos.mean_dy * scale;
    ctx.fillStyle = pinkCol;
    ctx.beginPath(); ctx.arc(bx, by, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = txtCol;
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillText('dx (m) →', W - 72, cy - 6);
    ctx.fillText('↑ dy (m)', cx + 6, 32);
    ctx.fillStyle = greenCol;
    ctx.fillText(`CE90 = ${pos.ce90.toFixed(2)} m`, cx + pos.ce90 * scale * 0.72, cy - pos.ce90 * scale * 0.72 - 4);
    ctx.fillStyle = amberCol;
    ctx.fillText('Toleransi 2,50 m', cx + pos.toleransi_ce90_m * scale * 0.56, cy - pos.toleransi_ce90_m * scale * 0.85);
    ctx.fillStyle = pinkCol;
    ctx.fillText(`● Mean Bias (+${pos.mean_dx.toFixed(2)}, ${pos.mean_dy.toFixed(2)})`, 14, H - 10);
  }

  function drawDistrictBarChart(pos) {
    const canvas = document.getElementById('barCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const txtCol = getThemeColor('--muted') || '#94a8c7';
    const gridCol = getThemeColor('--line') || '#22375c';
    const cyanCol = getThemeColor('--cyan') || '#22d3ee';
    const greenCol = getThemeColor('--green') || '#34d399';
    const amberCol = getThemeColor('--amber') || '#fbbf24';

    const districts = Object.keys(pos.per_kecamatan);
    const padL = 48, padR = 18, padT = 32, padB = 52;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxVal = 2.8;

    ctx.font = '11px Consolas, monospace';
    [0, 0.5, 1.0, 1.5, 2.0, 2.5].forEach(v => {
      const y = padT + chartH - (v / maxVal) * chartH;
      ctx.strokeStyle = gridCol; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = txtCol;
      ctx.fillText(v.toFixed(1) + 'm', 6, y + 4);
    });

    const yTol = padT + chartH - (pos.toleransi_ce90_m / maxVal) * chartH;
    ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = amberCol; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(padL, yTol); ctx.lineTo(W - padR, yTol); ctx.stroke(); ctx.restore();
    ctx.fillStyle = amberCol; ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillText('Batas Toleransi CE90 = 2,50 m', padL + 8, yTol - 6);

    const groupW = chartW / districts.length;
    const barW = Math.min(28, groupW * 0.28);
    districts.forEach((d, idx) => {
      const s = pos.per_kecamatan[d];
      const gx = padL + idx * groupW + groupW / 2;
      const hRmse = (s.rmse_2d / maxVal) * chartH;
      ctx.fillStyle = cyanCol; ctx.fillRect(gx - barW - 3, padT + chartH - hRmse, barW, hRmse);
      const hCe = (s.ce90 / maxVal) * chartH;
      ctx.fillStyle = greenCol; ctx.fillRect(gx + 3, padT + chartH - hCe, barW, hCe);

      ctx.fillStyle = txtCol; ctx.font = '10px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(s.rmse_2d.toFixed(2), gx - barW / 2 - 3, padT + chartH - hRmse - 4);
      ctx.fillText(s.ce90.toFixed(2), gx + barW / 2 + 3, padT + chartH - hCe - 4);
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText(d.replace('Medan ', ''), gx, H - 24);
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = cyanCol; ctx.fillRect(padL, 8, 12, 10);
    ctx.fillStyle = txtCol; ctx.fillText('RMSE 2D (m)', padL + 17, 17);
    ctx.fillStyle = greenCol; ctx.fillRect(padL + 115, 8, 12, 10);
    ctx.fillStyle = txtCol; ctx.fillText('CE90 (m)', padL + 132, 17);
  }

  // Boot
  loadAllData().then(data => {
    appData = data;
    initMap(data);
    bindMapAuxEvents();
    renderQualityDashboard(data);
  }).catch(err => {
    console.error('Gagal memuat dataset SIG Web:', err);
    toast('⚠️ Gagal memuat dataset');
  });
})();
