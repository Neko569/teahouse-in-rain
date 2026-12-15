import * as THREE from 'three';
import {
  TAU,
  rr,
  ri,
  pick,
  group,
  boxB,
  boxC,
  cyl,
  sphere,
  plane,
  glow,
  toon,
  reg,
  neonBar,
  neonMaterial,
  registerNeon,
  merge,
} from './core.js';
import { M } from './materials.js';
import * as T from './textures.js';

/* ================================================================== */
/*  Flying-eave tiled roof (local +z points outward from the wall)     */
/* ================================================================== */

export function addEave(parent, o) {
  const {
    x = 0,
    y = 3.7,
    z = 0,
    rotY = 0,
    length = 4,
    depth = 1.3,
    angle = 0.34,
    neon = 0x4fe8ff,
    neonI = 2.2,
    spacing = 0.23,
    horns = true,
    hornSize = 1,
    strip = true,
    stripInset = 0.45,
    tileRadius = 0.07,
    capColor = M.tileLight,
    slabMat = M.tileDark,
    ridgeMat = M.tileMid,
    fasciaMat = M.woodDeep,
    breathing = true,
  } = o;

  const g = group(parent, x, y, z, rotY);
  const roof = group(g, 0, 0, 0);
  roof.rotation.x = angle;

  // slab + timber underside
  boxC(roof, slabMat, length, 0.075, depth, 0, 0.04, depth / 2, { cast: true, receive: true });
  boxC(roof, fasciaMat, length - 0.05, 0.055, depth - 0.03, 0, -0.022, depth / 2 - 0.01, { cast: true, receive: false });

  // tile ridges
  const n = Math.max(2, Math.round((length - 0.1) / spacing));
  const inset = 0.11;
  const step = (length - inset * 2) / (n - 1);
  const ridgeGeos = [];
  const capGeos = [];
  const R = tileRadius;
  for (let i = 0; i < n; i++) {
    const xi = -length / 2 + inset + i * step;
    const rg = new THREE.CylinderGeometry(R, R * 1.05, depth + 0.14, 6, 1, false);
    rg.rotateX(Math.PI / 2);
    rg.translate(xi, 0.075 + R * 0.55, depth / 2 + 0.055);
    ridgeGeos.push(rg);
    const cg = new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.065, 12, 1, false);
    cg.rotateX(Math.PI / 2);
    cg.translate(xi, 0.075 + R * 0.55, depth + 0.155);
    capGeos.push(cg);
  }
  const ridges = new THREE.Mesh(merge(ridgeGeos), ridgeMat);
  ridges.castShadow = true;
  ridges.receiveShadow = true;
  roof.add(ridges);
  const caps = new THREE.Mesh(merge(capGeos), capColor);
  caps.castShadow = false;
  roof.add(caps);

  // fascia + neon along the drip edge
  const edgeY = -depth * Math.sin(angle);
  const edgeZ = depth * Math.cos(angle);
  boxC(g, fasciaMat, length + 0.16, 0.12, 0.12, 0, edgeY - 0.025, edgeZ + 0.002, { outline: false });
  // drip lip
  boxC(g, M.tileDark, length + 0.1, 0.04, 0.16, 0, edgeY - 0.07, edgeZ - 0.04, { cast: false, receive: false });
  if (strip) {
    const l = Math.max(0.3, length - stripInset * 2);
    neonBar(g, neon, l, 0.05, 0.05, 0, edgeY + 0.05, edgeZ + 0.07, {
      intensity: neonI,
      breathe: breathing,
      speed: rr(0.9, 1.6),
    });
  }

  // upturned "swallow tail" corners
  if (horns) {
    const s = hornSize;
    for (const sign of [-1, 1]) {
      const p0 = new THREE.Vector3(sign * (length / 2 - 0.04), edgeY + 0.02, edgeZ - 0.12);
      const p1 = new THREE.Vector3(sign * (length / 2 + 0.24 * s), edgeY + 0.07, edgeZ + 0.03);
      const p2 = new THREE.Vector3(sign * (length / 2 + 0.52 * s), edgeY + 0.42 * s, edgeZ + 0.26 * s);
      const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 9, 0.082 * s, 5, false), slabMat);
      tube.castShadow = true;
      g.add(tube);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085 * s, 0.3 * s, 6), capColor);
      tip.position.copy(p2);
      tip.rotation.z = -sign * 0.9;
      tip.castShadow = true;
      g.add(tip);
      // small side ornament
      const knob = sphere(g, M.gold, 0.055 * s, sign * (length / 2 - 0.04), edgeY - 0.02, edgeZ + 0.09, { cast: false, seg: 8, rings: 6 });
      knob.userData.noBake = true;
    }
  }
  g.userData.edgeY = edgeY;
  g.userData.edgeZ = edgeZ;
  return g;
}

/* ================================================================== */
/*  Lattice window (local XY plane, faces +z)                          */
/* ================================================================== */

