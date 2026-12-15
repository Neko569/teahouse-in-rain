import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar, holoPlane, neonMaterial, registerNeon } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addEave, addLattice, addLantern, addPaperLamp, makeJar, makeBasket, makePottedTree, makeWoodenCrate, makeCup } from '../props.js';
import { addRoundWindow, addRidgeHorn, addDougong, addNoren, addBambooBlind } from './common.js';
import { buildTeaInterior, TEA } from '../interiors/tea.js';

function shopDoorLeaf(parent, x, yBase, z, w, h) {
  const g = group(parent, x, yBase, z);
  const lowerH = h * 0.4, upperH = h - lowerH;
  // lower wood panel
  boxB(g, M.woodRedDark, 0.055, lowerH, w, 0, 0, -w / 2, { outline: true });
  boxB(g, M.woodRed, 0.075, lowerH - 0.22, w - 0.2, 0, 0.11, -w / 2, { outline: true });
  // paper upper
  const paperMat = new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.3, 1.14, 0.86), side: THREE.DoubleSide });
  plane(g, paperMat, w - 0.1, upperH - 0.08, 0.0, lowerH + upperH / 2, -w / 2, { ry: Math.PI / 2, cast: false });
  // frame stiles & rails
  boxB(g, M.woodRedDark, 0.065, h, 0.07, 0, 0, -0.035, { outline: true });
  boxB(g, M.woodRedDark, 0.065, h, 0.07, 0, 0, -w + 0.035, { outline: true });
  boxB(g, M.woodRedDark, 0.065, 0.07, w, 0, 0, -w / 2, { outline: true });
  boxB(g, M.woodRedDark, 0.065, 0.075, w, 0, h - 0.075, -w / 2, { outline: true });
  boxB(g, M.woodRed, 0.07, 0.055, w, 0, lowerH - 0.03, -w / 2, { outline: true });
  // lattice over paper
  for (const f of [0.25, 0.5, 0.75]) {
    boxB(g, M.woodDeep, 0.035, upperH - 0.08, 0.028, 0.032, lowerH + 0.02, -w * f, { cast: false });
  }
  for (let i = 1; i < 4; i++) {
    boxB(g, M.woodDeep, 0.035, 0.028, w - 0.1, 0.032, lowerH + (upperH * i) / 4, -w / 2, { cast: false });
  }
  // handle ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 14), M.gold);
  ring.position.set(0.06, lowerH + 0.08, -w + 0.14);
  ring.rotation.y = Math.PI / 2;
  g.add(ring);
  sphere(g, M.gold, 0.03, 0.06, lowerH + 0.15, -w + 0.14, { seg: 6, rings: 5, cast: false });
  return g;
}

function makeAcUnit(parent, x, y, z, ry = 0, o = {}) {
  const g = group(parent, x, y, z, ry);
  const w = o.w ?? 0.78, h = o.h ?? 0.52, d = 0.32;
  boxB(g, M.plasticWhite, w, h, d, 0, 0, d / 2, { outline: true });
  // fan grille
  const fan = new THREE.Mesh(new THREE.TorusGeometry(h * 0.34, 0.028, 6, 20), M.metalDark);
  fan.position.set(-w * 0.14, h * 0.5, d + 0.012);
  g.add(fan);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    boxC(g, M.metalGray, h * 0.62, 0.022, 0.025, -w * 0.14, h * 0.5, d + 0.015, { rz: a, cast: false });
  }
  sphere(g, M.metalDark, h * 0.12, -w * 0.14, h * 0.5, d + 0.02, { seg: 8, rings: 6, cast: false });
  // side vent slats
  for (let i = 0; i < 4; i++) boxC(g, M.metalGray, w * 0.2, 0.022, 0.02, w * 0.3, h * 0.25 + i * 0.075, d + 0.01, { cast: false });
  // little bracket feet
  for (const sx of [-1, 1]) boxC(g, M.metalDark, 0.06, 0.07, d + 0.12, sx * w * 0.38, -0.04, d / 2, { outline: true });
  // tiny blue status led
  sphere(g, glow(0x55e8ff, 2.0), 0.022, w * 0.38, h * 0.82, d + 0.02, { seg: 6, rings: 4, cast: false });
  return g;
}

