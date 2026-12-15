import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalProjection, shortestAngleDiff } from '../src/geo.js';
import { GpsDeadReckoner } from '../src/gpsFuser.js';
import { NavEngine } from '../src/navEngine.js';

test('straight-line 1 Hz GPS dead-reckons smoothly at 60 fps with zero stop-start lag', () => {
  const fuser = new GpsDeadReckoner();
  const speed = 25; // 25 m/s (~56 mph) heading North (-Z)
  let mono = 1000;
  let wall = 1_700_000_000_000;

  fuser.ingestFix({ x: 0, z: 0, heading: 0, speedMps: speed, accuracy: 5, timestampMs: wall }, mono, wall);

  const dt = 1 / 60;
  const frameDisplacements = [];
  let maxErr = 0;

  // Simulate 5 seconds of 1 Hz GPS fixes with 60 fps rendering
  for (let sec = 0; sec < 5; sec++) {
    for (let f = 0; f < 60; f++) {
      const prevZ = fuser.visZ;
      mono += dt * 1000;
      wall += dt * 1000;
      const state = fuser.step(dt, mono);
      frameDisplacements.push(prevZ - state.z); // Northward distance moved this frame
      const trueZ = -speed * ((mono - 1000) / 1000);
      maxErr = Math.max(maxErr, Math.abs(state.z - trueZ));
    }
    const elapsedSec = (mono - 1000) / 1000;
    fuser.ingestFix(
      { x: 0, z: -speed * elapsedSec, heading: 0, speedMps: speed, accuracy: 5, timestampMs: wall },
      mono,
      wall
    );
  }

  const expectedPerFrame = speed * dt;
  const minDisp = Math.min(...frameDisplacements);
  const maxDisp = Math.max(...frameDisplacements);

  // Every single 60 fps frame should move smoothly near 25/60 = 0.417 m (never pausing to 0 or lunging)
  assert.ok(minDisp > expectedPerFrame * 0.95, `Expected continuous motion, got minDisp=${minDisp}`);
  assert.ok(maxDisp < expectedPerFrame * 1.05, `Expected no lunges, got maxDisp=${maxDisp}`);
  assert.ok(maxErr < 0.25, `Expected near-zero steady-state lag, got maxErr=${maxErr}`);
});

test('timestamp latency compensation projects fix forward to current wall time', () => {
  const fuser = new GpsDeadReckoner();
  const speed = 20; // 20 m/s East (+X)
  const wallNow = 1_700_000_010_000;
  const fixTs = wallNow - 350; // 350 ms receiver + WebView pipeline latency

  fuser.ingestFix(
    { x: 100, z: 0, heading: Math.PI / 2, speedMps: speed, accuracy: 6, timestampMs: fixTs },
    5000,
    wallNow
  );

  // 20 m/s * 0.35 s = 7.0 m forward projection along +X
  assert.ok(Math.abs(fuser.visX - 107.0) < 0.05, `Expected x≈107.0, got ${fuser.visX}`);
  assert.ok(Math.abs(fuser.visZ) < 0.05);
});