export function addLattice(parent, o) {
  const {
    x = 0,
    y = 0,
    z = 0,
    w = 1.4,
    h = 1.6,
    ry = 0,
    mat = M.woodDeep,
    cols = null,
    rows = null,
    cell = 0.26,
    barW = 0.04,
    barD = 0.06,
    frameW = 0.085,
    frameD = 0.1,
    pattern = 'step',
    outline = true,
  } = o;
  const g = group(parent, x, y, z, ry);
  const f = frameW;
  // frame
  boxC(g, mat, w, f, frameD, 0, h / 2 - f / 2, 0, { outline });
  boxC(g, mat, w, f, frameD, 0, -h / 2 + f / 2, 0, { outline });
  boxC(g, mat, f, h - f * 2, frameD, -w / 2 + f / 2, 0, 0, { outline });
  boxC(g, mat, f, h - f * 2, frameD, w / 2 - f / 2, 0, 0, { outline });

  const iw = w - f * 2;
  const ih = h - f * 2;
  const nCols = cols ?? Math.max(1, Math.round(iw / cell) - 1);
  const nRows = rows ?? Math.max(1, Math.round(ih / cell) - 1);
  const cw = iw / (nCols + 1);
  const ch = ih / (nRows + 1);

  for (let i = 1; i <= nCols; i++) {
    boxC(g, mat, barW, ih, barD, -iw / 2 + i * cw, 0, 0, { cast: false });
  }
  for (let j = 1; j <= nRows; j++) {
    boxC(g, mat, iw, barW, barD, 0, -ih / 2 + j * ch, 0, { cast: false });
  }

  if (pattern === 'step' || pattern === 'ice') {
    const bw = barW * 0.62;
    const bd = barD * 0.8;
    for (let i = 0; i <= nCols; i++) {
      for (let j = 0; j <= nRows; j++) {
        const cx = -iw / 2 + (i + 0.5) * cw;
        const cy = -ih / 2 + (j + 0.5) * ch;
        if (pattern === 'step') {
          const sw = cw * 0.48;
          const sh = ch * 0.48;
          // inset rectangle in each cell
          boxC(g, mat, sw, bw * 0.8, bd, cx, cy + sh / 2, 0, { cast: false });
          boxC(g, mat, sw, bw * 0.8, bd, cx, cy - sh / 2, 0, { cast: false });
          boxC(g, mat, bw * 0.8, sh, bd, cx - sw / 2, cy, 0, { cast: false });
          boxC(g, mat, bw * 0.8, sh, bd, cx + sw / 2, cy, 0, { cast: false });
          if ((i + j) % 2 === 0) {
            const s2w = sw * 0.45;
            const s2h = sh * 0.45;
            boxC(g, mat, s2w, bw * 0.7, bd, cx, cy + s2h / 2, 0, { cast: false });
            boxC(g, mat, s2w, bw * 0.7, bd, cx, cy - s2h / 2, 0, { cast: false });
            boxC(g, mat, bw * 0.7, s2h, bd, cx - s2w / 2, cy, 0, { cast: false });
            boxC(g, mat, bw * 0.7, s2h, bd, cx + s2w / 2, cy, 0, { cast: false });
          }
        } else if ((i * 3 + j * 5) % 4 === 0) {
          const len = Math.hypot(cw, ch) * 0.92;
          const a = Math.atan2(ch, cw) * ((i + j) % 2 === 0 ? 1 : -1);
          boxC(g, mat, len, bw * 0.9, bd, cx, cy, 0, { cast: false, rz: a });
        }
      }
    }
  }
  if (pattern === 'moon') {
    const r = Math.min(iw, ih) * 0.28;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, barW * 0.9, 6, 28), mat);
    ring.position.set(0, 0, 0.01);
    ring.castShadow = false;
    g.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82, barW * 0.55, 5, 24), mat);
    ring2.position.set(0, 0, 0.01);
    g.add(ring2);
  }
  return g;
}

/* ================================================================== */
/*  Lanterns                                                           */
/* ================================================================== */