function mossPatch(parent, x, y, z, r, ry = 0, col = 0) {
  const g = group(parent, x, y, z, ry);
  const mat = col === 0 ? M.mossA : col === 1 ? M.mossB : M.mossC;
  for (let i = 0; i < 5; i++) {
    const a = rr(0, TAU), d = rr(0, r * 0.7);
    const s = sphere(g, i % 2 ? mat : (col === 0 ? M.mossC : M.mossA), r * rr(0.25, 0.45), Math.cos(a) * d, Math.sin(a) * d * 0.4, 0.01, { seg: 7, rings: 5, cast: false });
    s.scale.set(1.2, 0.7, 0.25);
  }
  return g;
}

function makeVine(parent, x, yTop, z, len, ry = 0, seed = 1) {
  const g = group(parent, x, yTop, z, ry);
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pts.push(new THREE.Vector3(Math.sin(t * 5 + seed) * 0.1, -t * len, 0.04 + Math.sin(t * 3 + seed) * 0.03));
  }
  const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.022, 5, false), M.bambooStalkDark);
  g.add(stem);
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10;
    const leaf = sphere(g, i % 2 ? M.mossB : M.mossA, 0.085, Math.sin(t * 5 + seed) * 0.1 + (i % 2 ? 0.09 : -0.09), -t * len, 0.06, { seg: 6, rings: 4, cast: false });
    leaf.scale.set(1.1, 0.8, 0.35);
    leaf.rotation.z = i % 2 ? 0.6 : -0.6;
  }
  return g;
}

