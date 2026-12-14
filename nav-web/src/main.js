import './style.css';
import * as THREE from 'three';
import { LocalProjection, formatDistance, formatDuration } from './geo.js';
import { THEMES, createSkyDome } from './themes.js';
import { TileWorld } from './tileWorld.js';
import { HeroVehicle } from './vehicle.js';
import { RouteRenderer } from './routeRenderer.js';
import { NavEngine } from './navEngine.js';
import { TacticalMinimap } from './minimap.js';
import { MapLabelOverlay } from './labels.js';
import { SatelliteLayer } from './satellite.js';

const PRESET_CITIES = {
  sf: { lat: 37.7897, lon: -122.4014, label: 'San Francisco', destLat: 37.8024, destLon: -122.4058, destName: 'Coit Tower' },
  sfWaterfront: {
    lat: 37.7959,
    lon: -122.3982,
    label: 'Embarcadero, SF',
    destLat: 37.7932,
    destLon: -122.3922,
    destName: 'Ferry Building Waterfront',
  },
  sfBay: {
    lat: 37.7916,
    lon: -122.3905,
    label: 'Rincon Park & Bay',
    destLat: 37.7966,
    destLon: -122.3955,
    destName: 'Ferry Building Pier',
  },
  seattleInterchange: {
    lat: 47.7346,
    lon: -122.3257,
    label: 'I-5 & NE 145th St',
    destLat: 47.7302,
    destLon: -122.3256,
    destName: 'I-5 Southbound',
  },
  nyc: { lat: 40.7580, lon: -73.9855, label: 'Manhattan', destLat: 40.7484, destLon: -73.9857, destName: 'Empire State Bldg' },
  miami: { lat: 25.7781, lon: -80.1304, label: 'Miami Beach', destLat: 25.7907, destLon: -80.1300, destName: 'Lincoln Road' },
  tokyo: { lat: 35.6595, lon: 139.7004, label: 'Shibuya, Tokyo', destLat: 35.6762, destLon: 139.6993, destName: 'Meiji Jingu' },
  paris: { lat: 48.8738, lon: 2.2950, label: 'Paris', destLat: 48.8584, destLon: 2.2945, destName: 'Eiffel Tower' },
};

const CAMERA_MODES = [
  { id: 'chase', label: '3D' },
  { id: 'drone', label: 'Top' },
  { id: 'low', label: 'Low' },
];
const SIM_SPEEDS = [1.0, 1.5, 2.5, 4.0];
const MIN_ZOOM_SCALE = 0.38;
const MAX_ZOOM_SCALE = 4.2;

// ---------- DOM References ----------
const viewport = document.getElementById('viewport');
const navBannerWrap = document.getElementById('nav-banner-wrap');
const maneuverIcon = document.getElementById('maneuver-icon');
const maneuverDist = document.getElementById('maneuver-dist');
const maneuverRoad = document.getElementById('maneuver-road');
const maneuverSub = document.getElementById('maneuver-sub');
const thenPill = document.getElementById('then-pill');
const thenIcon = document.getElementById('then-icon');
const btnClearRoute = document.getElementById('btn-clear-route');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const btnLocate = document.getElementById('btn-locate');
const btnUseGps = document.getElementById('btn-use-gps');
const btnQuickRoute = document.getElementById('btn-quick-route');
const gpsDot = document.getElementById('gps-dot');
const locationLabel = document.getElementById('location-label');
const fpsBadge = document.getElementById('fps-badge');
const citySelect = document.getElementById('city-select');
const toastEl = document.getElementById('toast');
const minimapCanvas = document.getElementById('minimap-canvas');
const tripEtaGroup = document.getElementById('trip-eta-group');
const tripDivider = document.getElementById('trip-divider');
const etaValue = document.getElementById('eta-value');
const remDistValue = document.getElementById('rem-dist-value');
const arrivalClock = document.getElementById('arrival-clock');
const speedValue = document.getElementById('speed-value');
const modeButtons = document.querySelectorAll('.mode-btn[data-mode]');
const btnSimSpeed = document.getElementById('btn-sim-speed');
const btnCamera = document.getElementById('btn-camera');
const btnTheme = document.getElementById('btn-theme');
const btnSatellite = document.getElementById('btn-satellite');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const attributionText = document.getElementById('attribution-text');
const themeIconMoon = document.getElementById('theme-icon-moon');
const themeIconSun = document.getElementById('theme-icon-sun');
const btnAvatar = document.getElementById('btn-avatar');
const avatarIconPuck = document.getElementById('avatar-icon-puck');
const avatarIconCar = document.getElementById('avatar-icon-car');
const btnVoice = document.getElementById('btn-voice');
const voiceIconOff = document.getElementById('voice-icon-off');
const voiceIconOn = document.getElementById('voice-icon-on');
const wasdHint = document.getElementById('wasd-hint');

