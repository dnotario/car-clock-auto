import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { LocalProjection, formatDistance, formatDuration } from './geo.js';
import { THEMES, createSkyDome } from './themes.js';
import { TileWorld } from './tileWorld.js';
import { HeroVehicle } from './vehicle.js';
import { RouteRenderer } from './routeRenderer.js';
import { TrafficManager } from './traffic.js';
import { NavEngine } from './navEngine.js';
import { TacticalMinimap } from './minimap.js';

const PRESET_CITIES = {
  miami: { lat: 25.7781, lon: -80.1304, label: 'Ocean Drive, Miami', destLat: 25.7907, destLon: -80.1300, destName: 'Lincoln Road' },
  sf: { lat: 37.7897, lon: -122.4014, label: 'San Francisco, CA', destLat: 37.8024, destLon: -122.4058, destName: 'Coit Tower' },
  nyc: { lat: 40.7580, lon: -73.9855, label: 'Manhattan, NYC', destLat: 40.7484, destLon: -73.9857, destName: 'Empire State Bldg' },
  tokyo: { lat: 35.6595, lon: 139.7004, label: 'Shibuya, Tokyo', destLat: 35.6762, destLon: 139.6993, destName: 'Meiji Jingu' },
  paris: { lat: 48.8738, lon: 2.2950, label: 'Arc de Triomphe, Paris', destLat: 48.8584, destLon: 2.2945, destName: 'Eiffel Tower' },
};

const THEME_ORDER = ['sunset', 'night', 'day'];
const CAMERA_MODES = ['chase', 'hood', 'drone'];
const SIM_SPEEDS = [1.0, 1.5, 2.5, 4.0];

// ---------- DOM References ----------
const viewport = document.getElementById('viewport');
const maneuverCard = document.getElementById('maneuver-card');
const maneuverIcon = document.getElementById('maneuver-icon');
const maneuverDist = document.getElementById('maneuver-dist');
const maneuverText = document.getElementById('maneuver-text');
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
const radarSpeedBar = document.getElementById('radar-speed-bar');
const radarProgressBar = document.getElementById('radar-progress-bar');
const streetBanner = document.getElementById('street-banner');
const streetDistrict = document.getElementById('street-district');
const streetName = document.getElementById('street-name');
const tripCard = document.getElementById('trip-card');
const etaValue = document.getElementById('eta-value');
const remDistValue = document.getElementById('rem-dist-value');
const speedValue = document.getElementById('speed-value');
const modeButtons = document.querySelectorAll('.seg-btn[data-mode]');
const btnSimSpeed = document.getElementById('btn-sim-speed');
const btnCamera = document.getElementById('btn-camera');
const btnTheme = document.getElementById('btn-theme');
const btnBloom = document.getElementById('btn-bloom');
const btnVoice = document.getElementById('btn-voice');
const voiceIconOff = document.getElementById('voice-icon-off');
const voiceIconOn = document.getElementById('voice-icon-on');
const wasdHint = document.getElementById('wasd-hint');

let toastTimer = null;
function showToast(msg, durationMs = 3200) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), durationMs);
}

// ---------- Three.js Scene + Selective UnrealBloom Composer ----------
let activeThemeKey = 'sunset';
let activeTheme = THEMES[activeThemeKey];
let cameraModeIdx = 0;
let simSpeedIdx = 1;
let bloomEnabled = true;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(activeTheme.fogColor, activeTheme.fogNear, activeTheme.fogFar);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.5, 2400);

// Selective HDR Post-Processing (UnrealBloomPass)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(Math.floor(window.innerWidth * 0.5), Math.floor(window.innerHeight * 0.5)),
  activeTheme.bloomStrength,
  0.48,
  activeTheme.bloomThreshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Sky dome & Lighting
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

// Subtle warm/cool rim backlight for metallic supercar highlights
const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.45);
rimLight.position.set(160, 90, 220);
scene.add(rimLight);
scene.add(rimLight.target);

