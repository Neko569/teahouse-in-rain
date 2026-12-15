import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, rr, ri, pick, group, boxB, boxC, cyl, sphere, plane, groundPlane, instanced, glow, toon, reg, makeRng } from './core.js';
import { M } from './materials.js';
import * as T from './textures.js';

/* ------------------------------------------------------------------ */
/*  Wet paving materials                                               */
/* ------------------------------------------------------------------ */

const streetTones = [0x3d4d68, 0x33445f, 0x475873, 0x2c3b56, 0x526078];
const courtTones = [0x5a6b82, 0x4f6179, 0x65758b, 0x465972, 0x3d506b];

function wetStoneMat(color, variant = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: [0.24, 0.18, 0.32, 0.15, 0.28][variant % 5],
    metalness: [0.42, 0.5, 0.35, 0.55, 0.4][variant % 5],
    envMapIntensity: [1.0, 1.25, 0.85, 1.35, 0.95][variant % 5],
  });
}

function tileRect(out, x0, x1, z0, z1, dir, o = {}) {
  const r = o.rng || reg._baseRng;
  const gap = o.gap ?? 0.05;
  const lenMin = o.lenMin ?? 0.7;
  const lenMax = o.lenMax ?? 1.2;
  const widMin = o.widMin ?? 0.55;
  const widMax = o.widMax ?? 0.85;
  const top = o.top ?? 0.06;
  const tones = o.tones ?? 5;
  const jitter = o.jitter ?? 0.008;
  if (dir === 'z') {
    let x = x0;
    while (x < x1 - 0.08) {
      let w = Math.min(rrR(r, widMin, widMax), x1 - x);
      if (x1 - (x + w) < widMin * 0.55) w = x1 - x;
      let z = z0;
      while (z < z1 - 0.05) {
        let l = Math.min(rrR(r, lenMin, lenMax), z1 - z);
        if (z1 - (z + l) < lenMin * 0.5) l = z1 - z;
        const t = top + rrR(r, -0.004, 0.007);
        const tone = Math.floor(r() * tones);
        out[tone].push({
          x: x + w / 2 - gap * 0.25,
          y: t - 0.0375,
          z: z + l / 2,
          sx: w - gap,
          sy: 0.075,
          sz: l - gap,
          ry: rrR(r, -jitter, jitter),
        });
        z += l;
      }
      x += w;
    }
  } else {
    let z = z0;
    while (z < z1 - 0.08) {
      let w = Math.min(rrR(r, widMin, widMax), z1 - z);
      if (z1 - (z + w) < widMin * 0.55) w = z1 - z;
      let x = x0;
      while (x < x1 - 0.05) {
        let l = Math.min(rrR(r, lenMin, lenMax), x1 - x);
        if (x1 - (x + l) < lenMin * 0.5) l = x1 - x;
        const t = top + rrR(r, -0.004, 0.007);
        const tone = Math.floor(r() * tones);
        out[tone].push({
          x: x + l / 2,
          y: t - 0.0375,
          z: z + w / 2 - gap * 0.25,
          sx: l - gap,
          sy: 0.075,
          sz: w - gap,
          ry: rrR(r, -jitter, jitter),
        });
        x += l;
      }
      z += w;
    }
  }
}
function rrR(r, a, b) {
  return a + (b - a) * r();
}

/* ------------------------------------------------------------------ */
/*  Base slab & name plates                                            */
/* ------------------------------------------------------------------ */

function plateTexture() {
  return T.canvasTex(
    1024,
    120,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#18233a');
      g.addColorStop(0.5, '#10182b');
      g.addColorStop(1, '#0a101e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(232,188,110,0.85)';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.strokeStyle = 'rgba(120,220,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      // corner diamonds
      for (const [x, y] of [
        [38, 38],
        [w - 38, 38],
        [38, h - 38],
        [w - 38, h - 38],
      ]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#d9ad60';
        ctx.fillRect(-8, -8, 16, 16);
        ctx.restore();
      }
      ctx.save();
      ctx.font = 'bold 58px "KaiTi","STKaiti","Microsoft YaHei",serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ffb75a';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffe4ae';
      ctx.fillText('雨夜听雨 · 霓虹茶庭', w / 2, h * 0.44);
      ctx.restore();
      ctx.save();
      ctx.font = '600 18px "Consolas","Microsoft YaHei",monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(150,220,245,0.78)';
      ctx.fillText('NEON JIANGNAN  ·  RAIN COURT DIORAMA  ·  No. 07', w / 2, h * 0.82);
      ctx.restore();
    },
    { clamp: true }
  );
}

