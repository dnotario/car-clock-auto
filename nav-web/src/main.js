import './style.css';
import * as THREE from 'three';
import { LocalProjection, formatDistance, formatDuration, haversineMeters, lerpAngle } from './geo.js';
import { THEMES, createSkyDome } from './themes.js';
import { TileWorld } from './tileWorld.js';
import { HeroVehicle } from './vehicle.js';
import { RouteRenderer } from './routeRenderer.js';
import { NavEngine } from './navEngine.js';
import { MapLabelOverlay } from './labels.js';
import { SatelliteLayer } from './satellite.js';
import { parseSearchQuery } from './placeSearch.js';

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
const MIN_ZOOM_SCALE = 0.22;
const MAX_ZOOM_SCALE = 22.0;
const MAX_PAN_METERS = 18000;
const RECENTS_KEY = 'drive3d_recent_places_v1';

const CAT_ICONS = {
  gas: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M3 20h13M7 8h5v4H7zM15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0v-7l-3-3"/></svg>',
  coffee: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zM6 2v3M10 2v3M14 2v3"/></svg>',
  food: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
  ev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  parking: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
  grocery: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>',
  landmark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
  place: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
  stop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
};

// ---------- DOM References ----------
const viewport = document.getElementById('viewport');
const labelsCanvas = document.getElementById('labels-canvas');

// Top-left state panels
const exploreBar = document.getElementById('explore-bar');
const exploreSearchTrigger = document.getElementById('explore-search-trigger');
const btnLocate = document.getElementById('btn-locate');

const searchSheet = document.getElementById('search-sheet');
const btnSearchBack = document.getElementById('btn-search-back');
const searchInput = document.getElementById('search-input');
const btnSearchClear = document.getElementById('btn-search-clear');
const searchIdleBody = document.getElementById('search-idle-body');
const searchResultsBody = document.getElementById('search-results-body');
const searchStatus = document.getElementById('search-status');
const searchResultsList = document.getElementById('search-results-list');
const recentSection = document.getElementById('recent-section');
const recentList = document.getElementById('recent-list');
const btnClearRecents = document.getElementById('btn-clear-recents');
const suggestedList = document.getElementById('suggested-list');

const previewHeader = document.getElementById('preview-header');
const btnPreviewBack = document.getElementById('btn-preview-back');
const previewOriginLabel = document.getElementById('preview-origin-label');
const previewDestHeader = document.getElementById('preview-dest-header');
const btnPreviewStopIcon = document.getElementById('btn-preview-stop-icon');

const navBannerWrap = document.getElementById('nav-banner-wrap');
const btnTurnCard = document.getElementById('btn-turn-card');
const maneuverIcon = document.getElementById('maneuver-icon');
const maneuverDist = document.getElementById('maneuver-dist');
const maneuverRoad = document.getElementById('maneuver-road');
const maneuverSub = document.getElementById('maneuver-sub');
const turnProgressFill = document.getElementById('turn-progress-fill');
const thenPill = document.getElementById('then-pill');
const thenIcon = document.getElementById('then-icon');
const lanePill = document.getElementById('lane-pill');
const stepsSheet = document.getElementById('steps-sheet');
const btnStepsClose = document.getElementById('btn-steps-close');
const stepsList = document.getElementById('steps-list');

const alongRouteSheet = document.getElementById('along-route-sheet');
const btnAlongClose = document.getElementById('btn-along-close');
const alongInput = document.getElementById('along-input');
const btnAlongClear = document.getElementById('btn-along-clear');
const alongStatus = document.getElementById('along-status');
const alongResultsList = document.getElementById('along-results-list');

// Right rail & unified layers popover
const btnAlongRoute = document.getElementById('btn-along-route');
const btnVoice = document.getElementById('btn-voice');
const voiceIconOff = document.getElementById('voice-icon-off');
const voiceIconOn = document.getElementById('voice-icon-on');
const btnOverview = document.getElementById('btn-overview');
const btnLayers = document.getElementById('btn-layers');
const btnGpsFab = document.getElementById('btn-gps-fab');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');

const layersPopover = document.getElementById('layers-popover');
const btnLayersClose = document.getElementById('btn-layers-close');
const optMapStandard = document.getElementById('opt-map-standard');
const optMapSatellite = document.getElementById('opt-map-satellite');
const simSpeedRow = document.getElementById('sim-speed-row');
const btnSimSpeed = document.getElementById('btn-sim-speed');
const gpsDot = document.getElementById('gps-dot');
const locationLabel = document.getElementById('location-label');
const fpsBadge = document.getElementById('fps-badge');
const toastEl = document.getElementById('toast');

// Bottom-left
const btnRecenter = document.getElementById('btn-recenter');
const speedLimitSign = document.getElementById('speed-limit-sign');
const speedLimitValue = document.getElementById('speed-limit-value');
const speedCircle = document.getElementById('speed-circle');
const speedValue = document.getElementById('speed-value');

// Bottom-center sheets
const previewSheet = document.getElementById('preview-sheet');
const previewDestTitle = document.getElementById('preview-dest-title');
const previewDestSub = document.getElementById('preview-dest-sub');
const previewEta = document.getElementById('preview-eta');
const previewDist = document.getElementById('preview-dist');
const previewArrival = document.getElementById('preview-arrival');
const previewStopsRow = document.getElementById('preview-stops-row');
const btnStartNav = document.getElementById('btn-start-nav');
const btnPreviewAddStop = document.getElementById('btn-preview-add-stop');
const btnCancelPreview = document.getElementById('btn-cancel-preview');

const navDockPill = document.getElementById('nav-dock-pill');
const mapControlsRail = document.getElementById('map-controls-rail');
const navTripWrap = document.getElementById('nav-trip-wrap');
const navDrawer = document.getElementById('nav-drawer');
const drawerStopsSection = document.getElementById('drawer-stops-section');
const drawerStopsList = document.getElementById('drawer-stops-list');
const btnDrawerCustomSearch = document.getElementById('btn-drawer-custom-search');
const btnDrawerSteps = document.getElementById('btn-drawer-steps');
const btnDrawerOverview = document.getElementById('btn-drawer-overview');
const btnDrawerEnd = document.getElementById('btn-drawer-end');
const btnTripExpand = document.getElementById('btn-trip-expand');
const etaValue = document.getElementById('eta-value');
const tripStopBadge = document.getElementById('trip-stop-badge');
const remDistValue = document.getElementById('rem-dist-value');
const arrivalClock = document.getElementById('arrival-clock');
const btnEndNav = document.getElementById('btn-end-nav');

const wasdHint = document.getElementById('wasd-hint');
const attributionText = document.getElementById('attribution-text');

// ---------- UX & Map State ----------
const urlParams = new URLSearchParams(window.location.search);
const snapshotMode = urlParams.get('snapshot');

// uxState: 'explore' | 'search' | 'preview' | 'navigating' | 'along-route'
let uxState = 'explore';
let returnStateFromAlong = 'navigating';
let stepsOpen = false;
let drawerOpen = false;
let layersOpen = false;
let routeOverviewActive = false;
let activeStops = []; // [{ name, subtitle, category, lat, lon }]
let activeDest = null; // { lat, lon, name, subtitle }
let activeAlongCat = null;

let activeThemeKey =
  urlParams.get('theme') === 'day'
    ? 'day'
    : urlParams.get('theme') === 'night' || snapshotMode === 'night' || snapshotMode === 'interchange'
      ? 'night'
      : 'day';
let activeTheme = THEMES[activeThemeKey];
const urlCamParam = urlParams.get('cam');
const urlZoomParam = parseFloat(urlParams.get('zoom') || '');
let cameraModeIdx =
  urlCamParam === 'drone' ? 1 : urlCamParam === 'low' ? 2 : urlCamParam === 'chase' ? 0 : snapshotMode === 'interchange' ? 2 : 0;
let simSpeedIdx = 1;
let avatarMode = 'puck';
let satelliteEnabled = false;
const initialZoomScale = Number.isFinite(urlZoomParam)
  ? Math.max(MIN_ZOOM_SCALE, Math.min(MAX_ZOOM_SCALE, urlZoomParam))
  : 1.0;
let userZoomScale = initialZoomScale;
let targetZoomScale = initialZoomScale;
let panOffsetX = parseFloat(urlParams.get('panx') || '0') || 0;
let panOffsetZ = parseFloat(urlParams.get('panz') || '0') || 0;
let panVelX = 0;
let panVelZ = 0;
let userYawOffset = 0;
let userPitchOffset = 0;

// ---------- Three.js Scene Setup ----------
const isTouchDevice = window.innerWidth <= 960 || (navigator.maxTouchPoints || 0) > 0;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouchDevice ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = activeTheme.isDark ? 1.24 : 1.22;
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);

const gl = renderer.getContext();
const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
const glRendererStr = dbgInfo ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL)) : '';
const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(glRendererStr);
if (isSoftwareGl) renderer.setPixelRatio(1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(activeTheme.fogColor);
scene.fog = new THREE.Fog(activeTheme.fogColor, activeTheme.fogNear, activeTheme.fogFar);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 3.5, 14000);
const skyDome = createSkyDome(activeTheme);
scene.add(skyDome);

const hemiLight = new THREE.HemisphereLight(activeTheme.hemiSky, activeTheme.hemiGround, activeTheme.hemiIntensity);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(activeTheme.sunColor, activeTheme.sunIntensity);
sunLight.position.set(...activeTheme.sunPos);
scene.add(sunLight);
scene.add(sunLight.target);

const ambientLight = new THREE.AmbientLight(activeTheme.ambientColor, activeTheme.ambientIntensity);
scene.add(ambientLight);

// ---------- Core Modules ----------
const projection = new LocalProjection(PRESET_CITIES.sf.lat, PRESET_CITIES.sf.lon);
const nav = new NavEngine(projection);
const world = new TileWorld(scene, projection, activeTheme, () => {});
if (snapshotMode) world.offlineOnly = true;
nav.setRoadMatcher((x, z, headingRad, opts) => world.findNearestRoadMatch(x, z, headingRad, opts));
const satellite = new SatelliteLayer(scene, projection, renderer.capabilities.getMaxAnisotropy());
const vehicle = new HeroVehicle(scene);
const routeRenderer = new RouteRenderer(scene, activeTheme);
const labelOverlay = new MapLabelOverlay(labelsCanvas);

// ---------- Helpers ----------
let toastTimer = null;
function showToast(msg, ms = 2400) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}

function formatArrivalClock(remainingSec) {
  const arrival = new Date(Date.now() + remainingSec * 1000);
  return arrival.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function loadRecents() {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(0, 4) : [];
  } catch {
    return [];
  }
}

function saveRecent(place) {
  try {
    const current = loadRecents().filter((p) => p.name !== place.name);
    current.unshift({
      name: place.name,
      subtitle: place.subtitle || '',
      category: place.category || 'place',
      lat: place.lat,
      lon: place.lon,
    });
    localStorage.setItem(RECENTS_KEY, JSON.stringify(current.slice(0, 4)));
  } catch {
    // Ignore storage quota errors
  }
}

