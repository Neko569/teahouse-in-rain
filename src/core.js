import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ------------------------------------------------------------------ */
/*  Shared state                                                       */
/* ------------------------------------------------------------------ */

export const TAU = Math.PI * 2;
export const anim = { t: 0, dt: 0 };
export const reg = {
  tickers: [],
  neon: [],
  lanterns: [],
  holos: [],
  sway: [],
  doors: [],
  drones: [],
  cctvs: [],
  blinkers: [],
  floats: [],
  drips: [],
  scanCones: [],
};

export function onTick(fn) {
  reg.tickers.push(fn);
}

/* deterministic random ------------------------------------------------ */
export function makeRng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rng = makeRng(20261215);
export const rr = (a, b) => a + (b - a) * rng();
export const ri = (a, b) => Math.floor(rr(a, b + 1));
export const pick = (arr) => arr[Math.floor(rng() * arr.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/*  Toon ramp                                                          */
/* ------------------------------------------------------------------ */

const rampData = new Uint8Array([88, 132, 186, 232, 255]);
export const gradientMap = new THREE.DataTexture(rampData, rampData.length, 1, THREE.RedFormat);
gradientMap.minFilter = THREE.NearestFilter;
gradientMap.magFilter = THREE.NearestFilter;
gradientMap.generateMipmaps = false;
gradientMap.needsUpdate = true;

const toonCache = new Map();
/** Cel-shaded material. Plain colors are cached. */
export function toon(color, opts) {
  const hasOpts = opts && Object.keys(opts).length > 0;
  if (!hasOpts) {
    if (!toonCache.has(color)) {
      toonCache.set(color, new THREE.MeshToonMaterial({ color, gradientMap }));
    }
    return toonCache.get(color);
  }
  return new THREE.MeshToonMaterial({ color, gradientMap, ...opts });
}

/** HDR emissive-looking basic material (feeds bloom). */
export function glow(color, intensity = 1.6, opts = {}) {
  const c = new THREE.Color(color).multiplyScalar(intensity);
  return new THREE.MeshBasicMaterial({ color: c, ...opts });
}

export function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35, ...opts });
}

/* ------------------------------------------------------------------ */
/*  Geometry helpers                                                   */
/* ------------------------------------------------------------------ */

export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  if (parent) parent.add(g);
  return g;
}

function applyOpts(mesh, opts = {}) {
  if (opts.rx) mesh.rotation.x = opts.rx;
  if (opts.ry) mesh.rotation.y = opts.ry;
  if (opts.rz) mesh.rotation.z = opts.rz;
  if (opts.order) mesh.rotation.order = opts.order;
  if (opts.cast !== undefined) mesh.castShadow = opts.cast;
  if (opts.receive !== undefined) mesh.receiveShadow = opts.receive;
  if (opts.outline) mesh.userData.outline = true;
  if (opts.name) mesh.name = opts.name;
  if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
  return mesh;
}

/** Box anchored by its bottom center. */
export function boxB(parent, mat, w, h, d, x, yBottom, z, opts = {}) {
  const geo = opts.geo || new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, yBottom + h / 2, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.outline) m.userData.outline = true;
  applyOpts(m, opts);
  parent.add(m);
  return m;
}

/** Box anchored by its center. */
export function boxC(parent, mat, w, h, d, x, y, z, opts = {}) {
  const geo = opts.geo || new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.outline) m.userData.outline = true;
  applyOpts(m, opts);
  parent.add(m);
  return m;
}

/** Cylinder anchored by its bottom center. */
export function cyl(parent, mat, rTop, rBot, h, seg, x, yBottom, z, opts = {}) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, h, seg, opts.hSeg || 1, opts.open || false);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, yBottom + h / 2, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.outline) m.userData.outline = true;
  applyOpts(m, opts);
  parent.add(m);
  return m;
}

export function sphere(parent, mat, r, x, y, z, opts = {}) {
  const geo = opts.geo || new THREE.SphereGeometry(r, opts.seg || 14, opts.rings || 10);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.outline) m.userData.outline = true;
  if (opts.scale) m.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
  applyOpts(m, opts);
  parent.add(m);
  return m;
}

export function plane(parent, mat, w, h, x, y, z, opts = {}) {
  const geo = opts.geo || new THREE.PlaneGeometry(w, h, opts.segX || 1, opts.segY || 1);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? false;
  m.receiveShadow = opts.receive ?? false;
  applyOpts(m, opts);
  parent.add(m);
  return m;
}

/** Horizontal plane (lying on the ground). */
export function groundPlane(parent, mat, w, d, x, y, z, opts = {}) {
  return plane(parent, mat, w, d, x, y, z, { rx: -Math.PI / 2, ...opts });
}