function buildSlab(root) {
  const g = group(root);
  // top slab
  const topGeo = new RoundedBoxGeometry(20, 0.32, 20, 4, 0.1);
  const topSlab = new THREE.Mesh(
    topGeo,
    new THREE.MeshStandardMaterial({ color: 0x1a2437, roughness: 0.34, metalness: 0.55, envMapIntensity: 0.9 })
  );
  topSlab.position.set(0, -0.16, 0);
  topSlab.receiveShadow = true;
  topSlab.castShadow = true;
  g.add(topSlab);

  // body
  const bodyGeo = new RoundedBoxGeometry(19.52, 0.96, 19.52, 3, 0.12);
  const bodyMat = toon(0x343b4e, { map: T.woodTex });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(0, -0.8, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // bottom plinth
  const plinthGeo = new RoundedBoxGeometry(20.25, 0.22, 20.25, 3, 0.08);
  const plinthMat = toon(0x161e30);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.set(0, -1.37, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // brass edge trim between slab and body
  const trimMat = toon(0xc49b58, { emissive: 0x2a1a06 });
  const edges = [
    [0, -0.305, 9.71, 19.72, 0.045, 0.07],
    [0, -0.305, -9.71, 19.72, 0.045, 0.07],
    [9.71, -0.305, 0, 0.07, 0.045, 19.72],
    [-9.71, -0.305, 0, 0.07, 0.045, 19.72],
  ];
  for (const [x, y, z, w, h, d] of edges) boxC(g, trimMat, w, h, d, x, y, z, { cast: false });
  // thin gold foot trim
  for (const [x, y, z, w, h, d] of [
    [0, -1.27, 9.79, 19.8, 0.03, 0.05],
    [0, -1.27, -9.79, 19.8, 0.03, 0.05],
    [9.79, -1.27, 0, 0.05, 0.03, 19.8],
    [-9.79, -1.27, 0, 0.05, 0.03, 19.8],
  ]) {
    boxC(g, M.goldDark, w, h, d, x, y, z, { cast: false });
  }
  // corner brass straps
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      boxC(g, trimMat, 0.12, 0.9, 0.12, sx * 9.72, -0.79, sz * 9.72, { cast: false, outline: false });
    }
  }

  // glowing inlay lines along visible sides
  const inlayGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 0.92, 0.45) });
  const inlayCyan = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.8, 1.15) });
  for (const side of [1, -1]) {
    // z faces
    boxC(g, inlayGold, 19.24, 0.022, 0.02, 0, -0.5, side * 9.768, { cast: false, receive: false });
    boxC(g, inlayCyan, 19.24, 0.018, 0.02, 0, -1.1, side * 9.768, { cast: false, receive: false });
    // x faces
    boxC(g, inlayGold, 0.02, 0.022, 19.24, side * 9.768, -0.5, 0, { cast: false, receive: false });
    boxC(g, inlayCyan, 0.02, 0.018, 19.24, side * 9.768, -1.1, 0, { cast: false, receive: false });
  }

  // name plates
  const tex = plateTexture();
  const plateMat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.93, 0.88) });
  const plateFront = plane(g, plateMat, 6.6, 0.68, 0, -0.82, 9.774, { cast: false });
  const plateSide = plane(g, plateMat, 6.6, 0.68, 9.774, -0.82, 0, { ry: Math.PI / 2, cast: false });
  // soft glow backing around plates
  const halo = groundPlane(g, new THREE.MeshBasicMaterial({ map: T.glowSpotTexture('#65d8ff', 0.5), transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }), 34, 34, 0, -1.56, 0, { cast: false, receive: false });
  halo.renderOrder = -5;

  return g;
}