// ---------- 5-State UX State Machine ----------
function setUxState(nextState) {
  uxState = nextState;
  document.body.dataset.uxState = nextState;

  const isExplore = nextState === 'explore';
  const isSearch = nextState === 'search';
  const isPreview = nextState === 'preview';
  const isNav = nextState === 'navigating';
  const isAlong = nextState === 'along-route';
  const isDriving = isNav || isAlong;

  exploreBar.classList.toggle('hidden', !isExplore);
  searchSheet.classList.toggle('hidden', !isSearch);
  previewHeader.classList.toggle('hidden', !isPreview);
  previewSheet.classList.toggle('hidden', !isPreview);

  navBannerWrap.classList.toggle('hidden', !isDriving);
  navDockPill.classList.toggle('hidden', !isDriving);
  navTripWrap.classList.toggle('hidden', !isDriving);
  alongRouteSheet.classList.toggle('hidden', !isAlong);
  mapControlsRail.classList.toggle('hidden', isSearch);

  // Right rail contextual mode: Driving vs Explore
  btnAlongRoute.classList.toggle('hidden', !isDriving);
  btnVoice.classList.toggle('hidden', !isDriving);
  btnOverview.classList.toggle('hidden', !isDriving);
  btnGpsFab.classList.toggle('hidden', isDriving);
  btnAlongRoute.classList.toggle('active', isAlong);

  if (!isDriving) {
    setStepsOpen(false);
    setDrawerOpen(false);
  }
  if (!isAlong) {
    routeRenderer.clearCandidatePins();
    activeAlongCat = null;
    document.querySelectorAll('.along-cat-pill').forEach((b) => b.classList.remove('active'));
  }

  // Automatic overview camera framing during Route Preview; recenter cleanly when starting navigation
  if (isPreview) {
    routeOverviewActive = true;
    btnOverview.classList.add('active');
    resetPanAndOrbit(true);
  } else if (isNav) {
    routeOverviewActive = false;
    btnOverview.classList.remove('active');
    resetPanAndOrbit(false);
  }

  updateRecenterVisibility();
}

function resetPanAndOrbit(resetZoom = false) {
  if (Math.hypot(panOffsetX, panOffsetZ) > 4) {
    startCameraTransition();
  }
  panOffsetX = 0;
  panOffsetZ = 0;
  panVelX = 0;
  panVelZ = 0;
  userYawOffset = 0;
  userPitchOffset = 0;
  if (resetZoom) targetZoomScale = 1.0;
}

function setLayersOpen(open) {
  layersOpen = Boolean(open);
  layersPopover.classList.toggle('hidden', !layersOpen);
  btnLayers.classList.toggle('active', layersOpen);
  btnLayers.setAttribute('aria-expanded', String(layersOpen));
}

function setStepsOpen(open) {
  stepsOpen = Boolean(open);
  stepsSheet.classList.toggle('hidden', !stepsOpen);
  btnTurnCard.setAttribute('aria-expanded', String(stepsOpen));
  if (stepsOpen) {
    renderStepsList();
    if (uxState === 'along-route') setUxState('navigating');
  }
}

function setDrawerOpen(open) {
  drawerOpen = Boolean(open);
  navDrawer.classList.toggle('hidden', !drawerOpen);
  btnTripExpand.setAttribute('aria-expanded', String(drawerOpen));
  if (drawerOpen) renderStopChips();
}

function updateRecenterVisibility() {
  const isPanned = Math.hypot(panOffsetX, panOffsetZ) > 8;
  const offCenter =
    isPanned ||
    Math.abs(userYawOffset) > 0.14 ||
    Math.abs(userPitchOffset) > 0.12 ||
    (routeOverviewActive && (uxState === 'navigating' || uxState === 'along-route'));
  btnRecenter.classList.toggle('hidden', !offCenter);
}

// ---------- Theme, Satellite, Zoom, Camera, Drive Mode ----------
function setTheme(themeKey) {
  activeThemeKey = themeKey === 'night' ? 'night' : 'day';
  activeTheme = THEMES[activeThemeKey];
  document.documentElement.setAttribute('data-theme', activeThemeKey);

  document.querySelectorAll('[data-theme-opt]').forEach((b) => {
    b.classList.toggle('active', b.dataset.themeOpt === activeThemeKey);
  });

  renderer.toneMappingExposure = activeTheme.isDark ? 1.24 : 1.22;
  scene.background.setHex(activeTheme.fogColor);
  scene.fog.color.setHex(activeTheme.fogColor);
  scene.fog.near = activeTheme.fogNear;
  scene.fog.far = activeTheme.fogFar;

  skyDome.material.uniforms.uTopColor.value.setHex(activeTheme.skyTop);
  skyDome.material.uniforms.uHorizonColor.value.setHex(activeTheme.skyHorizon);
  skyDome.material.uniforms.uSunDir.value.set(...activeTheme.sunPos).normalize();
  skyDome.material.uniforms.uIsDark.value = activeTheme.isDark ? 1.0 : 0.0;

  hemiLight.color.setHex(activeTheme.hemiSky);
  hemiLight.groundColor.setHex(activeTheme.hemiGround);
  hemiLight.intensity = activeTheme.hemiIntensity;

  sunLight.color.setHex(activeTheme.sunColor);
  sunLight.intensity = activeTheme.sunIntensity;

  ambientLight.color.setHex(activeTheme.ambientColor);
  ambientLight.intensity = activeTheme.ambientIntensity;

  world.applyTheme(activeTheme);
  routeRenderer.applyTheme(activeTheme);
}

function setSatelliteMode(on, silent = false) {
  satelliteEnabled = Boolean(on);
  optMapStandard.classList.toggle('active', !satelliteEnabled);
  optMapSatellite.classList.toggle('active', satelliteEnabled);
  satellite.setEnabled(satelliteEnabled);
  world.setSatelliteMode(satelliteEnabled);
  if (satelliteEnabled) {
    satellite.updateAround(nav.lat, nav.lon);
  }
  attributionText.textContent = satelliteEnabled
    ? '© OpenStreetMap · OpenFreeMap · Esri Imagery · OSRM'
    : '© OpenStreetMap · OpenFreeMap · OSRM';
  if (!silent) {
    showToast(satelliteEnabled ? 'Satellite Hybrid on' : '3D Vector Map on', 1800);
  }
}

function setCameraModeById(id) {
  const idx = CAMERA_MODES.findIndex((m) => m.id === id);
  if (idx < 0) return;
  cameraModeIdx = idx;
  routeOverviewActive = false;
  btnOverview.classList.remove('active');
  document.querySelectorAll('[data-cam-opt]').forEach((b) => {
    b.classList.toggle('active', b.dataset.camOpt === id);
  });
  updateRecenterVisibility();
}

function setZoomScale(nextScale) {
  targetZoomScale = Math.max(MIN_ZOOM_SCALE, Math.min(MAX_ZOOM_SCALE, nextScale));
}

function zoomByFactor(factor) {
  setZoomScale(targetZoomScale * factor);
}

let latestAndroidGpsFix = null;
let hasExplicitDriveMode = false;
let hasAppliedInitialAndroidGps = false;

function normalizeAndroidGpsFix(raw) {
  if (!raw || !Number.isFinite(raw.lat) || !Number.isFinite(raw.lon)) return null;
  // Android's CarGpsFix sends heading in degrees (0..360); NavEngine works in radians.
  const headingRad = Number.isFinite(raw.heading) ? (raw.heading * Math.PI) / 180 : null;
  return {
    lat: raw.lat,
    lon: raw.lon,
    heading: headingRad,
    speedMps: Number.isFinite(raw.speedMps) ? Math.max(0, raw.speedMps) : null,
    accuracy: Number.isFinite(raw.accuracy) ? raw.accuracy : 10,
    timestampMs: Number.isFinite(raw.ts) && raw.ts > 0 ? raw.ts : null,
  };
}

function applyLiveGpsFix(fix, { snapCamera = false } = {}) {
  if (!fix || nav.driveMode !== 'gps') return;
  const res = nav.ingestGpsFix(fix);
  if (res?.ignored) return;
  if (res?.jumped || snapCamera) {
    resetPanAndOrbit(false);
    firstCameraSnap = true;
  }
  if (res?.jumped) {
    world.reset();
    satellite.reset();
    world.updateAround(fix.lat, fix.lon, nav.x, nav.z, 100);
    if (satelliteEnabled) satellite.updateAround(fix.lat, fix.lon, 100);
    nav.reprojectRoute();
    if (nav.route) routeRenderer.setRoute(nav.route.points, nav.route.steps, nav.route.stops);
  }
  gpsDot.classList.add('live');
  btnGpsFab.classList.add('active');
  locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
  previewOriginLabel.textContent = 'Your GPS Location';
}

function setDriveMode(mode, { explicit = true } = {}) {
  if (explicit) hasExplicitDriveMode = true;
  nav.driveMode = mode;
  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  simSpeedRow.classList.toggle('hidden', mode !== 'auto');
  wasdHint.classList.toggle('hidden', mode !== 'manual');

  if (mode === 'gps') {
    if (latestAndroidGpsFix) {
      // Android host (car head-unit GPS + phone LocationManager) is feeding live fixes directly;
      // stop browser geolocation watch so it never fights Android fixes or shows false fallback toasts.
      nav.stopGpsWatch();
      applyLiveGpsFix(latestAndroidGpsFix, { snapCamera: !hasAppliedInitialAndroidGps });
      hasAppliedInitialAndroidGps = true;
      return;
    }
    nav.startGpsWatch(
      (fix, res) => {
        if (nav.driveMode !== 'gps' || latestAndroidGpsFix) return;
        if (res?.jumped) {
          resetPanAndOrbit(false);
          firstCameraSnap = true;
          world.reset();
          satellite.reset();
          world.updateAround(fix.lat, fix.lon, nav.x, nav.z, 100);
          if (satelliteEnabled) satellite.updateAround(fix.lat, fix.lon, 100);
          nav.reprojectRoute();
          if (nav.route) routeRenderer.setRoute(nav.route.points, nav.route.steps, nav.route.stops);
        }
        gpsDot.classList.add('live');
        btnGpsFab.classList.add('active');
        locationLabel.textContent = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
      },
      () => {
        if (!latestAndroidGpsFix) {
          showToast('Live GPS unavailable; using Simulation mode', 2800);
        }
      }
    );
  } else {
    nav.stopGpsWatch();
    gpsDot.classList.remove('live');
    btnGpsFab.classList.remove('active');
  }
}

function setAvatar(mode) {
  avatarMode = mode === 'car' ? 'car' : 'puck';
  vehicle.setAvatarMode(avatarMode);
  document.querySelectorAll('[data-avatar-opt]').forEach((b) => {
    b.classList.toggle('active', b.dataset.avatarOpt === avatarMode);
  });
}