export function addLantern(parent, x, yTop, z, o = {}) {
  const {
    r = 0.25,
    h = 0.46,
    char = '茶',
    style = 'red',
    string = 0.32,
    tassel = 0.34,
    intensity = 1.55,
    sway = 0.035,
    phase = rr(0, TAU),
    speed = rr(0.8, 1.4),
    glowScale = 1,
  } = o;

  const g = group(parent, x, yTop, z);
  if (string > 0) {
    cyl(g, M.lanternFrame, 0.014, 0.014, string, 5, 0, -string, 0, { cast: false });
  }
  const body = group(g, 0, -string, 0);
  const capH = Math.max(0.045, r * 0.22);
  const isPaper = style === 'paper';
  const bodyH = isPaper ? h : h;
  const tex = isPaper ? T.lanternPaperTex(char) : T.lanternTex(char, 'red');
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(intensity, intensity, intensity),
  });
  let geo;
  if (isPaper) {
    geo = new THREE.CylinderGeometry(r * 0.82, r * 0.86, bodyH, 16, 1, false);
  } else {
    geo = new THREE.SphereGeometry(r, 20, 14);
  }
  const bodyMesh = new THREE.Mesh(geo, mat);
  bodyMesh.position.y = -capH - bodyH / 2;
  if (!isPaper) bodyMesh.scale.set(1, bodyH / (2 * r), 1);
  bodyMesh.castShadow = false;
  body.add(bodyMesh);

  // caps
  const capMat = isPaper ? M.lanternFrame : M.lanternFrame;
  cyl(body, capMat, r * 0.42, r * 0.52, capH, 12, 0, -capH, 0, { cast: false });
  cyl(body, capMat, r * 0.52, r * 0.42, capH, 12, 0, -capH - bodyH - capH, 0, { cast: false });
  cyl(body, M.lanternGold, r * 0.56, r * 0.56, 0.025, 12, 0, -capH - 0.012, 0, { cast: false });
  cyl(body, M.lanternGold, r * 0.56, r * 0.56, 0.025, 12, 0, -capH - bodyH - capH - 0.008, 0, { cast: false });

  // tassel
  if (tassel > 0) {
    const ty = -capH * 2 - bodyH;
    const tg = group(body, 0, ty - 0.01, 0);
    sphere(tg, M.lanternGold, Math.max(0.045, r * 0.22), 0, -0.06, 0, { seg: 10, rings: 8, cast: false });
    cyl(tg, M.clothRed, 0.03, 0.04, 0.09, 8, 0, -0.16, 0, { cast: false });
    const strands = 7;
    for (let i = 0; i < strands; i++) {
      const a = (i / strands) * TAU;
      const sx = Math.cos(a) * 0.035;
      const sz = Math.sin(a) * 0.035;
      const len = tassel * (0.82 + rr(-0.12, 0.16));
      const s = cyl(tg, i % 3 === 0 ? M.lanternGold : M.clothRed, 0.01, 0.016, len, 5, sx, -0.14 - len, sz, { cast: false });
      s.rotation.z = -sx * 1.6;
      s.rotation.x = sz * 1.6;
    }
    // tassel inner glow core
    const strand = cyl(tg, glow(0xff7a4a, 1.05 * glowScale), 0.028, 0.042, tassel * 0.72, 6, 0, -0.17 - tassel * 0.72, 0, { cast: false });
    strand.material.transparent = true;
    strand.material.opacity = 0.85;
  }

  reg.lanterns.push({
    mat,
    base: new THREE.Color(intensity, intensity * 0.97, intensity * 0.92),
    phase,
    speed,
    g,
    sway,
    swingSpeed: speed * 0.7,
  });
  return { g, body, mat, bodyMesh };
}

/** Hanging paper lamp (cylindrical warm shoji shade). */
export function addPaperLamp(parent, x, yTop, z, o = {}) {
  return addLantern(parent, x, yTop, z, {
    r: 0.2,
    h: 0.46,
    char: '',
    style: 'paper',
    string: 0.24,
    tassel: 0.2,
    intensity: 1.6,
    sway: 0.02,
    ...o,
  });
}

/* ================================================================== */
/*  Bamboo                                                             */
/* ================================================================== */

function leafGeo(len, width) {
  const geo = new THREE.PlaneGeometry(width, len, 1, 1);
  geo.translate(0, -len / 2, 0);
  return geo;
}
const BAMBOO_LEAF_GEOS = [];
function bambooLeafGeo(i) {
  const k = i % 4;
  if (!BAMBOO_LEAF_GEOS[k]) {
    BAMBOO_LEAF_GEOS[k] = [
      leafGeo(0.46, 0.11),
      leafGeo(0.56, 0.13),
      leafGeo(0.4, 0.1),
      leafGeo(0.62, 0.14),
    ][k];
  }
  return BAMBOO_LEAF_GEOS[k];
}

export function makeBambooClump(parent, x, z, o = {}) {
  const { count = 7, scale = 1, height = 3.2, radius = 0.36, leafCount = 1, baseY = 0 } = o;
  const g = group(parent, x, baseY, z);
  const rnd = () => rr(-1, 1);
  for (let c = 0; c < count; c++) {
    const a = rr(0, TAU);
    const d = Math.sqrt(rngLocal(c)) * radius;
    const bx = Math.cos(a) * d;
    const bz = Math.sin(a) * d;
    const H = height * rr(0.66, 1.08) * scale;
    const rad = rr(0.035, 0.058) * scale;
    const leanX = rr(-0.34, 0.34) * scale;
    const leanZ = rr(-0.3, 0.3) * scale;
    const pts = [
      new THREE.Vector3(bx, 0, bz),
      new THREE.Vector3(bx + leanX * 0.25, H * 0.34, bz + leanZ * 0.25),
      new THREE.Vector3(bx + leanX * 0.66 + rr(-0.08, 0.08), H * 0.68, bz + leanZ * 0.66 + rr(-0.08, 0.08)),
      new THREE.Vector3(bx + leanX, H, bz + leanZ),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, rad, 6, false), c % 2 ? M.bambooStalk : M.bambooStalkDark);
    tube.castShadow = true;
    tube.receiveShadow = true;
    g.add(tube);
    // nodes
    const nodeCount = Math.max(3, Math.floor(H / 0.52));
    for (let k = 1; k < nodeCount; k++) {
      const t = k / nodeCount;
      const p = curve.getPoint(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.12, rad * 0.22, 4, 10), M.bambooNode);
      ring.position.copy(p);
      ring.rotation.x = Math.PI / 2;
      ring.castShadow = false;
      g.add(ring);
    }
    // leaf sprays on upper half
    const sprays = 4 + Math.floor(rr(0, 2.99));
    for (let s = 0; s < sprays; s++) {
      const t = rr(0.52, 0.995);
      const p = curve.getPoint(t);
      const ang = rr(0, TAU);
      const nLeaves = Math.round((3 + rr(0, 2.6)) * leafCount);
      const twigLen = rr(0.12, 0.3) * scale;
      const twig = cyl(g, M.bambooStalkDark, 0.012, 0.02, twigLen, 4, p.x, p.y, p.z, { cast: false });
      twig.rotation.z = Math.cos(ang) * 1.1;
      twig.rotation.x = -Math.sin(ang) * 1.1;
      for (let l = 0; l < nLeaves; l++) {
        const leaf = new THREE.Mesh(bambooLeafGeo(c + s + l), M.leafBamboo);
        leaf.position.set(p.x + Math.cos(ang) * twigLen * 0.8, p.y + rr(-0.1, 0.12), p.z + Math.sin(ang) * twigLen * 0.8);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang + rr(-0.9, 0.9);
        leaf.rotation.z = rr(-1.25, 1.25);
        leaf.rotation.x = rr(-0.75, 0.75);
        leaf.scale.setScalar(scale * rr(0.72, 1.25));
        leaf.castShadow = true;
        g.add(leaf);
      }
    }
  }
  // few new shoots
  for (let i = 0; i < 2; i++) {
    const a = rr(0, TAU);
    const d = radius * rr(0.5, 1.0);
    const h = rr(0.35, 0.7) * scale;
    const shoot = cyl(g, M.bambooStalk, 0.035 * scale, 0.06 * scale, h, 6, Math.cos(a) * d, 0, Math.sin(a) * d, { cast: true });
    shoot.rotation.z = rr(-0.18, 0.18);
  }
  reg.sway.push({ obj: g, phase: rr(0, TAU), amp: rr(0.012, 0.024), speed: rr(0.55, 0.9), rx: 0.5 });
  return g;
}
function rngLocal(i) {
  return ((i * 0.6180339887 + 0.17) % 1);
}

