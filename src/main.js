import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { reg, anim, bakeOutlines, addOutlineChild } from './core.js';
import { buildBase } from './base.js';
import { buildGate } from './arch/gate.js';
import { buildHall } from './arch/hall.js';
import { buildTower } from './arch/tower.js';
import { buildStudyWing } from './arch/studyWing.js';
import { buildTeaShop } from './arch/teaShop.js';
import { buildNeighbor } from './arch/neighbor.js';
import { buildCourtyard } from './courtyard.js';
import { buildStreet } from './street.js';
import { buildEffects } from './effects.js';

/* ================================================================== */
/*  Renderer                                                           */
/* ================================================================== */

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  stencil: false,
  alpha: false,
});
// Pixel budget: keeps the HDR + MSAA pipeline fast on integrated GPUs and very tall / hi-dpi panels.
const MAX_PIXELS = 2.9e6;
function computeDPR(w, h) {
  const d = Math.min(window.devicePixelRatio || 1, 1.75);
  return Math.max(0.85, Math.min(d, Math.sqrt(MAX_PIXELS / Math.max(1, w * h))));
}
let DPR = computeDPR(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(DPR);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x081226, 0.0052);

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.4, 500);
const CAM_START = new THREE.Vector3(24.6, 16.9, 25.6);
const CAM_TARGET = new THREE.Vector3(-0.1, 1.55, 0.3);
// On narrow / portrait viewports pull the camera back so the whole diorama stays in frame.
{
  const aspect = window.innerWidth / window.innerHeight;
  const fit = Math.max(1, Math.min(2.0, 1.56 / aspect));
  camera.position.copy(CAM_TARGET).addScaledVector(CAM_START.clone().sub(CAM_TARGET), fit);
}
camera.lookAt(CAM_TARGET);

/* ================================================================== */
/*  Night sky dome with procedural clouds, stars & moon               */
/* ================================================================== */

const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMoonDir: { value: new THREE.Vector3(-0.83, -0.17, -0.53).normalize() },
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uMoonDir;
    varying vec3 vDir;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(13.7, 7.1); a *= 0.5; }
      return v;
    }
    void main() {
      vec3 d = normalize(vDir);
      // shifted horizon so the sky above the floating diorama shows glow, clouds & stars
      float h = d.y + 0.28;
      float up = clamp(h, 0.0, 1.0);
      vec3 top = vec3(0.0035, 0.006, 0.022);
      vec3 mid = vec3(0.010, 0.020, 0.062);
      vec3 hor = vec3(0.026, 0.036, 0.105);
      vec3 low = vec3(0.0025, 0.004, 0.013);
      vec3 col = mix(hor, mid, smoothstep(0.0, 0.18, up));
      col = mix(col, top, smoothstep(0.12, 0.55, up));
      if (h < 0.0) col = mix(hor, low, smoothstep(0.0, -0.34, h));

      // city light pollution near the horizon: amber, magenta, cyan & violet
      float az = atan(d.z, d.x);
      float band = exp(-abs(h) * 11.0);
      col += vec3(0.34, 0.16, 0.05) * band * pow(smoothstep(-0.1, 1.0, cos(az + 1.55)), 2.0) * 0.5;
      col += vec3(0.34, 0.05, 0.22) * band * pow(smoothstep(-0.1, 1.0, cos(az + 0.75)), 2.5) * 0.38;
      col += vec3(0.03, 0.20, 0.28) * band * pow(smoothstep(-0.1, 1.0, cos(az - 2.2)), 2.2) * 0.42;
      col += vec3(0.14, 0.07, 0.30) * band * pow(smoothstep(-0.1, 1.0, cos(az + 2.33)), 2.0) * 0.45;

      // small twinkling stars
      vec2 sp = vec2(az * 58.0, h * 92.0);
      vec2 sc = sp * 2.3;
      vec2 cell = floor(sc);
      float rnd = hash(cell);
      vec2 off = fract(sc) - 0.5;
      vec2 jit = vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5;
      float sz = 0.10 + 0.14 * hash(cell + 5.3);
      float star = step(0.972, rnd) * smoothstep(sz, 0.0, length(off - jit * 0.6));
      float tw = 0.55 + 0.45 * sin(uTime * (1.1 + rnd * 3.1) + rnd * 40.0);
      vec3 starCol = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.86, 0.72), hash(cell + 11.3));
      col += starCol * star * tw * smoothstep(0.02, 0.11, h) * 1.5;

      // drifting clouds
      if (h > 0.008) {
        vec2 cp = d.xz / (h + 0.42) * 1.55 + vec2(uTime * 0.012, -uTime * 0.006);
        float base = fbm(cp * 0.8 + 2.7);
        float c = fbm(cp + base * 0.9);
        float mask = smoothstep(0.015, 0.085, h) * (1.0 - smoothstep(0.34, 0.66, h) * 0.5);
        float cloud = smoothstep(0.43, 0.68, c) * mask;
        vec3 ccol = mix(vec3(0.014, 0.022, 0.058), vec3(0.095, 0.105, 0.21), smoothstep(0.48, 0.82, c));
        ccol += vec3(0.16, 0.07, 0.055) * (1.0 - smoothstep(0.02, 0.22, h)) * smoothstep(0.45, 0.72, c);
        ccol += vec3(0.04, 0.055, 0.14) * smoothstep(0.16, 0.4, h);
        col = mix(col, ccol, cloud * 0.8);
      }

      // moon + halo
      float md = max(dot(d, uMoonDir), 0.0);
      float disk = smoothstep(0.99982, 0.99991, md);
      float halo = pow(md, 1400.0) * 0.22 + pow(md, 130.0) * 0.10 + pow(md, 16.0) * 0.07 + pow(md, 3.4) * 0.03;
      col += vec3(0.96, 0.90, 0.76) * disk * 1.55;
      col += vec3(0.34, 0.48, 0.82) * halo;
      // thin cirrus streaks drifting across the moonlit sky
      float ci = fbm(vec2(az * 2.6 + uTime * 0.008, h * 9.0 - uTime * 0.004));
      col += vec3(0.05, 0.075, 0.14) * smoothstep(0.52, 0.8, ci) * smoothstep(0.05, 0.3, h) * 0.35;
      // wispy cloud in front of the moon
      float veil = fbm(d.xz * 6.0 + vec2(uTime * 0.03, 1.7));
      col *= 1.0 - 0.3 * smoothstep(0.5, 0.8, veil) * pow(md, 24.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), skyMat);