test('freezes heading and suppresses jitter while stationary at a red light', () => {
  const fuser = new GpsDeadReckoner();
  let mono = 1000;
  let wall = 1_700_000_000_000;

  // Approach intersection heading East (PI/2) at 12 m/s
  fuser.ingestFix({ x: 0, z: 0, heading: Math.PI / 2, speedMps: 12, accuracy: 5, timestampMs: wall }, mono, wall);
  for (let f = 0; f < 60; f++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono);
  }
  // Come to a stop at x = 10
  fuser.ingestFix({ x: 10, z: 0, heading: Math.PI / 2, speedMps: 0.2, accuracy: 6, timestampMs: wall }, mono, wall);
  for (let f = 0; f < 60; f++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono);
  }
  fuser.ingestFix({ x: 10.2, z: 0.1, heading: Math.PI / 2, speedMps: 0.1, accuracy: 6, timestampMs: wall }, mono, wall);
  for (let f = 0; f < 30; f++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono);
  }

  const lockedHeading = fuser.visHeading;
  const lockedX = fuser.visX;
  const lockedZ = fuser.visZ;

  // Feed 6 noisy GPS fixes with wild compass bearings and 1.4m jitter at < 0.5 m/s
  const wildBearings = [0.1, 2.8, -1.9, 3.0, -0.5, 2.1];
  for (let i = 0; i < wildBearings.length; i++) {
    mono += 1000;
    wall += 1000;
    fuser.ingestFix(
      {
        x: 10.2 + Math.cos(i) * 1.4,
        z: 0.1 + Math.sin(i) * 1.4,
        heading: wildBearings[i],
        speedMps: 0.3,
        accuracy: 8,
        timestampMs: wall,
      },
      mono,
      wall
    );
    const state = fuser.step(0.05, mono);
    assert.ok(state.stationary, 'Vehicle should remain stationary');
    assert.ok(
      Math.abs(shortestAngleDiff(lockedHeading, state.heading)) < 0.02,
      `Heading spun while stopped: ${state.heading} vs ${lockedHeading}`
    );
    assert.ok(Math.hypot(state.x - lockedX, state.z - lockedZ) < 1.0, 'Position drifted while stopped');
  }
});

test('estimates yaw rate across curved fixes to smoothly turn between 1 Hz updates', () => {
  const fuser = new GpsDeadReckoner();
  let mono = 1000;
  let wall = 1_700_000_000_000;
  const speed = 15;
  const turnRate = 0.25; // gentle right curve (~14 deg/s)

  // Feed 3 curved 1 Hz fixes turning clockwise
  let h = 0;
  let x = 0;
  let z = 0;
  fuser.ingestFix({ x, z, heading: h, speedMps: speed, accuracy: 5, timestampMs: wall }, mono, wall);

  for (let sec = 0; sec < 2; sec++) {
    for (let f = 0; f < 60; f++) {
      mono += 1000 / 60;
      wall += 1000 / 60;
      fuser.step(1 / 60, mono);
    }
    const midH = h + turnRate * 0.5;
    x += Math.sin(midH) * speed;
    z -= Math.cos(midH) * speed;
    h += turnRate;
    fuser.ingestFix({ x, z, heading: h, speedMps: speed, accuracy: 5, timestampMs: wall }, mono, wall);
  }

  // Heading right after fix 3 should now carry positive clockwise yaw rate and keep turning over the next 0.5s
  const headingBefore = fuser.visHeading;
  assert.ok(fuser.yawRate > 0.1, `Expected positive yawRate on right turn, got ${fuser.yawRate}`);
  for (let f = 0; f < 30; f++) {
    mono += 1000 / 60;
    fuser.step(1 / 60, mono);
  }
  assert.ok(shortestAngleDiff(headingBefore, fuser.visHeading) > 0.04, 'Expected smooth curved heading continuation');
});

test('accuracy weighting dampens noisy urban-canyon bounces and rejects extreme degraded outliers', () => {
  const fuser = new GpsDeadReckoner();
  let mono = 1000;
  let wall = 1_700_000_000_000;

  // Driving North (-Z) at 15 m/s with tight 5m accuracy
  fuser.ingestFix({ x: 0, z: 0, heading: 0, speedMps: 15, accuracy: 5, timestampMs: wall }, mono, wall);
  for (let f = 0; f < 60; f++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono);
  }
  fuser.ingestFix({ x: 0, z: -15, heading: 0, speedMps: 15, accuracy: 5, timestampMs: wall }, mono, wall);

  // Advance 1s to (0, -30)
  for (let f = 0; f < 60; f++) {
    mono += 1000 / 60;
    wall += 1000 / 60;
    fuser.step(1 / 60, mono);
  }

  // Case 1: Extreme degraded multipath spike (+120m sideways, accuracy 70m) -> rejected outright
  const spikeRes = fuser.ingestFix(
    { x: 120, z: -30, heading: 0, speedMps: 15, accuracy: 70, timestampMs: wall },
    mono,
    wall
  );
  assert.equal(spikeRes.accepted, false);
  assert.equal(spikeRes.outlier, true);
  assert.ok(Math.abs(fuser.estX) < 1.0);

  // Case 2: Moderate noisy fix (+15m sideways, accuracy 45m) -> damped heavily rather than snapping
  const noisyRes = fuser.ingestFix(
    { x: 15, z: -30, heading: 0, speedMps: 15, accuracy: 45, timestampMs: wall },
    mono,
    wall
  );
  assert.equal(noisyRes.accepted, true);
  assert.ok(fuser.estX < 5.0, `Expected damped lateral correction < 5m, got ${fuser.estX}`);
});