// ---------- Core Navigation & Multi-Stop Flows ----------
async function previewRouteTo(destLat, destLon, destLabel = 'Destination', subtitle = '', options = {}) {
  const { autoStart = false, keepStops = false } = options;
  if (!keepStops) activeStops = [];
  activeDest = { lat: destLat, lon: destLon, name: destLabel, subtitle };

  try {
    const route = await nav.computeRoute(destLat, destLon, destLabel, activeStops, { autoStart });
    routeRenderer.setRoute(route.points, route.steps, route.stops);

    previewDestHeader.textContent = destLabel;
    previewDestTitle.textContent = destLabel;
    const viaRoad = route.steps.find((s) => s.roadName && s.type !== 'depart')?.roadName;
    previewDestSub.textContent = subtitle || (viaRoad ? `Fastest route · via ${viaRoad}` : 'Fastest driving route');
    previewEta.textContent = formatDuration(route.totalDuration);
    previewDist.textContent = formatDistance(route.totalDist);
    previewArrival.textContent = formatArrivalClock(route.totalDuration);
    renderStopChips();

    if (autoStart) {
      setUxState('navigating');
    } else {
      setUxState('preview');
    }
    firstCameraSnap = false;
  } catch (err) {
    showToast(err.message || 'Could not compute route', 3000);
  }
}

function startActiveNavigation() {
  if (!nav.route) return;
  btnTurnCard.classList.remove('imminent', 'arrived');
  btnEndNav.classList.remove('arrived');
  nav.startNavigation();
  setUxState('navigating');
  showToast(`Navigating to ${nav.route.destLabel}`, 2000);
}

function cancelNavigation(silent = false) {
  nav.clearRoute();
  routeRenderer.clear();
  activeStops = [];
  activeDest = null;
  routeOverviewActive = false;
  btnTurnCard.classList.remove('imminent', 'arrived');
  btnEndNav.classList.remove('arrived');
  setUxState('explore');
  if (!silent) showToast('Navigation ended', 1800);
}

async function addStopToRoute(stop) {
  if (!activeDest) return;
  if (activeStops.some((s) => s.name === stop.name && Math.hypot(s.lat - stop.lat, s.lon - stop.lon) < 0.0002)) {
    showToast(`${stop.name} is already on your route`, 2000);
    return;
  }
  activeStops.push({
    name: stop.name,
    subtitle: stop.subtitle || '',
    category: stop.category || 'stop',
    lat: stop.lat,
    lon: stop.lon,
  });

  const wasNavigating = nav.isNavigating;
  const route = await nav.computeRoute(activeDest.lat, activeDest.lon, activeDest.name, activeStops, {
    autoStart: wasNavigating,
  });
  routeRenderer.setRoute(route.points, route.steps, route.stops);

  previewEta.textContent = formatDuration(route.totalDuration);
  previewDist.textContent = formatDistance(route.totalDist);
  previewArrival.textContent = formatArrivalClock(route.totalDuration);
  renderStopChips();

  setUxState(wasNavigating ? 'navigating' : 'preview');
  const detourStr = stop.detourMins ? ` (+${stop.detourMins} min)` : '';
  showToast(`Added stop: ${stop.name}${detourStr}`, 2600);
}

async function removeStopAt(idx) {
  if (!activeDest || idx < 0 || idx >= activeStops.length) return;
  const [removed] = activeStops.splice(idx, 1);
  const wasNavigating = nav.isNavigating;
  const route = await nav.computeRoute(activeDest.lat, activeDest.lon, activeDest.name, activeStops, {
    autoStart: wasNavigating,
  });
  routeRenderer.setRoute(route.points, route.steps, route.stops);
  previewEta.textContent = formatDuration(route.totalDuration);
  previewDist.textContent = formatDistance(route.totalDist);
  previewArrival.textContent = formatArrivalClock(route.totalDuration);
  renderStopChips();
  showToast(`Removed stop: ${removed.name}`, 2000);
}

function renderStopChips() {
  const buildChips = (container) => {
    container.innerHTML = '';
    for (let i = 0; i < activeStops.length; i++) {
      const st = activeStops[i];
      const chip = document.createElement('span');
      chip.className = 'stop-chip';
      chip.innerHTML = `<span></span><button class="stop-chip-remove" aria-label="Remove stop">×</button>`;
      chip.querySelector('span').textContent = `Stop: ${st.name}`;
      chip.querySelector('button').addEventListener('click', (e) => {
        e.stopPropagation();
        removeStopAt(i);
      });
      container.appendChild(chip);
    }
  };

  buildChips(previewStopsRow);
  previewStopsRow.classList.toggle('hidden', activeStops.length === 0);

  buildChips(drawerStopsList);
  drawerStopsSection.classList.toggle('hidden', activeStops.length === 0);

  if (activeStops.length > 0) {
    tripStopBadge.textContent = activeStops.length === 1 ? `via ${activeStops[0].name}` : `${activeStops.length} stops`;
    tripStopBadge.classList.remove('hidden');
  } else {
    tripStopBadge.classList.add('hidden');
  }
}

async function teleportTo(lat, lon, label, isLiveGps = false, { explicit = true } = {}) {
  nav.clearRoute();
  routeRenderer.clear();
  activeStops = [];
  activeDest = null;
  resetPanAndOrbit(true);
  nav.setPosition(lat, lon, 0, true);
  world.reset();
  satellite.reset();
  world.updateAround(lat, lon, nav.x, nav.z, 100);
  satellite.updateAround(lat, lon, 100);
  locationLabel.textContent = label;
  previewOriginLabel.textContent = isLiveGps ? 'Your GPS Location' : label;
  if (explicit && !isLiveGps && nav.driveMode === 'gps') {
    setDriveMode('auto', { explicit: true });
  }
  gpsDot.classList.toggle('live', isLiveGps);
  btnGpsFab.classList.toggle('active', isLiveGps);
  setUxState('explore');
}

async function useMyCurrentLocation(silent = false) {
  if (latestAndroidGpsFix) {
    const fix = latestAndroidGpsFix;
    const label = `${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
    await teleportTo(fix.lat, fix.lon, `GPS · ${label}`, true, { explicit: false });
    if (fix.heading !== null && Number.isFinite(fix.heading)) nav.heading = fix.heading;
    setDriveMode('gps', { explicit: !silent });
    firstCameraSnap = true;
    if (!silent) showToast('Centered on your GPS location', 2400);
    return true;
  }
  if (!silent) showToast('Locating your GPS...', 2000);
  try {
    const fix = await nav.locateOnce();
    if (silent && (hasExplicitDriveMode || nav.isNavigating)) return false;
    const label = `${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
    await teleportTo(fix.lat, fix.lon, `GPS · ${label}`, true);
    if (fix.heading !== null) nav.heading = fix.heading;
    setDriveMode('gps', { explicit: !silent });
    showToast('Centered on your GPS location', 2400);
    return true;
  } catch {
    if (!silent) showToast('GPS unavailable in this browser', 2600);
    return false;
  }
}

// ---------- Maneuver SVG Icons ----------
function maneuverSvg(type, modifier, size = 30) {
  const m = (modifier || '').toLowerCase();
  if (type === 'arrive') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>`;
  }
  if (type === 'stop') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7"/></svg>`;
  }
  if (type === 'roundabout' || type === 'rotary') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 20v-4M16 12h5m-3-3 3 3-3 3"/></svg>`;
  }
  if (m.includes('uturn')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20V9a5 5 0 0 0-10 0v6"/><path d="m4 12 3 3 3-3"/></svg>`;
  }
  if (m.includes('right')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20v-7a4 4 0 0 1 4-4h7"/><path d="m14 5 4 4-4 4"/></svg>`;
  }
  if (m.includes('left')) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-7a4 4 0 0 0-4-4H6"/><path d="m10 5-4 4 4 4"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="m7 10 5-5 5 5"/></svg>`;
}