let toastTimer = null;
function showToast(msg, durationMs = 2800) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), durationMs);
}

// ---------- Three.js Clean Cartographic Renderer ----------
const urlParams = new URLSearchParams(window.location.search);
const snapshotMode = urlParams.get('snapshot'); // 'day' | 'night' | 'waterfront' | 'bay' | 'interchange' | 'sat' | 'zoomout' | null
let activeThemeKey = snapshotMode === 'night' || snapshotMode === 'interchange' ? 'night' : 'day';
let activeTheme = THEMES[activeThemeKey];
document.documentElement.setAttribute('data-theme', activeThemeKey);
let cameraModeIdx = snapshotMode === 'interchange' ? 2 : 0;
let simSpeedIdx = 1;
let avatarMode = 'puck';
let satelliteEnabled = false;
let targetZoomScale = snapshotMode === 'zoomout' ? 2.6 : 1.0;
let userZoomScale = targetZoomScale;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  stencil: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: Boolean(snapshotMode),
});
let isSoftwareGl = false;
try {
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  if (dbg) {
    const ren = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(ren);
  }
} catch {
  isSoftwareGl = false;
}
renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = activeTheme.isDark ? 1.24 : 1.22;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(activeTheme.fogColor, activeTheme.fogNear, activeTheme.fogFar);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 3400);

const skyDome = createSkyDome(activeTheme);
scene.add(skyDome);

const ambientLight = new THREE.AmbientLight(activeTheme.ambientColor, activeTheme.ambientIntensity);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(activeTheme.hemiSky, activeTheme.hemiGround, activeTheme.hemiIntensity);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(activeTheme.sunColor, activeTheme.sunIntensity);
sunLight.position.set(...activeTheme.sunPos);
scene.add(sunLight);
scene.add(sunLight.target);

// ---------- World, Satellite Layer, Navigation Puck, Route & Engine ----------
const projection = new LocalProjection(PRESET_CITIES.sf.lat, PRESET_CITIES.sf.lon);
const nav = new NavEngine(projection);
const world = new TileWorld(scene, projection, activeTheme);
const satellite = new SatelliteLayer(scene, projection, renderer.capabilities.getMaxAnisotropy());
const vehicle = new HeroVehicle(scene);
const routeRenderer = new RouteRenderer(scene, activeTheme);

const minimap = new TacticalMinimap(minimapCanvas, (wx, wz) => {
  const { lat, lon } = projection.xzToLatLon(wx, wz);
  navigateTo(lat, lon, 'Dropped Pin');
});
const labelOverlay = new MapLabelOverlay(document.getElementById('labels-canvas'));