/* ================================================================== */
/*  Banana plant                                                       */
/* ================================================================== */

function bentLeafGeo(length, width, bend = 0.6, fold = 0.0) {
  const geo = new THREE.PlaneGeometry(width, length, 6, 14);
  geo.translate(0, length / 2, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const t = Math.min(1, Math.max(0, py / length));
    const z = bend * length * t * t * 0.85 + Math.abs(px) * fold * (0.2 + t);
    pos.setZ(i, z);
    pos.setY(i, py - bend * length * 0.18 * t * t);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function makeBananaPlant(parent, x, z, o = {}) {
  const { scale = 1, baseY = 0.06, leaves = 6, phase = rr(0, TAU), leafMat = M.leafBanana } = o;
  const g = group(parent, x, baseY, z);
  const inner = group(g);
  inner.scale.setScalar(scale);
  // trunk built from sheathing leaf bases
  cyl(inner, M.bananaTrunk, 0.11, 0.17, 0.72, 8, 0, 0, 0, { outline: false });
  cyl(inner, M.bambooStalkDark, 0.085, 0.135, 0.65, 8, 0.03, 0.5, 0.02, { outline: false });
  cyl(inner, M.bananaTrunk, 0.07, 0.11, 0.42, 8, 0.0, 0.98, 0.0, { outline: false });
  for (let i = 0; i < leaves; i++) {
    const isYoung = i >= leaves - 2;
    const len = (isYoung ? rr(0.95, 1.25) : rr(1.55, 2.05)) * 1;
    const wid = (isYoung ? rr(0.42, 0.55) : rr(0.62, 0.82)) * 1;
    const bend = isYoung ? rr(0.35, 0.55) : rr(0.5, 0.8);
    const geo = bentLeafGeo(len, wid, bend, 0.26);
    const leaf = new THREE.Mesh(geo, leafMat);
    const yBase = isYoung ? rr(1.18, 1.28) : rr(0.82, 1.08);
    leaf.position.set(rr(-0.04, 0.04), yBase, rr(-0.04, 0.04));
    leaf.rotation.order = 'YXZ';
    const ang = (i / leaves) * TAU + rr(-0.32, 0.32);
    leaf.rotation.y = ang;
    leaf.rotation.z = rr(-0.24, 0.24);
    leaf.rotation.x = rr(-0.3, 0.14);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    inner.add(leaf);
    reg.sway.push({
      obj: leaf,
      phase: phase + i * 0.7,
      amp: rr(0.035, 0.07),
      speed: rr(0.8, 1.35),
      rx: 0.35,
      rz: leaf.rotation.z,
      baseRx: leaf.rotation.x,
    });
    // little rain beads riding on the leaf
    if (i % 2 === 0) {
      const bead = sphere(leaf, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 0.85, 1.0), transparent: true, opacity: 0.55 }), 0.035, rr(-0.1, 0.1), len * 0.55, bend * len * 0.25 * 0 + 0.07, { seg: 6, rings: 4, cast: false });
      bead.material.depthWrite = false;
    }
  }
  // small water beads near heart
  return g;
}

/* ================================================================== */
/*  Potted plants                                                      */
/* ================================================================== */

export function lathe(parent, mat, pts, x, y, z, seg = 16, opts = {}) {
  const geo = new THREE.LatheGeometry(
    pts.map(([r, h]) => new THREE.Vector2(r, h)),
    seg
  );
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.outline) m.userData.outline = true;
  if (opts.scale) m.scale.setScalar(opts.scale);
  parent.add(m);
  return m;
}