/* ------------------------------------------------------------------ */
/*  Paving & drainage                                                  */
/* ------------------------------------------------------------------ */

function puddleGeometry(rx, rz, seed) {
  const r = makeRng(seed);
  const shape = new THREE.Shape();
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const wob = 0.86 + 0.16 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 5 + seed * 2.3) + r() * 0.04;
    const x = Math.cos(a) * rx * wob;
    const y = Math.sin(a) * rz * wob;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 2);
}

export function addPuddles(parent, puddles) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0c1c33,
    roughness: 0.035,
    metalness: 0.88,
    transparent: true,
    opacity: 0.8,
    envMapIntensity: 2.6,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const matB = mat.clone();
  matB.color.set(0x16263f);
  matB.opacity = 0.72;
  return puddles.map((p, i) => {
    const geo = puddleGeometry(p.rx, p.rz, 40 + i * 7);
    const m = new THREE.Mesh(geo, i % 2 ? matB : mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = p.rot || 0;
    m.position.set(p.x, 0.071 + (p.dy || 0), p.z);
    m.renderOrder = 1;
    m.receiveShadow = false;
    m.castShadow = false;
    parent.add(m);
    return m;
  });
}

function buildPaving(root) {
  const g = group(root);
  // deep fill under the tiles
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0a1120, roughness: 0.45, metalness: 0.35, envMapIntensity: 0.5 });
  groundPlane(g, baseMat, 19.5, 19.5, 0, 0.012, 0, { receiveShadow: true });

  const R = makeRng(9001);
  // ---- street tiles
  const sLists = Array.from({ length: streetTones.length }, () => []);
  tileRect(sLists, 4.5, 9.56, -9.56, 9.56, 'z', { rng: R, lenMin: 0.66, lenMax: 1.25, widMin: 0.55, widMax: 0.9, top: 0.06 });
  tileRect(sLists, -4.92, 4.5, 4.2, 9.56, 'x', { rng: R, lenMin: 0.66, lenMax: 1.25, widMin: 0.55, widMax: 0.9, top: 0.06 });
  tileRect(sLists, -9.52, -4.92, 4.1, 6.62, 'x', { rng: R, lenMin: 0.48, lenMax: 0.82, widMin: 0.36, widMax: 0.55, top: 0.06, gap: 0.045 });
  const tileGeo = new THREE.BoxGeometry(1, 1, 1);
  sLists.forEach((list, i) => {
    instanced(g, tileGeo, wetStoneMat(streetTones[i], i), list, { cast: false, receive: true });
  });

  // ---- courtyard tiles
  const cLists = Array.from({ length: courtTones.length }, () => []);
  tileRect(cLists, -5.42, 0.98, -4.22, 3.28, 'z', { rng: R, lenMin: 0.72, lenMax: 1.2, widMin: 0.55, widMax: 0.86, top: 0.064, gap: 0.04 });
  // entrance passage through gate
  tileRect(cLists, -2.62, -0.62, 3.3, 4.14, 'z', { rng: R, lenMin: 0.4, lenMax: 0.55, widMin: 0.5, widMax: 0.62, top: 0.064, gap: 0.035 });
  cLists.forEach((list, i) => {
    instanced(g, tileGeo, wetStoneMat(courtTones[i], i + 1), list, { cast: false, receive: true });
  });

  // ---- central paving frame (回字形石框)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2d3f5a, roughness: 0.2, metalness: 0.5, envMapIntensity: 1.25 });
  const fx0 = -3.95, fx1 = -0.72, fz0 = -2.95, fz1 = 0.95, fw = 0.13;
  const fy = 0.069;
  boxC(g, frameMat, fx1 - fx0, 0.018, fw, (fx0 + fx1) / 2, fy, fz0, { cast: false });
  boxC(g, frameMat, fx1 - fx0, 0.018, fw, (fx0 + fx1) / 2, fy, fz1, { cast: false });
  boxC(g, frameMat, fw, 0.018, fz1 - fz0, fx0, fy, (fz0 + fz1) / 2, { cast: false });
  boxC(g, frameMat, fw, 0.018, fz1 - fz0, fx1, fy, (fz0 + fz1) / 2, { cast: false });
  // little corner squares
  const cornerMat = new THREE.MeshStandardMaterial({ color: 0x7f93ab, roughness: 0.22, metalness: 0.4, envMapIntensity: 1.1 });
  for (const cx of [fx0, fx1]) for (const cz of [fz0, fz1]) boxC(g, cornerMat, 0.22, 0.024, 0.22, cx, fy + 0.006, cz, { cast: false });
  // brass inlay lines inside the frame
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8904c, roughness: 0.3, metalness: 0.7, envMapIntensity: 1.2 });
  boxC(g, brass, fx1 - fx0 - 1.4, 0.012, 0.03, (fx0 + fx1) / 2, fy + 0.008, (fz0 + fz1) / 2 - 0.12, { cast: false });
  boxC(g, brass, fx1 - fx0 - 1.4, 0.012, 0.03, (fx0 + fx1) / 2, fy + 0.008, (fz0 + fz1) / 2 + 0.12, { cast: false });

  // ---- drain channels + grates
  const channelMat = new THREE.MeshStandardMaterial({ color: 0x0a1b2e, roughness: 0.06, metalness: 0.8, envMapIntensity: 2.0 });
  const grateMat = M.metalDark;
  const addDrain = (cx, cz, w, d, along = 'z', count = null) => {
    boxC(g, channelMat, w, 0.014, d, cx, 0.066, cz, { cast: false, receive: false });
    // borders
    if (along === 'z') {
      boxC(g, M.stoneDark, 0.045, 0.03, d + 0.04, cx - w / 2 - 0.02, 0.065, cz, { cast: false });
      boxC(g, M.stoneDark, 0.045, 0.03, d + 0.04, cx + w / 2 + 0.02, 0.065, cz, { cast: false });
      const n = count ?? Math.floor(d / 0.26);
      const step = d / n;
      const bars = [];
      for (let i = 0; i < n; i++) bars.push({ x: cx, y: 0.079, z: cz - d / 2 + (i + 0.5) * step, sx: w * 0.94, sy: 0.024, sz: 0.045 });
      instanced(g, tileGeo, grateMat, bars, { cast: false, receive: true });
    } else {
      boxC(g, M.stoneDark, w + 0.04, 0.03, 0.045, cx, 0.065, cz - d / 2 - 0.02, { cast: false });
      boxC(g, M.stoneDark, w + 0.04, 0.03, 0.045, cx, 0.065, cz + d / 2 + 0.02, { cast: false });
      const n = count ?? Math.floor(w / 0.26);
      const step = w / n;
      const bars = [];
      for (let i = 0; i < n; i++) bars.push({ x: cx - w / 2 + (i + 0.5) * step, y: 0.079, z: cz, sx: 0.045, sy: 0.024, sz: d * 0.94 });
      instanced(g, tileGeo, grateMat, bars, { cast: false, receive: true });
    }
  };
  // courtyard gutter along the inside of front wall
  addDrain(-2.2, 3.37, 6.1, 0.17, 'x', 24);
  // street gutter along the tea shop wall
  addDrain(4.37, -0.75, 0.17, 8.2, 'z', 32);
  // street gutter along the front wall (outside)
  addDrain(-1.9, 4.13, 5.85, 0.17, 'x', 23);
  // round drain covers
  for (const [dx, dz] of [
    [7.7, 5.5],
    [-3.9, 5.4],
    [6.1, 7.8],
  ]) {
    const m = cyl(g, M.metalDark, 0.27, 0.27, 0.028, 18, dx, 0.052, dz, { cast: false });
    for (let i = 0; i < 5; i++) boxC(g, M.black, 0.36, 0.012, 0.032, dx, 0.086, dz - 0.14 + i * 0.07, { cast: false });
  }
  // curb along outer right/front edges of the lane
  boxC(g, M.stoneDark, 0.2, 0.11, 19.0, 9.6, 0.055, 0, { cast: false });
  boxC(g, M.stoneDark, 4.8, 0.11, 0.2, 7.2, 0.055, 9.6, { cast: false });

  return g;
}

