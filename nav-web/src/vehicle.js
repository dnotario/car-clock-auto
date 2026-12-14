import * as THREE from 'three';

/**
 * Modern Google Maps 3D Navigation Avatar.
 * Supports two clean Google Maps avatar modes:
 *  - 'puck' (default): Iconic sculpted white circle + Google Blue 3D directional chevron + soft heading cone
 *  - 'car': Clean pearl-white minimalist modern EV sedan (Google Maps optional car icon)
 * Forward direction is -Z (compass bearing 0 = North).
 */
export class HeroVehicle {
  constructor(scene) {
    this.root = new THREE.Group();
    this.puckGroup = new THREE.Group();
    this.carGroup = new THREE.Group();
    this.carChassis = new THREE.Group();
    this.carGroup.add(this.carChassis);

    this.avatarMode = 'puck';
    this.wheels = [];

    this._buildPuck();
    this._buildModernEv();

    this.root.add(this.puckGroup);
    this.root.add(this.carGroup);
    this.carGroup.visible = false;
    this.root.position.y = 0.42;

    scene.add(this.root);
  }

  _buildPuck() {
    // Soft feathered drop shadow beneath puck
    const sc = document.createElement('canvas');
    sc.width = 128;
    sc.height = 128;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(64, 64, 18, 64, 64, 62);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
    sg.addColorStop(0.6, 'rgba(15, 23, 42, 0.14)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.8, 7.8),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.04;
    shadow.renderOrder = 8;
    this.puckGroup.add(shadow);

    // Subtle translucent Google Blue heading beam cone
    const bc = document.createElement('canvas');
    bc.width = 128;
    bc.height = 128;
    const bctx = bc.getContext('2d');
    const bg = bctx.createRadialGradient(64, 120, 6, 64, 120, 114);
    bg.addColorStop(0, 'rgba(66, 133, 244, 0.34)');
    bg.addColorStop(0.6, 'rgba(66, 133, 244, 0.10)');
    bg.addColorStop(1, 'rgba(66, 133, 244, 0)');
    bctx.fillStyle = bg;
    bctx.beginPath();
    bctx.moveTo(64, 120);
    bctx.arc(64, 120, 114, -Math.PI * 0.72, -Math.PI * 0.28);
    bctx.closePath();
    bctx.fill();
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false })
    );
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.06, -5.6);
    beam.renderOrder = 8;
    this.puckGroup.add(beam);

    // Soft translucent GPS accuracy halo ring around puck
    const haloGeo = new THREE.RingGeometry(3.15, 3.55, 40);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMesh = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    haloMesh.position.y = 0.08;
    haloMesh.renderOrder = 8;
    this.puckGroup.add(haloMesh);

    // Sculpted glossy pearl-white circular puck base with clearcoat sheen
    const baseGeo = new THREE.CylinderGeometry(2.6, 2.78, 0.44, 40);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.10,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.26;
    baseMesh.renderOrder = 9;
    this.puckGroup.add(baseMesh);

    // Subtle crisp metallic bezel ring
    const rimGeo = new THREE.RingGeometry(2.58, 2.80, 40);
    rimGeo.rotateX(-Math.PI / 2);
    const rimMesh = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
    );
    rimMesh.position.y = 0.49;
    this.puckGroup.add(rimMesh);

    // Iconic Google/Apple Blue 3D Navigation Chevron Arrowhead (pointing -Z) with clearcoat sheen
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 1.85);      // tip
    arrowShape.lineTo(1.38, -1.25);  // right wing
    arrowShape.lineTo(0, -0.58);     // center notch
    arrowShape.lineTo(-1.38, -1.25); // left wing
    arrowShape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    // Lay flat on XZ plane with +Y tip pointing toward -Z
    arrowGeo.rotateX(-Math.PI / 2);

    const arrowMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a73e8,
      emissive: 0x1a73e8,
      emissiveIntensity: 0.28,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
    arrowMesh.position.set(0, 0.48, 0.22);
    arrowMesh.renderOrder = 10;
    this.puckGroup.add(arrowMesh);
  }

  _buildModernEv() {
    // Soft ground shadow
    const sc = document.createElement('canvas');
    sc.width = 128;
    sc.height = 256;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(64, 128, 12, 64, 128, 60);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
    sg.addColorStop(0.65, 'rgba(15, 23, 42, 0.18)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 128, 256);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 6.2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.05;
    this.carGroup.add(shadow);

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.08,
      metalness: 0.5,
      clearcoat: 1.0,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });

    // Clean modern minimalist EV silhouette
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-2.15, 0.28);
    bodyShape.lineTo(-2.05, 0.62);
    bodyShape.lineTo(-1.15, 0.84);
    bodyShape.lineTo(-0.35, 1.38);
    bodyShape.lineTo(0.85, 1.38);
    bodyShape.lineTo(1.75, 0.96);
    bodyShape.lineTo(2.15, 0.82);
    bodyShape.lineTo(2.15, 0.3);
    bodyShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.76,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 3,
    });
    bodyGeo.translate(0, 0, -0.88);
    bodyGeo.rotateY(-Math.PI / 2);
    this.carChassis.add(new THREE.Mesh(bodyGeo, paintMat));

    // Panoramic dark glass canopy
    const glassShape = new THREE.Shape();
    glassShape.moveTo(-1.02, 0.84);
    glassShape.lineTo(-0.3, 1.39);
    glassShape.lineTo(0.82, 1.39);
    glassShape.lineTo(1.56, 0.98);
    glassShape.closePath();
    const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
      depth: 1.46,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    glassGeo.translate(0, 0, -0.73);
    glassGeo.rotateY(-Math.PI / 2);
    this.carChassis.add(new THREE.Mesh(glassGeo, glassMat));

    // Clean subtle LED lights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const hx of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), headMat);
      hl.position.set(hx, 0.62, -2.22);
      this.carChassis.add(hl);
    }
    this.tailMat = new THREE.MeshBasicMaterial({ color: 0xea4335 });
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 0.08), this.tailMat);
    tail.position.set(0, 0.78, 2.24);
    this.carChassis.add(tail);

    // 4 clean wheels
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const positions = [
      [-0.95, 0.36, -1.25],
      [0.95, 0.36, -1.25],
      [-0.95, 0.36, 1.25],
      [0.95, 0.36, 1.25],
    ];
    for (const [wx, wy, wz] of positions) {
      const w = new THREE.Mesh(wheelGeo, trimMat);
      w.position.set(wx, wy, wz);
      this.carGroup.add(w);
      this.wheels.push(w);
    }
  }

  setAvatarMode(mode) {
    this.avatarMode = mode === 'car' ? 'car' : 'puck';
    this.puckGroup.visible = this.avatarMode === 'puck';
    this.carGroup.visible = this.avatarMode === 'car';
  }

  update(x, z, headingRad, speedMps, steer, braking, dt) {
    this.root.position.x = x;
    this.root.position.z = z;
    this.root.rotation.y = -headingRad;

    if (this.avatarMode === 'car') {
      const spin = (speedMps / 0.36) * dt;
      for (const w of this.wheels) w.rotation.x -= spin;
      const targetRoll = steer * Math.min(speedMps / 18, 1) * 0.06;
      this.carChassis.rotation.z += (targetRoll - this.carChassis.rotation.z) * Math.min(1, dt * 10);
      this.tailMat.color.setHex(braking ? 0xff4d42 : 0xd93025);
    }
  }
}