/** Instanced boxes / arbitrary geometry. items: [{x,y,z,sx,sy,sz,ry,rx,rz}] (y = center). */
export function instanced(parent, geo, mat, items, opts = {}) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((it, i) => {
    dummy.position.set(it.x ?? 0, it.y ?? 0, it.z ?? 0);
    dummy.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
    dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.receive ?? true;
  mesh.frustumCulled = opts.frustumCulled ?? true;
  parent.add(mesh);
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  Outlines (merged EdgesGeometry)                                    */
/* ------------------------------------------------------------------ */

const pendingEdges = [];

export function addOutlineChild(mesh, threshold = 38) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const line = new THREE.LineSegments(edges, outlineMaterial);
  line.frustumCulled = false;
  mesh.add(line);
  return line;
}

export const outlineMaterial = new THREE.LineBasicMaterial({
  color: 0x0a1020,
  transparent: true,
  opacity: 0.78,
  depthWrite: false,
});

/** Collects outlines of every mesh flagged userData.outline and merges them into one draw call. */
export function bakeOutlines(scene, threshold = 38) {
  scene.updateMatrixWorld(true);
  const geos = [];
  scene.traverse((o) => {
    if (o.isMesh && o.userData.outline && !o.userData.noBakeOutline) {
      const eg = new THREE.EdgesGeometry(o.geometry, threshold);
      eg.applyMatrix4(o.matrixWorld);
      geos.push(eg);
    }
  });
  if (!geos.length) return null;
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  const lines = new THREE.LineSegments(merged, outlineMaterial);
  lines.frustumCulled = false;
  lines.renderOrder = 3;
  scene.add(lines);
  return lines;
}

/* ------------------------------------------------------------------ */
/*  Neon registry                                                      */
/* ------------------------------------------------------------------ */

/** Basic HDR neon material. */
export function neonMaterial(color, intensity = 2.2, opts = {}) {
  const base = new THREE.Color(color);
  const mat = new THREE.MeshBasicMaterial({ color: base.clone().multiplyScalar(intensity), ...opts });
  return mat;
}

export function registerNeon(mat, color, baseIntensity, opts = {}) {
  const entry = {
    mat,
    base: new THREE.Color(color),
    intensity: baseIntensity,
    speed: opts.speed ?? 1.3,
    phase: opts.phase ?? rr(0, TAU),
    min: opts.min ?? 0.7,
    amp: opts.amp ?? 0.3,
    flicker: opts.flicker ?? 0.06,
  };
  reg.neon.push(entry);
  return entry;
}

/** A glowing bar mesh + registry. */
export function neonBar(parent, color, w, h, d, x, y, z, opts = {}) {
  const mat = neonMaterial(color, opts.intensity ?? 2.2);
  const m = boxC(parent, mat, w, h, d, x, y, z, {
    cast: false,
    receive: false,
    rx: opts.rx,
    ry: opts.ry,
    rz: opts.rz,
    outline: false,
  });
  if (opts.breathe !== false) registerNeon(mat, color, opts.intensity ?? 2.2, opts);
  return m;
}

/* ------------------------------------------------------------------ */
/*  Hologram material                                                  */
/* ------------------------------------------------------------------ */

export function holoMaterial(map, opts = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tMap: { value: map },
      uTime: { value: 0 },
      uSeed: { value: opts.seed ?? rr(0, 100) },
      uIntensity: { value: opts.intensity ?? 1.45 },
      uOpacity: { value: opts.opacity ?? 0.95 },
      uColor: { value: new THREE.Color(opts.color ?? 0xffffff) },
      uGlitch: { value: opts.glitch ?? 1.0 },
      uScan: { value: opts.scan ?? 86.0 },
      uBase: { value: opts.base ?? 0.2 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tMap;
      uniform float uTime, uSeed, uIntensity, uOpacity, uGlitch, uScan, uBase;
      uniform vec3 uColor;
      varying vec2 vUv;
      float hash(float n) { return fract(sin(n) * 43758.5453123); }
      void main() {
        float tick = floor(uTime * 0.22 + uSeed);
        float glitch = 0.0;
        if (uGlitch > 0.01) {
          float g = hash(floor(uTime * 11.0) + uSeed * 1.7);
          glitch = step(0.935, g);
        }
        vec2 uv = vUv;
        float band = floor(uv.y * 24.0);
        uv.x += glitch * (hash(band + floor(uTime * 24.0) + uSeed) - 0.5) * 0.035 * uGlitch;
        vec4 tex = texture2D(tMap, uv);
        float scan = 0.78 + 0.22 * sin(uv.y * uScan - uTime * 5.5 + uSeed);
        float tickFlicker = 0.93 + 0.07 * hash(tick + floor(uTime * 18.0) * 0.37 + uSeed);
        float glow = uBase + tex.a * (1.0 - uBase);
        float a = (tex.a + uBase * 0.35) * scan * tickFlicker * uOpacity;
        a *= mix(1.0, 0.45, glitch);
        vec3 col = tex.rgb * uColor * uIntensity;
        col += vec3(0.25, 0.45, 1.0) * uBase * 0.5;
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  reg.holos.push(mat);
  return mat;
}

export function holoPlane(parent, map, w, h, x, y, z, opts = {}) {
  const mat = holoMaterial(map, opts);
  const m = plane(parent, mat, w, h, x, y, z, {
    rx: opts.rx,
    ry: opts.ry,
    rz: opts.rz,
    renderOrder: opts.renderOrder ?? 8,
  });
  m.userData.isHolo = true;
  return m;
}

/* ------------------------------------------------------------------ */
/*  Misc                                                               */
/* ------------------------------------------------------------------ */

export function merge(geometries) {
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((g) => g.dispose());
  return merged;
}

/** Make a solid material mesh cast/receive shadows. */
export function shadows(root, cast = true, receive = true) {
  root.traverse((o) => {
    if (o.isMesh && o.userData.noShadow !== true) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return root;
}
