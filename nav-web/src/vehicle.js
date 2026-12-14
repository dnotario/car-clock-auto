import * as THREE from 'three';

/**
 * Stylized low-poly GT Sports Coupe hero vehicle.
 * Forward direction is -Z (matches compass bearing 0 = North = -Z).
 */
export class HeroVehicle {
  constructor(scene) {
    this.root = new THREE.Group();
    this.chassis = new THREE.Group();
    this.root.add(this.chassis);

    this.frontLeftPivot = new THREE.Group();
    this.frontRightPivot = new THREE.Group();
    this.wheels = [];

    this._buildCar();
    scene.add(this.root);
  }

  _buildCar() {
    // Contact shadow blob beneath the car
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(64, 128, 12, 64, 128, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.32)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 5.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.36;
    this.root.add(shadowMesh);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xe63946, // Crisp GT motorsport red
      roughness: 0.24,
      metalness: 0.65,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x151a22,
      roughness: 0.65,
      metalness: 0.3,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0d1b2a,
      roughness: 0.1,
      metalness: 0.9,
    });

    // Lower sculpted body
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.62, 4.55), bodyMat);
    lowerBody.position.set(0, 0.72, 0);
    lowerBody.castShadow = true;
    this.chassis.add(lowerBody);

    // Tapered front nose / splitter
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.14, 0.45), trimMat);
    splitter.position.set(0, 0.44, -2.18);
    this.chassis.add(splitter);

    // Rear diffuser
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.2, 0.3), trimMat);
    diffuser.position.set(0, 0.46, 2.2);
    this.chassis.add(diffuser);

    // Cabin / greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, 2.25), glassMat);
    cabin.position.set(0, 1.24, 0.18);
    cabin.castShadow = true;
    this.chassis.add(cabin);

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.55), bodyMat);
    roof.position.set(0, 1.54, 0.26);
    this.chassis.add(roof);

    // Rear GT spoiler
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.34), trimMat);
    wing.position.set(0, 1.28, 2.08);
    this.chassis.add(wing);
    for (const sx of [-0.62, 0.62]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.2), trimMat);
      strut.position.set(sx, 1.12, 2.08);
      this.chassis.add(strut);
    }

    // LED Headlights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xe8f7ff });
    for (const hx of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.08), headMat);
      hl.position.set(hx, 0.78, -2.28);
      this.chassis.add(hl);
    }

    // Full-width LED taillight bar (brightens on braking)
    this.tailMat = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.08), this.tailMat);
    tailBar.position.set(0, 0.82, 2.28);
    this.chassis.add(tailBar);

    // Volumetric headlight beams (visible in night/dusk themes)
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 256;
    const bctx = beamCanvas.getContext('2d');
    const bgrad = bctx.createLinearGradient(0, 256, 0, 0);
    bgrad.addColorStop(0, 'rgba(220, 245, 255, 0.45)');
    bgrad.addColorStop(0.55, 'rgba(180, 225, 255, 0.14)');
    bgrad.addColorStop(1, 'rgba(180, 225, 255, 0.0)');
    bctx.fillStyle = bgrad;
    bctx.beginPath();
    bctx.moveTo(44, 256);
    bctx.lineTo(84, 256);
    bctx.lineTo(124, 0);
    bctx.lineTo(4, 0);
    bctx.closePath();
    bctx.fill();

    const beamTex = new THREE.CanvasTexture(beamCanvas);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.headlightBeams = new THREE.Group();
    for (const bx of [-0.72, 0.72]) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 22), beamMat);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(bx, 0.42, -13.2);
      this.headlightBeams.add(beam);
    }
    this.chassis.add(this.headlightBeams);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.34, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.9 });
    const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 });

    const makeWheel = () => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(wheelGeo, tireMat));
      g.add(new THREE.Mesh(rimGeo, rimMat));
      this.wheels.push(g);
      return g;
    };

    this.frontLeftPivot.position.set(-1.02, 0.42, -1.35);
    this.frontLeftPivot.add(makeWheel());
    this.root.add(this.frontLeftPivot);

    this.frontRightPivot.position.set(1.02, 0.42, -1.35);
    this.frontRightPivot.add(makeWheel());
    this.root.add(this.frontRightPivot);

    const rl = makeWheel();
    rl.position.set(-1.02, 0.42, 1.38);
    this.root.add(rl);

    const rr = makeWheel();
    rr.position.set(1.02, 0.42, 1.38);
    this.root.add(rr);

    // Slight lift so wheels sit cleanly above road layer (y ~ 0.25)
    this.root.position.y = 0.26;
  }

  setHeadlights(on) {
    this.headlightBeams.visible = on;
  }

  /**
   * Update vehicle transform, wheel spin, steering angle, and dynamic body roll/pitch.
   * @param {number} x - World X
   * @param {number} z - World Z
   * @param {number} headingRad - Compass heading (0 = North/-Z, +PI/2 = East/+X)
   * @param {number} speedMps - Forward speed in m/s
   * @param {number} steer - Normalized steering [-1, 1]
   * @param {boolean} braking - Brake light indicator
   * @param {number} dt - Frame delta in seconds
   */
  update(x, z, headingRad, speedMps, steer, braking, dt) {
    this.root.position.x = x;
    this.root.position.z = z;
    // Three.js rotation.y: positive rotates counter-clockwise (+X -> -Z), so compass CW heading = -headingRad
    this.root.rotation.y = -headingRad;

    const wheelSpin = (speedMps / 0.4) * dt;
    for (const w of this.wheels) {
      w.rotation.x -= wheelSpin;
    }

    const steerAngle = -steer * 0.42;
    this.frontLeftPivot.rotation.y = steerAngle;
    this.frontRightPivot.rotation.y = steerAngle;

    // Subtle arcade suspension roll when cornering + nose dive on braking
    const targetRoll = steer * Math.min(speedMps / 18, 1) * 0.08;
    const targetPitch = braking ? 0.035 : -Math.min(speedMps / 45, 0.025);
    this.chassis.rotation.z += (targetRoll - this.chassis.rotation.z) * Math.min(1, dt * 10);
    this.chassis.rotation.x += (targetPitch - this.chassis.rotation.x) * Math.min(1, dt * 10);

    this.tailMat.color.setHex(braking ? 0xff5a66 : 0xc81d2c);
  }
}
