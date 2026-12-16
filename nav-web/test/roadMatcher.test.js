import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalProjection, shortestAngleDiff } from '../src/geo.js';
import { matchPointToRoads, matchPointToRoute } from '../src/roadMatcher.js';
import { GpsDeadReckoner } from '../src/gpsFuser.js';
import { NavEngine } from '../src/navEngine.js';

function makeRoad(id, pts, opts = {}) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  return {
    id,
    pts,
    tier: opts.tier || 'major',
    cls: opts.cls || 'secondary',
    width: opts.width || 9,
    minX,
    maxX,
    minZ,
    maxZ,
  };
}

function makeRoute(coords) {
  const points = [];
  let cumDist = 0;
  for (let i = 0; i < coords.length; i++) {
    const [x, z] = coords[i];
    if (i > 0) cumDist += Math.hypot(x - points[i - 1].x, z - points[i - 1].z);
    points.push({ x, z, cumDist });
  }
  return { points, totalDist: cumDist, steps: [], stops: [] };
}

test('matchPointToRoads snaps 6m lateral GPS offset onto the road centerline and aligns heading', () => {
  const roads = [
    makeRoad('main-st', [
      { x: 0, z: 0 },
      { x: 0, z: -200 },
    ]),
  ];

  // Car is 6m east of Main St, driving North (-Z) with slight 8° heading jitter
  const m = matchPointToRoads(roads, 6.0, -80, 0.14, { speedMps: 14 });
  assert.ok(m && m.matched);
  assert.equal(m.roadId, 'main-st');
  assert.ok(Math.abs(m.x) < 0.01, `Expected x snapped to 0, got ${m.x}`);
  assert.ok(Math.abs(m.z - -80) < 0.01);
  assert.ok(Math.abs(shortestAngleDiff(m.heading, 0)) < 0.01);
});

test('matchPointToRoads ignores perpendicular cross-street at intersection while driving straight', () => {
  const roads = [
    makeRoad('north-ave', [
      { x: 0, z: 100 },
      { x: 0, z: -100 },
    ]),
    makeRoad('cross-st', [
      { x: -100, z: 0 },
      { x: 100, z: 0 },
    ]),
  ];

  // Car is 8m east of North Ave and only 2m south of Cross St, heading North at 15 m/s
  const m = matchPointToRoads(roads, 8.0, 2.0, 0, { speedMps: 15, lockedRoadId: 'north-ave' });
  assert.ok(m && m.matched);
  assert.equal(m.roadId, 'north-ave', 'Should stay locked on heading-compatible North Ave, not snap to cross street');
  assert.ok(Math.abs(m.x) < 0.01);
});

test('matchPointToRoads works bidirectionally on reverse-drawn OSM ways', () => {
  // Road vertices ordered North->South (+Z), car driving South->North (-Z)
  const roads = [
    makeRoad('reverse-way', [
      { x: 0, z: -200 },
      { x: 0, z: 0 },
    ]),
  ];
  const m = matchPointToRoads(roads, -5.0, -50, 0.05, { speedMps: 12 });
  assert.ok(m && m.matched);
  assert.ok(Math.abs(m.x) < 0.01);
  // Oriented heading must match car's Northbound direction (0 rad), NOT flipped South (PI)
  assert.ok(Math.abs(shortestAngleDiff(m.heading, 0)) < 0.01);
});

test('GpsDeadReckoner snaps free-driving car smoothly onto road centerline with zero forward lag', () => {
  const fuser = new GpsDeadReckoner();
  const roads = [
    makeRoad('arterial', [
      { x: 0, z: 50 },
      { x: 0, z: -400 },
    ]),
  ];
  const findNearestRoad = (x, z, h, opts) => matchPointToRoads(roads, x, z, h, opts);

  let mono = 1000;
  let wall = 1_700_000_000_000;
  const speed = 18;

  // Feed 1 Hz GPS fixes consistently biased 7m East of the road centerline
  fuser.ingestFix({ x: 7, z: 0, heading: 0, speedMps: speed, accuracy: 8, timestampMs: wall }, mono, wall);

  const dt = 1 / 60;
  for (let sec = 0; sec < 3; sec++) {
    for (let f = 0; f < 60; f++) {
      mono += dt * 1000;
      wall += dt * 1000;
      fuser.step(dt, mono, { findNearestRoad });
    }
    const elapsed = (mono - 1000) / 1000;
    fuser.ingestFix(
      { x: 7 + Math.sin(sec) * 1.5, z: -speed * elapsed, heading: 0, speedMps: speed, accuracy: 8, timestampMs: wall },
      mono,
      wall
    );
  }

  const finalState = fuser.step(dt, mono + dt * 1000, { findNearestRoad });
  const trueZ = -speed * ((mono + dt * 1000 - 1000) / 1000);
  assert.equal(finalState.snapMode, 'road');
  assert.ok(Math.abs(finalState.x) < 0.3, `Expected car snapped onto x=0 road, got x=${finalState.x}`);
  assert.ok(Math.abs(finalState.z - trueZ) < 0.6, `Expected zero longitudinal lag, got err=${Math.abs(finalState.z - trueZ)}`);
});

