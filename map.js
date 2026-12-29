// map.js — Cambridge Day development map (3D)
// Built from the restaurant map's code; the page structure, neighborhood
// tagging and list behavior are the same.
document.addEventListener('DOMContentLoaded', async () => {
  const pymChild = new pym.Child();

  // The map tiles only have building heights from zoom 14, so the opening view
  // can't start any farther out and still be 3D.
  const ZOOM_3D = 14;
  const HOME = { center: [-71.1035, 42.3705], zoom: ZOOM_3D, pitch: 60, bearing: -30 };

  const TYPES = {
    commercial: { label: 'Commercial', color: '#d7191c' },
    residential: { label: 'Residential', color: '#1f5fe0' },
    academic: { label: 'Academic', color: '#ffd21f', text: '#3d3000', outline: '#6b5500' },
    public: { label: 'Public', color: '#1a9641' },
    general: { label: 'General development', color: '#8a35c4' },
  };

  // Each row already carries its place's type; export_data.py works it out from
  // what the articles say and the WordPress categories.

  const [developmentsResp, neighborhoodsResp] = await Promise.all([
    fetch('data/developments.json', { cache: 'no-cache' }),
    fetch('data/neighborhoods.geojson'),
  ]);
  const rawRows = await developmentsResp.json();
  const neighborhoodFeatures = (await neighborhoodsResp.json()).features;

  // Cambridge's 13 official neighborhoods (city open data, public domain).
  function pointInRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygonGeometry(x, y, geometry) {
    if (geometry.type === 'Polygon') {
      const [exterior, ...holes] = geometry.coordinates;
      if (!pointInRing(x, y, exterior)) return false;
      return !holes.some(hole => pointInRing(x, y, hole));
    }
    if (geometry.type === 'MultiPolygon') {
      return geometry.coordinates.some(poly => pointInPolygonGeometry(x, y, { type: 'Polygon', coordinates: poly }));
    }
    return false;
  }

  // Cities outside Cambridge that Cambridge Day's coverage also reaches --
  // there's no boundary polygon for these (unlike Cambridge's own 13
  // neighborhoods above), so they're read off the development's own address
  // text instead of a point-in-polygon test.
  const OTHER_CITIES = ['Somerville', 'Boston', 'Arlington', 'Medford'];
  // Boston neighborhoods that get folded into "Boston" rather than listed
  // separately in the dropdown.
  const CITY_ALIASES = { Allston: 'Boston', Brighton: 'Boston' };
  const matchNames = [...OTHER_CITIES, ...Object.keys(CITY_ALIASES)];
  const otherCityRe = new RegExp(',\\s*(' + matchNames.join('|') + ')\\b', 'i');

  function findNeighborhood(lng, lat, address) {
    const feature = neighborhoodFeatures.find(f => pointInPolygonGeometry(lng, lat, f.geometry));
    if (feature) return feature.properties.NAME;
    const m = address ? otherCityRe.exec(address) : null;
    if (!m) return null;
    const matched = matchNames.find(c => c.toLowerCase() === m[1].toLowerCase());
    return CITY_ALIASES[matched] || matched;
  }

  // Bounding box of a Polygon/MultiPolygon geometry, for zooming to it.
  function geometryBounds(geometry) {
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    const visitRing = (ring) => {
      for (const [lng, lat] of ring) {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    };
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    for (const polygon of polygons) {
      for (const ring of polygon) visitRing(ring);
    }
    return [[minLng, minLat], [maxLng, maxLat]];
  }

  function mostCommon(values) {
    const counts = new Map();
    for (const v of values) if (v) counts.set(v, (counts.get(v) || 0) + 1);
    let best = null;
    for (const [v, n] of counts) if (best === null || n > counts.get(best)) best = v;
    return best;
  }

  // The data has one row per (development, article). Rows at the same spot
  // become one place, with every article about it, newest first. Its name is
  // the one most articles use; articles that use another say so in the popup.
  function buildPlaces(rows) {
    const byLocation = new Map();
    for (const r of rows) {
      const key = `${r.lat.toFixed(5)},${r.lng.toFixed(5)}`;
      if (!byLocation.has(key)) byLocation.set(key, []);
      byLocation.get(key).push(r);
    }
    return [...byLocation.values()].map((group) => {
      group.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const address = mostCommon(group.map(r => r.address));
      const byUrl = new Map();
      for (const r of group) {
        const seen = byUrl.get(r.url);
        if (!seen) byUrl.set(r.url, { ...r, names: r.name ? [r.name] : [] });
        else if (r.name && !seen.names.includes(r.name)) seen.names.push(r.name);
      }
      const articles = [...byUrl.values()];
      return {
        name: mostCommon(group.map(r => r.name)) || address,
        address,
        lat: group[0].lat,
        lng: group[0].lng,
        approximate: group.every(r => r.approximate),
        type: group[0].type,
        neighborhood: findNeighborhood(group[0].lng, group[0].lat, address),
        articles,
        searchText: group.flatMap(r => [r.name, r.address, r.title]).filter(Boolean).join(' ').toLowerCase(),
      };
    });
  }

  const allPlaces = buildPlaces(rawRows);
  allPlaces.sort((a, b) => (b.articles[0].date || '').localeCompare(a.articles[0].date || ''));
  allPlaces.forEach((place, i) => { place.id = i; });

  function addOption(parent, value, label) {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    parent.appendChild(opt);
  }

  const neighborhoodSelect = document.getElementById('neighborhood-filter');
  const present = new Set(allPlaces.map(p => p.neighborhood));
  for (const [label, names] of [
    ['Cambridge neighborhoods', neighborhoodFeatures.map(f => f.properties.NAME)],
    ['Other cities', OTHER_CITIES],
  ]) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const n of [...names].sort()) if (present.has(n)) addOption(group, n, n);
    neighborhoodSelect.appendChild(group);
  }

  const yearSelect = document.getElementById('year-filter');
  const years = new Set(allPlaces.flatMap(p => p.articles.map(a => (a.date || '').slice(0, 4))).filter(Boolean));
  for (const y of [...years].sort().reverse()) addOption(yearSelect, y, y);

  // A place's articles from the chosen year, or all of them if none is chosen.
  // The dot sizes, the list and the popups all go by these.
  function articlesShown(place) {
    const year = yearSelect.value;
    return year ? place.articles.filter(a => (a.date || '').startsWith(year)) : place.articles;
  }

  // The color key is also the type filter. Nothing picked means show everything;
  // picking one or more types shows only those.
  const legend = document.getElementById('legend');
  const pickedTypes = new Set();
  for (const [key, t] of Object.entries(TYPES)) {
    legend.insertAdjacentHTML('beforeend',
      `<button type="button" class="legend-item" data-type="${key}" aria-pressed="false"><span class="type-dot" style="background:${t.color}"></span>${t.label}</button>`);
  }
  legend.insertAdjacentHTML('beforeend', '<button type="button" class="legend-reset" hidden>Show all</button>');
  legend.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const type = button.dataset.type;
    if (!type) {
      pickedTypes.clear();
      legend.querySelector('.legend-item').focus(); // the reset button is about to hide
    } else if (!pickedTypes.delete(type)) pickedTypes.add(type);
    if (pickedTypes.size === Object.keys(TYPES).length) pickedTypes.clear();
    legend.classList.toggle('filtering', pickedTypes.size > 0);
    legend.querySelector('.legend-reset').hidden = !pickedTypes.size;
    for (const item of legend.querySelectorAll('.legend-item')) {
      item.setAttribute('aria-pressed', String(pickedTypes.has(item.dataset.type)));
    }
    applyFilters();
  });

  function toGeoJSON(places) {
    return {
      type: 'FeatureCollection',
      features: places.map(p => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        properties: { id: p.id, type: p.type, count: articlesShown(p).length },
      })),
    };
  }

  const map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/liberty', // OpenStreetMap data, no API key
    ...HOME,
    maxPitch: 75,
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  // Switches between the tilted 3D view and a flat, north-up one.
  class ViewToggle {
    onAdd(m) {
      this.el = document.createElement('div');
      this.el.className = 'maplibregl-ctrl maplibregl-ctrl-group';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'view-toggle';
      const update = () => {
        const flat = m.getPitch() < 5;
        button.textContent = flat ? '3D' : '2D';
        button.title = flat ? 'Switch to 3D view' : 'Switch to flat view';
        button.setAttribute('aria-label', button.title);
      };
      button.addEventListener('click', () => {
        m.easeTo(m.getPitch() < 5 ? { pitch: HOME.pitch, bearing: HOME.bearing } : { pitch: 0, bearing: 0 });
      });
      m.on('pitchend', update);
      update();
      this.el.appendChild(button);
      return this.el;
    }
    onRemove() { this.el.remove(); }
  }
  map.addControl(new ViewToggle(), 'top-right');

  let popup = null;

  // ---- "You are here", on phones and tablets ----
  // On opening, the browser asks to share the location. Inside the coverage
  // area, the map marks the spot and zooms to that neighborhood; outside it, or
  // if the person says no, the map stays as it is. The position is only used
  // here in the page and is not stored or sent anywhere.
  // Browsers only allow this on https (or localhost), and inside an iframe only
  // with allow="geolocation" -- see "Embedding" in README.md.
  let youMarker = null;
  let hasExplored = false; // the reader has already started using the map
  map.on('movestart', (e) => { if (e.originalEvent) hasExplored = true; });

  function metersToEdge(lng, lat, geometry) {
    const kx = 111320 * Math.cos((lat * Math.PI) / 180);
    const ky = 110540;
    let best = Infinity;
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    for (const ring of polygons.flat()) {
      for (let i = 1; i < ring.length; i++) {
        const ax = (ring[i - 1][0] - lng) * kx, ay = (ring[i - 1][1] - lat) * ky;
        const dx = (ring[i][0] - lng) * kx - ax, dy = (ring[i][1] - lat) * ky - ay;
        const len2 = dx * dx + dy * dy;
        const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
        best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
      }
    }
    return best;
  }

  // Cambridge's neighborhoods, plus all of Somerville's and the Boston ones with
  // places on the map. Loaded only when needed.
  let nearbyFeatures = null;
  async function coverageNeighborhood(lng, lat) {
    if (!nearbyFeatures) nearbyFeatures = (await (await fetch('data/nearby_neighborhoods.geojson')).json()).features;
    const all = [...neighborhoodFeatures, ...nearbyFeatures];
    const inside = all.find(f => pointInPolygonGeometry(lng, lat, f.geometry));
    if (inside) return inside;
    // The boundaries leave small gaps, mostly along streets and city lines, and
    // phones can be off by a block, so take the closest one within 150 meters.
    let best = null;
    let bestMeters = 150;
    for (const f of all) {
      const meters = metersToEdge(lng, lat, f.geometry);
      if (meters < bestMeters) { best = f; bestMeters = meters; }
    }
    return best;
  }

  function notice(text) {
    const el = document.getElementById('map-notice');
    el.textContent = text;
    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => { el.textContent = ''; }, 6000);
  }

  function showMyLocation(asked) {
    const problem = (text) => { if (asked) notice(text); };
    if (!navigator.geolocation) {
      problem('This browser can\u2019t share your location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const spot = [coords.longitude, coords.latitude];
      let feature;
      try {
        feature = await coverageNeighborhood(...spot);
      } catch (err) {
        problem('Couldn\u2019t load the neighborhoods. Try again.');
        return;
      }
      if (youMarker) { youMarker.remove(); youMarker = null; }
      if (!feature) {
        problem('You\u2019re outside the area this map covers.');
        return;
      }
      const el = document.createElement('div');
      el.className = 'you-are-here';
      el.innerHTML = '<span class="you-label">You are here</span><span class="you-dot"></span>';
      youMarker = new maplibregl.Marker({ element: el }).setLngLat(spot).addTo(map);
      // Don't pull the map away from someone already reading it.
      if (!asked && hasExplored) return;
      const [sw, ne] = geometryBounds(feature.geometry);
      const camera = map.cameraForBounds([sw, ne], { padding: 30, maxZoom: 15.5, bearing: map.getBearing() });
      // Most neighborhoods only fit a phone screen from as far out as the opening
      // view, so for those go in closer and center on the person.
      const CLOSE = 14.9;
      if (camera.zoom < CLOSE) Object.assign(camera, { zoom: CLOSE, center: spot });
      map.flyTo({ ...camera, pitch: map.getPitch() });
    }, (err) => {
      problem(err.code === err.PERMISSION_DENIED
        ? 'Location is turned off for this page. You can allow it in your browser settings.'
        : 'Couldn\u2019t find your location. Try again.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }

  class LocateButton {
    onAdd() {
      this.el = document.createElement('div');
      this.el.className = 'maplibregl-ctrl maplibregl-ctrl-group';
      this.el.innerHTML = '<button type="button" class="maplibregl-ctrl-geolocate" title="Show my location" aria-label="Show my location"><span class="maplibregl-ctrl-icon" aria-hidden="true"></span></button>';
      this.el.firstChild.addEventListener('click', () => showMyLocation(true));
      return this.el;
    }
    onRemove() { this.el.remove(); }
  }
  const isMobile = window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent);
  if (isMobile) map.addControl(new LocateButton(), 'top-right');

  // "style.load", not "load": that one waits for every map tile, which for the
  // tilted 3D view can take many seconds. This way the dots show right away and
  // the buildings fill in behind them.
  map.once('style.load', () => {
    // Give the base map's buildings some depth: taller ones are darker.
    if (map.getLayer('building-3d')) {
      map.setPaintProperty('building-3d', 'fill-extrusion-color', [
        'interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0],
        0, '#e6e1d8', 25, '#d3ccc0', 60, '#b9b3aa', 120, '#9d9a97',
      ]);
      map.setPaintProperty('building-3d', 'fill-extrusion-opacity', 0.85);
    }

    map.addSource('neighborhoods', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: neighborhoodFeatures },
    });
    map.addLayer({
      id: 'neighborhood-highlight-outline',
      type: 'line',
      source: 'neighborhoods',
      filter: ['==', ['get', 'NAME'], ''],
      paint: { 'line-color': '#9a6b00', 'line-width': 2 },
    });

    // No clustering here, unlike the restaurant map: a cluster would hide the
    // colors, and there are few enough places to show each one.
    map.addSource('developments', { type: 'geojson', data: toGeoJSON(lastFiltered) });
    map.addLayer({
      id: 'dots',
      type: 'circle',
      source: 'developments',
      layout: {
        // Draw the specific types over purple.
        'circle-sort-key': ['match', ['get', 'type'], 'general', 0, 1],
      },
      paint: {
        'circle-color': ['match', ['get', 'type'],
          'commercial', TYPES.commercial.color,
          'residential', TYPES.residential.color,
          'academic', TYPES.academic.color,
          'public', TYPES.public.color,
          TYPES.general.color],
        'circle-radius': ['interpolate', ['linear'], ['zoom'],
          12, ['step', ['get', 'count'], 5, 3, 6.5, 8, 8],
          16, ['step', ['get', 'count'], 10, 3, 12, 8, 14]],
        'circle-stroke-width': 1.5,
        // Yellow gets a dark outline; with a white one it disappears into the roads.
        'circle-stroke-color': ['match', ['get', 'type'], 'academic', TYPES.academic.outline, '#fff'],
      },
    });

    map.on('click', 'dots', (e) => {
      const place = allPlaces[e.features[0].properties.id];
      showPopup(place);
    });
    map.on('mouseenter', 'dots', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'dots', () => { map.getCanvas().style.cursor = ''; });

    // Keeps the list in step with what's on screen.
    map.on('moveend', refreshList);
    applyFilters();
    setTimeout(() => pymChild.sendHeight(), 300);
    if (isMobile) showMyLocation(false);
  });

  function showPopup(place) {
    hasExplored = true;
    if (popup) popup.remove();
    const t = TYPES[place.type];
    const articles = articlesShown(place);
    const hidden = place.articles.length - articles.length;
    const count = `${articles.length} article${articles.length > 1 ? 's' : ''}`;
    const el = document.createElement('div');
    el.innerHTML = `
      <div class="popup-name">${escapeHtml(place.name)}</div>
      <div class="type-tag" style="background:${t.color};color:${t.text || '#fff'}">${t.label}</div>
      ${place.address ? `<div class="popup-address">${escapeHtml(place.address)}</div>` : ''}
      ${place.approximate ? '<div class="popup-approximate">Approximate location</div>' : ''}
      ${place.neighborhood ? `<div class="popup-neighborhood">${escapeHtml(place.neighborhood)}</div>` : ''}
      ${hidden
    ? `<div class="popup-article-count">${count} from ${yearSelect.value}, ${hidden} from other years</div>`
    : articles.length > 1 ? `<div class="popup-article-count">${count}, newest first</div>` : ''}
      ${articles.map((a) => {
        const others = a.names.filter(n => n !== place.name);
        return `
        <div class="popup-article">
          ${a.image ? `<img class="popup-article-image" src="${escapeHtml(a.image)}" alt="" loading="lazy">` : ''}
          <a class="popup-article-title" href="${escapeHtml(a.url)}" target="_blank" rel="noopener">${escapeHtml(a.title || 'Read the article')}</a>
          ${others.length ? `<div class="popup-article-project">${escapeHtml(others.join('; '))}</div>` : ''}
          ${a.date ? `<div class="popup-article-date">${escapeHtml(formatDate(a.date))}</div>` : ''}
          ${a.excerpt ? `<p class="popup-excerpt">${escapeHtml(a.excerpt)}</p>` : ''}
        </div>`;
      }).join('')}
    `;
    popup = new maplibregl.Popup({ closeButton: true, maxWidth: '280px' })
      .setLngLat([place.lng, place.lat])
      .setDOMContent(el)
      .addTo(map);
    // Opening moves focus to the first link, which can scroll the name away.
    popup.getElement().querySelector('.maplibregl-popup-content').scrollTop = 0;
  }

  // Displays an ISO date ("2022-09-22") as "September 22, 2022". The stored/sorted
  // value stays ISO everywhere else -- only formatted here, at render time. Built
  // from the split components in local time rather than `new Date(iso)`, which
  // parses a bare date as UTC midnight and can render as the previous day in US
  // timezones.
  function formatDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function renderList(places) {
    const list = document.getElementById('story-list');
    list.innerHTML = '';
    if (!places.length) {
      list.innerHTML = '<li class="story-note">No developments here. Move the map or change the filters.</li>';
      return;
    }
    for (const place of places) {
      const articles = articlesShown(place);
      const newest = articles[0];
      const meta = [place.neighborhood, formatDate(newest.date),
        articles.length > 1 ? `${articles.length} articles` : ''].filter(Boolean).join(' · ');
      const li = document.createElement('li');
      li.tabIndex = 0;
      li.innerHTML = `
        <div class="story-row">
          ${newest.image ? `<img class="story-thumb" src="${escapeHtml(newest.image)}" alt="" loading="lazy">` : ''}
          <div class="story-text">
            <p class="story-name"><span class="type-dot" style="background:${TYPES[place.type].color}"></span>${escapeHtml(place.name)}</p>
            <p class="story-meta">${escapeHtml(meta)}</p>
            ${newest.title ? `<p class="story-headline">${escapeHtml(newest.title)}</p>` : ''}
            ${newest.excerpt ? `<p class="story-excerpt">${escapeHtml(newest.excerpt)}</p>` : ''}
          </div>
        </div>
      `;
      const open = () => {
        // Lands the dot below center, leaving room for the popup above it.
        map.flyTo({ center: [place.lng, place.lat], zoom: 16, offset: [0, 170] });
        showPopup(place);
      };
      li.addEventListener('click', open);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
      list.appendChild(li);
    }
  }

  let lastFiltered = allPlaces;
  let lastHasQuery = false;

  // The list shows what's on screen, except for a search, which looks everywhere.
  function refreshList() {
    const bounds = map.getBounds();
    renderList(lastHasQuery ? lastFiltered : lastFiltered.filter(p => bounds.contains([p.lng, p.lat])));
    pymChild.sendHeight();
  }

  function applyFilters() {
    const q = document.getElementById('search').value.trim().toLowerCase();
    const neighborhood = neighborhoodSelect.value;
    if (q || neighborhood || yearSelect.value || pickedTypes.size) hasExplored = true;
    // As on the restaurant map, a search ignores the neighborhood. It does keep to
    // the chosen year and the types picked in the color key.
    lastFiltered = allPlaces.filter(p => (!pickedTypes.size || pickedTypes.has(p.type))
      && articlesShown(p).length > 0
      && (q ? p.searchText.includes(q) : !neighborhood || p.neighborhood === neighborhood));
    const newestDate = p => articlesShown(p)[0].date || '';
    lastFiltered.sort((x, y) => newestDate(y).localeCompare(newestDate(x)));
    lastHasQuery = !!q;
    if (popup) { popup.remove(); popup = null; }
    const source = map.getSource('developments');
    if (!source) return; // still loading; the load handler applies the filters
    source.setData(toGeoJSON(lastFiltered));
    refreshList();
  }

  function goToNeighborhood() {
    const name = neighborhoodSelect.value;
    applyFilters();
    if (map.getLayer('neighborhood-highlight-outline')) {
      map.setFilter('neighborhood-highlight-outline', ['==', ['get', 'NAME'], name]);
    }
    if (!name) {
      map.easeTo({ center: HOME.center, zoom: HOME.zoom });
      return;
    }
    const feature = neighborhoodFeatures.find(f => f.properties.NAME === name);
    const bounds = new maplibregl.LngLatBounds();
    if (feature) geometryBounds(feature.geometry).forEach(c => bounds.extend(c));
    else allPlaces.filter(p => p.neighborhood === name).forEach(p => bounds.extend([p.lng, p.lat]));
    const camera = map.cameraForBounds(bounds, { padding: 40, maxZoom: 15.5, bearing: map.getBearing() });
    // A single neighborhood still fits well enough at the zoom where 3D starts.
    if (feature) camera.zoom = Math.max(camera.zoom, ZOOM_3D);
    map.easeTo(camera);
  }

  function debounce(fn, ms) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  document.getElementById('search').addEventListener('input', debounce(applyFilters, 150));
  neighborhoodSelect.addEventListener('change', goToNeighborhood);
  yearSelect.addEventListener('change', applyFilters);

  window.addEventListener('resize', () => {
    map.resize();
    pymChild.sendHeight();
  });

  const appEl = document.getElementById('app');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  sidebarToggle.addEventListener('click', () => {
    const collapsed = appEl.classList.toggle('sidebar-collapsed');
    document.getElementById('sidebar').inert = collapsed;
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
    const label = collapsed ? 'Show development list' : 'Hide development list';
    sidebarToggle.setAttribute('aria-label', label);
    sidebarToggle.title = label;
    setTimeout(() => {
      map.resize();
      pymChild.sendHeight();
    }, 260);
  });
});
