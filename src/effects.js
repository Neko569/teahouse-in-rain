import * as THREE from 'three';
import { TAU, reg, makeRng } from './core.js';
import * as T from './textures.js';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ================================================================== */
/*  Textures                                                           */
/* ================================================================== */

function ringTexture() {
  return T.canvasTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    // outer soft ring
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 7;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(cx, cy, 35, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
  });
}

function dropGlowTexture() {
  return T.canvasTex(64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(235,248,255,1)');
    g.addColorStop(0.35, 'rgba(170,215,255,0.75)');
    g.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/* ================================================================== */
/*  Interior rectangles that rain must avoid                           */
/* ================================================================== */

const RECTS = [
  [-6.55, 1.15, -9.3, -5.7],   // hall
  [-9.45, -6.0, -6.05, 3.55],  // study
  [1.05, 4.2, -5.55, 3.95],    // tea shop
  [-9.5, -6.45, -9.5, -6.25],  // tower
  [-9.6, -5.0, 6.65, 9.6],     // neighbor
];
const RECT_GLSL = RECTS.map(([x0, x1, z0, z1]) => `(p.x > ${x0.toFixed(2)} && p.x < ${x1.toFixed(2)} && p.z > ${z0.toFixed(2)} && p.z < ${z1.toFixed(2)})`).join(' || ');

function quadGeo() {
  const g = new THREE.BufferGeometry();
  // quad with uv (0,0) bottom-left → (1,1) top-right, y in [0,1], x in [-0.5,0.5]
  const pos = new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]);
  const uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
  const idx = [0, 1, 2, 0, 2, 3];
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function groundQuadGeo() {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5]);
  const uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

/* ================================================================== */
/*  Rain (instanced GPU streaks)                                       */
/* ================================================================== */

