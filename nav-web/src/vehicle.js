import * as THREE from 'three';

/**
 * Sculpted Vice City Exotic Wedge Supercar (Cheetah / Aventador inspired).
 * Forward direction is -Z (compass bearing 0 = North = -Z).
 */
export class HeroVehicle {
  constructor(scene) {
    this.root = new THREE.Group();
    this.chassis = new THREE.Group();
    this.root.add(this.chassis);

    this.frontLeftPivot = new THREE.Group();
    this.frontRightPivot = new THREE.Group();
    this.wheels = [];

    this._buildSupercar();
    scene.add(this.root);
  }

  _buildSupercar() {
    // Contact shadow + subtle neon underglow plane beneath car
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(64, 128, 12, 64, 128, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.84)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 256);
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 6.0),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.34;
    this.root.add(shadowMesh);

    // Subtle Vice City cyan-magenta underglow aura
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 128;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    const ugrad = gctx.createRadialGradient(64, 128, 10, 64, 128, 60);
    ugrad.addColorStop(0, 'rgba(0, 245, 212, 0.52)');
    ugrad.addColorStop(0.55, 'rgba(255, 77, 148, 0.25)');
    ugrad.addColorStop(1, 'rgba(255, 77, 148, 0)');
    gctx.fillStyle = ugrad;
    gctx.fillRect(0, 0, 128, 256);
    this.underglowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 6.4),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(glowCanvas),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.underglowMesh.rotation.x = -Math.PI / 2;
    this.underglowMesh.position.y = 0.35;
    this.root.add(this.underglowMesh);

    // Metallic clearcoat Vice Coral-Crimson supercar paint
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xff2957,
      roughness: 0.18,
      metalness: 0.62,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x11141c,
      roughness: 0.45,
      metalness: 0.35,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1626,
      roughness: 0.06,
      metalness: 0.85,
      clearcoat: 1.0,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.95,
    });

    // Sculpted aerodynamic wedge profile extruded sideways (X axis)
    // Shape defined in (z -> shapeX, y -> shapeY), then rotated so shapeX maps to -Z (forward)
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-2.35, 0.36); // low front splitter tip (forward = -Z after rotation)
    bodyShape.lineTo(-2.22, 0.56); // nose cone
    bodyShape.lineTo(-1.32, 0.78); // low hood line
    bodyShape.lineTo(-0.32, 1.24); // steeply raked windshield
    bodyShape.lineTo(0.68, 1.26);  // sleek roof apex
    bodyShape.lineTo(1.88, 0.94);  // fastback engine cover
    bodyShape.lineTo(2.32, 0.84);  // rear deck lip
    bodyShape.lineTo(2.36, 0.44);  // rear bumper
    bodyShape.lineTo(1.85, 0.34);  // rear diffuser line
    bodyShape.lineTo(-1.95, 0.34); // flat undertray
    bodyShape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.88,
      bevelEnabled: true,
      bevelThickness: 0.13,
      bevelSize: 0.1,
      bevelSegments: 3,
    });
    // Center extrusion along Z, then rotate +90deg around Y so shape X (-2.35..+2.36) becomes Z (-2.35..+2.36)
    extrudeGeo.translate(0, 0, -0.94);
    extrudeGeo.rotateY(-Math.PI / 2);

    const bodyMesh = new THREE.Mesh(extrudeGeo, bodyMat);
    this.chassis.add(bodyMesh);

    // Sculpted wide rear haunches / side intakes
    for (const sx of [-0.98, 0.98]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 1.15), carbonMat);
      vent.position.set(sx, 0.66, 0.42);
      this.chassis.add(vent);

      // Side skirt aero blade
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 2.55), carbonMat);
      skirt.position.set(sx * 1.05, 0.36, 0.05);
      this.chassis.add(skirt);
    }

    // Tinted teardrop cockpit canopy wrap
    const canopyShape = new THREE.Shape();
    canopyShape.moveTo(-1.12, 0.77);
    canopyShape.lineTo(-0.28, 1.25);
    canopyShape.lineTo(0.66, 1.27);
    canopyShape.lineTo(1.48, 0.98);
    canopyShape.lineTo(-1.12, 0.77);
    const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
      depth: 1.46,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    canopyGeo.translate(0, 0, -0.73);
    canopyGeo.rotateY(-Math.PI / 2);
    const canopyMesh = new THREE.Mesh(canopyGeo, glassMat);
    canopyMesh.position.y = 0.02;
    this.chassis.add(canopyMesh);

    // Rear engine bay dark glass louver panel
    const louver = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 1.05), carbonMat);
    louver.position.set(0, 1.06, 1.32);
    louver.rotation.x = 0.25;
    this.chassis.add(louver);

    // Carbon front splitter & rear diffuser
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.48), carbonMat);
    splitter.position.set(0, 0.34, -2.26);
    this.chassis.add(splitter);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.24, 0.28), carbonMat);
    diffuser.position.set(0, 0.44, 2.34);
    this.chassis.add(diffuser);

    // Quad chrome exhaust tips
    const exhaustGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10);
    exhaustGeo.rotateX(Math.PI / 2);
    for (const ex of [-0.46, -0.3, 0.3, 0.46]) {
      const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
      pipe.position.set(ex, 0.44, 2.46);
      this.chassis.add(pipe);
    }

    // Swept Carbon GT Rear Spoiler
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.06, 0.34), carbonMat);
    wing.position.set(0, 1.18, 2.22);
    wing.rotation.x = 0.08;
    this.chassis.add(wing);
    for (const sx of [-0.66, 0.66]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.2), carbonMat);
      strut.position.set(sx, 1.0, 2.18);
      this.chassis.add(strut);
    }
    for (const sx of [-1.06, 1.06]) {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.42), bodyMat);
      endplate.position.set(sx, 1.16, 2.22);
      this.chassis.add(endplate);
    }

    // HDR Blooming LED Headlight strips (toneMapped: false triggers crisp UnrealBloom!)
    const headMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xdcf5ff).multiplyScalar(2.4),
      toneMapped: false,
    });
    for (const hx of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.14), headMat);
      hl.position.set(hx, 0.58, -2.3);
      hl.rotation.y = hx < 0 ? 0.18 : -0.18;
      this.chassis.add(hl);
    }

    // HDR Blooming Full-Width Vice Crimson LED Taillight Bar
    this.tailMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xff1e42).multiplyScalar(2.2),
      toneMapped: false,
    });
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.09, 0.1), this.tailMat);
    tailBar.position.set(0, 0.76, 2.38);
    this.chassis.add(tailBar);

    // Soft additive headlight road cones (for Sunset & Night)
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 256;
    const bctx = beamCanvas.getContext('2d');
    const bgrad = bctx.createLinearGradient(0, 256, 0, 0);
    bgrad.addColorStop(0, 'rgba(215, 244, 255, 0.5)');
    bgrad.addColorStop(0.5, 'rgba(170, 225, 255, 0.16)');
    bgrad.addColorStop(1, 'rgba(170, 225, 255, 0)');
    bctx.fillStyle = bgrad;
    bctx.beginPath();
    bctx.moveTo(46, 256);
    bctx.lineTo(82, 256);
    bctx.lineTo(126, 0);
    bctx.lineTo(2, 0);
    bctx.closePath();
    bctx.fill();

    const beamMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(beamCanvas),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.headlightBeams = new THREE.Group();
    for (const bx of [-0.72, 0.72]) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 26), beamMat);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(bx, 0.42, -15.2);
      this.headlightBeams.add(beam);
    }
    this.chassis.add(this.headlightBeams);

    // Low-profile wide tires + 5-spoke metallic rims
    const tireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.36, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.88 });
    const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.38, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const spokeGeo = new THREE.BoxGeometry(0.4, 0.48, 0.06);

    const makeWheel = () => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(tireGeo, tireMat));
      g.add(new THREE.Mesh(rimGeo, carbonMat));
      for (let i = 0; i < 3; i++) {
        const sp = new THREE.Mesh(spokeGeo, chromeMat);
        sp.rotation.x = (i / 3) * Math.PI;
        g.add(sp);
      }
      this.wheels.push(g);
      return g;
    };

    this.frontLeftPivot.position.set(-1.04, 0.42, -1.36);
    this.frontLeftPivot.add(makeWheel());
    this.root.add(this.frontLeftPivot);

    this.frontRightPivot.position.set(1.04, 0.42, -1.36);
    this.frontRightPivot.add(makeWheel());
    this.root.add(this.frontRightPivot);

    const rl = makeWheel();
    rl.position.set(-1.06, 0.42, 1.42);
    this.root.add(rl);

    const rr = makeWheel();
    rr.position.set(1.06, 0.42, 1.42);
    this.root.add(rr);

    this.root.position.y = 0.26;
  }

  setHeadlights(on, underglowOn = on) {
    this.headlightBeams.visible = on;
    this.underglowMesh.visible = underglowOn;
  }

  update(x, z, headingRad, speedMps, steer, braking, dt) {
    this.root.position.x = x;
    this.root.position.z = z;
    this.root.rotation.y = -headingRad;

    const wheelSpin = (speedMps / 0.4) * dt;
    for (const w of this.wheels) {
      w.rotation.x -= wheelSpin;
    }

    const steerAngle = -steer * 0.42;
    this.frontLeftPivot.rotation.y = steerAngle;
    this.frontRightPivot.rotation.y = steerAngle;

    const targetRoll = steer * Math.min(speedMps / 18, 1) * 0.085;
    const targetPitch = braking ? 0.036 : -Math.min(speedMps / 42, 0.028);
    this.chassis.rotation.z += (targetRoll - this.chassis.rotation.z) * Math.min(1, dt * 10);
    this.chassis.rotation.x += (targetPitch - this.chassis.rotation.x) * Math.min(1, dt * 10);

    // Brighten HDR crimson lightbar dramatically on braking so UnrealBloom flares!
    if (braking) {
      this.tailMat.color.setHex(0xff2e4d).multiplyScalar(3.6);
    } else {
      this.tailMat.color.setHex(0xff1e42).multiplyScalar(2.0);
    }
  }
}