function laneArrowSvg(dir, size = 20) {
  switch (dir) {
    case 'right':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20v-7a4 4 0 0 1 4-4h6"/><path d="m14 5 4 4-4 4"/></svg>`;
    case 'left':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20v-7a4 4 0 0 0-4-4H6"/><path d="m10 5-4 4 4 4"/></svg>`;
    case 'slight-right':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20v-5l7-8"/><path d="M11 7h5v5"/></svg>`;
    case 'slight-left':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 20v-5L8 7"/><path d="M13 7H8v5"/></svg>`;
    case 'straight-right':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20V6"/><path d="m6 9 3-3 3 3"/><path d="M9 15a4 4 0 0 1 4-4h5"/><path d="m15 8 3 3-3 3"/></svg>`;
    case 'straight-left':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 20V6"/><path d="m12 9 3-3 3 3"/><path d="M15 15a4 4 0 0 0-4-4H6"/><path d="m9 8-3 3 3 3"/></svg>`;
    case 'uturn':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V9a4 4 0 0 0-8 0v6"/><path d="m5 12 3 3 3-3"/></svg>`;
    default:
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="m7.5 9.5 4.5-4.5 4.5 4.5"/></svg>`;
  }
}

function renderStepsList() {
  const steps = nav.getRemainingSteps();
  stepsList.innerHTML = '';
  if (!steps.length) {
    stepsList.innerHTML = '<div class="search-status">No upcoming turns</div>';
    return;
  }
  for (const s of steps) {
    const row = document.createElement('div');
    row.className = 'step-row';
    const isStop = s.type === 'stop';
    row.innerHTML = `
      <div class="step-icon ${isStop ? 'stop' : ''}">${maneuverSvg(s.type, s.modifier, 16)}</div>
      <div class="step-text"></div>
      <div class="step-dist"></div>
    `;
    row.querySelector('.step-text').textContent = s.instruction;
    row.querySelector('.step-dist').textContent = formatDistance(s.distFromHere);
    stepsList.appendChild(row);
  }
}

// ---------- Search Destinations Flow ----------
function renderPlaceRow(place, onSelect) {
  const btn = document.createElement('button');
  btn.className = 'place-row';
  const cat = place.category || 'place';
  btn.innerHTML = `
    <div class="place-badge ${cat}">${CAT_ICONS[cat] || CAT_ICONS.place}</div>
    <div class="place-info">
      <div class="place-name"></div>
      <div class="place-sub"></div>
    </div>
    <span class="place-dist"></span>
  `;
  btn.querySelector('.place-name').textContent = place.name;
  btn.querySelector('.place-sub').textContent = place.subtitle || `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
  btn.querySelector('.place-dist').textContent = Number.isFinite(place.distMeters)
    ? formatDistance(place.distMeters)
    : '';
  btn.addEventListener('click', () => onSelect(place));
  return btn;
}

function populateSearchIdle() {
  const anchor = nav.getSearchAnchor();
  const recents = loadRecents();
  recentList.innerHTML = '';
  recentSection.classList.toggle('hidden', recents.length === 0);
  for (const p of recents) {
    const withFreshDist =
      Number.isFinite(p.lat) && Number.isFinite(p.lon)
        ? { ...p, distMeters: haversineMeters(anchor.lat, anchor.lon, p.lat, p.lon) }
        : p;
    recentList.appendChild(renderPlaceRow(withFreshDist, selectSearchDestination));
  }

  suggestedList.innerHTML = '';
  const nearby = nav._offlinePlaceFallback('', null).slice(0, 4);
  for (const p of nearby) {
    suggestedList.appendChild(renderPlaceRow(p, selectSearchDestination));
  }
}

const btnSearchVoice = document.getElementById('btn-search-voice');
const carKbdCallout = document.getElementById('car-kbd-callout');
const carKbdTitle = document.getElementById('car-kbd-title');
const carKbdSub = document.getElementById('car-kbd-sub');
const btnCarOpenPhoneKbd = document.getElementById('btn-car-open-phone-kbd');
const btnCarVoiceSearch = document.getElementById('btn-car-voice-search');
const carAlongKbdCallout = document.getElementById('car-along-kbd-callout');
const carAlongKbdTitle = document.getElementById('car-along-kbd-title');
const btnAlongOpenPhoneKbd = document.getElementById('btn-along-open-phone-kbd');
const btnAlongVoiceSearch = document.getElementById('btn-along-voice-search');

const hostCapabilities = { carProjection: false, drivingRestricted: false };
let phoneKeyboardLaunchedMode = null;

function syncCarKeyboardCallouts() {
  const isCar = hostCapabilities.carProjection;
  const driving = hostCapabilities.drivingRestricted;
  document.body.dataset.carProjection = isCar ? 'true' : 'false';

  btnSearchVoice?.classList.toggle('hidden', !isCar);
  carKbdCallout?.classList.toggle('hidden', !isCar);
  carAlongKbdCallout?.classList.toggle('hidden', !isCar);

  if (!isCar) return;

  carKbdCallout?.classList.toggle('driving', driving);
  carAlongKbdCallout?.classList.toggle('driving', driving);
  btnCarOpenPhoneKbd?.classList.toggle('hidden', driving);
  btnAlongOpenPhoneKbd?.classList.toggle('hidden', driving);

  if (driving) {
    if (carKbdTitle) carKbdTitle.textContent = 'Keyboard unavailable while driving';
    if (carKbdSub) carKbdSub.textContent = 'Tap Voice or pick a nearby category below.';
    if (carAlongKbdTitle) carAlongKbdTitle.textContent = 'Keyboard paused while driving — pick a category or tap Voice.';
  } else {
    const destOpen = phoneKeyboardLaunchedMode === 'destination';
    if (carKbdTitle) {
      carKbdTitle.textContent = destOpen
        ? 'Keyboard opened on your phone'
        : 'No keyboard on car display';
    }
    if (carKbdSub) {
      carKbdSub.textContent = destOpen
        ? 'Type on your phone (results update live here) or tap Voice.'
        : 'Open the keyboard on your phone to type, or tap Voice.';
    }
    if (carAlongKbdTitle) {
      carAlongKbdTitle.textContent = phoneKeyboardLaunchedMode === 'along-route'
        ? 'Keyboard opened on your phone — type there to filter stops live.'
        : 'No keyboard on car display — open keyboard on phone or pick a category.';
    }
  }
}

function requestPhoneKeyboard(mode, initialQuery = '') {
  if (!hostCapabilities.carProjection || hostCapabilities.drivingRestricted) return false;
  phoneKeyboardLaunchedMode = mode;
  syncCarKeyboardCallouts();
  try {
    if (window.AndroidNavHost && typeof window.AndroidNavHost.openPhoneKeyboard === 'function') {
      window.AndroidNavHost.openPhoneKeyboard(mode, String(initialQuery || ''));
      return true;
    }
  } catch {
    // Ignore bridge errors in standalone browser mode
  }
  return false;
}

function triggerCarVoiceSearch() {
  try {
    if (window.AndroidNavHost && typeof window.AndroidNavHost.startVoiceSearch === 'function') {
      window.AndroidNavHost.startVoiceSearch();
      return true;
    }
  } catch {
    // Ignore bridge errors in standalone browser mode
  }
  return false;
}

function renderDestinationResults(q, items) {
  searchIdleBody.classList.add('hidden');
  searchResultsBody.classList.remove('hidden');
  searchResultsList.innerHTML = '';
  searchStatus.classList.toggle('hidden', items.length > 0);
  if (!items.length) {
    searchStatus.textContent = `No places found nearby for "${q}"`;
    return;
  }
  for (const item of items) {
    searchResultsList.appendChild(renderPlaceRow(item, selectSearchDestination));
  }
}

function openSearchSheet(initialQuery = '', category = null, prefetchedItems = null) {
  setLayersOpen(false);
  setUxState('search');
  populateSearchIdle();
  searchInput.value = initialQuery;
  btnSearchClear.classList.toggle('hidden', !initialQuery);
  if (Array.isArray(prefetchedItems) && initialQuery) {
    phoneKeyboardLaunchedMode = null;
    syncCarKeyboardCallouts();
    renderDestinationResults(initialQuery.trim(), prefetchedItems);
  } else if (initialQuery) {
    phoneKeyboardLaunchedMode = null;
    syncCarKeyboardCallouts();
    runDestinationSearch(initialQuery, category);
  } else {
    searchIdleBody.classList.remove('hidden');
    searchResultsBody.classList.add('hidden');
    if (hostCapabilities.carProjection) {
      if (!hostCapabilities.drivingRestricted) {
        requestPhoneKeyboard('destination', '');
      } else {
        phoneKeyboardLaunchedMode = null;
        syncCarKeyboardCallouts();
      }
    } else {
      setTimeout(() => searchInput.focus(), 40);
    }
  }
}

let searchDebounce = null;
let destSearchSeq = 0;
let destSearchAbort = null;
async function runDestinationSearch(query, category = null) {
  const q = query.trim();
  if (destSearchAbort) {
    destSearchAbort.abort();
    destSearchAbort = null;
  }
  const reqId = ++destSearchSeq;
  if (!q) {
    searchIdleBody.classList.remove('hidden');
    searchResultsBody.classList.add('hidden');
    return;
  }
  searchIdleBody.classList.add('hidden');
  searchResultsBody.classList.remove('hidden');
  searchStatus.textContent = 'Searching nearby...';
  searchStatus.classList.remove('hidden');
  searchResultsList.innerHTML = '';

  const controller = new AbortController();
  destSearchAbort = controller;
  const items = await nav.searchPlaces(q, category, { signal: controller.signal });
  if (reqId !== destSearchSeq || controller.signal.aborted) return;
  destSearchAbort = null;
  renderDestinationResults(q, items);
}

function selectSearchDestination(place) {
  saveRecent(place);
  searchInput.blur();
  previewRouteTo(place.lat, place.lon, place.name, place.subtitle || '');
}

// ---------- Search Along Route Flow ----------
function openSearchAlongRoute(initialQuery = '', category = null) {
  if (!nav.route) return;
  returnStateFromAlong = uxState === 'preview' ? 'preview' : 'navigating';
  setLayersOpen(false);
  setStepsOpen(false);
  setDrawerOpen(false);
  setUxState('along-route');

  alongInput.value = initialQuery;
  btnAlongClear.classList.toggle('hidden', !initialQuery);

  if (initialQuery || category) {
    runAlongRouteSearch(initialQuery || category, category);
  } else {
    // Default to Coffee along route so user immediately sees useful pit-stops with 1 tap!
    runAlongRouteSearch('coffee', 'coffee');
  }
}

let alongDebounce = null;
let alongSearchSeq = 0;
let alongSearchAbort = null;
async function runAlongRouteSearch(query, category = null) {
  const q = (query || '').trim();
  if (alongSearchAbort) {
    alongSearchAbort.abort();
    alongSearchAbort = null;
  }
  const reqId = ++alongSearchSeq;
  activeAlongCat = category;
  document.querySelectorAll('.along-cat-pill').forEach((b) => {
    b.classList.toggle('active', Boolean(category) && b.dataset.cat === category);
  });

  if (!q) {
    alongResultsList.innerHTML = '';
    routeRenderer.clearCandidatePins();
    return;
  }

  alongStatus.textContent = `Finding ${category || q} along your route...`;
  alongStatus.classList.remove('hidden');
  alongResultsList.innerHTML = '';

  const controller = new AbortController();
  alongSearchAbort = controller;
  const candidates = await nav.searchAlongRoute(q, category, { signal: controller.signal });
  if (reqId !== alongSearchSeq || controller.signal.aborted) return;
  alongSearchAbort = null;

  alongStatus.classList.toggle('hidden', candidates.length > 0);
  if (!candidates.length) {
    alongStatus.textContent = `No "${q}" found along your route`;
    routeRenderer.clearCandidatePins();
    return;
  }

  routeRenderer.setCandidatePins(candidates);
  for (const c of candidates) {
    const card = document.createElement('div');
    card.className = 'along-card';
    const cat = c.category || 'stop';
    card.innerHTML = `
      <div class="place-badge ${cat}">${CAT_ICONS[cat] || CAT_ICONS.stop}</div>
      <div class="along-card-info">
        <div class="along-card-name"></div>
        <div class="along-card-meta">
          <span class="detour-pill"></span>
          <span class="along-sub"></span>
        </div>
      </div>
      <button class="btn-add-stop">+ Add</button>
    `;
    card.querySelector('.along-card-name').textContent = c.name;
    card.querySelector('.detour-pill').textContent = `+${c.detourMins} min`;
    card.querySelector('.along-sub').textContent = `${formatDistance(c.aheadMeters)} ahead`;
    card.querySelector('.btn-add-stop').addEventListener('click', () => addStopToRoute(c));
    alongResultsList.appendChild(card);
  }
}

// ---------- Event Listeners ----------
exploreSearchTrigger.addEventListener('click', (e) => {
  if (e.target.closest('#btn-locate')) return;
  openSearchSheet();
});
exploreSearchTrigger.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openSearchSheet();
  }
});

document.querySelectorAll('.cat-chip, .search-cat-tile').forEach((btn) => {
  btn.addEventListener('click', () => {
    openSearchSheet(btn.dataset.query, btn.dataset.cat);
  });
});

btnSearchBack.addEventListener('click', () => {
  searchInput.blur();
  setUxState('explore');
});

btnSearchClear.addEventListener('click', () => {
  searchInput.value = '';
  btnSearchClear.classList.add('hidden');
  searchIdleBody.classList.remove('hidden');
  searchResultsBody.classList.add('hidden');
  searchInput.focus();
});

btnClearRecents.addEventListener('click', () => {
  localStorage.removeItem(RECENTS_KEY);
  populateSearchIdle();
});

searchInput.addEventListener('input', () => {
  const q = searchInput.value;
  btnSearchClear.classList.toggle('hidden', !q);
  clearTimeout(searchDebounce);
  if (!q.trim()) {
    if (destSearchAbort) {
      destSearchAbort.abort();
      destSearchAbort = null;
    }
    searchIdleBody.classList.remove('hidden');
    searchResultsBody.classList.add('hidden');
    return;
  }
  searchDebounce = setTimeout(() => runDestinationSearch(q), 340);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const first = searchResultsList.querySelector('.place-row');
    if (first) first.click();
    else if (searchInput.value.trim()) runDestinationSearch(searchInput.value);
  } else if (e.key === 'Escape') {
    searchInput.blur();
    setUxState('explore');
  }
});

