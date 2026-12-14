import * as THREE from 'three';

/**
 * Modern Google Maps 3D Navigation Themes (Iteration 2 — sRGB color-accurate shaders):
 *  - day (default): Warm Google Maps #e8ecef land, pure white roads with crisp casings,
 *    Google amber highways (#fdd663), soft sage parks (#c8e6cf), coastal blue water (#9ecdf7),
 *    and crisp architectural light-gray 3D buildings with subtle roof/corner edges.
 *  - night: Balanced Google Maps Dark Navigation (#1b212b land, readable #3c4656 roads,
 *    warm muted gold highways, rich #283242 buildings with clean #4a5a73 edges).
 */
export const THEMES = {
  day: {
    id: 'day',
    label: 'Day',
    skyTop: 0xb7d6f5,
    skyHorizon: 0xeaf1f8,
    fogColor: 0xe6edf4,
    fogNear: 310,
    fogFar: 960,
    groundColor: 0xe8ecef,
    waterColor: 0x99caf5,
    waterShore: 0xb4daf9,
    parkColor: 0xc5e6cd,
    treeCanopy: 0x6cb580,
    treeCanopyTop: 0x9cd8ab,
    treeTrunk: 0x8f7968,
    roadLocal: 0xffffff,
    roadLocalCasing: 0xc9cfd7,
    roadMajor: 0xffffff,
    roadMajorCasing: 0xbec5cf,
    roadHighway: 0xfdd663,
    roadHighwayCasing: 0xe3a726,
    laneLine: 0xd9dde3,
    laneLineHighway: 0xfff2bf,
    buildingBase: 0xc9d1dc,
    buildingTop: 0xebeff4,
    buildingRoof: 0xf8fafc,
    buildingEdge: 0xb0bac7,
    ambientColor: 0xffffff,
    ambientIntensity: 0.78,
    hemiSky: 0xffffff,
    hemiGround: 0xc4ccd6,
    hemiIntensity: 0.62,
    sunColor: 0xfffdf5,
    sunIntensity: 0.95,
    sunPos: [200, 260, 140],
    routeFill: 0x4285f4,
    routeCasing: 0x1967d2,
    routeChevron: 0xffffff,
    pinColor: 0xea4335,
    pinInner: 0xb31412,
    labelBg: 'rgba(255, 255, 255, 0.94)',
    labelBorder: 'rgba(60, 64, 67, 0.18)',
    labelText: '#3c4043',
    labelHighwayBg: '#fef7e0',
    labelHighwayBorder: '#f29900',
    labelHighwayText: '#b06000',
    isDark: false,
  },
  night: {
    id: 'night',
    label: 'Dark',
    skyTop: 0x151c28,
    skyHorizon: 0x222c3c,
    fogColor: 0x202938,
    fogNear: 280,
    fogFar: 920,
    groundColor: 0x1e2530,
    waterColor: 0x163352,
    waterShore: 0x1f456e,
    parkColor: 0x1d3b30,
    treeCanopy: 0x265441,
    treeCanopyTop: 0x3b7a60,
    treeTrunk: 0x4d433d,
    roadLocal: 0x374152,
    roadLocalCasing: 0x262e3b,
    roadMajor: 0x455166,
    roadMajorCasing: 0x2a3342,
    roadHighway: 0x997329,
    roadHighwayCasing: 0x614716,
    laneLine: 0x5f6e87,
    laneLineHighway: 0xd9ae4c,
    buildingBase: 0x273140,
    buildingTop: 0x39465c,
    buildingRoof: 0x415068,
    buildingEdge: 0x556782,
    ambientColor: 0xe0ebfa,
    ambientIntensity: 0.78,
    hemiSky: 0x8ea8cf,
    hemiGround: 0x1a2230,
    hemiIntensity: 0.65,
    sunColor: 0xcfe0ff,
    sunIntensity: 0.85,
    sunPos: [-160, 280, 160],
    routeFill: 0x5ea1ff,
    routeCasing: 0x1a56b0,
    routeChevron: 0xffffff,
    pinColor: 0xf25c54,
    pinInner: 0xa61c17,
    labelBg: 'rgba(32, 39, 51, 0.94)',
    labelBorder: 'rgba(232, 234, 237, 0.22)',
    labelText: '#e8eaed',
    labelHighwayBg: 'rgba(72, 54, 18, 0.94)',
    labelHighwayBorder: 'rgba(242, 184, 75, 0.55)',
    labelHighwayText: '#fde293',
    isDark: true,
  },
};