// ---------- Theme Switching (Day / Dark) ----------
function setTheme(themeKey) {
  if (!THEMES[themeKey]) return;
  activeThemeKey = themeKey;
  activeTheme = THEMES[themeKey];
  document.documentElement.setAttribute('data-theme', themeKey);
  renderer.toneMappingExposure = activeTheme.isDark ? 1.24 : 1.22;

  themeIconMoon.classList.toggle('hidden', themeKey === 'night');
  themeIconSun.classList.toggle('hidden', themeKey === 'day');

  scene.fog.color.setHex(activeTheme.fogColor);
  scene.fog.near = activeTheme.fogNear;
  scene.fog.far = activeTheme.fogFar;

  skyDome.material.uniforms.uTopColor.value.setHex(activeTheme.skyTop);
  skyDome.material.uniforms.uHorizonColor.value.setHex(activeTheme.skyHorizon);
  skyDome.material.uniforms.uSunDir.value.set(...activeTheme.sunPos).normalize();
  skyDome.material.uniforms.uIsDark.value = activeTheme.isDark ? 1.0 : 0.0;

  ambientLight.color.setHex(activeTheme.ambientColor);
  ambientLight.intensity = activeTheme.ambientIntensity;
  hemiLight.color.setHex(activeTheme.hemiSky);
  hemiLight.groundColor.setHex(activeTheme.hemiGround);
  hemiLight.intensity = activeTheme.hemiIntensity;
  sunLight.color.setHex(activeTheme.sunColor);
  sunLight.intensity = activeTheme.sunIntensity;

  world.applyTheme(activeTheme);
  routeRenderer.applyTheme(activeTheme);
}

function setSatelliteMode(on, silent = false) {
  satelliteEnabled = Boolean(on);
  btnSatellite.classList.toggle('active', satelliteEnabled);
  satellite.setEnabled(satelliteEnabled);
  world.setSatelliteMode(satelliteEnabled);
  if (satelliteEnabled) {
    satellite.updateAround(nav.lat, nav.lon);
  }
  attributionText.textContent = satelliteEnabled
    ? '© OpenStreetMap · OpenFreeMap · Esri World Imagery · OSRM'
    : '© OpenStreetMap · OpenFreeMap · OSRM';
  if (!silent) {
    showToast(satelliteEnabled ? 'Satellite Hybrid imagery on' : 'Apple/Google 3D Map mode', 2000);
  }
}

function setZoomScale(scale) {
  targetZoomScale = Math.max(MIN_ZOOM_SCALE, Math.min(MAX_ZOOM_SCALE, scale));
}

function zoomByFactor(factor) {
  setZoomScale(targetZoomScale * factor);
}

// ---------- Navigation & Location Helpers ----------
async function navigateTo(destLat, destLon, label = 'Destination') {
  try {
    const route = await nav.computeRoute(destLat, destLon, label);
    routeRenderer.setRoute(route.points, route.steps);
    showToast(`${label} · ${formatDistance(route.totalDist)} (${formatDuration(route.totalDuration)})`, 2600);
  } catch (err) {
    showToast(err.message || 'Could not find a route', 3200);
  }
}

async function teleportTo(lat, lon, label, isLiveGps = false) {
  nav.clearRoute();
  routeRenderer.clear();
  nav.setPosition(lat, lon, 0, true);
  world.reset();
  satellite.reset();
  world.updateAround(lat, lon, nav.x, nav.z);
  satellite.updateAround(lat, lon);
  locationLabel.textContent = label;
  gpsDot.classList.toggle('live', isLiveGps);
}