export function makePottedPlant(parent, x, z, o = {}) {
  const {
    scale = 1,
    potMat = M.ceramicBlue,
    leafMat = M.leafSmall,
    height = 1.0,
    leaves = 8,
    flower = null,
    baseY = 0.06,
    phase = rr(0, TAU),
  } = o;
  const g = group(parent, x, baseY, z);
  const inner = group(g);
  inner.scale.setScalar(scale);
  const potPts = [
    [0.001, 0.0],
    [0.16, 0.0],
    [0.19, 0.04],
    [0.25, 0.26],
    [0.27, 0.36],
    [0.235, 0.46],
    [0.255, 0.5],
    [0.215, 0.5],
    [0.2, 0.44],
    [0.001, 0.44],
  ];
  lathe(inner, potMat, potPts, 0, 0, 0, 18);
  // decorative rim ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 6, 20), potMat === M.ceramicBlue ? M.ceramicWhite : M.goldDark);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.5;
  rim.castShadow = false;
  inner.add(rim);
  cyl(inner, M.soil, 0.2, 0.2, 0.03, 14, 0, 0.455, 0, { cast: false });
  // stems/leaves
  for (let i = 0; i < leaves; i++) {
    const len = rr(0.42, 0.78) * height;
    const wid = len * rr(0.22, 0.3);
    const geo = bentLeafGeo(len, wid, rr(0.25, 0.5), 0.22);
    const leaf = new THREE.Mesh(geo, leafMat);
    const ang = (i / leaves) * TAU + rr(-0.3, 0.3);
    const rad = rr(0.0, 0.09);
    leaf.position.set(Math.cos(ang) * rad, 0.48, Math.sin(ang) * rad);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = ang;
    leaf.rotation.z = rr(-0.35, 0.35);
    leaf.rotation.x = rr(-0.55, -0.05);
    leaf.castShadow = true;
    inner.add(leaf);
    reg.sway.push({ obj: leaf, phase: phase + i * 0.6, amp: rr(0.025, 0.05), speed: rr(0.8, 1.3), rx: 0.3, rz: leaf.rotation.z, baseRx: leaf.rotation.x });
  }
  if (flower) {
    const fm = flower === 'pink' ? M.flowerPink : flower === 'blue' ? M.flowerBlue : M.flowerYellow;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.3;
      const h = rr(0.5, 0.78) * height;
      const stem = cyl(inner, M.bambooStalkDark, 0.012, 0.015, h, 4, Math.cos(a) * 0.07, 0.47, Math.sin(a) * 0.07, { cast: false });
      stem.rotation.z = -Math.cos(a) * 0.25;
      stem.rotation.x = Math.sin(a) * 0.25;
      sphere(inner, fm, 0.055, Math.cos(a) * (0.07 + h * 0.24), 0.5 + h, Math.sin(a) * (0.07 + h * 0.24), { seg: 8, rings: 6, cast: false });
    }
  }
  return g;
}

/** A small potted osmanthus-like tree for the shopfront. */
export function makePottedTree(parent, x, z, o = {}) {
  const { scale = 1, baseY = 0.06, phase = rr(0, TAU) } = o;
  const g = group(parent, x, baseY, z);
  const inner = group(g);
  inner.scale.setScalar(scale);
  lathe(
    inner,
    M.ceramicDark,
    [
      [0.001, 0],
      [0.26, 0],
      [0.3, 0.06],
      [0.38, 0.42],
      [0.36, 0.56],
      [0.4, 0.62],
      [0.33, 0.62],
      [0.3, 0.55],
      [0.001, 0.55],
    ],
    0,
    0,
    0,
    18
  );
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 6, 22), M.ceramicWhite);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.615;
  inner.add(ring);
  cyl(inner, M.soil, 0.3, 0.3, 0.04, 14, 0, 0.55, 0, { cast: false });
  // gnarled little trunk
  const trunkPts = [
    new THREE.Vector3(0, 0.58, 0),
    new THREE.Vector3(0.07, 1.02, 0.03),
    new THREE.Vector3(-0.06, 1.44, -0.02),
    new THREE.Vector3(0.04, 1.82, 0.03),
  ];
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.06, 6, false), M.woodDeep);
  trunk.castShadow = true;
  inner.add(trunk);
  // branch clusters
  const crown = group(inner, 0.04, 1.82, 0.03);
  const centers = [
    [0, 0.25, 0, 0.44],
    [0.32, 0.12, 0.1, 0.33],
    [-0.32, 0.1, 0.06, 0.34],
    [0.1, 0.02, -0.3, 0.3],
    [-0.12, 0.0, 0.3, 0.3],
  ];
  centers.forEach(([cx, cy, cz, cr], ci) => {
    const blob = sphere(crown, ci % 2 ? M.mossB : M.mossA, cr, cx, cy, cz, { seg: 10, rings: 8, outline: false });
    blob.scale.y = 0.72;
    for (let l = 0; l < 7; l++) {
      const a = rr(0, TAU);
      const rr1 = cr * rr(0.6, 1.05);
      const leaf = new THREE.Mesh(bambooLeafGeo(ci + l), M.leafBamboo);
      leaf.position.set(cx + Math.cos(a) * rr1, cy + rr(-0.05, 0.28), cz + Math.sin(a) * rr1);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = a;
      leaf.rotation.z = rr(-1.1, 1.1);
      leaf.rotation.x = rr(-0.5, 0.5);
      leaf.scale.setScalar(rr(0.7, 1.05));
      crown.add(leaf);
    }
    // golden osmanthus blossoms
    for (let f = 0; f < 6; f++) {
      const a = rr(0, TAU);
      const rr1 = cr * rr(0.6, 1.05);
      sphere(crown, M.flowerYellow, 0.035, cx + Math.cos(a) * rr1, cy + rr(0.0, 0.3), cz + Math.sin(a) * rr1, { seg: 6, rings: 4, cast: false });
    }
  });
  reg.sway.push({ obj: crown, phase, amp: 0.024, speed: 0.8, rx: 0.5 });
  return g;
}