// ---------- World, Supercar, Traffic, Route & Nav Engine ----------
const projection = new LocalProjection(PRESET_CITIES.sf.lat, PRESET_CITIES.sf.lon);
const nav = new NavEngine(projection);
const world = new TileWorld(scene, projection, activeTheme);
const vehicle = new HeroVehicle(scene);
const traffic = new TrafficManager(scene, 20);
const routeRenderer = new RouteRenderer(scene, activeTheme);
vehicle.setHeadlights(activeTheme.headlightsOn, activeTheme.underglowOn);

const minimap = new TacticalMinimap(minimapCanvas, (wx, wz) => {
  const { lat, lon } = projection.xzToLatLon(wx, wz);
  navigateTo(lat, lon, 'Radar Waypoint');
});

// ---------- Theme Switching ----------
function setTheme(themeKey) {
  if (!THEMES[themeKey]) return;
  activeThemeKey = themeKey;
  activeTheme = THEMES[themeKey];
  document.documentElement.setAttribute('data-theme', themeKey);
  btnTheme.textContent = activeTheme.label;

  scene.fog.color.setHex(activeTheme.fogColor);
  scene.fog.near = activeTheme.fogNear;
  scene.fog.far = activeTheme.fogFar;

  const su = skyDome.material.uniforms;
  su.uZenith.value.setHex(activeTheme.skyZenith);
  su.uMid.value.setHex(activeTheme.skyMid);
  su.uHorizon.value.setHex(activeTheme.skyHorizon);
  su.uSunColor.value.setHex(activeTheme.skySun);
  su.uSunDir.value.set(...activeTheme.sunDir).normalize();
  su.uStars.value = activeTheme.starsOpacity;

  ambientLight.color.setHex(activeTheme.ambientColor);
  ambientLight.intensity = activeTheme.ambientIntensity;
  hemiLight.color.setHex(activeTheme.hemiSky);
  hemiLight.groundColor.setHex(activeTheme.hemiGround);
  hemiLight.intensity = activeTheme.hemiIntensity;
  sunLight.color.setHex(activeTheme.sunColor);
  sunLight.intensity = activeTheme.sunIntensity;

  bloomPass.strength = activeTheme.bloomStrength;
  bloomPass.threshold = activeTheme.bloomThreshold;

  world.applyTheme(activeTheme);
  routeRenderer.applyTheme(activeTheme);
  vehicle.setHeadlights(activeTheme.headlightsOn, activeTheme.underglowOn);
}

// ---------- Navigation & Location Helpers ----------
async function navigateTo(destLat, destLon, label = 'Destination') {
  showToast(`Setting GPS waypoint: ${label}...`, 2200);
  try {
    const route = await nav.computeRoute(destLat, destLon, label);
    routeRenderer.setRoute(route.points, route.steps);
    showToast(`GPS locked · ${formatDistance(route.totalDist)} (${formatDuration(route.totalDuration)})`);
  } catch (err) {
    showToast(err.message || 'Could not compute route', 3600);
  }
}

async function teleportTo(lat, lon, label, isLiveGps = false) {
  nav.clearRoute();
  routeRenderer.clear();
  traffic.reset();
  nav.setPosition(lat, lon, 0, true);
  world.reset();
  world.updateAround(lat, lon, nav.x, nav.z);
  locationLabel.textContent = label;
  streetDistrict.textContent = label.toUpperCase();
  gpsDot.classList.toggle('live', isLiveGps);
}