async function useMyCurrentLocation(silent = false) {
  if (!silent) showToast('Getting current GPS location...', 2200);
  try {
    const fix = await nav.locateOnce();
    const label = `${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
    await teleportTo(fix.lat, fix.lon, `GPS · ${label}`, true);
    if (fix.heading !== null) nav.heading = fix.heading;
    showToast('Centered on your GPS location', 2800);
    return true;
  } catch {
    if (!silent) showToast('GPS unavailable in this browser', 3000);
    return false;
  }
}

async function startQuickDriveNearby() {
  const angle = Math.random() * Math.PI * 2;
  const distKm = 1.4;
  const dLat = (Math.cos(angle) * distKm) / 111.32;
  const dLon = (Math.sin(angle) * distKm) / (111.32 * Math.cos((nav.lat * Math.PI) / 180));
  if (nav.driveMode !== 'auto') setDriveMode('auto');
  await navigateTo(nav.lat + dLat, nav.lon + dLon, 'Nearby Destination');
}

// ---------- Drive Modes & Avatar ----------
function setDriveMode(mode) {
  nav.driveMode = mode;
  modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  wasdHint.classList.toggle('hidden', mode !== 'manual');
  btnSimSpeed.classList.toggle('hidden', mode !== 'auto');

  if (mode === 'gps') {
    nav.startGpsWatch(
      (fix, res) => {
        if (res?.jumped) {
          world.reset();
          satellite.reset();
          nav.reprojectRoute();
          if (nav.route) routeRenderer.setRoute(nav.route.points, nav.route.steps);
        }
        gpsDot.classList.add('live');
        locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
      },
      () => showToast('Live GPS unavailable; switch to Auto or Drive', 3200)
    );
  } else {
    nav.stopGpsWatch();
  }
}

function toggleAvatar() {
  avatarMode = avatarMode === 'puck' ? 'car' : 'puck';
  vehicle.setAvatarMode(avatarMode);
  avatarIconPuck.classList.toggle('hidden', avatarMode === 'car');
  avatarIconCar.classList.toggle('hidden', avatarMode === 'puck');
}

// ---------- Clean Material 3 Maneuver Icons ----------
function maneuverSvg(type, modifier, size = 30) {
  const m = (modifier || '').toLowerCase();
  if (type === 'arrive') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
  }
  if (m.includes('uturn')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`;
  }
  if (m.includes('left')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M16 20V9H4"/></svg>`;
  }
  if (m.includes('right')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M8 20V9h12"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`;
}

function formatArrivalClock(remainingSec) {
  const arrival = new Date(Date.now() + remainingSec * 1000);
  return arrival.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// ---------- Search Autocomplete ----------
let searchDebounce = null;
searchInput.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  const q = searchInput.value.trim();
  if (q.length < 2) {
    searchResults.classList.add('hidden');
    return;
  }
  searchDebounce = setTimeout(async () => {
    try {
      const results = await nav.searchPlaces(q);
      if (!results.length) {
        searchResults.innerHTML = `<div class="search-item"><div class="search-item-sub">No places found nearby</div></div>`;
        searchResults.classList.remove('hidden');
        return;
      }
      searchResults.innerHTML = '';
      for (const item of results) {
        const btn = document.createElement('button');
        btn.className = 'search-item';
        btn.type = 'button';
        btn.innerHTML = `
          <div class="search-item-main">
            <div class="search-item-name"></div>
            <div class="search-item-sub"></div>
          </div>
          <span class="search-item-dist"></span>
        `;
        btn.querySelector('.search-item-name').textContent = item.name;
        btn.querySelector('.search-item-sub').textContent = item.subtitle || `${item.lat.toFixed(4)}, ${item.lon.toFixed(4)}`;
        btn.querySelector('.search-item-dist').textContent = formatDistance(item.distMeters);
        btn.addEventListener('click', () => {
          searchInput.value = item.name;
          searchResults.classList.add('hidden');
          navigateTo(item.lat, item.lon, item.name);
        });
        searchResults.appendChild(btn);
      }
      searchResults.classList.remove('hidden');
    } catch {
      // Ignore transient errors
    }
  }, 320);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const first = searchResults.querySelector('.search-item');
    if (first) first.click();
  } else if (e.key === 'Escape') {
    searchResults.classList.add('hidden');
    searchInput.blur();
  }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrap')) searchResults.classList.add('hidden');
});

// ---------- HUD Controls ----------
btnLocate.addEventListener('click', () => useMyCurrentLocation(false));
btnUseGps.addEventListener('click', async () => {
  const ok = await useMyCurrentLocation(false);
  if (ok) setDriveMode('gps');
});
btnQuickRoute.addEventListener('click', () => startQuickDriveNearby());
btnClearRoute.addEventListener('click', () => {
  nav.clearRoute();
  routeRenderer.clear();
});

citySelect.addEventListener('change', async () => {
  const val = citySelect.value;
  citySelect.value = '';
  if (!val) return;
  if (val === 'gps') {
    await useMyCurrentLocation(false);
    return;
  }
  const preset = PRESET_CITIES[val];
  if (preset) {
    await teleportTo(preset.lat, preset.lon, preset.label, false);
    if (nav.driveMode === 'auto') {
      await navigateTo(preset.destLat, preset.destLon, preset.destName);
    }
  }
});