// Car-screen keyboard handoff (tapping inputs or explicit callout buttons on VirtualDisplay)
searchInput.addEventListener('click', () => {
  if (hostCapabilities.carProjection && !hostCapabilities.drivingRestricted) {
    requestPhoneKeyboard('destination', searchInput.value);
  }
});
alongInput.addEventListener('click', () => {
  if (hostCapabilities.carProjection && !hostCapabilities.drivingRestricted) {
    requestPhoneKeyboard('along-route', alongInput.value);
  }
});
btnCarOpenPhoneKbd?.addEventListener('click', () => {
  requestPhoneKeyboard('destination', searchInput.value);
});
btnAlongOpenPhoneKbd?.addEventListener('click', () => {
  requestPhoneKeyboard('along-route', alongInput.value);
});
btnSearchVoice?.addEventListener('click', () => triggerCarVoiceSearch());
btnCarVoiceSearch?.addEventListener('click', () => triggerCarVoiceSearch());
btnAlongVoiceSearch?.addEventListener('click', () => triggerCarVoiceSearch());

// Route Preview buttons
btnPreviewBack.addEventListener('click', () => cancelNavigation(true));
btnCancelPreview.addEventListener('click', () => cancelNavigation(true));
btnStartNav.addEventListener('click', startActiveNavigation);
btnPreviewAddStop.addEventListener('click', () => openSearchAlongRoute());
btnPreviewStopIcon.addEventListener('click', () => openSearchAlongRoute());

// Active Navigation buttons
btnTurnCard.addEventListener('click', () => setStepsOpen(!stepsOpen));
btnStepsClose.addEventListener('click', () => setStepsOpen(false));
btnTripExpand.addEventListener('click', () => setDrawerOpen(!drawerOpen));
btnEndNav.addEventListener('click', () => cancelNavigation(false));
btnDrawerEnd.addEventListener('click', () => cancelNavigation(false));
btnDrawerSteps.addEventListener('click', () => {
  setDrawerOpen(false);
  setStepsOpen(true);
});
btnDrawerOverview.addEventListener('click', () => {
  setDrawerOpen(false);
  toggleOverview();
});
btnDrawerCustomSearch.addEventListener('click', () => {
  openSearchAlongRoute();
  setTimeout(() => alongInput.focus(), 50);
});
document.querySelectorAll('.drawer-stop-btn[data-cat]').forEach((btn) => {
  btn.addEventListener('click', () => openSearchAlongRoute(btn.dataset.query, btn.dataset.cat));
});

// Search Along Route controls
btnAlongRoute.addEventListener('click', () => {
  if (uxState === 'along-route') setUxState(returnStateFromAlong);
  else openSearchAlongRoute();
});
btnAlongClose.addEventListener('click', () => setUxState(returnStateFromAlong));
btnAlongClear.addEventListener('click', () => {
  alongInput.value = '';
  btnAlongClear.classList.add('hidden');
  alongResultsList.innerHTML = '';
  routeRenderer.clearCandidatePins();
  alongInput.focus();
});
alongInput.addEventListener('input', () => {
  const q = alongInput.value;
  btnAlongClear.classList.toggle('hidden', !q);
  clearTimeout(alongDebounce);
  alongDebounce = setTimeout(() => runAlongRouteSearch(q, null), 280);
});
alongInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setUxState(returnStateFromAlong);
});
document.querySelectorAll('.along-cat-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    alongInput.value = '';
    btnAlongClear.classList.add('hidden');
    runAlongRouteSearch(btn.dataset.query, btn.dataset.cat);
  });
});

// Right rail & unified Layers Popover
function toggleOverview() {
  routeOverviewActive = !routeOverviewActive;
  btnOverview.classList.toggle('active', routeOverviewActive);
  userYawOffset = 0;
  userPitchOffset = 0;
  updateRecenterVisibility();
}
btnOverview.addEventListener('click', toggleOverview);

function syncVoiceButtonState() {
  voiceIconOff.classList.toggle('hidden', nav.voiceEnabled);
  voiceIconOn.classList.toggle('hidden', !nav.voiceEnabled);
  btnVoice.classList.toggle('active', nav.voiceEnabled);
  btnVoice.classList.toggle('muted', !nav.voiceEnabled);
}
syncVoiceButtonState();

btnVoice.addEventListener('click', () => {
  nav.voiceEnabled = !nav.voiceEnabled;
  if (!nav.voiceEnabled) {
    try { window.AndroidNavSpeech?.stop?.(); } catch {}
    try { window.speechSynthesis?.cancel?.(); } catch {}
  }
  syncVoiceButtonState();
  showToast(nav.voiceEnabled ? 'Voice guidance on' : 'Voice muted', 1500);
});

btnLayers.addEventListener('click', (e) => {
  e.stopPropagation();
  setLayersOpen(!layersOpen);
});
btnLayersClose.addEventListener('click', () => setLayersOpen(false));
optMapStandard.addEventListener('click', () => setSatelliteMode(false));
optMapSatellite.addEventListener('click', () => setSatelliteMode(true));

document.querySelectorAll('[data-theme-opt]').forEach((b) => {
  b.addEventListener('click', () => setTheme(b.dataset.themeOpt));
});
document.querySelectorAll('[data-cam-opt]').forEach((b) => {
  b.addEventListener('click', () => setCameraModeById(b.dataset.camOpt));
});
document.querySelectorAll('[data-mode]').forEach((b) => {
  b.addEventListener('click', () => setDriveMode(b.dataset.mode));
});
document.querySelectorAll('[data-avatar-opt]').forEach((b) => {
  b.addEventListener('click', () => setAvatar(b.dataset.avatarOpt));
});
btnSimSpeed.addEventListener('click', () => {
  simSpeedIdx = (simSpeedIdx + 1) % SIM_SPEEDS.length;
  nav.simSpeedMult = SIM_SPEEDS[simSpeedIdx];
  btnSimSpeed.textContent = `${nav.simSpeedMult}×`;
});

document.querySelectorAll('.city-pill').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const val = btn.dataset.city;
    setLayersOpen(false);
    if (val === 'gps') {
      await useMyCurrentLocation(false);
      return;
    }
    const preset = PRESET_CITIES[val];
    if (preset) {
      await teleportTo(preset.lat, preset.lon, preset.label, false);
      showToast(`Jumped to ${preset.label}`, 1800);
    }
  });
});

btnLocate.addEventListener('click', (e) => {
  e.stopPropagation();
  useMyCurrentLocation(false);
});
btnGpsFab.addEventListener('click', () => useMyCurrentLocation(false));
btnZoomIn.addEventListener('click', () => zoomByFactor(0.64));
btnZoomOut.addEventListener('click', () => zoomByFactor(1.56));

btnRecenter.addEventListener('click', () => {
  resetPanAndOrbit(true);
  if (routeOverviewActive && uxState !== 'preview') {
    routeOverviewActive = false;
    btnOverview.classList.remove('active');
  }
  updateRecenterVisibility();
});

// Close Layers popover on outside click
document.addEventListener('click', (e) => {
  if (layersOpen && !e.target.closest('#layers-popover') && !e.target.closest('#btn-layers')) {
    setLayersOpen(false);
  }
});

// ---------- Keyboard Driving & Shortcuts ----------
window.addEventListener('keydown', (e) => {
  if (document.activeElement === searchInput || document.activeElement === alongInput) return;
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
    const next = CAMERA_MODES[(cameraModeIdx + 1) % CAMERA_MODES.length].id;
    setCameraModeById(next);
  } else if (k === 't') {
    setTheme(activeThemeKey === 'day' ? 'night' : 'day');
  } else if (k === 'm') {
    setSatelliteMode(!satelliteEnabled);
  } else if (k === 'o' && nav.route) {
    toggleOverview();
  } else if (k === 'v') {
    setAvatar(avatarMode === 'puck' ? 'car' : 'puck');
  } else if (e.key === '+' || e.key === '=') {
    zoomByFactor(0.68);
  } else if (e.key === '-' || e.key === '_') {
    zoomByFactor(1.48);
  } else if (e.key === '0') {
    resetPanAndOrbit(true);
    updateRecenterVisibility();
  } else if (e.key === 'Escape') {
    if (layersOpen) setLayersOpen(false);
    else if (uxState === 'along-route') setUxState(returnStateFromAlong);
    else if (uxState === 'search') setUxState('explore');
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

// ---------- Apple / Google Maps Touch & Mouse Gestures (Pan, Pinch-Zoom, Rotate, Tilt, Double-Tap) ----------
let isDragging = false;
let dragMode = 'pan'; // 'pan' (1-finger / left-drag) | 'orbit' (right-drag / shift-drag)
let lastPtrX = 0;
let lastPtrY = 0;
let lastMoveTs = 0;
const activePointers = new Map();
let lastPinchDist = null;
let lastPinchAngle = null;
let lastPinchMid = null;

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function screenToGroundXZ(clientX, clientY) {
  const ndc = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(groundPlane, hit)) return null;
  // Guard against shallow horizon rays projecting kilometers off-screen
  if (Math.hypot(hit.x - camLook.x, hit.z - camLook.z) > Math.max(2500, camPos.y * 14)) return null;
  return hit;
}

function clampPanOffsets() {
  const r = Math.hypot(panOffsetX, panOffsetZ);
  if (r > MAX_PAN_METERS) {
    const s = MAX_PAN_METERS / r;
    panOffsetX *= s;
    panOffsetZ *= s;
    panVelX = 0;
    panVelZ = 0;
  }
}

function panByScreenDelta(prevX, prevY, currX, currY, dtSec) {
  const g0 = screenToGroundXZ(prevX, prevY);
  const g1 = screenToGroundXZ(currX, currY);
  let dX = 0;
  let dZ = 0;

  if (g0 && g1) {
    dX = g0.x - g1.x;
    dZ = g0.z - g1.z;
    // Cap per-event jump for oblique sky-edge drags
    const maxStep = Math.max(28, camPos.y * 0.45);
    const stepLen = Math.hypot(dX, dZ);
    if (stepLen > maxStep) {
      dX *= maxStep / stepLen;
      dZ *= maxStep / stepLen;
    }
  } else {
    // Fallback screen-aligned pan when dragging near the horizon
    const heading = nav.heading + userYawOffset;
    const rightX = Math.cos(heading);
    const rightZ = Math.sin(heading);
    const fwdX = Math.sin(heading);
    const fwdZ = -Math.cos(heading);
    const metersPerPx = Math.max(0.25, camPos.y * 0.0024);
    const sx = -(currX - prevX) * metersPerPx;
    const sy = (currY - prevY) * metersPerPx;
    dX = rightX * sx + fwdX * sy;
    dZ = rightZ * sx + fwdZ * sy;
  }

  panOffsetX += dX;
  panOffsetZ += dZ;
  clampPanOffsets();

  if (dtSec > 0.002) {
    const instVx = dX / dtSec;
    const instVz = dZ / dtSec;
    panVelX = panVelX * 0.45 + instVx * 0.55;
    panVelZ = panVelZ * 0.45 + instVz * 0.55;
  }
  updateRecenterVisibility();
}

renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const clamped = Math.max(-220, Math.min(220, e.deltaY));
    zoomByFactor(Math.exp(clamped * 0.0018));
  },
  { passive: false }
);