function buildRain(scene, rng) {
  const COUNT = 2700;
  const H = 15.5;
  const base = quadGeo();
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  const seeds = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    seeds[i * 4] = (rng() - 0.5) * 21.6;      // x
    seeds[i * 4 + 1] = (rng() - 0.5) * 21.6;  // z
    seeds[i * 4 + 2] = rng();                  // phase
    seeds[i * 4 + 3] = 0.36 + rng() * 0.38;    // falls per second
  }
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = COUNT;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeight: { value: H },
      uLen: { value: 0.56 },
      uWidth: { value: 0.014 },
      uColor: { value: new THREE.Color(0.5, 0.68, 1.0) },
      uOpacity: { value: 0.34 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime, uHeight, uLen, uWidth;
      varying vec2 vUv;
      varying float vFade;
      void main() {
        vUv = uv;
        float fall = fract(aSeed.z - uTime * aSeed.w);
        float yy = fall * uHeight;
        float hgt = uHeight - yy;
        vec3 p = vec3(aSeed.x + hgt * 0.055, yy, aSeed.y + hgt * 0.02);
        if (abs(p.x) > 9.9 || abs(p.z) > 9.9 || ${RECT_GLSL}) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }
        vec4 mv = viewMatrix * vec4(p, 1.0);
        // billboard: quad x in [-0.5,0.5], y in [0,1]; top trails up & with wind
        mv.x += position.x * uWidth + uv.y * uLen * 0.085;
        mv.y += uv.y * uLen * (0.75 + aSeed.w * 0.45);
        gl_Position = projectionMatrix * mv;
        vFade = smoothstep(0.0, 0.6, yy) * (1.0 - smoothstep(uHeight - 2.5, uHeight, yy));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vFade;
      void main() {
        float a = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
        a *= smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        a *= vFade * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(uColor * (0.85 + 0.35 * vUv.y), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  scene.add(mesh);
  return mat;
}

/* ================================================================== */
/*  Rain splashes on the ground                                        */
/* ================================================================== */

function buildSplashes(scene, rng) {
  const COUNT = 220;
  const base = quadGeo();
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  const seeds = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    let x = 0, z = 0;
    do {
      x = (rng() - 0.5) * 19.2;
      z = (rng() - 0.5) * 19.2;
    } while (RECTS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1));
    seeds[i * 4] = x;
    seeds[i * 4 + 1] = z;
    seeds[i * 4 + 2] = rng();
    seeds[i * 4 + 3] = 0.75 + rng() * 0.9;
  }
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = COUNT;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      tRing: { value: ringTexture() },
      uColor: { value: new THREE.Color(0.55, 0.75, 1.0) },
      uOpacity: { value: 0.55 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime;
      varying vec2 vUv;
      varying float vA;
      void main() {
        vUv = uv;
        float cyc = fract(aSeed.z + uTime * aSeed.w);
        float s = mix(0.05, 0.42, sqrt(cyc));
        vec3 p = vec3(aSeed.x, 0.088, aSeed.y);
        vec3 w = p + vec3(position.x * s, 0.0, -position.z * s);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        vA = (1.0 - cyc) * smoothstep(0.0, 0.12, cyc);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tRing;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vA;
      void main() {
        float a = texture2D(tRing, vUv).a * vA * uOpacity;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  scene.add(mesh);
  return mat;
}

/* ================================================================== */
/*  Ripple pool (drip impacts + puddles + water surfaces + drains)     */
/* ================================================================== */

function buildRipplePool(scene) {
  const POOL = 72;
  const mat = new THREE.MeshBasicMaterial({
    map: ringTexture(),
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(groundQuadGeo(), mat, POOL);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const items = [];
  for (let i = 0; i < POOL; i++) {
    items.push({ life: 0, age: 0, active: false, x: 0, y: 0, z: 0, r0: 0.05, r1: 0.4, alpha: 0.6, rot: 0, stretch: 1 });
    mesh.setColorAt(i, col.setRGB(1, 1, 1));
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceColor.needsUpdate = true;
  let cursor = 0;

  function spawn(o) {
    const it = items[cursor];
    cursor = (cursor + 1) % POOL;
    it.active = true;
    it.age = 0;
    it.life = o.life ?? 1.2;
    it.x = o.x; it.y = o.y; it.z = o.z;
    it.r0 = o.r0 ?? 0.04;
    it.r1 = o.r1 ?? 0.35;
    it.alpha = o.alpha ?? 0.6;
    it.rot = o.rot ?? 0;
    it.stretch = o.stretch ?? 1;
    it.color = o.color ?? [0.62, 0.82, 1.0];
  }

  function update(dt) {
    for (let i = 0; i < POOL; i++) {
      const it = items[i];
      if (!it.active) continue;
      it.age += dt;
      if (it.age >= it.life) {
        it.active = false;
        dummy.position.set(0, -50, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const u = it.age / it.life;
      const e = 1 - Math.pow(1 - u, 2.2);
      const r = it.r0 + (it.r1 - it.r0) * e;
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rot, 0);
      dummy.scale.set(r * 2 * it.stretch, 1, r * 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const a = Math.pow(1 - u, 1.6) * it.alpha;
      col.setRGB(it.color[0] * a, it.color[1] * a, it.color[2] * a);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }
  return { spawn, update };
}

/* ================================================================== */
/*  Drip system                                                        */
/* ================================================================== */

function buildDrips(scene, camera) {
  const MAX = 90;
  const dropMat = new THREE.MeshBasicMaterial({
    map: dropGlowTexture(),
    color: new THREE.Color(0.85, 0.95, 1.0),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.InstancedMesh(geo, dropMat, MAX);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  scene.add(mesh);
  const dummy = new THREE.Object3D();
  /** emitters: { x, yTop, z, yBot, speed, phase, period, size, target?: {x,y,z,r,color}, drift } */
  const emitters = [];
  function add(e) { emitters.push(e); }
  return { mesh, emitters, dummy, MAX, add, built: false, drops: [] };
}

/* ================================================================== */
/*  Main effects assembly                                              */
/* ================================================================== */

export function buildEffects(scene, camera, ctx = {}) {
  const rng = makeRng(424242);
  const rainMat = buildRain(scene, rng);
  const splashMat = buildSplashes(scene, rng);
  const pool = buildRipplePool(scene);
  const drip = buildDrips(scene, camera);

  /* ---------------- drip emitters ---------------- */
  const cool = [0.6, 0.82, 1.0];
  const warm = [1.0, 0.72, 0.42];
  // hall front eave (edge y≈3.39, z≈-4.32)
  for (let i = 0; i < 11; i++) {
    const x = -6.2 + i * 0.68 + (rng() - 0.5) * 0.2;
    const z = -4.3 + (rng() - 0.5) * 0.1;
    drip.add({ x, yTop: 3.38, z, yBot: 0.075, speed: 5.6, period: 1.1 + rng() * 1.4, phase: rng() * 2, size: 0.075, color: cool });
  }
  // drip from eave straight into the big urn
  drip.add({ x: -4.6, yTop: 3.38, z: -4.22, yBot: 0.064 + 0.955, zBot: -3.86, speed: 4.2, period: 0.95, phase: 0.3, size: 0.085, color: cool, target: { x: -4.6, y: 0.064 + 0.962, z: -3.86, r: 0.26, color: cool } });
  // trough spout continuous drops + edge drips
  for (let i = 0; i < 2; i++) {
    drip.add({ x: -0.47 + (i ? 0.015 : -0.01), yTop: 1.07, z: -3.9 + (i ? 0.03 : -0.02), yBot: 0.064 + 0.5, speed: 2.4, period: 0.35 + i * 0.1, phase: i * 0.2, size: 0.07, color: cool, target: { x: -0.47, y: 0.064 + 0.505, z: -3.9, r: 0.3, color: cool } });
  }
  // gate eave (edge y≈2.98, z≈5.14)
  for (let i = 0; i < 7; i++) {
    const x = -3.35 + i * 0.58 + (rng() - 0.5) * 0.16;
    drip.add({ x, yTop: 2.97, z: 5.12 + (rng() - 0.5) * 0.12, yBot: 0.08, speed: 5.2, period: 1.0 + rng() * 1.5, phase: rng() * 2, size: 0.078, color: warm });
  }
  // tea shop pent awning (edge x≈5.0, y≈2.7)
  for (let i = 0; i < 8; i++) {
    const z = -1.9 + i * 0.47 + (rng() - 0.5) * 0.1;
    drip.add({ x: 4.99 + (rng() - 0.5) * 0.08, yTop: 2.69, z, yBot: 0.08, speed: 5.0, period: 0.9 + rng() * 1.3, phase: rng() * 2, size: 0.078, color: warm });
  }
  // tea shop main eave (edge x≈5.6, y≈3.2)
  for (let i = 0; i < 9; i++) {
    const z = -4.9 + i * 1.05 + (rng() - 0.5) * 0.2;
    drip.add({ x: 5.59 + (rng() - 0.5) * 0.08, yTop: 3.2, z, yBot: 0.08, speed: 5.8, period: 1.2 + rng() * 1.5, phase: rng() * 2, size: 0.08, color: warm });
  }
  // study wing eave (edge x≈-4.68, y≈3.3)
  for (let i = 0; i < 9; i++) {
    const z = -5.5 + i * 0.98 + (rng() - 0.5) * 0.2;
    drip.add({ x: -4.68 + (rng() - 0.5) * 0.08, yTop: 3.3, z, yBot: 0.08, speed: 5.6, period: 1.15 + rng() * 1.4, phase: rng() * 2, size: 0.078, color: warm });
  }
  // neighbor front eave (edge z≈5.2, y≈3.4)
  for (let i = 0; i < 6; i++) {
    const x = -9.1 + i * 0.7 + (rng() - 0.5) * 0.15;
    drip.add({ x, yTop: 3.38, z: 5.2 + (rng() - 0.5) * 0.1, yBot: 0.08, speed: 5.4, period: 1.1 + rng() * 1.4, phase: rng() * 2, size: 0.08, color: [0.68, 0.82, 1.0] });
  }
  // tower lower tier drips
  for (const [x, z] of [[-8.9, -6.0], [-7.1, -6.0], [-6.07, -7.9], [-6.07, -8.9]]) {
    drip.add({ x, yTop: 2.68, z, yBot: 0.08, speed: 4.8, period: 1.3 + rng() * 1.2, phase: rng() * 2, size: 0.074, color: cool });
  }
  drip.drops = drip.emitters.map((e, i) => ({ i, prev: ((e.phase || 0) + i * 0.37) % 1 }));
  drip.built = true;

  /* ---------------- periodic ripple sites ---------------- */
  const sites = [];
  const addSite = (x, y, z, r, period, phase, color, stretch = 1) => sites.push({ x, y, z, r, period, phase, color, stretch, next: phase });
  // puddles
  const puddles = ctx.puddles || [];
  puddles.forEach((p, i) => {
    addSite(p.x, 0.082, p.z, Math.max(p.rx, p.rz) * 0.5, 1.25 + (i % 3) * 0.25, rng() * 2, i < 4 ? [0.7, 0.86, 1.0] : [0.85, 0.85, 1.0], p.rx / Math.max(0.01, p.rz) > 1 ? 1.25 : 0.85);
  });
  // water surfaces
  addSite(-4.62, 0.064 + 0.965, -3.78, 0.3, 1.65, 0.4, [0.7, 0.88, 1.0]);
  addSite(-0.35, 0.064 + 0.495, -3.92, 0.42, 1.05, 0.2, [0.72, 0.9, 1.0], 1.5);
  addSite(0.52, 0.064 + 0.645, 0.02, 0.27, 1.8, 0.9, [0.7, 0.86, 1.0]);
  // drain channels & grates
  for (let i = 0; i < 4; i++) addSite(-4.6 + i * 1.55 + rng() * 0.4, 0.086, 3.37, 0.15, 0.9 + i * 0.17, rng() * 2, [0.55, 0.78, 1.0], 1.6);
  for (let i = 0; i < 4; i++) addSite(4.37, 0.086, -4.2 + i * 2.1 + rng() * 0.5, 0.14, 1.0 + i * 0.13, 2 + rng() * 2, [0.8, 0.76, 1.0], 0.7);
  for (let i = 0; i < 3; i++) addSite(-4.2 + i * 1.7, 0.086, 4.13, 0.15, 1.1 + i * 0.15, 1 + rng() * 2, [0.9, 0.74, 0.52], 1.7);
  // round drain cover center swirl
  addSite(7.7, 0.094, 5.5, 0.22, 1.5, 0.4, [0.6, 0.82, 1.0]);
  addSite(6.1, 0.094, 7.8, 0.2, 1.9, 1.1, [0.85, 0.78, 0.6]);
  // street lamp drip spot
  addSite(7.9, 0.092, 7.42, 0.4, 1.3, 0.6, [1.0, 0.8, 0.55]);

  /* ---------------- steam puffs ---------------- */
  const steam = [];
  scene.traverse((o) => {
    if (o.isMesh && o.userData.steam !== undefined && o.material && o.material.transparent) {
      steam.push({ obj: o, base: o.position.clone(), seed: rng() * 10, i: o.userData.steam });
    }
  });

  /* ---------------- colour helpers ---------------- */
  const tmpC = new THREE.Color();
  const tmpV = new THREE.Vector3();

  function update(t, dt) {
    /* rain & splashes */
    rainMat.uniforms.uTime.value = t;
    splashMat.uniforms.uTime.value = t;

    /* ripples & sites */
    for (const s of sites) {
      if (t >= s.next) {
        const jx = (rng() - 0.5) * s.r * 0.7, jz = (rng() - 0.5) * s.r * 0.7;
        pool.spawn({ x: s.x + jx, y: s.y, z: s.z + jz, r0: 0.03, r1: s.r * (0.65 + rng() * 0.5), life: 1.15 + rng() * 0.7, alpha: 0.55, color: s.color, stretch: s.stretch, rot: rng() * 3 });
        s.next = t + s.period * (0.65 + rng() * 0.8);
      }
    }
    // continuous trough spout ripples
    if (ctx.troughWater) {
      ctx._troughAcc = (ctx._troughAcc || 0) + dt;
      if (ctx._troughAcc > 0.33) {
        ctx._troughAcc = 0;
        pool.spawn({ x: -0.47, y: 0.064 + 0.495, z: -3.9, r0: 0.03, r1: 0.34, life: 1.0, alpha: 0.6, color: [0.7, 0.9, 1.0] });
      }
      if (ctx.troughWater.material) ctx.troughWater.material.envMapIntensity = 2.0 + Math.sin(t * 2.4) * 0.25;
    }
    // stream shimmer
    if (ctx.stream) {
      ctx.stream.material.opacity = 0.42 + Math.sin(t * 9.0) * 0.08;
    }
    pool.update(dt);

    /* drips */
    const { mesh, emitters, dummy, MAX } = drip;
    const camRight = tmpV.setFromMatrixColumn(camera.matrixWorld, 0).clone().normalize();
    for (let k = 0; k < MAX; k++) {
      if (k >= emitters.length) {
        dummy.position.set(0, -60, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
        continue;
      }
      const e = emitters[k];
      const cyc = ((t / e.period + (e.phase || 0)) % 1 + 1) % 1;
      const prev = drip.drops[k].prev;
      const xb = e.xBot ?? e.x, zb = e.zBot ?? e.z;
      // only visible while falling (first 68% of the cycle)
      const f = cyc / 0.68;
      if (f <= 1.0) {
        const fall = f * f * 0.55 + f * 0.45;
        const y = e.yTop - (e.yTop - e.yBot) * fall;
        const x = e.x + (xb - e.x) * fall;
        const z = e.z + (zb - e.z) * fall;
        // stretch along camera's right for a slight motion blur streak
        dummy.position.set(x, y, z);
        dummy.quaternion.setFromRotationMatrix(camera.matrixWorld);
        const fadeIn = Math.min(1, f * 8);
        const sc = e.size * fadeIn;
        dummy.scale.set(sc * 0.95, sc * (2.6 + (e.speed - 4) * 0.4), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      } else {
        dummy.position.set(0, -60, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      }
      // impact ripple when cycle wraps
      if (cyc < prev) {
        const tgt = e.target || { x: xb, y: 0.085, z: zb, r: 0.24, color: e.color };
        pool.spawn({ x: tgt.x, y: tgt.y, z: tgt.z, r0: 0.03, r1: (tgt.r || 0.24) * (0.8 + rng() * 0.5), life: 0.9 + rng() * 0.5, alpha: 0.62, color: tgt.color || cool, stretch: 1 });
      }
      drip.drops[k].prev = cyc;
    }
    mesh.instanceMatrix.needsUpdate = true;

    /* lanterns */
    for (const l of reg.lanterns) {
      const fl = 0.9 + 0.07 * Math.sin(t * 9.7 * l.speed + l.phase * 3.0) + 0.05 * Math.sin(t * 23.0 + l.phase * 7.0) + 0.04 * Math.sin(t * 3.1 + l.phase);
      l.mat.color.copy(l.base).multiplyScalar(fl);
      l.g.rotation.z = Math.sin(t * l.swingSpeed + l.phase) * l.sway;
      l.g.rotation.x = Math.cos(t * l.swingSpeed * 0.8 + l.phase * 1.3) * l.sway * 0.65;
    }

    /* neon breathing & flicker */
    for (const n of reg.neon) {
      const wave = 0.5 + 0.5 * Math.sin(t * n.speed * 2.0 + n.phase);
      let k = n.min + n.amp * wave;
      k += n.flicker * Math.sin(t * 19.0 + n.phase * 5.0) * Math.sin(t * 7.3 + n.phase);
      // rare stutter
      const st = Math.sin(t * 0.7 + n.phase * 2.3);
      if (st > 0.992) k *= 0.55;
      n.mat.color.copy(n.base).multiplyScalar(n.intensity * k);
    }

    /* holograms */
    for (const h of reg.holos) if (h.uniforms && h.uniforms.uTime) h.uniforms.uTime.value = t;

    /* sway (plants, cloth, chimes) */
    for (const s of reg.sway) {
      const bx = s.baseRx ?? 0;
      const bz = s.baseRz ?? s.rz ?? 0;
      const w = Math.sin(t * s.speed + s.phase);
      const w2 = Math.sin(t * s.speed * 1.6 + s.phase * 0.7);
      s.obj.rotation.x = bx + (w * 0.75 + w2 * 0.25) * s.amp * (s.rx ?? 1);
      if (s.cloth || s.rz !== undefined) {
        s.obj.rotation.z = bz + Math.cos(t * s.speed * 0.83 + s.phase * 1.4) * s.amp * 0.6 * (s.cloth ? 1 : 1);
      } else {
        s.obj.rotation.z = bz + Math.cos(t * s.speed * 0.6 + s.phase) * s.amp * 0.35;
      }
    }

    /* doors */
    for (const d of reg.doors) {
      const u = (((t / d.period + (d.phase || 0) / d.period + (d.offset ?? 0.3)) % 1) + 1) % 1;
      const frac = d.openFrac ?? 0.65;
      const hold = 1 - frac;
      let open;
      if (u < frac) open = 1;
      else if (u < frac + hold * 0.45) open = 1 - smooth(frac, frac + hold * 0.45, u);
      else if (u < frac + hold * 0.6) open = 0;
      else open = smooth(frac + hold * 0.6, 1.0, u);
      // ease
      if (d.type === 'slide') {
        d.obj.position.z = d.base + d.range * open;
      } else {
        d.obj.rotation.y = d.base + d.range * open;
      }
    }

    /* drones */
    for (const dr of reg.drones) {
      const p = dr.phase;
      dr.obj.position.set(
        dr.base.x + Math.sin(t * dr.speed + p) * dr.ampX,
        dr.base.y + Math.sin(t * dr.speed * 1.7 + p * 1.3) * dr.ampY + Math.sin(t * 2.3 + p) * 0.04,
        dr.base.z + Math.cos(t * dr.speed * 0.8 + p * 0.8) * dr.ampZ
      );
      dr.obj.rotation.y = dr.rot + Math.sin(t * dr.rotSpeed + p) * dr.rotAmp;
      dr.obj.rotation.z = Math.sin(t * dr.speed * 1.1 + p) * 0.045;
      dr.obj.rotation.x = Math.cos(t * dr.speed * 0.9 + p) * 0.035;
      for (let i = 0; i < dr.rotors.length; i++) dr.rotors[i].rotation.y = (i % 2 ? -1 : 1) * t * 34 + i;
      if (dr.beamMat) dr.beamMat.opacity = 0.055 + 0.025 * Math.sin(t * 2.2 + p);
    }

    /* cctv sweep */
    for (const c of reg.cctvs) {
      const sw = c.sweep ?? 0.32;
      c.obj.rotation.y = c.baseRy + Math.sin(t * (c.speed ?? 0.5) + c.baseRy) * sw;
      if (c.lens && c.lens.material) {
        const k = 1.2 + 0.6 * Math.max(0, Math.sin(t * 2.0));
        c.lens.material.color.setRGB(0.56 * k, 0.9 * k, 1.0 * k);
      }
    }

    /* steam */
    for (const s of steam) {
      const u = ((t * 0.22 + s.seed) % 1 + 1) % 1;
      s.obj.position.y = s.base.y + u * 0.9;
      s.obj.position.x = s.base.x + Math.sin(u * 5 + s.seed) * 0.1;
      const sc = 0.7 + u * 1.5;
      s.obj.scale.setScalar(sc);
      if (s.obj.userData.baseScale === undefined) s.obj.userData.baseScale = s.obj.geometry ? 1 : 1;
    }

    /* rain intensity breathes slightly like gusts */
    rainMat.uniforms.uOpacity.value = 0.31 + 0.06 * Math.sin(t * 0.37) + 0.025 * Math.sin(t * 1.1);
  }

  return { update };
}