modeButtons.forEach((btn) => btn.addEventListener('click', () => setDriveMode(btn.dataset.mode)));

btnSimSpeed.addEventListener('click', () => {
  simSpeedIdx = (simSpeedIdx + 1) % SIM_SPEEDS.length;
  nav.simSpeedMult = SIM_SPEEDS[simSpeedIdx];
  btnSimSpeed.textContent = `${nav.simSpeedMult}×`;
});

function cycleCamera() {
  cameraModeIdx = (cameraModeIdx + 1) % CAMERA_MODES.length;
  btnCamera.textContent = CAMERA_MODES[cameraModeIdx].label;
}
btnCamera.addEventListener('click', cycleCamera);

btnTheme.addEventListener('click', () => {
  setTheme(activeThemeKey === 'day' ? 'night' : 'day');
});

btnSatellite.addEventListener('click', () => {
  setSatelliteMode(!satelliteEnabled);
});

btnZoomIn.addEventListener('click', () => zoomByFactor(0.76));
btnZoomOut.addEventListener('click', () => zoomByFactor(1.32));

btnAvatar.addEventListener('click', toggleAvatar);

btnVoice.addEventListener('click', () => {
  nav.voiceEnabled = !nav.voiceEnabled;
  voiceIconOff.classList.toggle('hidden', nav.voiceEnabled);
  voiceIconOn.classList.toggle('hidden', !nav.voiceEnabled);
  showToast(nav.voiceEnabled ? 'Voice guidance on' : 'Voice muted', 1600);
});

// ---------- Keyboard Driving & Shortcuts ----------
window.addEventListener('keydown', (e) => {
  if (document.activeElement === searchInput) return;
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') {
    nav.keys.up = true;
    if (nav.driveMode !== 'manual') setDriveMode('manual');
  } else if (k === 's' || e.key === 'ArrowDown') {
    nav.keys.down = true;
    if (nav.driveMode !== 'manual') setDriveMode('manual');
  } else if (k === 'a' || e.key === 'ArrowLeft') {
    nav.keys.left = true;
    if (nav.driveMode !== 'manual') setDriveMode('manual');
  } else if (k === 'd' || e.key === 'ArrowRight') {
    nav.keys.right = true;
    if (nav.driveMode !== 'manual') setDriveMode('manual');
  } else if (e.key === ' ') {
    nav.keys.brake = true;
  } else if (k === 'c') {
    cycleCamera();
  } else if (k === 't') {
    setTheme(activeThemeKey === 'day' ? 'night' : 'day');
  } else if (k === 'm') {
    setSatelliteMode(!satelliteEnabled);
  } else if (k === 'v') {
    toggleAvatar();
  } else if (e.key === '+' || e.key === '=') {
    zoomByFactor(0.78);
  } else if (e.key === '-' || e.key === '_') {
    zoomByFactor(1.28);
  } else if (e.key === '0') {
    setZoomScale(1.0);
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') nav.keys.up = false;
  else if (k === 's' || e.key === 'ArrowDown') nav.keys.down = false;
  else if (k === 'a' || e.key === 'ArrowLeft') nav.keys.left = false;
  else if (k === 'd' || e.key === 'ArrowRight') nav.keys.right = false;
  else if (e.key === ' ') nav.keys.brake = false;
});

// ---------- Mouse Wheel Zoom, Pinch-to-Zoom, Drag Orbit & Tap-to-Route ----------
let isDragging = false;
let dragMoved = 0;
let lastPtrX = 0;
let lastPtrY = 0;
let userYawOffset = 0;
let userPitchOffset = 0;
const activePointers = new Map();
let lastPinchDist = null;
let wasPinching = false;

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const clamped = Math.max(-180, Math.min(180, e.deltaY));
    const factor = Math.exp(clamped * 0.0014);
    zoomByFactor(factor);
  },
  { passive: false }
);