renderer.domElement.addEventListener('dblclick', (e) => {
  e.preventDefault();
  zoomByFactor(0.56);
});

function getPinchState() {
  const pts = Array.from(activePointers.values());
  if (pts.length < 2) return null;
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  return {
    dist: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx),
    midX: (pts[0].x + pts[1].x) * 0.5,
    midY: (pts[0].y + pts[1].y) * 0.5,
  };
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  panVelX = 0;
  panVelZ = 0;

  if (activePointers.size === 2) {
    const ps = getPinchState();
    lastPinchDist = ps.dist;
    lastPinchAngle = ps.angle;
    lastPinchMid = { x: ps.midX, y: ps.midY };
    isDragging = false;
    return;
  }
  isDragging = true;
  dragMode = e.button === 2 || e.shiftKey ? 'orbit' : 'pan';
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  lastMoveTs = performance.now();
});

window.addEventListener('pointermove', (e) => {
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (activePointers.size >= 2) {
    const ps = getPinchState();
    if (ps && lastPinchDist && ps.dist > 10) {
      zoomByFactor(lastPinchDist / ps.dist);
    }
    if (ps && lastPinchAngle !== null) {
      let dAng = ps.angle - lastPinchAngle;
      if (dAng > Math.PI) dAng -= Math.PI * 2;
      if (dAng < -Math.PI) dAng += Math.PI * 2;
      if (Math.abs(dAng) < 0.45) {
        userYawOffset -= dAng;
      }
    }
    if (ps && lastPinchMid) {
      panByScreenDelta(lastPinchMid.x, lastPinchMid.y, ps.midX, ps.midY, 0);
    }
    if (ps) {
      lastPinchDist = ps.dist;
      lastPinchAngle = ps.angle;
      lastPinchMid = { x: ps.midX, y: ps.midY };
    }
    updateRecenterVisibility();
    return;
  }
  if (!isDragging) return;
  const now = performance.now();
  const dtSec = Math.max(0.008, (now - lastMoveTs) / 1000);
  lastMoveTs = now;

  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;

  if (dragMode === 'orbit') {
    userYawOffset -= dx * 0.0055;
    userPitchOffset = Math.max(-0.25, Math.min(0.85, userPitchOffset + dy * 0.0045));
    updateRecenterVisibility();
  } else {
    panByScreenDelta(lastPtrX, lastPtrY, e.clientX, e.clientY, dtSec);
  }

  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});

function handlePointerEnd(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) {
    lastPinchDist = null;
    lastPinchAngle = null;
    lastPinchMid = null;
  }
  if (!isDragging) return;
  isDragging = false;

  // Discard flick velocity if pointer paused before release
  if (performance.now() - lastMoveTs > 90) {
    panVelX = 0;
    panVelZ = 0;
  }
}

window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);

// ---------- Apple / Google Maps 3D Camera (Vehicle-Locked Polar Rig + Pan + Zoom + Route Overview) ----------
const camPos = new THREE.Vector3(0, 38, 44);
const camLook = new THREE.Vector3(0, 0, -45);
let camHeading = 0;
let camSpeedRatio = 0;
let camRigHeight = 96;
let camRigBack = 65;
let camRigLookAhead = 14;
let camRigLookY = 0;
let camWasOverview = false;
let camTransBlend = 0;
const camTransPos = new THREE.Vector3();
const camTransLook = new THREE.Vector3();

function startCameraTransition() {
  camTransPos.copy(camPos);
  camTransLook.copy(camLook);
  camTransBlend = 1.0;
}

function updateCamera(dt, snap = false) {
  // Apply smooth coasting inertia after a pan flick
  if (!isDragging && activePointers.size === 0) {
    if (Math.hypot(panVelX, panVelZ) > 0.5) {
      panOffsetX += panVelX * dt;
      panOffsetZ += panVelZ * dt;
      clampPanOffsets();
      const decay = Math.pow(0.04, dt);
      panVelX *= decay;
      panVelZ *= decay;
      updateRecenterVisibility();
    } else {
      panVelX = 0;
      panVelZ = 0;
    }
  }

  const isPanned = Math.hypot(panOffsetX, panOffsetZ) > 4;

  // Only gently auto-align yaw/pitch while driving if the user has NOT panned away to inspect the map
  if (!isDragging && !isPanned && Math.abs(nav.speedMps) > 1.0 && !routeOverviewActive) {
    userYawOffset *= Math.pow(0.22, dt);
    userPitchOffset *= Math.pow(0.22, dt);
    if (Math.abs(userYawOffset) < 0.02 && Math.abs(userPitchOffset) < 0.02) {
      updateRecenterVisibility();
    }
  }

  userZoomScale = snap
    ? targetZoomScale
    : userZoomScale + (targetZoomScale - userZoomScale) * (1 - Math.exp(-9.5 * dt));
  const zScale = userZoomScale;

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  let targetFov = 48;

  if (routeOverviewActive && nav.route && nav.route.points.length >= 2) {
    // Exact trigonometric FOV framing (plus user pan & zoom overrides!)
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of nav.route.points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const cx = (minX + maxX) * 0.5 + panOffsetX;
    const cz = (minZ + maxZ) * 0.5 + panOffsetZ;
    const spanX = Math.max(180, maxX - minX);
    const spanZ = Math.max(220, maxZ - minZ);
    const halfTanV = Math.tan((46 * Math.PI) / 360);
    const altZ = (spanZ * 1.72) / (2 * halfTanV);
    const altX = (spanX * 1.48) / (2 * halfTanV * Math.max(0.45, camera.aspect));
    const alt = Math.min(4800, Math.max(120, Math.max(260, altZ, altX) * zScale));
    const back = alt * (0.24 + userPitchOffset * 0.25);
    desiredPos.set(cx + Math.sin(userYawOffset) * back, alt, cz + Math.cos(userYawOffset) * back + spanZ * 0.14);
    desiredLook.set(cx, 0, cz + spanZ * 0.12);
    targetFov = 46;
    camWasOverview = true;

    const overviewAlpha = snap ? 1 : isDragging || activePointers.size >= 2 ? 0.6 : 1 - Math.exp(-7.5 * dt);
    camPos.lerp(desiredPos, overviewAlpha);
    camLook.lerp(desiredLook, snap ? 1 : isDragging || activePointers.size >= 2 ? 0.65 : 1 - Math.exp(-8.5 * dt));
  } else {
    if (camWasOverview) {
      camWasOverview = false;
      if (!snap) startCameraTransition();
    }

    const mode = CAMERA_MODES[cameraModeIdx].id;
    const targetHeading = nav.heading + userYawOffset;
    const rawSpeedRatio = Math.min(1, Math.abs(nav.speedMps) / 28);
    // Heavily smooth speed-reactive camera lift/FOV so GPS speed jitter never pumps the arrow back and forth
    camSpeedRatio = snap
      ? rawSpeedRatio
      : camSpeedRatio + (rawSpeedRatio - camSpeedRatio) * (1 - Math.exp(-0.85 * dt));
    const isIdleExplore = !nav.route && (uxState === 'explore' || uxState === 'search');

    let targetHeight;
    let targetBack;
    let targetLookAhead;
    let targetLookY = 0;

    if (isIdleExplore && mode === 'chase') {
      // Apple/Google Maps Explore mode: seamlessly scales from close street view (22m) to metro overview (2.4km)
      targetHeight = Math.min(3600, (96 + userPitchOffset * 55) * zScale);
      const pitchRatio = Math.max(0.22, 0.68 - Math.min(0.46, Math.log2(Math.max(1, zScale)) * 0.14));
      targetBack = targetHeight * pitchRatio;
      targetLookAhead = zScale > 2.5 ? 0 : 14 * Math.min(1.4, zScale);
      targetLookY = 0;
      targetFov = 46;
    } else if (mode === 'chase') {
      // Active driving 3D follow with wide zoom-out support (lifts cleanly from 12m close-up to 2.2km regional view)
      targetHeight = Math.min(3400, (30 + camSpeedRatio * 6 + userPitchOffset * 34) * Math.pow(zScale, 1.15));
      const pitchRatio = Math.max(0.28, 1.18 - Math.min(0.88, Math.log2(Math.max(1, zScale)) * 0.28));
      targetBack = targetHeight * pitchRatio;
      targetLookAhead = isPanned ? 0 : (29 + camSpeedRatio * 10) * Math.min(2.0, 0.58 + 0.42 * Math.min(zScale, 2.5));
      targetLookY = zScale > 3 ? 0 : 2.0;
      targetFov = 47 + camSpeedRatio * 3.5;
    } else if (mode === 'drone') {
      targetHeight = Math.min(4400, 175 * zScale);
      targetBack = Math.min(targetHeight * 0.12, 60);
      targetLookAhead = 0;
      targetLookY = 0;
      targetFov = 48;
    } else {
      targetHeight = Math.min(2800, (10.2 + userPitchOffset * 16) * Math.pow(zScale, 1.25));
      targetBack = Math.min(targetHeight * 1.75, 18.5 * Math.pow(zScale, 1.15));
      targetLookAhead = isPanned ? 0 : 30 * Math.min(2.0, 0.6 + 0.4 * Math.min(zScale, 2.2));
      targetLookY = zScale > 3 ? 0 : 2;
      targetFov = 55;
    }

    const gestureActive = isDragging || activePointers.size >= 2;
    const rigAlpha = snap ? 1 : gestureActive ? 0.65 : 1 - Math.exp(-8.0 * dt);
    const hdgAlpha = snap ? 1 : gestureActive ? 0.65 : 1 - Math.exp(-6.5 * dt);

    camHeading = snap ? targetHeading : lerpAngle(camHeading, targetHeading, hdgAlpha);
    camRigHeight += (targetHeight - camRigHeight) * rigAlpha;
    camRigBack += (targetBack - camRigBack) * rigAlpha;
    camRigLookAhead += (targetLookAhead - camRigLookAhead) * rigAlpha;
    camRigLookY += (targetLookY - camRigLookY) * rigAlpha;

    // Rigidly anchor camera translation 1:1 to vehicle (nav.x, nav.z) + user pan so the arrow
    // stays pixel-locked on screen with zero translational rubber-banding at any speed.
    const anchorX = nav.x + panOffsetX;
    const anchorZ = nav.z + panOffsetZ;
    const fwdX = Math.sin(camHeading);
    const fwdZ = -Math.cos(camHeading);

    desiredPos.set(anchorX - fwdX * camRigBack, camRigHeight, anchorZ - fwdZ * camRigBack);
    desiredLook.set(anchorX + fwdX * camRigLookAhead, camRigLookY, anchorZ + fwdZ * camRigLookAhead);

    if (snap) {
      camTransBlend = 0;
      camPos.copy(desiredPos);
      camLook.copy(desiredLook);
    } else if (camTransBlend > 0.005) {
      camTransBlend *= Math.exp(-7.5 * dt);
      if (camTransBlend <= 0.005) camTransBlend = 0;
      camPos.copy(desiredPos).lerp(camTransPos, camTransBlend);
      camLook.copy(desiredLook).lerp(camTransLook, camTransBlend);
    } else {
      camPos.copy(desiredPos);
      camLook.copy(desiredLook);
    }
  }

  // Dynamically expand fog with camera altitude so zoomed-out city/metro vistas stay sharp & readable
  const fogScale = Math.max(1.0, camPos.y / 88);
  scene.fog.near = activeTheme.fogNear * fogScale;
  scene.fog.far = activeTheme.fogFar * Math.max(fogScale, camPos.y / 65);
  world.setFogRange(scene.fog.near, scene.fog.far);

  camera.position.copy(camPos);
  camera.lookAt(camLook);

  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * (snap ? 1 : 1 - Math.exp(-4.5 * dt));
    camera.updateProjectionMatrix();
  }
}