async function useMyCurrentLocation(silent = false) {
  if (!silent) showToast('Locking onto your real GPS...', 2500);
  try {
    const fix = await nav.locateOnce();
    const label = `${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
    await teleportTo(fix.lat, fix.lon, `GPS · ${label}`, true);
    if (fix.heading !== null) nav.heading = fix.heading;
    showToast('GPS locked! Search anywhere or tap Quick Drive.', 3500);
    return true;
  } catch {
    if (!silent) {
      showToast('Browser GPS unavailable — cruising Vice City mode', 3600);
    }
    return false;
  }
}

async function startQuickDriveNearby() {
  const angle = Math.random() * Math.PI * 2;
  const distKm = 1.4;
  const dLat = (Math.cos(angle) * distKm) / 111.32;
  const dLon = (Math.sin(angle) * distKm) / (111.32 * Math.cos((nav.lat * Math.PI) / 180));
  if (nav.driveMode !== 'auto') setDriveMode('auto');
  await navigateTo(nav.lat + dLat, nav.lon + dLon, 'Vice Cruise Point');
}

// ---------- Drive Modes ----------
function setDriveMode(mode) {
  nav.driveMode = mode;
  modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  wasdHint.classList.toggle('hidden', mode !== 'manual');
  btnSimSpeed.classList.toggle('hidden', mode !== 'auto');

  if (mode === 'gps') {
    nav.startGpsWatch(
      (fix) => {
        gpsDot.classList.add('live');
        locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
      },
      () => showToast('Live GPS unavailable in this browser; try Auto or WASD', 3600)
    );
    showToast('Live GPS tracking active', 2400);
  } else {
    nav.stopGpsWatch();
    if (mode === 'manual') {
      showToast('Free Drive active — hit W/A/S/D or Arrows!', 2400);
    }
  }
}

function toggleBloom() {
  bloomEnabled = !bloomEnabled;
  btnBloom.classList.toggle('active-toggle', bloomEnabled);
  btnBloom.textContent = bloomEnabled ? 'Bloom' : 'Flat';
}

// ---------- Maneuver SVG Icon Builder ----------
function maneuverSvg(type, modifier) {
  const m = (modifier || '').toLowerCase();
  if (type === 'arrive') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`;
  }
  if (m.includes('uturn')) {
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`;
  }
  if (m.includes('left')) {
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M9 14 4 9l5-5"/><path d="M16 20V9H4"/></svg>`;
  }
  if (m.includes('right')) {
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m15 14 5-5-5-5"/><path d="M8 20V9h12"/></svg>`;
  }
  return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`;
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
      // Ignore transient search errors
    }
  }, 340);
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

// ---------- HUD Button Listeners ----------
btnLocate.addEventListener('click', () => useMyCurrentLocation(false));
btnUseGps.addEventListener('click', async () => {
  const ok = await useMyCurrentLocation(false);
  if (ok) setDriveMode('gps');
});
btnQuickRoute.addEventListener('click', () => startQuickDriveNearby());
btnClearRoute.addEventListener('click', () => {
  nav.clearRoute();
  routeRenderer.clear();
  showToast('GPS waypoint cleared', 1800);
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
  const mode = CAMERA_MODES[cameraModeIdx];
  btnCamera.textContent = mode[0].toUpperCase() + mode.slice(1);
}
btnCamera.addEventListener('click', cycleCamera);

btnTheme.addEventListener('click', () => {
  const idx = (THEME_ORDER.indexOf(activeThemeKey) + 1) % THEME_ORDER.length;
  setTheme(THEME_ORDER[idx]);
});

btnBloom.addEventListener('click', toggleBloom);

btnVoice.addEventListener('click', () => {
  nav.voiceEnabled = !nav.voiceEnabled;
  voiceIconOff.classList.toggle('hidden', nav.voiceEnabled);
  voiceIconOn.classList.toggle('hidden', !nav.voiceEnabled);
  showToast(nav.voiceEnabled ? 'Voice guidance on' : 'Voice guidance muted', 1800);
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
    const idx = (THEME_ORDER.indexOf(activeThemeKey) + 1) % THEME_ORDER.length;
    setTheme(THEME_ORDER[idx]);
  } else if (k === 'b') {
    toggleBloom();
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

// ---------- Mouse Drag Camera Orbit + Click 3D World to Route ----------
let isDragging = false;
let dragMoved = 0;
let lastPtrX = 0;
let lastPtrY = 0;
let userYawOffset = 0;
let userPitchOffset = 0;

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMoved = 0;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  dragMoved += Math.hypot(dx, dy);
  userYawOffset -= dx * 0.0055;
  userPitchOffset = Math.max(-0.18, Math.min(0.62, userPitchOffset + dy * 0.004));
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;

  if (dragMoved < 6 && e.target === renderer.domElement) {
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
        navigateTo(lat, lon, 'Pinned Waypoint');
      }
    }
  }
});

// ---------- Cinematic GTA Low-Slung Chase Camera ----------
const camPos = new THREE.Vector3(0, 10, 18);
const camLook = new THREE.Vector3(0, 2.5, -24);

function updateCamera(dt) {
  if (!isDragging && Math.abs(nav.speedMps) > 1.2) {
    userYawOffset *= Math.pow(0.22, dt);
    userPitchOffset *= Math.pow(0.22, dt);
  }

  const mode = CAMERA_MODES[cameraModeIdx];
  // Subtle dynamic look-into-turn swing like GTA V / GTA VI chase cam
  const turnLead = nav.steer * 0.14;
  const heading = nav.heading + userYawOffset + turnLead;
  const fwdX = Math.sin(heading);
  const fwdZ = -Math.cos(heading);

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  let targetFov = 62;

  if (mode === 'chase') {
    const speedBoost = Math.min(nav.speedMps / 28, 1);
    const backDist = 11.4 + speedBoost * 3.4;
    const height = 4.6 + userPitchOffset * 18 + speedBoost * 0.85;
    desiredPos.set(nav.x - fwdX * backDist, height, nav.z - fwdZ * backDist);
    desiredLook.set(nav.x + fwdX * 28, 2.8, nav.z + fwdZ * 28);
    targetFov = 60 + speedBoost * 13;
  } else if (mode === 'hood') {
    desiredPos.set(nav.x + fwdX * 0.45, 2.05, nav.z + fwdZ * 0.45);
    desiredLook.set(nav.x + fwdX * 45, 1.9, nav.z + fwdZ * 45);
    targetFov = 70;
  } else {
    const backDist = 48;
    const height = 64 + userPitchOffset * 38;
    desiredPos.set(nav.x - fwdX * backDist, height, nav.z - fwdZ * backDist);
    desiredLook.set(nav.x + fwdX * 18, 0, nav.z + fwdZ * 18);
    targetFov = 52;
  }

  const lerpFactor = mode === 'hood' ? 1 : Math.min(1, dt * 7.0);
  camPos.lerp(desiredPos, lerpFactor);
  camLook.lerp(desiredLook, Math.min(1, dt * 9.0));
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 5.5);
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
      traffic.reset();
      nav.reprojectRoute();
      if (nav.route) routeRenderer.setRoute(nav.route.points, nav.route.steps);
    }
    gpsDot.classList.add('live');
    locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
  },
  setTheme(themeKey) {
    setTheme(themeKey);
  },
  setDestination(lat, lon, label) {
    return navigateTo(lat, lon, label || 'Destination');
  },
  setCamera(modeName) {
    const idx = CAMERA_MODES.indexOf(modeName);
    if (idx >= 0) {
      cameraModeIdx = idx;
      btnCamera.textContent = modeName[0].toUpperCase() + modeName.slice(1);
    }
  },
  setDriveMode(mode) {
    setDriveMode(mode);
  },
  setBloom(enabled) {
    bloomEnabled = Boolean(enabled);
    btnBloom.classList.toggle('active-toggle', bloomEnabled);
    btnBloom.textContent = bloomEnabled ? 'Bloom' : 'Flat';
  },
};

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(Math.floor(window.innerWidth * 0.5), Math.floor(window.innerHeight * 0.5));
});

// ---------- Main Animation Loop ----------
let lastTime = performance.now();
let minimapAccum = 0;
let fpsFrames = 0;
let fpsAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = (now - lastTime) / 1000;
  const dt = Math.min(rawDt, 0.1);
  lastTime = now;
  const elapsedSec = now * 0.001;

  fpsFrames++;
  fpsAccum += rawDt;
  if (fpsAccum >= 0.5) {
    fpsBadge.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
    fpsFrames = 0;
    fpsAccum = 0;
  }

  const hud = nav.update(dt);

  // Animate sky clouds, shimmering tropical water & directional lighting
  skyDome.position.set(nav.x, 0, nav.z);
  skyDome.material.uniforms.uTime.value = elapsedSec;
  world.update(elapsedSec);

  sunLight.position.set(
    nav.x + activeTheme.sunPos[0],
    activeTheme.sunPos[1],
    nav.z + activeTheme.sunPos[2]
  );
  sunLight.target.position.set(nav.x, 0, nav.z);
  rimLight.position.set(nav.x + 160, 90, nav.z + 220);
  rimLight.target.position.set(nav.x, 0, nav.z);

  // Stream real OSM z14 tiles & update living AI traffic
  world.updateAround(nav.lat, nav.lon, nav.x, nav.z);
  const roads = world.getMinimapRoads();
  traffic.update(dt, nav.x, nav.z, roads);

  // Update supercar, holographic route & GTA camera
  vehicle.update(nav.x, nav.z, nav.heading, nav.speedMps, nav.steer, nav.braking, dt);
  routeRenderer.update(elapsedSec);
  updateCamera(dt);

  if (bloomEnabled) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }

  // Update HUD telemetry & GTA radar bars
  const mph = Math.round(hud.speedMps * 2.23694);
  speedValue.textContent = String(mph);
  radarSpeedBar.style.width = `${Math.min(100, (mph / 85) * 100)}%`;

  if (hud.hasRoute) {
    maneuverCard.classList.remove('hidden');
    tripCard.classList.remove('hidden');
    maneuverDist.textContent = hud.arrived ? 'ARRIVED' : formatDistance(hud.distToTurn);
    maneuverText.textContent = hud.instruction;
    maneuverIcon.innerHTML = maneuverSvg(hud.maneuverType, hud.maneuverModifier);
    etaValue.textContent = hud.arrived ? '0 min' : formatDuration(hud.remainingSec);
    remDistValue.textContent = hud.arrived ? '0 ft' : formatDistance(hud.remainingDist);

    const pct = nav.route?.totalDist > 0 ? Math.min(100, (nav.routeProgressDist / nav.route.totalDist) * 100) : 0;
    radarProgressBar.style.width = `${pct}%`;

    if (hud.roadName) {
      streetBanner.classList.remove('hidden');
      streetName.textContent = hud.roadName;
    }
  } else {
    maneuverCard.classList.add('hidden');
    tripCard.classList.add('hidden');
    streetBanner.classList.add('hidden');
    radarProgressBar.style.width = '0%';
  }

  minimapAccum += dt;
  if (minimapAccum > 0.1) {
    minimapAccum = 0;
    minimap.render(nav.x, nav.z, nav.heading, roads, nav.route, activeTheme);
  }
}

// ---------- Boot Sequence ----------
async function boot() {
  const sf = PRESET_CITIES.sf;
  await teleportTo(sf.lat, sf.lon, sf.label, false);
  requestAnimationFrame(animate);

  let alreadyGranted = false;
  try {
    if (navigator.permissions?.query) {
      const st = await navigator.permissions.query({ name: 'geolocation' });
      alreadyGranted = st.state === 'granted';
    }
  } catch {
    alreadyGranted = false;
  }

  if (alreadyGranted) {
    const gotGps = await useMyCurrentLocation(true);
    if (gotGps) return;
  }
  await navigateTo(sf.destLat, sf.destLon, sf.destName);
}

boot();