function getPinchDistance() {
  const pts = Array.from(activePointers.values());
  if (pts.length < 2) return null;
  return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 2) {
    lastPinchDist = getPinchDistance();
    wasPinching = true;
    isDragging = false;
    return;
  }
  isDragging = true;
  dragMoved = 0;
  wasPinching = false;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (activePointers.size >= 2) {
    const dist = getPinchDistance();
    if (dist && lastPinchDist && dist > 10) {
      zoomByFactor(lastPinchDist / dist);
    }
    lastPinchDist = dist;
    return;
  }
  if (!isDragging) return;
  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  dragMoved += Math.hypot(dx, dy);
  userYawOffset -= dx * 0.0055;
  userPitchOffset = Math.max(-0.2, Math.min(0.65, userPitchOffset + dy * 0.004));
});

function handlePointerEnd(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) {
    lastPinchDist = null;
  }
  if (!isDragging) return;
  isDragging = false;

  if (!wasPinching && dragMoved < 6 && e.target === renderer.domElement) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, hit)) {
      const dist = Math.hypot(hit.x - nav.x, hit.z - nav.z);
      if (dist > 25 && dist < 3500) {
        const { lat, lon } = projection.xzToLatLon(hit.x, hit.z);
        navigateTo(lat, lon, 'Dropped Pin');
      }
    }
  }
}

window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);

// ---------- Apple / Google Maps 3D Navigation Camera with Smooth Zoom ----------
const camPos = new THREE.Vector3(0, 38, 44);
const camLook = new THREE.Vector3(0, 0, -45);

function updateCamera(dt, snap = false) {
  if (!isDragging && Math.abs(nav.speedMps) > 1.0) {
    userYawOffset *= Math.pow(0.22, dt);
    userPitchOffset *= Math.pow(0.22, dt);
  }

  userZoomScale = snap
    ? targetZoomScale
    : userZoomScale + (targetZoomScale - userZoomScale) * Math.min(1, dt * 8.5);
  const zScale = userZoomScale;

  // Dynamically extend horizon fog when zoomed out so wide city views stay crystal clear
  const fogBoost = Math.max(1.0, zScale * 0.85);
  scene.fog.near = activeTheme.fogNear * fogBoost;
  scene.fog.far = activeTheme.fogFar * fogBoost;

  const mode = CAMERA_MODES[cameraModeIdx].id;
  const heading = nav.heading + userYawOffset;
  const fwdX = Math.sin(heading);
  const fwdZ = -Math.cos(heading);

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  let targetFov = 50;

  if (mode === 'chase') {
    const speedZoom = Math.min(nav.speedMps / 28, 1);
    const backDist = (52 + speedZoom * 10) * zScale;
    const height = (46 + userPitchOffset * 34 + speedZoom * 8) * Math.pow(zScale, 1.08);
    const lookAhead = 28 * Math.min(2.2, 0.5 + 0.5 * zScale);
    desiredPos.set(nav.x - fwdX * backDist, height, nav.z - fwdZ * backDist);
    desiredLook.set(nav.x + fwdX * lookAhead, 0, nav.z + fwdZ * lookAhead);
    targetFov = 48 + speedZoom * 4;
  } else if (mode === 'drone') {
    const backDist = 28 * zScale;
    const height = (115 + userPitchOffset * 45) * zScale;
    const lookAhead = 26 * Math.min(2.2, 0.5 + 0.5 * zScale);
    desiredPos.set(nav.x - fwdX * backDist, height, nav.z - fwdZ * backDist);
    desiredLook.set(nav.x + fwdX * lookAhead, 0, nav.z + fwdZ * lookAhead);
    targetFov = 46;
  } else {
    const backDist = 18 * zScale;
    const height = (12 + userPitchOffset * 18) * zScale;
    const lookAhead = 36 * Math.min(2.0, 0.6 + 0.4 * zScale);
    desiredPos.set(nav.x - fwdX * backDist, height, nav.z - fwdZ * backDist);
    desiredLook.set(nav.x + fwdX * lookAhead, 2, nav.z + fwdZ * lookAhead);
    targetFov = 56;
  }

  const lerpFactor = snap ? 1 : Math.min(1, dt * 6.0);
  camPos.lerp(desiredPos, lerpFactor);
  camLook.lerp(desiredLook, snap ? 1 : Math.min(1, dt * 8.0));
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * (snap ? 1 : Math.min(1, dt * 5));
    camera.updateProjectionMatrix();
  }
}