// ---------- Android WebView Integration Bridge ----------
window.NavBridge = {
  setGps(rawFix) {
    const fix = normalizeAndroidGpsFix(rawFix);
    if (!fix) return;
    latestAndroidGpsFix = fix;

    // Automatically track live car/phone GPS unless the user explicitly chose Auto-Drive or Manual
    if (!hasExplicitDriveMode && nav.driveMode !== 'gps') {
      setDriveMode('gps', { explicit: false });
      return;
    }

    // Respect explicit Auto-Drive and Manual modes
    if (nav.driveMode !== 'gps') return;

    const snap = !hasAppliedInitialAndroidGps;
    hasAppliedInitialAndroidGps = true;
    applyLiveGpsFix(fix, { snapCamera: snap });
  },
  recenterGps() {
    hasExplicitDriveMode = false;
    resetPanAndOrbit(true);
    if (latestAndroidGpsFix) {
      hasAppliedInitialAndroidGps = true;
      setDriveMode('gps', { explicit: false });
      applyLiveGpsFix(latestAndroidGpsFix, { snapCamera: true });
      firstCameraSnap = true;
      showToast('Centered on live GPS', 2000);
      return true;
    }
    return useMyCurrentLocation(false);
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
    return previewRouteTo(lat, lon, label || 'Destination', '', { autoStart: true });
  },
  cancelNavigation() {
    cancelNavigation(true);
  },
  setCamera(modeName) {
    setCameraModeById(modeName);
  },
  setPaused(paused) {
    window.__setPaused?.(Boolean(paused));
  },
  setSafeInsets(top = 0, right = 0, bottom = 0, left = 0) {
    const t = Math.max(0, Math.round(Number(top) || 0));
    const r = Math.max(0, Math.round(Number(right) || 0));
    const b = Math.max(0, Math.round(Number(bottom) || 0));
    const l = Math.max(0, Math.round(Number(left) || 0));
    hudInsets.top = t;
    hudInsets.right = r;
    hudInsets.bottom = b;
    hudInsets.left = l;
    const root = document.documentElement;
    root.style.setProperty('--hud-inset-top', `${t}px`);
    root.style.setProperty('--hud-inset-right', `${r}px`);
    root.style.setProperty('--hud-inset-bottom', `${b}px`);
    root.style.setProperty('--hud-inset-left', `${l}px`);
    syncCieloSafeViewport();
    applyCameraViewOffset(0, false);
  },
  setGlassRegions(regions = []) {
    syncCieloGlassBackdrop(Array.isArray(regions) ? regions : []);
  },
  setHostCapabilities(caps = {}) {
    hostCapabilities.carProjection = Boolean(caps && caps.carProjection);
    hostCapabilities.drivingRestricted = Boolean(caps && caps.drivingRestricted);
    if (hostCapabilities.drivingRestricted) {
      phoneKeyboardLaunchedMode = null;
    }
    syncCarKeyboardCallouts();
  },
  async setSearchQuery(mode = 'destination', query = '', submit = false) {
    const q = String(query || '');
    if (mode === 'along-route' && nav.route) {
      if (uxState !== 'along-route') {
        openSearchAlongRoute(q);
      } else {
        alongInput.value = q;
        btnAlongClear.classList.toggle('hidden', !q);
        clearTimeout(alongDebounce);
        if (submit) {
          runAlongRouteSearch(q);
        } else {
          alongDebounce = setTimeout(() => runAlongRouteSearch(q), 320);
        }
      }
      return true;
    }
    if (submit && q.trim()) {
      phoneKeyboardLaunchedMode = null;
      syncCarKeyboardCallouts();
      return window.NavBridge.search(q, true);
    }
    if (uxState !== 'search') {
      setLayersOpen(false);
      setUxState('search');
      populateSearchIdle();
    }
    searchInput.value = q;
    btnSearchClear.classList.toggle('hidden', !q);
    clearTimeout(searchDebounce);
    if (!q.trim()) {
      if (destSearchAbort) {
        destSearchAbort.abort();
        destSearchAbort = null;
      }
      searchIdleBody.classList.remove('hidden');
      searchResultsBody.classList.add('hidden');
      return true;
    }
    searchDebounce = setTimeout(() => runDestinationSearch(q), 320);
    return true;
  },
  async search(query, autoPreview = false) {
    const q = String(query || '').trim();
    if (!q) return false;
    const intent = parseSearchQuery(q, null);
    if (autoPreview) {
      const items = await nav.searchPlaces(q, intent.categorySpec?.id || null);
      if (items.length === 0) {
        openSearchSheet(q, intent.categorySpec?.id || null, []);
        return true;
      }
      // For broad category queries ("coffee shops", "gas stations"), show nearby sorted options
      // unless the driver explicitly asked for the "nearest" / "closest" one.
      if (intent.isCategoryQuery && !intent.explicitNearest && items.length > 1) {
        openSearchSheet(q, intent.categorySpec?.id || null, items);
        return true;
      }
      selectSearchDestination(items[0]);
      return true;
    }
    openSearchSheet(q, intent.categorySpec?.id || null);
    return true;
  },
  handleBack() {
    if (layersOpen) {
      setLayersOpen(false);
      return true;
    }
    if (stepsOpen) {
      setStepsOpen(false);
      return true;
    }
    if (drawerOpen) {
      setDrawerOpen(false);
      return true;
    }
    if (uxState === 'along-route') {
      routeRenderer.clearCandidatePins();
      setUxState(returnStateFromAlong);
      return true;
    }
    if (uxState === 'search') {
      setUxState(nav.route ? (nav.isNavigating ? 'navigating' : 'preview') : 'explore');
      return true;
    }
    if (uxState === 'preview') {
      cancelNavigation(true);
      return true;
    }
    return false;
  },
};

const hudInsets = { top: 0, right: 0, bottom: 0, left: 0 };
let currentViewOffsetX = 0;
let currentViewOffsetY = 0;
let glassBackdropEl = null;
const glassLensMap = new Map();

function syncCieloGlassBackdrop(regions) {
  if (!glassBackdropEl) {
    glassBackdropEl = document.createElement('div');
    glassBackdropEl.id = 'cielo-glass-backdrop';
    glassBackdropEl.className = 'cielo-glass-backdrop';
    glassBackdropEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glassBackdropEl);
  }
  const activeIds = new Set();
  for (const reg of regions) {
    if (!reg || !reg.id) continue;
    const w = Math.max(0, Math.round(Number(reg.w) || 0));
    const h = Math.max(0, Math.round(Number(reg.h) || 0));
    if (w < 8 || h < 8) continue;
    const id = String(reg.id);
    activeIds.add(id);
    let el = glassLensMap.get(id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'cielo-glass-lens';
      el.dataset.glassId = id;
      glassBackdropEl.appendChild(el);
      glassLensMap.set(id, el);
    }
    const x = Math.max(0, Math.round(Number(reg.x) || 0));
    const y = Math.max(0, Math.round(Number(reg.y) || 0));
    const r = Math.max(0, Math.round(Number(reg.r) || 0));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.borderRadius = `${r}px`;
  }
  for (const [id, el] of glassLensMap.entries()) {
    if (!activeIds.has(id)) {
      el.remove();
      glassLensMap.delete(id);
    }
  }
}

function syncCieloSafeViewport() {
  const w = window.innerWidth || 0;
  const h = window.innerHeight || 0;
  const usableW = Math.max(0, w - hudInsets.left - hudInsets.right);
  const usableH = Math.max(0, h - hudInsets.top - hudInsets.bottom);
  const cieloActive = hudInsets.top > 0 || hudInsets.right > 0 || hudInsets.bottom > 0 || hudInsets.left > 0;
  document.body.dataset.cieloMode = cieloActive ? 'true' : 'false';
  document.body.dataset.cieloCorridor = usableW < 470 ? 'narrow' : 'wide';
  document.body.dataset.cieloPill = usableW >= 780 ? 'single' : 'stacked';
  document.body.dataset.cieloHeight = usableH <= 560 ? 'short' : 'tall';
  // Google Maps AA & Apple Maps CarPlay anchor nav/preview cards top-left to preserve 100%
  // vertical visibility over the center driving corridor; only center Explore search when full-width.
  document.body.dataset.cieloTopAlign = cieloActive && hudInsets.right < 220 ? 'center' : 'start';
  // Hide Drive3D HUD chrome whenever the unobstructed inset box has too little room to house
  // top + bottom navigation controls cleanly (e.g., full-height portrait app overlay).
  document.body.dataset.cieloHudHidden = cieloActive && (usableW < 220 || usableH < 260) ? 'true' : 'false';
}

function applyCameraViewOffset(dt, snap) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= 0 || h <= 0) return;

  // Optically re-center the 3D vehicle & route inside the unobstructed driving lane between
  // the left-anchored nav/preview column (~300px) and the slim right map action rail (~58px),
  // matching Google Maps Android Auto and Apple Maps CarPlay widescreen framing.
  const maxX = w * 0.36;
  const maxY = h * 0.32;
  const usableW = Math.max(0, w - hudInsets.left - hudInsets.right);
  const cieloWide = document.body.dataset.cieloMode === 'true' && usableW >= 540;
  let leftHudOpticalBias = 0;
  let rightRailOpticalBias = 0;
  if (cieloWide) {
    rightRailOpticalBias = 34;
    if (uxState === 'navigating' || uxState === 'along-route' || uxState === 'preview') {
      leftHudOpticalBias = Math.min(usableW * 0.28, 178);
    } else if (uxState === 'search') {
      leftHudOpticalBias = Math.min(usableW * 0.30, 196);
    }
  }
  const effectiveLeft = hudInsets.left + leftHudOpticalBias;
  const effectiveRight = hudInsets.right + rightRailOpticalBias;
  // On short ultrawide car displays (e.g., Palisade 443-540dp tall), lift the chase-camera
  // vehicle projection slightly above the bottom bezel so the full navigation puck + halo
  // sit comfortably in the lower third with maximum forward horizon visibility.
  const shortNavPuckLift =
    cieloWide &&
    document.body.dataset.cieloHeight === 'short' &&
    (uxState === 'navigating' || uxState === 'along-route') &&
    !routeOverviewActive
      ? 24
      : 0;
  const targetX = Math.max(-maxX, Math.min(maxX, (effectiveRight - effectiveLeft) * 0.5));
  const targetY = Math.max(-maxY, Math.min(maxY, (hudInsets.bottom + shortNavPuckLift - hudInsets.top) * 0.5));

  const alpha = snap ? 1 : Math.min(1, dt * 7.5);
  currentViewOffsetX += (targetX - currentViewOffsetX) * alpha;
  currentViewOffsetY += (targetY - currentViewOffsetY) * alpha;

  if (
    Math.abs(currentViewOffsetX) < 0.35 &&
    Math.abs(currentViewOffsetY) < 0.35 &&
    targetX === 0 &&
    targetY === 0
  ) {
    if (camera.view && camera.view.enabled) {
      camera.clearViewOffset();
    }
    currentViewOffsetX = 0;
    currentViewOffsetY = 0;
  } else {
    camera.setViewOffset(w, h, currentViewOffsetX, currentViewOffsetY, w, h);
  }
}