/**
 * Clean Google Maps atmospheric sky dome (with proper sRGB colorspace encoding).
 */
export function createSkyDome(theme) {
  const geo = new THREE.SphereGeometry(1600, 32, 18);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(theme.skyTop) },
      uHorizonColor: { value: new THREE.Color(theme.skyHorizon) },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        float t = smoothstep(0.0, 0.42, h);
        vec3 col = mix(uHorizonColor, uTopColor, t);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return mesh;
}

/**
 * Crisp opaque Google Maps 3D architectural building wall material:
 * - Zero self-bleed transparency artifacts (opaque depth-clean geometry)
 * - Soft vertical Ambient Occlusion from street base to sunlit roofline
 * - Subtle directional face contrast + faint architectural floor divisions
 * - Proper #include <colorspace_fragment> so Daylight & Dark tones match exact Google Maps hex colors
 */
export function createBuildingMaterial(theme) {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uBaseColor: { value: new THREE.Color(theme.buildingBase) },
      uTopColor: { value: new THREE.Color(theme.buildingTop) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      attribute float aHeightRatio;
      attribute float aTint;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vHeightRatio = aHeightRatio;
        vTint = aTint;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uTopColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;

      void main() {
        // Soft vertical AO gradient from base street contact shadow to sunlit roofline
        float ao = smoothstep(0.0, 0.85, vHeightRatio);
        vec3 baseCol = mix(uBaseColor, uTopColor, ao);

        // Subtle per-building warm/cool architectural tint (+/- 4.5%)
        baseCol *= (0.955 + vTint * 0.09);

        // Crisp architectural directional shading so East/South/West/North walls separate clearly
        float ndl = dot(normalize(vNormal), normalize(uSunDir));
        float light = 0.74 + 0.34 * (ndl * 0.5 + 0.5);

        // Very subtle floor bands every ~3.8m
        float floorLine = smoothstep(0.90, 0.98, fract(vWorldPos.y / 3.8));
        vec3 col = baseCol * light * (1.0 - floorLine * 0.045);

        // Distance horizon fade matching scene fog
        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Sunlit architectural building roof material matching building wall fog and sRGB color space.
 * Keeps roofs cleanly brighter than vertical walls—the signature cue of modern Google Maps 3D.
 */
export function createRoofMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRoofColor: { value: new THREE.Color(theme.buildingRoof) },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uRoofColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        vec3 col = mix(uRoofColor, uFogColor, fogF);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Smooth organic Google Maps 3D botanical tree canopy material.
 * Softly blends shaded underside foliage into a sunlit crown highlight with sRGB accuracy.
 */
export function createTreeCanopyMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(theme.treeCanopy) },
      uTopColor: { value: new THREE.Color(theme.treeCanopyTop) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * normal);
        #endif
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uTopColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        vec3 n = normalize(vNormal);
        float upGrad = smoothstep(-0.65, 0.85, n.y);
        float sun = dot(n, normalize(uSunDir)) * 0.5 + 0.5;
        vec3 col = mix(uBaseColor, uTopColor, clamp(upGrad * 0.72 + sun * 0.35, 0.0, 1.0));

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Calm Google Maps cartographic water shader (with proper sRGB colorspace encoding).
 */
export function createWaterMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWaterColor: { value: new THREE.Color(theme.waterColor) },
      uShoreColor: { value: new THREE.Color(theme.waterShore) },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uWaterColor;
      uniform vec3 uShoreColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz * 0.035;
        float ripple = sin(p.x * 1.4 + uTime * 0.65) * cos(p.y * 1.2 - uTime * 0.5);
        vec3 col = mix(uWaterColor, uShoreColor, 0.24 + 0.12 * ripple);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}