test('matchPointToRoute uses forward continuity on overlapping out-and-back routes', () => {
  // Route goes North from (0,0) -> (0,-100), loops East to (20,-100), comes back South (0,-100) -> (0,0)
  const route = makeRoute([
    [0, 0],
    [0, -100],
    [20, -100],
    [20, 0],
  ]);

  // Traveling North at (2, -50) with prevAlongDist=45 -> must match first Northbound leg (~50m), not return leg
  const m = matchPointToRoute(route, 2, -50, 0, { prevAlongDist: 45, speedMps: 15, wasOnRoute: true });
  assert.ok(m && m.matched);
  assert.ok(Math.abs(m.alongDist - 50) < 1.0, `Expected alongDist≈50, got ${m.alongDist}`);
});

test('GpsDeadReckoner snaps onto active route and triggers auto-reroute after >3.2s off-route', () => {
  const fuser = new GpsDeadReckoner();
  const route = makeRoute([
    [0, 0],
    [0, -300],
  ]);

  let mono = 1000;
  let wall = 1_700_000_000_000;

  // Start on route (with 8m lateral GPS error) -> should snap cleanly onto route
  fuser.ingestFix({ x: 8, z: -20, heading: 0, speedMps: 15, accuracy: 6, timestampMs: wall }, mono, wall);
  for (let i = 0; i < 60; i++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono, { route, isNavigating: true });
  }
  assert.equal(fuser.snapMode, 'route');
  assert.ok(Math.abs(fuser.visX) < 0.3, `Expected snapped onto route x=0, got ${fuser.visX}`);

  // Turn off-route onto a parallel road 65m East and drive for 4 seconds
  let rerouteTriggered = false;
  for (let sec = 0; sec < 4; sec++) {
    fuser.ingestFix(
      { x: 65, z: -35 - sec * 15, heading: 0, speedMps: 15, accuracy: 6, timestampMs: wall },
      mono,
      wall
    );
    for (let f = 0; f < 60; f++) {
      mono += 1000 / 60;
      wall += 1000 / 60;
      const st = fuser.step(1 / 60, mono, { route, isNavigating: true });
      if (st.needsReroute) rerouteTriggered = true;
    }
  }

  assert.equal(rerouteTriggered, true, 'Expected automatic reroute trigger after >3.2s clearly off-route');
});

test('NavEngine uses registered roadMatcher during live GPS updates', () => {
  const proj = new LocalProjection(37.7897, -122.4014);
  const nav = new NavEngine(proj);
  nav.driveMode = 'gps';

  const roads = [
    makeRoad('market-st', [
      { x: 0, z: 100 },
      { x: 0, z: -300 },
    ]),
  ];
  nav.setRoadMatcher((x, z, h, opts) => matchPointToRoads(roads, x, z, h, opts));

  let mono = 1000;
  let wall = 1_700_000_000_000;
  const offRoadLL = proj.xzToLatLon(6.5, 0);
  nav.ingestGpsFix(
    { lat: offRoadLL.lat, lon: offRoadLL.lon, heading: 0, speedMps: 14, accuracy: 6, timestampMs: wall },
    mono,
    wall
  );

  for (let i = 0; i < 60; i++) {
    mono += 1000 / 60;
    nav.update(1 / 60, mono);
  }
  assert.ok(Math.abs(nav.x) < 0.25, `Expected NavEngine snapped onto road x=0, got ${nav.x}`);
});