function syncViewportSize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= 0 || h <= 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  syncCieloSafeViewport();
  applyCameraViewOffset(0, true);
  renderer.setSize(w, h);
}

window.addEventListener('resize', syncViewportSize);

// ---------- Render Loop ----------
let lastTime = performance.now();
let fpsFrames = 0;
let fpsAccum = 0;
let firstCameraSnap = true;
let snapshotFrames = 0;
let renderPaused = false;

window.__setPaused = (paused) => {
  renderPaused = Boolean(paused);
  if (!renderPaused) {
    syncViewportSize();
    lastTime = performance.now();
    requestAnimationFrame(animate);
  }
};

function scheduleNextFrame(renderDurationMs) {
  const minTiles = snapshotMode === 'interchange' ? 1 : 2;
  if (snapshotMode && world.isCenterTileLoaded() && world._countLoadedTiles() >= minTiles && ++snapshotFrames >= 4) {
    renderPaused = true;
    window.__snapshotReady = true;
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

let rerouteInFlight = false;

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
  if (hud.needsReroute && !rerouteInFlight && activeDest && nav.driveMode === 'gps' && nav.isNavigating) {
    rerouteInFlight = true;
    showToast('Rerouting…', 1800);
    previewRouteTo(activeDest.lat, activeDest.lon, activeDest.name, activeDest.subtitle, {
      autoStart: true,
      keepStops: true,
    }).finally(() => {
      rerouteInFlight = false;
    });
  }

  vehicle.update(nav.x, nav.z, nav.heading, nav.speedMps, nav.steer, nav.braking, dt);
  updateCamera(dt, firstCameraSnap);
  applyCameraViewOffset(dt, firstCameraSnap);
  firstCameraSnap = false;
  routeRenderer.update(elapsedSec, nav.routeProgressDist, camPos.y);

  const focusX = nav.x + panOffsetX;
  const focusZ = nav.z + panOffsetZ;
  const focusLL = projection.xzToLatLon(focusX, focusZ);
  const camAlt = camPos.y;

  skyDome.position.set(camPos.x, 0, camPos.z);
  world.update(elapsedSec);

  sunLight.position.set(focusX + activeTheme.sunPos[0], activeTheme.sunPos[1], focusZ + activeTheme.sunPos[2]);
  sunLight.target.position.set(focusX, 0, focusZ);

  // Dynamically tighten frustum near/far with camera altitude for 14x–60x higher depth-buffer precision
  const desiredNear = Math.max(3.0, Math.min(80, camAlt * 0.08));
  const desiredFar = Math.max(4500, camAlt * 18 + 3000);
  if (
    Math.abs(camera.near - desiredNear) / camera.near > 0.06 ||
    Math.abs(camera.far - desiredFar) / camera.far > 0.06
  ) {
    camera.near = desiredNear;
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }

  world.updateAround(focusLL.lat, focusLL.lon, focusX, focusZ, camAlt, camPos.x, camPos.z);
  satellite.updateAround(focusLL.lat, focusLL.lon, camAlt);

  renderer.render(scene, camera);
  labelOverlay.render(camera, world.getStreetLabels(), focusX, focusZ, activeTheme, nav.route, camAlt);

  // Speedometer & MUTCD Speed Limit Sign: cleanly shown during active driving or whenever moving
  const mph = Math.round(hud.speedMps * 2.23694);
  speedValue.textContent = String(mph);
  const showSpeed = uxState === 'navigating' || uxState === 'along-route' || mph > 0;
  speedCircle.classList.toggle('hidden', !showSpeed);
  const speedLimitMph = hud.speedLimitMph || (showSpeed ? 25 : 0);
  const showLimit = showSpeed && speedLimitMph > 0;
  if (speedLimitSign) {
    speedLimitSign.classList.toggle('hidden', !showLimit);
    if (showLimit && speedLimitValue) {
      speedLimitValue.textContent = String(speedLimitMph);
    }
  }
  speedCircle.classList.toggle('overspeed', showLimit && mph > speedLimitMph + 5);

  // Update Active Navigation Turn Card, Progress Bar, Lane Guidance & Arrival Bar readouts
  if (hud.hasRoute && hud.isNavigating) {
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
    const isImminentTurn = !hud.arrived && Number.isFinite(hud.distToTurn) && hud.distToTurn > 0 && hud.distToTurn <= 120;
    btnTurnCard.classList.toggle('imminent', isImminentTurn);
    btnTurnCard.classList.toggle('arrived', Boolean(hud.arrived));

    if (turnProgressFill) {
      const pct = hud.arrived ? 100 : Math.round(Math.max(8, Math.min(100, (hud.stepProgress ?? 0.12) * 100)));
      turnProgressFill.style.width = `${pct}%`;
    }

    if (hud.thenType && !hud.arrived) {
      thenPill.classList.remove('hidden');
      thenIcon.innerHTML = maneuverSvg(hud.thenType, hud.thenModifier, 16);
    } else {
      thenPill.classList.add('hidden');
    }

    if (lanePill) {
      if (hud.lanes && hud.lanes.length >= 2 && !hud.arrived) {
        const laneKey = hud.lanes.map((l) => `${l.dir}:${l.active ? 1 : 0}`).join('|');
        if (lanePill.dataset.laneKey !== laneKey) {
          lanePill.dataset.laneKey = laneKey;
          lanePill.innerHTML = hud.lanes
            .map(
              (l) =>
                `<span class="lane-item${l.active ? ' active' : ''}" aria-hidden="true">${laneArrowSvg(l.dir, 20)}</span>`
            )
            .join('');
        }
        lanePill.classList.remove('hidden');
      } else {
        lanePill.classList.add('hidden');
      }
    }

    etaValue.textContent = hud.arrived ? 'Arrived' : formatDuration(hud.remainingSec);
    remDistValue.textContent = hud.arrived ? hud.destLabel : formatDistance(hud.remainingDist);
    arrivalClock.textContent = hud.arrived ? 'Done' : formatArrivalClock(hud.remainingSec);
    btnEndNav.textContent = hud.arrived ? 'Done' : 'End';
    btnEndNav.classList.toggle('arrived', Boolean(hud.arrived));
  }

  const renderMs = performance.now() - frameStart;
  scheduleNextFrame(renderMs);
}

// ---------- Boot Sequence ----------
async function boot() {
  setTheme(activeThemeKey);
  setCameraModeById(CAMERA_MODES[cameraModeIdx].id);

  const startPreset =
    snapshotMode === 'waterfront'
      ? PRESET_CITIES.sfWaterfront
      : snapshotMode === 'bay'
        ? PRESET_CITIES.sfBay
        : snapshotMode === 'interchange'
          ? PRESET_CITIES.seattleInterchange
          : PRESET_CITIES.sf;

  if (!snapshotMode && latestAndroidGpsFix) {
    const fix = latestAndroidGpsFix;
    const label = `GPS · ${fix.lat.toFixed(4)}, ${fix.lon.toFixed(4)}`;
    await teleportTo(fix.lat, fix.lon, label, true, { explicit: false });
    if (fix.heading !== null && Number.isFinite(fix.heading)) nav.heading = fix.heading;
    setDriveMode('gps', { explicit: false });
  } else {
    await teleportTo(startPreset.lat, startPreset.lon, startPreset.label, false, { explicit: false });
  }
  if (snapshotMode === 'sat') {
    setSatelliteMode(true, true);
  }
  requestAnimationFrame(animate);

  // Deterministic UX snapshot presets for visual & interactive auditing
  if (snapshotMode) {
    if (snapshotMode === 'ux-explore') {
      setUxState('explore');
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-panzoom') {
      setUxState('explore');
      targetZoomScale = 9.0;
      userZoomScale = 9.0;
      panOffsetX = 340;
      panOffsetZ = -260;
      updateRecenterVisibility();
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-search') {
      openSearchSheet();
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-preview') {
      await previewRouteTo(startPreset.destLat, startPreset.destLon, startPreset.destName, 'Telegraph Hill, San Francisco', {
        autoStart: false,
      });
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-along') {
      await previewRouteTo(startPreset.destLat, startPreset.destLon, startPreset.destName, '', { autoStart: true });
      openSearchAlongRoute('coffee', 'coffee');
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-layers') {
      setUxState('explore');
      setLayersOpen(true);
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-steps') {
      await previewRouteTo(startPreset.destLat, startPreset.destLon, startPreset.destName, '', { autoStart: true });
      setStepsOpen(true);
      firstCameraSnap = true;
      return;
    }
    if (snapshotMode === 'ux-drawer') {
      await previewRouteTo(startPreset.destLat, startPreset.destLon, startPreset.destName, '', { autoStart: true });
      setDrawerOpen(true);
      firstCameraSnap = true;
      return;
    }
    // Standard visual snapshots (day, night, interchange, etc.): active navigation view
    await previewRouteTo(startPreset.destLat, startPreset.destLon, startPreset.destName, '', { autoStart: true });
    firstCameraSnap = true;
    return;
  }

  // Normal live boot: if Android bridge already sent GPS, lock on immediately; otherwise try browser geolocation
  if (latestAndroidGpsFix) {
    await useMyCurrentLocation(true);
  } else {
    let alreadyGranted = false;
    try {
      if (navigator.permissions?.query) {
        const st = await navigator.permissions.query({ name: 'geolocation' });
        alreadyGranted = st.state === 'granted';
      }
    } catch {
      alreadyGranted = false;
    }
    if (alreadyGranted && !latestAndroidGpsFix) {
      await useMyCurrentLocation(true);
    }
  }
  setUxState('explore');
  firstCameraSnap = true;
  // Notify Android WebView host that window.NavBridge is fully ready to receive theme, safe insets, and GPS.
  try {
    window.AndroidNavHost?.onBridgeReady?.();
  } catch {
    // Standalone browser outside Android WebView
  }
}

boot();