/* ================================================================== */
/*  Stone guardian lion                                                */
/* ================================================================== */

export function makeStoneLion(parent, x, z, o = {}) {
  const s = o.scale ?? 1;
  const g = group(parent, x, 0, z, o.ry ?? 0);
  const inner = group(g);
  inner.scale.setScalar(s);
  // pedestal
  boxB(inner, M.stoneDark, 0.56, 0.2, 0.6, 0, 0, 0, { outline: true });
  boxB(inner, M.stoneMid, 0.5, 0.08, 0.54, 0, 0.2, 0, { outline: true });
  boxB(inner, M.stoneDark, 0.44, 0.16, 0.46, 0, 0.28, 0, { outline: true });
  // little carved plaque
  boxC(inner, M.stonePale, 0.22, 0.07, 0.02, 0, 0.1, 0.305, { cast: false });
  const y0 = 0.44;
  // haunches
  const body = sphere(inner, M.stoneLight, 0.26, 0, y0 + 0.25, -0.05, { seg: 14, rings: 10, outline: false });
  body.scale.set(0.95, 0.95, 1.05);
  const chest = sphere(inner, M.stoneLight, 0.22, 0, y0 + 0.38, 0.07, { seg: 14, rings: 10 });
  chest.scale.set(0.95, 1.05, 0.9);
  // mane curls
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.05 + (i / 8) * 0.9);
    const mx = Math.cos(a) * 0.2 * (i % 2 ? 1 : -1);
    const my = y0 + 0.6 + Math.sin(a) * 0.12;
    sphere(inner, M.stoneMid, 0.078, mx, my, 0.0 + (i % 2 ? 0.06 : -0.04), { seg: 8, rings: 6 });
  }
  // head
  sphere(inner, M.stoneLight, 0.21, 0, y0 + 0.64, 0.08, { seg: 16, rings: 12 });
  // ears
  for (const sx of [-1, 1]) {
    const ear = sphere(inner, M.stoneMid, 0.06, sx * 0.17, y0 + 0.82, 0.02, { seg: 8, rings: 6 });
    ear.scale.set(0.9, 1.15, 0.7);
  }
  // muzzle
  const muzzle = sphere(inner, M.stonePale, 0.1, 0, y0 + 0.58, 0.25, { seg: 12, rings: 8 });
  muzzle.scale.set(1.15, 0.8, 0.8);
  sphere(inner, M.stoneDark, 0.042, 0, y0 + 0.61, 0.33, { seg: 8, rings: 6 });
  // eyes
  for (const sx of [-1, 1]) {
    sphere(inner, M.stoneDeep, 0.028, sx * 0.083, y0 + 0.69, 0.255, { seg: 6, rings: 5, cast: false });
    // brow
    boxC(inner, M.stoneMid, 0.08, 0.024, 0.04, sx * 0.085, y0 + 0.74, 0.245, { rz: sx * 0.28, cast: false });
  }
  // front legs & paws
  for (const sx of [-1, 1]) {
    cyl(inner, M.stoneLight, 0.066, 0.075, 0.32, 8, sx * 0.125, y0 + 0.02, 0.18, { outline: false });
    const paw = sphere(inner, M.stoneMid, 0.09, sx * 0.125, y0, 0.25, { seg: 10, rings: 7 });
    paw.scale.set(1, 0.7, 1.15);
    // toes
    for (const tx of [-0.04, 0, 0.04]) sphere(inner, M.stonePale, 0.024, sx * 0.125 + tx, y0 - 0.02, 0.325, { seg: 6, rings: 4, cast: false });
  }
  // collar + bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.026, 5, 16, Math.PI), M.gold);
  collar.position.set(0, y0 + 0.49, 0.2);
  collar.rotation.x = 0.4;
  collar.rotation.z = Math.PI;
  inner.add(collar);
  sphere(inner, M.gold, 0.058, 0, y0 + 0.42, 0.275, { seg: 10, rings: 8 });
  // tail
  sphere(inner, M.stoneMid, 0.085, 0.05, y0 + 0.35, -0.3, { seg: 8, rings: 6 });
  sphere(inner, M.stoneMid, 0.065, 0.02, y0 + 0.52, -0.32, { seg: 8, rings: 6 });
  return g;
}

/* ================================================================== */
/*  Oil-paper umbrellas                                                */
/* ================================================================== */