function buildOuterRail(root) {
  const g = group(root);
  const postGeo = new THREE.BoxGeometry(0.16, 0.66, 0.16);
  const capGeo = new THREE.SphereGeometry(0.105, 8, 6);
  const posts = [];
  // right edge
  const zs = [-9.15, -6.65, -4.15, -1.65, 0.85, 3.35, 5.85, 8.35];
  zs.forEach((z) => posts.push({ x: 9.74, z }));
  // front edge
  const xs = [5.2, 7.0, 8.8, 9.74];
  xs.forEach((x) => {
    if (!posts.some((p) => p.x === x && Math.abs(p.z - 9.74) < 0.2)) posts.push({ x, z: 9.74 });
  });
  posts.forEach((p) => {
    boxB(g, M.stoneLight, 0.16, 0.66, 0.16, p.x, 0, p.z, { outline: true });
    boxB(g, M.stoneMid, 0.22, 0.08, 0.22, p.x, 0.66, p.z, { outline: true });
  });
  const railSeg = (x0, z0, x1, z1, y) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ry = Math.atan2(z1 - z0, x1 - x0);
    const m = boxC(g, M.stoneLight, len, 0.085, 0.09, cx, y, cz, { ry: -ry, outline: false });
    return m;
  };
  for (let i = 0; i < zs.length - 1; i++) {
    railSeg(9.74, zs[i] + 0.08, 9.74, zs[i + 1] - 0.08, 0.36);
    railSeg(9.74, zs[i] + 0.08, 9.74, zs[i + 1] - 0.08, 0.19);
  }
  // front corner section
  const frontX = [4.75, 5.2, 7.0, 8.8, 9.74];
  for (let i = 0; i < frontX.length - 1; i++) {
    railSeg(frontX[i] + 0.08, 9.74, frontX[i + 1] - 0.08, 9.74, 0.36);
    railSeg(frontX[i] + 0.08, 9.74, frontX[i + 1] - 0.08, 9.74, 0.19);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Entry point                                                        */
/* ------------------------------------------------------------------ */

export function buildBase(root) {
  const g = group(root);
  buildSlab(g);
  buildPaving(g);
  buildOuterRail(g);

  const puddleDefs = [
    { x: -0.72, z: 1.32, rx: 1.02, rz: 0.7, rot: 0.35 },
    { x: -3.78, z: 2.3, rx: 0.82, rz: 0.52, rot: -0.4 },
    { x: -3.9, z: -3.35, rx: 0.72, rz: 0.42, rot: 0.15 },
    { x: 6.25, z: 6.35, rx: 1.5, rz: 1.0, rot: 0.3 },
    { x: 5.6, z: -0.75, rx: 0.7, rz: 1.15, rot: 0.1 },
    { x: -0.4, z: 5.45, rx: 1.15, rz: 0.46, rot: -0.1 },
    { x: -6.95, z: 5.25, rx: 0.72, rz: 0.8, rot: 0.2 },
    { x: 7.75, z: 1.35, rx: 0.55, rz: 0.9, rot: -0.2 },
  ];
  addPuddles(g, puddleDefs);

  return { group: g, puddles: puddleDefs };
}

/* ------------------------------------------------------------------ */
/*  Light spills & stylised reflections on wet ground                  */
/* ------------------------------------------------------------------ */

export function addLightPool(parent, o) {
  const { x, z, w = 3, d = 2, color = '#ffb45e', opacity = 0.5, y = 0.084, ry = 0, core = 0.8, map = null } = o;
  const mat = new THREE.MeshBasicMaterial({
    map: map || T.glowSpotTexture(color, core),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const m = groundPlane(parent, mat, w, d, x, y, z, { cast: false, receive: false });
  m.rotation.z = ry;
  m.renderOrder = 2;
  return m;
}

export function addStreak(parent, o) {
  const { x, z, w = 1.2, d = 3.4, colors = ['#ffb15a', '#ff7d4a'], opacity = 0.55, ry = 0, y = 0.09 } = o;
  const mat = new THREE.MeshBasicMaterial({
    map: T.streakTexture(colors),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    polygonOffsetUnits: -5,
  });
  const m = groundPlane(parent, mat, w, d, x, y, z, { cast: false, receive: false });
  m.rotation.z = ry;
  m.renderOrder = 4;
  return m;
}