// ---------- Android WebView Integration Bridge ----------
window.NavBridge = {
  setGps(fix) {
    if (nav.driveMode !== 'gps') setDriveMode('gps');
    const res = nav.ingestGpsFix(fix);
    if (res?.jumped) {
      world.reset();
      satellite.reset();
      nav.reprojectRoute();
      if (nav.route) routeRenderer.setRoute(nav.route.points, nav.route.steps);
    }
    gpsDot.classList.add('live');
    locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
  },
  setTheme(themeKey) {
    setTheme(themeKey === 'night' || themeKey === 'dark' ? 'night' : 'day');
  },
  setSatellite(on) {
    setSatelliteMode(Boolean(on), true);
  },
  setZoom(scale) {
    setZoomScale(Number(scale) || 1.0);
  },
  setDestination(lat, lon, label) {
    return navigateTo(lat, lon, label || 'Destination');
  },
  setCamera(modeName) {
    const idx = CAMERA_MODES.findIndex((m) => m.id === modeName);
    if (idx >= 0) {
      cameraModeIdx = idx;
      btnCamera.textContent = CAMERA_MODES[idx].label;
    }
  },
  setDriveMode(mode) {
    setDriveMode(mode);
  },
  setAvatar(mode) {
    avatarMode = mode === 'car' ? 'car' : 'puck';
    vehicle.setAvatarMode(avatarMode);
  },
  setPaused(paused) {
    renderPaused = Boolean(paused);
    if (!renderPaused) {
      lastTime = performance.now();
      requestAnimationFrame(animate);
    }
  },
};

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Adaptive Frame-Paced Render Loop ----------
let lastTime = performance.now();
let minimapAccum = 0;
let fpsFrames = 0;
let fpsAccum = 0;
let firstCameraSnap = true;
let renderPaused = false;

let totalFramesRendered = 0;

function scheduleNextFrame(renderDurationMs) {
  totalFramesRendered++;
  const minSnapFrames = snapshotMode === 'sat' ? 24 : 14;
  const minTiles = snapshotMode === 'interchange' ? 1 : 9;
  const loaded = snapshotMode === 'interchange' ? world._countLoadedTiles() : world.tiles.size;
  if (snapshotMode && totalFramesRendered >= minSnapFrames && loaded >= minTiles && world.pendingBuilds.length === 0 && nav.route) {
    renderPaused = true;
    document.body.dataset.snapshotReady = 'true';
    return;
  }
  if (renderPaused) return;
  if (isSoftwareGl || renderDurationMs > 90) {
    setTimeout(() => {
      if (!renderPaused) requestAnimationFrame(animate);
    }, 160);
  } else {
    requestAnimationFrame(animate);
  }
}