let _umbTex = null;
function umbTex() {
  if (!_umbTex) _umbTex = T.umbrellaTexture('#c53f32', '#ffb467', '#ffe0b0');
  return _umbTex;
}

export function makeOpenUmbrella(parent, x, yBase, z, o = {}) {
  const { scale = 1, height = 2.55, R = 1.0, tiltZ = 0.0, tiltX = 0.0, rotY = 0, rimColor = 0x4fe8ff, shaftMat = M.woodDeep } = o;
  const g = group(parent, x, yBase, z, rotY);
  g.rotation.z = tiltZ;
  g.rotation.x = tiltX;
  const inner = group(g);
  inner.scale.setScalar(scale);
  const H = height;
  // shaft
  cyl(inner, shaftMat, 0.026, 0.03, H + 0.14, 8, 0, 0, 0, { outline: false });
  sphere(inner, M.gold, 0.055, 0, H + 0.16, 0, { seg: 10, rings: 7 });
  // canopy lathe
  const drop = R * 0.46;
  const pts = [
    [0.035, H],
    [R * 0.26, H - drop * 0.1],
    [R * 0.56, H - drop * 0.32],
    [R * 0.82, H - drop * 0.64],
    [R, H - drop],
    [R * 0.995, H - drop - 0.035],
    [0.035, H - 0.02],
  ];
  const canopyMat = toon(0xffffff, {
    map: umbTex(),
    side: THREE.DoubleSide,
    emissive: 0x2e0b08,
    emissiveIntensity: 0.55,
  });
  const canopy = lathe(inner, canopyMat, pts.slice(0, 6), 0, 0, 0, 28);
  canopy.castShadow = true;
  // ribs
  const ribMat = M.woodDeep;
  const nRibs = 14;
  for (let i = 0; i < nRibs; i++) {
    const a = (i / nRibs) * TAU;
    const top = new THREE.Vector3(Math.cos(a) * 0.04, H - 0.05, Math.sin(a) * 0.04);
    const mid = new THREE.Vector3(Math.cos(a) * R * 0.62, H - drop * 0.44, Math.sin(a) * R * 0.62);
    const end = new THREE.Vector3(Math.cos(a) * R * 0.99, H - drop - 0.048, Math.sin(a) * R * 0.99);
    const curve = new THREE.QuadraticBezierCurve3(top, mid, end);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.012, 4, false), ribMat);
    inner.add(rib);
  }
  // glowing rim
  const rimMat = neonMaterial(rimColor, 1.55);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.005, 0.014, 5, 48), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = H - drop - 0.042;
  inner.add(rim);
  registerNeon(rimMat, rimColor, 1.55, { min: 0.75, amp: 0.25, speed: 1.2, phase: rr(0, TAU) });
  // hanging tassel at canopy hub
  cyl(inner, M.clothRed, 0.01, 0.014, 0.3, 5, R * 0.25, H - drop * 0.2 - 0.3, 0, { cast: false });
  return g;
}

export function makeClosedUmbrella(parent, x, yBase, z, o = {}) {
  const { scale = 1, height = 1.25, color = 0xd2523c, rz = 0.16, rx = 0.08, ry = 0, handleMat = M.woodDeep } = o;
  const g = group(parent, x, yBase, z, ry);
  g.rotation.z = rz;
  g.rotation.x = rx;
  const inner = group(g);
  inner.scale.setScalar(scale);
  // folded paper body: narrow cone
  const foldMat = toon(color, { emissive: 0x1e0806 });
  cyl(inner, foldMat, 0.035, 0.115, 0.92, 9, 0, 0.18, 0, { cast: true, outline: false });
  // pleat ribs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const rib = cyl(inner, handleMat, 0.008, 0.008, 0.9, 4, Math.cos(a) * 0.078, 0.19, Math.sin(a) * 0.078, { cast: false });
    rib.rotation.z = Math.cos(a) * 0.09;
    rib.rotation.x = -Math.sin(a) * 0.09;
  }
  // tie ring
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.017, 5, 14), M.ceramicCream);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.56;
  inner.add(band);
  // shaft + hooked handle
  cyl(inner, handleMat, 0.02, 0.02, 0.48, 6, 0, -0.26, 0, { cast: false });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 12, Math.PI), handleMat);
  hook.position.set(0.075, -0.26, 0);
  hook.rotation.z = 0;
  inner.add(hook);
  // top tip
  cyl(inner, M.gold, 0.02, 0.026, 0.1, 6, 0, 1.1, 0, { cast: false });
  return g;
}

/* ================================================================== */
/*  Small generic props                                                */
/* ================================================================== */