sky.frustumCulled = false;
sky.renderOrder = -10;
scene.add(sky);

// soft glow beneath the floating diorama base
const underGlow = new THREE.Mesh(
  new THREE.CircleGeometry(15, 48),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 3.2); gl_FragColor = vec4(vec3(0.08, 0.18, 0.42) * a, a * 0.42); }`,
  })
);
underGlow.rotation.x = -Math.PI / 2;
underGlow.position.y = -1.66;
underGlow.renderOrder = -6;
scene.add(underGlow);

/* ================================================================== */
/*  Procedural PMREM environment map for wet tiles / puddles           */
/* ================================================================== */

function makeEnvTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#050a1c');
  g.addColorStop(0.32, '#0d1a3b');
  g.addColorStop(0.48, '#2b3f72');
  g.addColorStop(0.52, '#1a2548');
  g.addColorStop(0.72, '#070d1e');
  g.addColorStop(1.0, '#02040a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  const blob = (x, y, rx, ry, color, a) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  // warm shop lights around the horizon band
  blob(120, 280, 150, 95, '#ffb25a', 0.95);
  blob(250, 300, 105, 70, '#ff8a3c', 0.85);
  blob(455, 286, 120, 80, '#ffb862', 0.9);
  blob(700, 276, 125, 82, '#ff9c52', 0.8);
  blob(860, 292, 100, 66, '#ffc47a', 0.85);
  // cyan & magenta neon
  blob(370, 250, 80, 62, '#4fe6ff', 0.95);
  blob(560, 244, 92, 66, '#ff58cf', 0.92);
  blob(760, 240, 70, 56, '#4fe6ff', 0.85);
  blob(960, 268, 84, 60, '#ff58cf', 0.88);
  blob(60, 246, 64, 50, '#5fa8ff', 0.7);
  // purple overhead haze
  blob(512, 120, 330, 110, '#5d4bff', 0.3);
  blob(190, 150, 180, 80, '#2f8cff', 0.26);
  // tiny bright highlights
  for (const [x, y, col] of [[120, 250, '#fff0c8'], [455, 255, '#fff2d0'], [560, 220, '#ffd0f2'], [370, 228, '#c8f6ff'], [700, 250, '#ffe0b0']]) {
    blob(x, y, 20, 16, col, 0.9);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const envTex = makeEnvTexture();
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const envRT = pmrem.fromEquirectangular(envTex);
scene.environment = envRT.texture;
scene.environmentIntensity = 1.0;
envTex.dispose();
pmrem.dispose();

/* ================================================================== */
/*  Lights                                                             */
/* ================================================================== */

scene.add(new THREE.HemisphereLight(0x7d9cff, 0x1b1428, 0.7));

const moonLight = new THREE.DirectionalLight(0x9ec2ff, 1.22);
moonLight.position.set(-12, 21, 13);
moonLight.target.position.set(0, 1.2, 0);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.left = -16;
moonLight.shadow.camera.right = 16;
moonLight.shadow.camera.top = 16;
moonLight.shadow.camera.bottom = -16;
moonLight.shadow.camera.near = 1;
moonLight.shadow.camera.far = 60;
moonLight.shadow.bias = -0.0006;
moonLight.shadow.normalBias = 0.045;
scene.add(moonLight, moonLight.target);

const rimLight = new THREE.DirectionalLight(0x5f77ff, 0.32);
rimLight.position.set(14, 9, 16);
scene.add(rimLight);

function point(color, intensity, x, y, z, dist = 10, decay = 2) {
  const l = new THREE.PointLight(color, intensity, dist, decay);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}

// warm interiors
point(0xffb264, 15, -2.7, 2.65, -7.3, 10);      // hall main
point(0xffa95a, 6, -4.8, 2.4, -6.3, 7);         // hall left fill
point(0xffc27a, 5, -0.8, 2.5, -7.4, 7);         // hall right fill
point(0xffb065, 8, -7.6, 2.25, -1.1, 9);        // study interior
point(0xffb86a, 16, 2.65, 2.45, 0.15, 10);      // tea shop front
point(0xffb264, 8, 2.7, 2.35, -3.4, 8);         // tea shop window end
point(0xffb060, 10, -8.0, 4.75, -7.9, 8.5);     // tower upper room
point(0xff9f58, 5, -8.0, 2.0, -7.9, 6);         // tower lower
// lanterns & eaves
point(0xff9a4f, 12, -1.6, 2.75, 5.0, 9);        // gate lanterns
point(0xffb066, 6, -2.7, 3.35, -4.7, 7);        // hall front eave
point(0xffb066, 2.6, -5.35, 2.55, -0.7, 5.5);   // study veranda
point(0xffc27a, 3.0, -5.1, 2.55, 2.7, 5.5);     // study front corner
// cyber accents
point(0x5fd8ff, 5, 1.15, 2.95, 5.05, 8);        // holo sign by the gate
point(0xff5ed2, 7, 4.95, 3.5, 5.35, 9);         // tea shop gable neon / sign
point(0x55e6ff, 5, 5.15, 2.15, 0.1, 7);         // serving hatch neon
point(0x4fe8ff, 7, 5.45, 1.65, 5.25, 7);        // vending machine
point(0xffc27a, 16, 7.85, 4.15, 7.42, 11);      // street lamp
point(0x6f8cff, 10, -5.2, 3.0, 5.45, 9);        // alley arch & holo screens
point(0xffa55a, 9, -6.55, 2.05, 5.95, 8);       // noodle shop front
point(0x5c8cff, 5, 7.4, 3.0, -2.2, 9);          // cool fill on right lane
point(0x4fe8ff, 3, 7.2, 2.4, 6.8, 5.5);         // drone cyan underglow

/* ================================================================== */
/*  World construction                                                 */
/* ================================================================== */

const root = new THREE.Group();
root.name = 'rain-court';
scene.add(root);

const base = buildBase(root);
buildGate(root);
buildHall(root);
buildTower(root);
buildStudyWing(root);
buildTeaShop(root);
buildNeighbor(root);
const court = buildCourtyard(root);
const street = buildStreet(root);

// Water trough extras
let troughStream = null;
court.trough.g.traverse((o) => {
  if (o.isMesh && o.userData.stream) troughStream = o;
});

scene.updateMatrixWorld(true);

// Dynamic parts (doors, drones, cctv heads) keep their outlines as local children
// so the outline moves with them instead of being baked at the initial pose.
function localizeDynamicOutlines() {
  const seen = new Set();
  const roots = [];
  for (const d of reg.doors) if (d.obj) roots.push(d.obj);
  for (const d of reg.drones) if (d.obj) roots.push(d.obj);
  for (const c of reg.cctvs) if (c.obj) roots.push(c.obj);
  for (const r of roots) {
    r.traverse((o) => {
      if (o.isMesh && o.userData.outline && !seen.has(o)) {
        seen.add(o);
        o.userData.outline = false;
        addOutlineChild(o, 38);
      }
    });
  }
}
localizeDynamicOutlines();
const outlines = bakeOutlines(scene, 38);

/* ================================================================== */
/*  Effects                                                            */
/* ================================================================== */

const fx = buildEffects(scene, camera, {
  puddles: base.puddles,
  troughWater: court.trough.water,
  stream: troughStream,
  jarWater: court.jar.water,
});

/* ================================================================== */
/*  Post-processing                                                    */
/* ================================================================== */

const rt = new THREE.WebGLRenderTarget(window.innerWidth * DPR, window.innerHeight * DPR, {
  type: THREE.HalfFloatType,
  samples: window.innerWidth * window.innerHeight * DPR * DPR > 3.1e6 ? 2 : 4,
});
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(DPR);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.4, 0.55, 0.98);
composer.addPass(bloom);

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.52 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uVignette;
    varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      float d2 = dot(c, c);
      // subtle edge chromatic aberration
      vec2 ca = c * d2 * 0.007;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + ca).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - ca).b;
      col = max(col, 0.0);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      // cool shadows, warm highlights
      col = mix(col, col * vec3(0.93, 0.99, 1.09), (1.0 - smoothstep(0.0, 0.32, l)) * 0.35);
      col = mix(col, col * vec3(1.07, 1.015, 0.94), smoothstep(0.5, 1.4, l) * 0.22);
      // gentle saturation
      l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, 1.12);
      // filmic contrast curve
      vec3 s = col * col * (3.0 - 2.0 * clamp(col, 0.0, 1.0));
      col = mix(col, s, 0.22);
      // vignette
      float vig = 1.0 - smoothstep(0.28, 0.86, length(c * vec2(1.08, 1.0)));
      col *= mix(1.0 - uVignette, 1.0, vig);
      // faint animated grain
      float n = fract(sin(dot(vUv * vec2(1931.0, 1093.0) + fract(uTime) * 17.0, vec2(12.9898, 78.233))) * 43758.5453);
      col += (n - 0.5) * 0.011;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};
const gradePass = new ShaderPass(GradeShader);
composer.addPass(gradePass);
composer.addPass(new OutputPass());

/* ================================================================== */
/*  Controls                                                           */
/* ================================================================== */

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(CAM_TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.78;
controls.panSpeed = 0.7;
controls.screenSpacePanning = false;
controls.minDistance = 11;
controls.maxDistance = 74;
controls.minPolarAngle = 0.22;
controls.maxPolarAngle = 1.45;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.42;
controls.update();

let idleSince = 0;
const IDLE_DELAY = 4200;
controls.addEventListener('start', () => {
  controls.autoRotate = false;
  idleSince = 0;
  app.classList.add('dragging');
});
controls.addEventListener('end', () => {
  app.classList.remove('dragging');
  idleSince = performance.now();
});
renderer.domElement.addEventListener('pointerdown', () => {
  controls.autoRotate = false;
  idleSince = 0;
});

/* ================================================================== */
/*  Resize                                                             */
/* ================================================================== */

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  DPR = computeDPR(w, h);
  renderer.setPixelRatio(DPR);
  renderer.setSize(w, h);
  composer.setPixelRatio(DPR);
  composer.setSize(w, h);
  bloom.setSize(w * DPR, h * DPR);
}
window.addEventListener('resize', onResize);

/* ================================================================== */
/*  Animation loop                                                     */
/* ================================================================== */

let lastNow = performance.now();
let firstFrame = true * 1;
let frames = 0;
let fpsT = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const realDt = Math.min(0.25, Math.max(0.0001, (now - lastNow) / 1000));
  const dt = Math.min(0.05, realDt);
  lastNow = now;
  anim.dt = dt;
  anim.t += realDt; // wall-clock based so doors / drones / neon keep real-time pacing even at low fps
  const t = anim.t;

  if (!controls.autoRotate && idleSince && now - idleSince > IDLE_DELAY) {
    controls.autoRotate = true;
    idleSince = 0;
  }
  controls.update(dt);

  skyMat.uniforms.uTime.value = t;
  gradePass.uniforms.uTime.value = t;
  fx.update(t, dt);
  for (let i = 0; i < reg.tickers.length; i++) reg.tickers[i](t, dt);

  sky.position.copy(camera.position);
  composer.render();

  if (firstFrame) {
    firstFrame = false;
    // The scene, lights and shadow casters are static after the first frame, so the
    // shadow map only needs to be rasterised once (saves a full extra draw-call pass).
    renderer.shadowMap.autoUpdate = false;
    app.classList.add('ready');
    if (window.__app) window.__app.ready = true;
  }
  frames++;
  if (now - fpsT > 1000) {
    if (window.__app) window.__app.fps = Math.round((frames * 1000) / (now - fpsT));
    fpsT = now;
    frames = 0;
  }
}

window.__app = {
  THREE, scene, camera, renderer, composer, controls, bloom, gradePass,
  reg, anim, base, court, street, outlines, fx,
  ready: false,
  fps: 0,
};

fpsT = performance.now();
requestAnimationFrame(tick);