function animate(now) {
  const frameStart = performance.now();
  const rawDt = Math.max(0.001, (now - lastTime) / 1000);
  const dt = Math.min(rawDt, 0.1);
  lastTime = now;
  const elapsedSec = now * 0.001;

  fpsFrames++;
  fpsAccum += rawDt;
  if (fpsAccum >= 0.5) {
    const fps = Math.round(fpsFrames / fpsAccum);
    if (isSoftwareGl || snapshotMode || fps < 12) {
      fpsBadge.classList.add('hidden');
    } else {
      fpsBadge.classList.remove('hidden');
      fpsBadge.textContent = `${fps} fps`;
    }
    fpsFrames = 0;
    fpsAccum = 0;
  }

  const hud = nav.update(dt);

  skyDome.position.set(nav.x, 0, nav.z);
  world.update(elapsedSec);

  sunLight.position.set(
    nav.x + activeTheme.sunPos[0],
    activeTheme.sunPos[1],
    nav.z + activeTheme.sunPos[2]
  );
  sunLight.target.position.set(nav.x, 0, nav.z);

  world.updateAround(nav.lat, nav.lon, nav.x, nav.z);
  satellite.updateAround(nav.lat, nav.lon);
  const roads = world.getMinimapRoads();

  vehicle.update(nav.x, nav.z, nav.heading, nav.speedMps, nav.steer, nav.braking, dt);
  routeRenderer.update(elapsedSec, nav.routeProgressDist);
  updateCamera(dt, firstCameraSnap);
  firstCameraSnap = false;

  renderer.render(scene, camera);
  labelOverlay.render(camera, world.getStreetLabels(), nav.x, nav.z, activeTheme, nav.route);

  // Update Material 3 HUD readouts
  const mph = Math.round(hud.speedMps * 2.23694);
  speedValue.textContent = String(mph);

  if (hud.hasRoute) {
    navBannerWrap.classList.remove('hidden');
    tripEtaGroup.classList.remove('hidden');
    tripDivider.classList.remove('hidden');
    btnClearRoute.classList.remove('hidden');

    const shortRoad = (hud.roadName || hud.destLabel || '')
      .replace(/\bStreet\b/g, 'St')
      .replace(/\bAvenue\b/g, 'Ave')
      .replace(/\bBoulevard\b/g, 'Blvd');
    const shortSub = hud.roadName
      ? hud.instruction.replace(new RegExp(`\\s+onto\\s+${hud.roadName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'), '')
      : hud.instruction;

    maneuverDist.textContent = hud.arrived ? 'Arrived' : formatDistance(hud.distToTurn);
    maneuverRoad.textContent = shortRoad;
    maneuverSub.textContent = shortSub;
    maneuverIcon.innerHTML = maneuverSvg(hud.maneuverType, hud.maneuverModifier, 34);

    if (hud.thenType && !hud.arrived) {
      thenPill.classList.remove('hidden');
      thenIcon.innerHTML = maneuverSvg(hud.thenType, hud.thenModifier, 16);
    } else {
      thenPill.classList.add('hidden');
    }

    etaValue.textContent = hud.arrived ? '0 min' : formatDuration(hud.remainingSec);
    remDistValue.textContent = hud.arrived ? '0 ft' : formatDistance(hud.remainingDist);
    arrivalClock.textContent = formatArrivalClock(hud.remainingSec);
  } else {
    navBannerWrap.classList.add('hidden');
    tripEtaGroup.classList.add('hidden');
    tripDivider.classList.add('hidden');
    btnClearRoute.classList.add('hidden');
  }

  minimapAccum += dt;
  if (minimapAccum > 0.1) {
    minimapAccum = 0;
    minimap.render(nav.x, nav.z, nav.heading, roads, nav.route, activeTheme);
  }

  const renderMs = performance.now() - frameStart;
  scheduleNextFrame(renderMs);
}

// ---------- Boot Sequence ----------
async function boot() {
  themeIconMoon.classList.toggle('hidden', activeThemeKey === 'night');
  themeIconSun.classList.toggle('hidden', activeThemeKey === 'day');
  btnCamera.textContent = CAMERA_MODES[cameraModeIdx].label;
  const startPreset =
    snapshotMode === 'waterfront'
      ? PRESET_CITIES.sfWaterfront
      : snapshotMode === 'bay'
        ? PRESET_CITIES.sfBay
        : snapshotMode === 'interchange'
          ? PRESET_CITIES.seattleInterchange
          : PRESET_CITIES.sf;
  await teleportTo(startPreset.lat, startPreset.lon, startPreset.label, false);
  if (snapshotMode === 'sat') {
    setSatelliteMode(true, true);
  }
  requestAnimationFrame(animate);

  let alreadyGranted = false;
  if (!snapshotMode) {
    try {
      if (navigator.permissions?.query) {
        const st = await navigator.permissions.query({ name: 'geolocation' });
        alreadyGranted = st.state === 'granted';
      }
    } catch {
      alreadyGranted = false;
    }
  }

  if (alreadyGranted) {
    const gotGps = await useMyCurrentLocation(true);
    if (gotGps) return;
  }
  await navigateTo(startPreset.destLat, startPreset.destLon, startPreset.destName);
  firstCameraSnap = true;
}

boot();