export function buildTeaShop(root) {
  const g = group(root);
  const T_ = TEA;
  const xf = 4.1;             // street face
  const xc = xf - 0.07;
  const th = 0.14;
  const y0 = 0.26, yTop = 3.16;
  const z0 = -5.5, z1 = 3.85;

  /* ---------------- plinth & base ---------------- */
  boxB(g, M.stoneDark, 3.16, 0.3, 9.48, 2.63, 0, -0.82, { outline: true });
  boxB(g, M.stoneMid, 3.22, 0.04, 9.5, 2.63, 0.24, -0.82, { outline: false });

  /* ---------------- front wall (street facade) ---------------- */
  const wall = (za, zb, ya, yb, mat = M.plaster, outline = true) => boxB(g, mat, th, yb - ya, zb - za, xc, ya, (za + zb) / 2, { outline });
  const W1 = { z0: -5.08, z1: -2.42, y0: 1.12, y1: 2.66 };
  const W2 = { z0: -1.92, z1: 1.62, y0: 1.26, y1: 2.62 };
  const D = { z0: 2.2, z1: 3.2, y0: 0.28, y1: 2.45 };
  // piers
  wall(z0, W1.z0, y0, yTop);
  wall(W1.z1, W2.z0, y0, yTop);
  wall(W2.z1, D.z0, y0, yTop);
  wall(D.z1, z1, y0, yTop);
  // sills & headers
  wall(W1.z0, W1.z1, y0, W1.y0, M.woodRedDark);
  wall(W1.z0, W1.z1, W1.y1, yTop, M.plaster);
  wall(W2.z0, W2.z1, y0, W2.y0, M.woodRedDark);
  wall(W2.z0, W2.z1, W2.y1, yTop, M.plaster);
  wall(D.z0, D.z1, D.y1, yTop, M.woodRedDark);
  // brick dado along the facade
  for (const [za, zb] of [[z0, W1.z0], [W1.z1, W2.z0], [W2.z1, D.z0], [D.z1, z1]]) {
    boxC(g, M.brickShade, 0.035, 0.46, zb - za, xf + 0.012, y0 + 0.23, (za + zb) / 2, { cast: false });
  }

  /* ---------------- big lattice window W1 (open, interior visible) ---------------- */
  const w1cx = (W1.z0 + W1.z1) / 2, w1cy = (W1.y0 + W1.y1) / 2;
  addLattice(g, { x: xf + 0.035, y: w1cy, z: w1cx, ry: Math.PI / 2, w: W1.z1 - W1.z0, h: W1.y1 - W1.y0, mat: M.woodDeep, cell: 0.3, rows: 5, barW: 0.045, frameW: 0.09, pattern: 'step', outline: true });
  boxC(g, M.woodDeep, 0.24, 0.085, W1.z1 - W1.z0 + 0.24, xf + 0.06, W1.y0 - 0.03, w1cx, { outline: true });
  boxC(g, M.woodRedDark, 0.24, 0.09, W1.z1 - W1.z0 + 0.24, xf + 0.06, W1.y1 + 0.04, w1cx, { outline: true });
  // raised panels under W1
  for (let i = 0; i < 2; i++) {
    const pz = W1.z0 + (i + 0.5) * ((W1.z1 - W1.z0) / 2);
    boxC(g, M.woodRed, 0.035, 0.56, (W1.z1 - W1.z0) / 2 - 0.18, xf + 0.025, y0 + 0.5, pz, { outline: true });
    boxC(g, M.goldDark, 0.022, 0.11, 0.11, xf + 0.05, y0 + 0.5, pz, { rz: Math.PI / 4, cast: false });
  }
  // bamboo blind half-rolled over W1
  addBambooBlind(g, { x: xf + 0.16, y: W1.y1 - 0.01, z: w1cx, ry: Math.PI / 2, w: W1.z1 - W1.z0 - 0.14, h: 0.42, tilt: 0.14 });

  /* ---------------- serving window W2 ---------------- */
  const w2cx = (W2.z0 + W2.z1) / 2;
  // heavy timber frame
  boxC(g, M.woodRedDark, 0.25, 0.12, W2.z1 - W2.z0 + 0.3, xf + 0.05, W2.y1 + 0.05, w2cx, { outline: true });
  boxC(g, M.woodRed, 0.3, 0.07, W2.z1 - W2.z0 + 0.36, xf + 0.08, W2.y0 + 0.035, w2cx, { outline: true });
  for (const pz of [W2.z0 - 0.06, W2.z1 + 0.06]) {
    boxB(g, M.woodRed, 0.24, W2.y1 - W2.y0 + 0.14, 0.13, xf + 0.05, W2.y0 - 0.04, pz, { outline: true });
    boxC(g, M.goldDark, 0.26, 0.05, 0.15, xf + 0.05, W2.y0 + 0.2, pz, { cast: false });
  }
  boxC(g, M.woodDeep, 0.07, W2.y1 - W2.y0 - 0.1, 0.09, xf - 0.05, (W2.y0 + W2.y1) / 2, W2.z1 - 0.06, { outline: false });
  boxC(g, M.woodDeep, 0.07, W2.y1 - W2.y0 - 0.1, 0.09, xf - 0.05, (W2.y0 + W2.y1) / 2, W2.z0 + 0.06, { outline: false });
  // roll blind at the top of the serving hatch
  addBambooBlind(g, { x: xf + 0.22, y: W2.y1 - 0.04, z: w2cx, ry: Math.PI / 2, w: W2.z1 - W2.z0 - 0.16, h: 0.4, tilt: 0.12 });
  // raised display shelf that lifts the goods into view
  boxC(g, M.woodMid, 0.34, 0.05, W2.z1 - W2.z0 - 0.3, xf + 0.02, W2.y0 + 0.19, w2cx, { outline: true });
  // goods on the window shelf: baskets, jars, steamer stack, tea tins
  const shelfY = W2.y0 + 0.215;
  makeBasket(g, xf + 0.03, shelfY, -1.52, { r: 0.19, h: 0.16, fill: M.flowerYellow });
  makeJar(g, xf + 0.03, -1.12, { r: 0.13, h: 0.32, mat: M.ceramicBlue, baseY: shelfY, lid: true, label: '茶' });
  makeJar(g, xf + 0.0, -0.82, { r: 0.115, h: 0.28, mat: M.ceramicCream, baseY: shelfY, lid: true });
  // steamer stack
  for (let i = 0; i < 3; i++) {
    cyl(g, toon(0xd8b57a), 0.2, 0.2, 0.12, 16, xf + 0.02, shelfY + i * 0.125, -0.4 + 0, { outline: true });
    cyl(g, M.woodMid, 0.21, 0.21, 0.028, 16, xf + 0.02, shelfY + 0.1 + i * 0.125, -0.4, { cast: false });
  }
  const lid = sphere(g, toon(0xc9a469), 0.2, xf + 0.02, shelfY + 0.375, -0.4, { seg: 14, rings: 8 });
  lid.scale.set(1, 0.42, 1);
  makeBasket(g, xf + 0.02, shelfY, 0.08, { r: 0.17, h: 0.14, fill: M.flowerPink, scale: 0.95 });
  for (let i = 0; i < 3; i++) {
    const col = [M.ceramicRed, M.ceramicGreen, M.ceramicBlue][i];
    cyl(g, col, 0.06, 0.06, 0.19, 12, xf + 0.02, shelfY, 0.46 + i * 0.075, { cast: true });
    cyl(g, M.gold, 0.064, 0.064, 0.03, 12, xf + 0.02, shelfY + 0.16, 0.46 + i * 0.075, { cast: false });
  }
  makeJar(g, xf + 0.0, 0.86, { r: 0.14, h: 0.34, mat: M.ceramicRed, baseY: shelfY, lid: true });
  makeBasket(g, xf + 0.02, shelfY, 1.24, { r: 0.18, h: 0.15, fill: M.woodPale });
  // steaming cup and hanging tea tag
  makeCup(g, xf + 0.05, shelfY, 1.44, { r: 0.05, h: 0.06 });
  // little calligraphy tags hanging along the hatch
  ['龙井', '毛峰', '红袍', '花茶'].forEach((txt, i) => {
    const pz = -1.6 + i * 0.72 + 0.28;
    const tm = new THREE.MeshBasicMaterial({ map: T.cakeTagTexture(txt), color: new THREE.Color(1.0, 0.96, 0.88), side: THREE.DoubleSide });
    plane(g, tm, 0.22, 0.13, xf + 0.2, W2.y1 - 0.12, pz, { ry: Math.PI / 2, rz: rr(-0.05, 0.05) });
    cyl(g, M.clothRed, 0.008, 0.008, 0.12, 4, xf + 0.2, W2.y1 - 0.005, pz, { cast: false });
  });

  /* ---------------- pent awning over the serving hatch ---------------- */
  addEave(g, {
    x: 4.2,
    y: 2.99,
    z: -0.15,
    rotY: Math.PI / 2,
    length: 3.92,
    depth: 0.86,
    angle: 0.34,
    neon: 0xff5ed2,
    neonI: 1.95,
    spacing: 0.22,
    horns: false,
    stripInset: 0.35,
    tileRadius: 0.062,
  });
  // magenta bar + cyan bar along the top and bottom of the hatch
  neonBar(g, 0x55e6ff, 0.05, 0.045, 3.36, xf + 0.125, W2.y0 + 0.025, w2cx, { intensity: 2.0, speed: 1.25, phase: 0.9 });
  neonBar(g, 0x55e6ff, 0.045, 0.045, 0.45, xf + 0.06, 1.75, W2.z0 - 0.06, { intensity: 1.7, speed: 1.4 });
  neonBar(g, 0xff5ed2, 0.045, 0.045, 0.45, xf + 0.06, 1.75, W2.z1 + 0.06, { intensity: 1.7, speed: 1.2, phase: 2.1 });
  neonBar(g, 0xff5ed2, 0.045, 0.045, 2.0, xf + 0.07, 0.44, -3.75, { intensity: 1.7, speed: 1.5, phase: 1.0 });
  neonBar(g, 0x55e6ff, 0.045, 0.045, 1.0, xf + 0.07, 0.44, 2.7, { intensity: 1.6, speed: 1.1, phase: 0.4 });

  /* ---------------- menu board on the pier between windows ---------------- */
  const mb = group(g, xf + 0.07, 1.96, -2.18, Math.PI / 2);
  boxC(mb, M.woodBlack, 0.46, 0.7, 0.06, 0, 0, 0, { outline: true });
  plane(mb, new THREE.MeshBasicMaterial({ map: T.menuBoardTexture(), color: new THREE.Color(1.0, 0.97, 0.92) }), 0.42, 0.64, 0, 0, 0.036, {});
  boxC(mb, M.goldDark, 0.5, 0.045, 0.075, 0, 0.36, 0, { cast: false });
  boxC(mb, M.goldDark, 0.5, 0.045, 0.075, 0, -0.36, 0, { cast: false });
  cyl(mb, M.woodDeep, 0.02, 0.02, 0.24, 6, -0.18, 2.32 + 0 - 2.32 + 0.36 + 0.0, 0, { cast: false });

  /* ---------------- doorway: frame, noren, swinging door ---------------- */
  boxC(g, M.woodRedDark, 0.26, 0.13, D.z1 - D.z0 + 0.4, xf + 0.04, D.y1 + 0.04, (D.z0 + D.z1) / 2, { outline: true });
  for (const pz of [D.z0 - 0.06, D.z1 + 0.06]) boxB(g, M.woodRed, 0.24, D.y1 - y0 + 0.1, 0.12, xf + 0.04, y0 - 0.02, pz, { outline: true });
  boxC(g, M.stonePale, 0.42, 0.08, 1.5, 4.34, 0.05, (D.z0 + D.z1) / 2, { outline: true });
  boxC(g, M.stoneMid, 0.3, 0.04, 1.3, 4.34, 0.11, (D.z0 + D.z1) / 2, { outline: true });
  addNoren(g, { x: xf - 0.09, yTop: D.y1 - 0.04, z: (D.z0 + D.z1) / 2 - 0.03, ry: Math.PI / 2, chars: ['听', '雨', '茶'], panelW: 0.31, panelH: 0.66, gap: 0.03, amp: 0.045, speed: 1.05 });
  const doorG = shopDoorLeaf(g, xf + 0.05, 0.3, D.z1 - 0.02, 0.96, 2.12);
  reg.doors.push({ type: 'hinge', obj: doorG, base: 0, range: -1.34, period: 17, phase: 3.5, openFrac: 0.68, offset: 0.36 });

  /* ---------------- neon "营业中" tag & lanterns over the street ---------------- */
  holoPlane(g, T.holoTagTexture('营业中', '#ffd6f4', '#ff5ed2', 'OPEN  ·  茶'), 0.8, 0.4, 4.32, 2.95, 2.7, { ry: Math.PI / 2, intensity: 1.45, seed: 3.1, glitch: 0.8, base: 0.1 });

  const lanternArmZ = [-4.3, -1.9, 0.9, 2.9];
  lanternArmZ.forEach((lz, i) => {
    const ax = 4.2, ay = 3.42;
    const arm = cyl(g, M.woodDeep, 0.028, 0.036, 1.2, 6, ax + 0.5, ay, lz, { rz: Math.PI / 2 - 0.12, cast: false });
    const brace = cyl(g, M.woodDeep, 0.022, 0.022, 0.62, 5, ax + 0.24, ay - 0.14, lz, { rz: 0.85, cast: false });
    addLantern(g, 5.2, 3.36, lz, { r: 0.24, h: 0.44, char: i % 2 ? '雨' : '茶', string: 0.24, tassel: 0.34, intensity: 1.66, phase: i * 1.3 });
  });

  /* ---------------- main roof ---------------- */
  addEave(g, {
    x: 4.12,
    y: 3.7,
    z: -0.82,
    rotY: Math.PI / 2,
    length: 9.5,
    depth: 1.56,
    angle: 0.32,
    neon: 0xff5ed2,
    neonI: 2.05,
    spacing: 0.25,
    hornSize: 1.05,
    stripInset: 0.58,
  });
  addEave(g, {
    x: 1.14,
    y: 3.72,
    z: -0.82,
    rotY: -Math.PI / 2,
    length: 9.46,
    depth: 0.6,
    angle: 0.36,
    strip: false,
    horns: false,
    spacing: 0.26,
    tileRadius: 0.065,
    slabMat: M.tileMid,
  });
  // ridge
  boxC(g, M.tileDark, 0.25, 0.16, 9.56, 2.62, 3.84, -0.82, { outline: true });
  boxC(g, M.tileMid, 0.13, 0.08, 9.62, 2.62, 3.97, -0.82, { cast: false });
  for (let i = 0; i < 15; i++) sphere(g, M.tileLight, 0.07, 2.62, 4.04, -5.35 + i * 0.65, { seg: 8, rings: 6, cast: false });
  addRidgeHorn(g, 'z', 2.62, 3.92, -5.6, -1, 0.95);
  addRidgeHorn(g, 'z', 2.62, 3.92, 3.96, 1, 0.95);
  sphere(g, M.gold, 0.1, 2.62, 4.14, -0.82, { seg: 10, rings: 7 });

  // top beam & brackets under the front eave
  boxC(g, M.woodDeep, 0.26, 0.24, 9.4, xf + 0.0, 3.0, -0.82, { outline: true });
  boxC(g, M.woodRed, 0.3, 0.075, 9.46, xf + 0.01, 3.15, -0.82, { outline: true });
  for (const bz of [-5.3, -3.4, -1.45, 0.4, 2.3, 3.7]) {
    addDougong(g, xf + 0.02, 3.05, bz, Math.PI / 2, 0.82);
  }

  /* ---------------- back wall along the courtyard (x≈1.1) ---------------- */
  boxB(g, M.plaster, 0.16, 3.1, 9.48, 1.1, 0.28, -0.82, { outline: true });
  boxB(g, M.stoneDark, 0.22, 0.3, 9.5, 1.1, 0, -0.82, { outline: true });
  // little lit window + wall dressing on the courtyard side
  plane(g, new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.2, 1.04, 0.76) }), 0.9, 1.0, 1.01, 1.95, 0.7, { ry: -Math.PI / 2, cast: false });
  addLattice(g, { x: 0.99, y: 1.95, z: 0.7, ry: -Math.PI / 2, w: 0.98, h: 1.08, mat: M.woodDeep, cell: 0.25, rows: 4, barW: 0.04, frameW: 0.08, pattern: 'step', outline: true });
  boxC(g, M.woodDeep, 0.16, 0.07, 1.12, 0.98, 1.37, 0.7, { outline: true });
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(2), color: new THREE.Color(0.85, 0.88, 0.95) }), 0.42, 0.58, 1.03, 1.75, -2.2, { ry: -Math.PI / 2, rz: 0.04, cast: false });
  // pipes + moss on courtyard side
  cyl(g, M.metalGray, 0.05, 0.05, 3.0, 8, 1.0, 0.3, -3.9, { cast: false });
  cyl(g, M.metalGray, 0.035, 0.035, 2.9, 8, 1.0, 0.3, 2.85, { cast: false });
  mossPatch(g, 0.99, 0.55, 2.4, 0.42, Math.PI / 2, 1);
  mossPatch(g, 0.99, 0.4, -3.2, 0.36, Math.PI / 2, 0);

  /* ---------------- side wall z0 (hidden side) ---------------- */
  boxB(g, M.plaster, 2.96, 3.0, 0.16, 2.62, 0.26, z0, { outline: true });

  /* ================================================================ */
  /*  Stepped horse-head gable wall facing the street corner (+z)      */
  /* ================================================================ */
  const gz = 3.93; // wall centre plane
  const gt = 0.32;
  const gFront = gz + gt / 2; // 4.09
  const steps = [
    { x0: 0.95, x1: 1.62, top: 4.72 },
    { x0: 1.62, x1: 2.46, top: 5.42 },
    { x0: 2.46, x1: 3.56, top: 6.08 },
    { x0: 3.56, x1: 4.3, top: 5.3 },
  ];
  steps.forEach((s, i) => {
    const w = s.x1 - s.x0, cx = (s.x0 + s.x1) / 2;
    boxB(g, i === 3 ? M.plaster : M.plaster, w, s.top - 0.26, gt, cx, 0.26, gz, { outline: true });
    // brick / stone base course
    boxB(g, M.stoneDark, w + 0.04, 0.62, gt + 0.06, cx, 0, gz, { outline: true });
    // tiled cap (two slopes) + ridge
    boxC(g, M.tileDark, w + 0.24, 0.1, gt + 0.46, cx, s.top + 0.03, gz, { outline: true });
    boxC(g, M.tileDark, w + 0.3, 0.07, 0.34, cx, s.top + 0.115, gz, { rz: 0, ry: 0, outline: true });
    boxC(g, M.tileMid, w + 0.34, 0.075, 0.16, cx, s.top + 0.18, gz, { cast: false });
    // knobs along the cap ridge
    const n = Math.max(2, Math.round(w / 0.34));
    for (let k = 0; k < n; k++) {
      const kx = s.x0 + 0.1 + ((w - 0.2) * k) / (n - 1);
      sphere(g, M.tileLight, 0.06, kx, s.top + 0.25, gz, { seg: 7, rings: 5, cast: false });
    }
    // upturned horns at the outer ends of the cap
    addRidgeHorn(g, 'x', s.x0 + 0.02, s.top + 0.16, gz, -1, 0.72);
    addRidgeHorn(g, 'x', s.x1 - 0.02, s.top + 0.16, gz, 1, 0.72);
    // neon accent under each cap (alternating cyan / magenta)
    const nc = i % 2 === 0 ? 0x55e6ff : 0xff5ed2;
    neonBar(g, nc, w - 0.22, 0.045, 0.045, cx, s.top - 0.07, gFront + 0.03, { intensity: 1.95, speed: 1.15, phase: i * 1.4 });
    // vertical neon joins at the steps
    if (i > 0) neonBar(g, 0xff5ed2, 0.04, 0.4, 0.045, s.x0 + 0.07, (s.top + steps[i - 1].top) / 2 + 0.18, gFront + 0.03, { intensity: 1.8, speed: 1.5, phase: i });
  });
  // plaster panel grooves & moss streaks on the gable
  boxC(g, M.stoneDark, 3.3, 0.08, 0.02, 2.62, 2.95, gFront + 0.01, { cast: false });
  mossPatch(g, 1.38, 4.42, gFront + 0.012, 0.42, 0, 0);
  mossPatch(g, 3.86, 4.95, gFront + 0.012, 0.38, 0, 1);
  mossPatch(g, 2.08, 5.06, gFront + 0.012, 0.34, 0, 2);
  mossPatch(g, 3.2, 3.05, gFront + 0.012, 0.46, 0, 1);
  makeVine(g, 1.72, 4.7, gFront + 0.03, 1.25, 0, 1.2);
  makeVine(g, 2.56, 5.32, gFront + 0.03, 0.9, 0, 2.6);
  makeVine(g, 3.68, 4.7, gFront + 0.03, 1.35, 0, 4.1);
  makeVine(g, 1.18, 3.9, gFront + 0.03, 0.8, 0, 5.3);

  // round lit window in the middle-high step
  addRoundWindow(g, 2.05, 4.52, gFront + 0.012, 0.4, { sides: 24, warm: true, pattern: 'lattice', glowI: 1.15 });

  /* ---------------- big vertical neon sign "听雨茶肆" ---------------- */
  const sg = group(g, 3.05, 4.42, gFront + 0.14);
  // support brackets back to the wall
  for (const sy of [-1.05, 1.05]) {
    boxC(sg, M.metalDark, 0.08, 0.08, 0.3, 0, sy, -0.13, { outline: true });
    boxC(sg, M.metalDark, 0.42, 0.07, 0.07, 0, sy, -0.26, { outline: true });
  }
  // sign box
  boxC(sg, M.woodBlack, 0.66, 2.5, 0.11, 0, 0, 0, { outline: true });
  boxC(sg, M.goldDark, 0.72, 0.07, 0.15, 0, 1.27, 0, { cast: false });
  boxC(sg, M.goldDark, 0.72, 0.07, 0.15, 0, -1.27, 0, { cast: false });
  const signMat = new THREE.MeshBasicMaterial({
    map: T.signTexture('听雨茶肆', { vertical: true, color: '#ffe4ae', glow: '#ffa64a', accent: '#ffd08a', border: '#59e6ff', bg: '#160d1e', tintA: 'rgba(120,52,24,0.6)', tintB: 'rgba(30,18,70,0.6)' }),
    transparent: true,
    color: new THREE.Color(1.24, 1.18, 1.08),
    depthWrite: false,
  });
  plane(sg, signMat, 0.6, 2.38, 0, 0, 0.062, { renderOrder: 3 });
  // neon frame bars
  neonBar(sg, 0x55e6ff, 0.045, 2.56, 0.055, -0.37, 0, 0.03, { intensity: 2.15, speed: 1.2, phase: 0.2 });
  neonBar(sg, 0xff5ed2, 0.045, 2.56, 0.055, 0.37, 0, 0.03, { intensity: 2.15, speed: 1.3, phase: 1.6 });
  neonBar(sg, 0x55e6ff, 0.78, 0.045, 0.055, 0, 1.3, 0.03, { intensity: 2.1, speed: 1.1, phase: 2.4 });
  neonBar(sg, 0xff5ed2, 0.78, 0.045, 0.055, 0, -1.3, 0.03, { intensity: 2.1, speed: 1.25, phase: 0.8 });
  // top crown: little roof + glowing orb
  boxC(sg, M.tileDark, 0.86, 0.09, 0.3, 0, 1.36, 0.02, { outline: true });
  const orb = sphere(sg, glow(0xffc06a, 2.1), 0.1, 0, 1.5, 0.03, { seg: 10, rings: 8, cast: false });

  // second smaller hanging blade sign near the corner (茶)
  const sg2 = group(g, 4.02, 3.45, gFront + 0.42);
  boxC(sg2, M.metalDark, 0.3, 0.06, 0.3, 0, 0.42, -0.2, { outline: true });
  boxC(sg2, M.woodBlack, 0.36, 0.86, 0.09, 0, 0, 0, { outline: true });
  const s2mat = new THREE.MeshBasicMaterial({ map: T.signTexture('茶', { vertical: false, color: '#b9f8ff', glow: '#3fdcff', accent: '#b9f8ff', border: '#ff5ed2', bg: '#0b1428' }), transparent: true, color: new THREE.Color(1.15, 1.12, 1.1), depthWrite: false });
  plane(sg2, s2mat, 0.32, 0.78, 0, 0, 0.05, { renderOrder: 3 });
  neonBar(sg2, 0xff5ed2, 0.4, 0.04, 0.05, 0, 0.45, 0.02, { intensity: 2.0, speed: 1.4, phase: 0.5 });
  neonBar(sg2, 0xff5ed2, 0.4, 0.04, 0.05, 0, -0.45, 0.02, { intensity: 2.0, speed: 1.4, phase: 2.2 });

  /* ---------------- AC units, pipes, posters on the gable ---------------- */
  makeAcUnit(g, 1.38, 3.1, gFront + 0.01, 0, { w: 0.72, h: 0.5 });
  makeAcUnit(g, 3.98, 3.52, gFront + 0.01, 0, { w: 0.5, h: 0.4 });
  // conduit pipes & cable tray with glowing cyan strip
  cyl(g, M.metalGray, 0.04, 0.04, 2.9, 8, 1.02, 0.64, gFront + 0.05, { cast: false });
  cyl(g, M.metalGray, 0.028, 0.028, 2.4, 8, 1.94, 0.64, gFront + 0.05, { cast: false });
  boxC(g, M.metalDark, 0.18, 0.05, 0.12, 2.9, 2.86, gFront + 0.06, { cast: false });
  cyl(g, M.metalGray, 0.032, 0.032, 2.6, 8, 4.14, 0.64, gFront + 0.05, { cast: false });
  // posters on the lower wall
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(0), color: new THREE.Color(0.92, 0.92, 1.0) }), 0.46, 0.64, 1.5, 1.72, gFront + 0.016, { rz: -0.035 });
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(1), color: new THREE.Color(0.9, 0.9, 1.0) }), 0.46, 0.64, 2.5, 1.68, gFront + 0.016, { rz: 0.025 });
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(2), color: new THREE.Color(0.9, 0.9, 1.0) }), 0.4, 0.56, 3.34, 1.7, gFront + 0.016, { rz: -0.02 });
  // glowing rune strip across the gable base
  const rune = new THREE.MeshBasicMaterial({ map: T.runesTexture(7, '#8ff2ff', '#ff86e0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  plane(g, rune, 3.0, 0.26, 2.62, 2.55, gFront + 0.02, { renderOrder: 6 });
  // wall-mounted cctv camera at the street corner (seen from the street)
  const camG = group(g, 4.24, 3.22, 4.2, 0.5);
  boxC(camG, M.metalPale, 0.07, 0.07, 0.34, 0, 0, -0.16, { outline: true });
  boxC(camG, M.plasticWhite, 0.17, 0.15, 0.34, 0, -0.03, 0.08, { outline: true, rx: 0.3 });
  const lens = cyl(camG, M.black, 0.06, 0.065, 0.06, 12, 0, -0.06, 0.24, { rx: Math.PI / 2 - 0.3, cast: false });
  sphere(camG, glow(0xff4a58, 2.4), 0.022, 0.065, -0.02, 0.2, { seg: 6, rings: 4, cast: false });
  const camLens = sphere(camG, glow(0x8fe8ff, 1.4), 0.035, 0, -0.05, 0.285, { seg: 8, rings: 6, cast: false });
  reg.cctvs.push({ obj: camG, lens: camLens, baseRy: 0.5 });

  // small moss & wet streaks low on the gable
  mossPatch(g, 2.95, 0.72, gFront + 0.012, 0.4, 0, 0);

  /* ---------------- interior ---------------- */
  buildTeaInterior(g, T_);

  return g;
}