test('GPS dropout coasts smoothly to a stop after dead-reckoning window instead of drifting forever', () => {
  const fuser = new GpsDeadReckoner();
  let mono = 1000;
  let wall = 1_700_000_000_000;

  fuser.ingestFix({ x: 0, z: 0, heading: 0, speedMps: 20, accuracy: 5, timestampMs: wall }, mono, wall);

  const dt = 0.05;
  let speedAt1s = 0;
  let speedAt3s = 0;
  let speedAt5s = 0;

  for (let i = 1; i <= 100; i++) {
    mono += dt * 1000;
    const state = fuser.step(dt, mono);
    if (i === 20) speedAt1s = state.speedMps; // 1.0s without fix
    if (i === 60) speedAt3s = state.speedMps; // 3.0s without fix
    if (i === 100) speedAt5s = state.speedMps; // 5.0s without fix
  }

  assert.ok(Math.abs(speedAt1s - 20) < 0.2, `Expected full DR speed at 1s, got ${speedAt1s}`);
  assert.ok(speedAt3s > 5 && speedAt3s < 18, `Expected smooth coasting at 3s, got ${speedAt3s}`);
  assert.equal(speedAt5s, 0, `Expected full stop by 5s dropout, got ${speedAt5s}`);
});

test('derives speed and heading cleanly when receiver omits speedMps and heading', () => {
  const fuser = new GpsDeadReckoner();
  let mono = 1000;
  let wall = 1_700_000_000_000;

  fuser.ingestFix({ x: 0, z: 0, heading: null, speedMps: null, accuracy: 8, timestampMs: wall }, mono, wall);
  mono += 1000;
  wall += 1000;
  fuser.ingestFix({ x: 15, z: 0, heading: null, speedMps: null, accuracy: 8, timestampMs: wall }, mono, wall);
  mono += 1000;
  wall += 1000;
  fuser.ingestFix({ x: 30, z: 0, heading: null, speedMps: null, accuracy: 8, timestampMs: wall }, mono, wall);

  // Heading should be East (+PI/2) and speed near 15 m/s
  assert.ok(Math.abs(shortestAngleDiff(fuser.estHeading, Math.PI / 2)) < 0.25);
  assert.ok(fuser.estSpeedMps > 12 && fuser.estSpeedMps < 16.5, `Expected derived speed ~15, got ${fuser.estSpeedMps}`);
});

test('NavEngine integrates dead reckoning and re-anchors cleanly on large jumps', () => {
  const proj = new LocalProjection(37.7897, -122.4014);
  const nav = new NavEngine(proj);
  nav.driveMode = 'gps';

  let mono = 1000;
  let wall = 1_700_000_000_000;

  // Large jump to Seattle should re-anchor and seed dead reckoning immediately
  const jumpRes = nav.ingestGpsFix(
    { lat: 47.6062, lon: -122.3321, heading: 0, speedMps: 18, accuracy: 5, timestampMs: wall },
    mono,
    wall
  );
  assert.equal(jumpRes.jumped, true);
  assert.ok(Math.abs(nav.lat - 47.6062) < 1e-4);

  // Stepping 0.5s with no new GPS fix should advance ~9m North
  for (let i = 0; i < 30; i++) {
    mono += 1000 / 60;
    nav.update(1 / 60, mono);
  }
  assert.ok(nav.z < -8.5 && nav.z > -9.5, `Expected ~9m North dead reckoning after jump, got z=${nav.z}`);
  assert.ok(nav.lat > 47.6062);
});