/** Ceramic storage jar / potted urn via lathe profile. */
export function makeJar(parent, x, z, o = {}) {
  const { r = 0.2, h = 0.42, mat = M.ceramicBlue, lid = false, baseY = 0.0, bodyColor } = o;
  const g = group(parent, x, baseY, z);
  const pts = [
    [0.001, 0],
    [r * 0.62, 0],
    [r * 0.82, h * 0.08],
    [r, h * 0.38],
    [r * 0.98, h * 0.62],
    [r * 0.65, h * 0.82],
    [r * 0.5, h * 0.88],
    [r * 0.56, h * 0.94],
    [r * 0.46, h * 0.94],
    [r * 0.4, h * 0.84],
    [0.001, h * 0.84],
  ];
  const m = lathe(g, mat, lid ? pts.slice(0, 8).concat([[r * 0.46, h * 0.94], [r * 0.3, h * 0.94]]) : pts, 0, 0, 0, 16);
  if (lid) {
    cyl(g, mat === M.ceramicBlue ? M.ceramicWhite : M.ceramicCream, r * 0.52, r * 0.6, 0.055, 14, 0, h * 0.94, 0, { cast: true });
    sphere(g, M.ceramicWhite, r * 0.13, 0, h * 0.94 + 0.08, 0, { seg: 8, rings: 6 });
  }
  // red paper label
  if (o.label) {
    const tex = T.canvasTex(128, 128, (ctx, w, hh) => {
      ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = '#b63a2d';
      rrPathLocal(ctx, 8, 8, w - 16, hh - 16, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe6b8';
      ctx.font = `bold 72px "KaiTi","Microsoft YaHei",serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, w / 2, hh / 2 + 4);
    });
    const pm = plane(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(0.85, 0.85, 0.85) }), r * 0.95, r * 0.95, 0, h * 0.48, r * 1.002, { cast: false });
    pm.material.depthWrite = false;
  }
  return g;
}
function rrPathLocal(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Cup / bowl with simple lathe silhouette. */
export function makeCup(parent, x, y, z, o = {}) {
  const { r = 0.055, h = 0.075, mat = M.ceramicWhite } = o;
  const pts = [
    [0.001, 0],
    [r * 0.55, 0],
    [r * 0.72, h * 0.15],
    [r, h],
    [r * 0.88, h],
    [r * 0.55, h * 0.2],
    [0.001, h * 0.14],
  ];
  return lathe(parent, mat, pts, x, y, z, 12, { cast: false });
}

export function makeTeapot(parent, x, y, z, o = {}) {
  const { s = 1, mat = M.ceramicCream, accent = M.ceramicBlue } = o;
  const g = group(parent, x, y, z);
  g.scale.setScalar(s);
  const body = sphere(g, mat, 0.14, 0, 0.16, 0, { seg: 14, rings: 10 });
  body.scale.set(1.08, 0.92, 1.08);
  // lid
  cyl(g, accent, 0.056, 0.07, 0.035, 12, 0, 0.285, 0, { cast: false });
  sphere(g, accent, 0.032, 0, 0.34, 0, { seg: 8, rings: 6 });
  // spout
  const spoutCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.13, 0.16, 0),
    new THREE.Vector3(0.25, 0.18, 0),
    new THREE.Vector3(0.3, 0.3, 0)
  );
  const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 7, 0.032, 6, false), mat);
  spout.castShadow = true;
  g.add(spout);
  // handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 14, Math.PI * 1.15), mat);
  handle.position.set(-0.14, 0.18, 0);
  handle.rotation.z = -Math.PI * 0.1;
  handle.castShadow = true;
  g.add(handle);
  // painted band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.143, 0.012, 5, 20), accent);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.17;
  g.add(band);
  return g;
}

export function makeBasket(parent, x, y, z, o = {}) {
  const { r = 0.22, h = 0.22, mat = M.woodPale, fill = null, scale = 1 } = o;
  const g = group(parent, x, y, z);
  g.scale.setScalar(scale);
  const pts = [
    [0.001, 0],
    [r * 0.72, 0],
    [r * 0.95, h * 0.3],
    [r, h],
    [r * 0.92, h],
    [r * 0.86, h * 0.34],
    [r * 0.68, h * 0.12],
    [0.001, h * 0.12],
  ];
  lathe(g, mat, pts, 0, 0, 0, 14, { cast: true });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 5, 18), M.woodMid);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = h;
  g.add(rim);
  if (fill) {
    for (let i = 0; i < 8; i++) {
      const a = rr(0, TAU);
      const rd = rr(0, r * 0.62);
      sphere(g, fill, rr(0.045, 0.07), Math.cos(a) * rd, h * 0.78 + rr(-0.01, 0.04), Math.sin(a) * rd, { seg: 7, rings: 5, cast: false });
    }
  }
  return g;
}

export function makeWoodenCrate(parent, x, y, z, o = {}) {
  const { w = 0.5, h = 0.36, d = 0.4, ry = 0, mat = M.woodMid } = o;
  const g = group(parent, x, y, z, ry);
  boxB(g, mat, w, h, d, 0, 0, 0, { outline: true });
  // slats
  for (let i = 0; i < 3; i++) {
    boxC(g, M.woodDeep, w * 0.96, 0.035, 0.025, 0, -h / 2 + (i + 0.5) * (h / 3), d / 2 + 0.013, { cast: false });
    boxC(g, M.woodDeep, 0.025, 0.035, d * 0.96, w / 2 + 0.013, -h / 2 + (i + 0.5) * (h / 3), 0, { cast: false });
  }
  boxC(g, M.woodDeep, 0.05, h * 1.02, 0.04, -w / 2 + 0.05, 0, d / 2 + 0.02, { cast: false });
  boxC(g, M.woodDeep, 0.05, h * 1.02, 0.04, w / 2 - 0.05, 0, d / 2 + 0.02, { cast: false });
  return g;
}
