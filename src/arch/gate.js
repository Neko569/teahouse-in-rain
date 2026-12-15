import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar, holoPlane, holoMaterial } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addEave, addLattice, addLantern, makeStoneLion } from '../props.js';
import { addRoundWindow, addWallCoping, addRidgeHorn, addDougong } from './common.js';

function makeDoorLeaf(parent, hingeX, hingeZ, yBase, w, h, dir = 1, o = {}) {
  const g = group(parent, hingeX, yBase, hingeZ, o.ry || 0);
  const mat = o.mat || M.woodRedDark;
  const panelMat = o.panelMat || M.woodRed;
  const cx = (dir * w) / 2;
  boxB(g, mat, w, h, 0.075, cx, 0, 0, { outline: true });
  // raised panels
  const pw = w - 0.2;
  for (const [py, ph] of [
    [h * 0.12, h * 0.32],
    [h * 0.56, h * 0.32],
  ]) {
    boxC(g, panelMat, pw, ph, 0.036, cx, py + ph / 2, 0.052, { outline: true });
    boxC(g, M.goldDark, pw * 0.56, 0.028, 0.022, cx, py + ph / 2, 0.076, { outline: false, rx: 0 });
  }
  // rails
  boxC(g, M.woodDeep, w + 0.02, 0.07, 0.09, cx, 0.035, 0, { outline: false });
  boxC(g, M.woodDeep, w + 0.02, 0.07, 0.09, cx, h - 0.035, 0, { outline: false });
  boxC(g, M.woodDeep, 0.06, h, 0.09, dir * 0.03, h / 2, 0, { outline: false });
  boxC(g, M.woodDeep, 0.06, h, 0.09, dir * (w - 0.03), h / 2, 0, { outline: false });
  // brass studs
  const studGeo = new THREE.SphereGeometry(0.033, 8, 6);
  const studMat = M.gold;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const sx = dir * (0.17 + c * ((w - 0.34) / 2));
      const sy = 0.34 + r * ((h - 0.68) / 3);
      const st = new THREE.Mesh(studGeo, studMat);
      st.position.set(sx, sy, 0.085);
      st.castShadow = false;
      g.add(st);
    }
  }
  // ring handle
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.017, 6, 14), M.gold);
  ring.position.set(dir * (w - 0.17), h * 0.5, 0.09);
  g.add(ring);
  const boss = sphere(g, M.gold, 0.045, dir * (w - 0.17), h * 0.5 + 0.08, 0.085, { seg: 8, rings: 6, cast: false });
  return g;
}

export function buildGate(root) {
  const g = group(root);
  const zc = 3.72;
  const th = 0.36;
  const zf = zc + th / 2; // front face z=3.90

  /* ---------------- blue-brick compound wall ---------------- */
  // left section
  boxB(g, M.stoneDark, 6.7, 0.34, 0.44, -6.05, 0, zc, { outline: true });
  boxB(g, M.brick, 6.66, 2.46, th, -6.05, 0.32, zc, { outline: true });
  addWallCoping(g, -9.4, -2.72, zc, 2.78, { depth: 0.56 });
  // right of gate
  boxB(g, M.stoneDark, 1.66, 0.34, 0.44, 0.3, 0, zc, { outline: true });
  boxB(g, M.brick, 1.6, 2.46, th, 0.31, 0.32, zc, { outline: true });
  addWallCoping(g, -0.48, 1.12, zc, 2.78, { depth: 0.56 });
  // above gate
  boxB(g, M.brick, 2.24, 0.42, th, -1.6, 2.38, zc, { outline: true });

  // wet-looking neon inlay along wall top
  neonBar(g, 0x46e2ff, 2.9, 0.035, 0.03, -7.75, 2.62, zf + 0.02, { intensity: 1.8, speed: 1.1 });
  neonBar(g, 0x46e2ff, 1.25, 0.035, 0.03, -3.45, 2.62, zf + 0.02, { intensity: 1.6, speed: 1.3, phase: 2.0 });
  neonBar(g, 0xff5ed2, 1.15, 0.035, 0.03, 0.42, 2.62, zf + 0.02, { intensity: 1.75, speed: 1.25, phase: 1.2 });

  // leaking windows
  addRoundWindow(g, -4.55, 1.72, zf + 0.005, 0.6, { sides: 8, warm: true, pattern: 'lattice', glowI: 1.08 });
  addRoundWindow(g, -7.25, 1.72, zf + 0.005, 0.56, { sides: 28, warm: false, pattern: 'ice', glowI: 0.95 });

  // couplets beside the gate
  for (const [cx, text, col] of [
    [-2.95, '听雨煮茶', '#ffe1a6'],
    [-0.25, '观灯待月', '#bff6ff'],
  ]) {
    boxC(g, M.woodBlack, 0.27, 1.24, 0.045, cx, 1.72, zf + 0.028, { outline: true });
    const mat = new THREE.MeshBasicMaterial({ map: T.plaqueTexture(text, { vertical: true, color: col, glow: col === '#ffe1a6' ? '#ff9d3d' : '#36d8ff' }), transparent: true, color: new THREE.Color(0.95, 0.95, 0.95), depthWrite: false });
    plane(g, mat, 0.25, 1.16, cx, 1.72, zf + 0.056, { cast: true, renderOrder: 2 });
  }

  // posters & stickers on the wall
  const poster1 = plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(1), color: new THREE.Color(0.82, 0.84, 0.9) }), 0.4, 0.56, -5.82, 1.62, zf + 0.008, { rz: -0.035, cast: false });
  const poster2 = plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(2), color: new THREE.Color(0.95, 0.95, 1.0) }), 0.42, 0.59, 0.56, 1.58, zf + 0.008, { rz: 0.03, cast: false });
  // small glowing sticker
  const stickerMat = new THREE.MeshBasicMaterial({ map: T.holoTagTexture('夜茶', '#ffe0a6', '#ff9d3d'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  plane(g, stickerMat, 0.36, 0.19, -6.55, 1.25, zf + 0.012, { rz: 0.08, cast: false });

  /* ---------------- timber gate house ---------------- */
  // stone plinths & columns
  for (const px of [-2.64, -0.56]) {
    boxB(g, M.stoneMid, 0.46, 0.36, 0.54, px, 0, zc, { outline: true });
    boxB(g, M.woodRed, 0.27, 2.72, 0.4, px, 0.34, zc, { outline: true });
    boxC(g, M.goldDark, 0.3, 0.045, 0.43, px, 0.95, zc, { outline: false });
    boxC(g, M.goldDark, 0.3, 0.045, 0.43, px, 2.22, zc, { outline: false });
    addDougong(g, px, 2.83, 3.84, 0, 1.05);
  }
  // lintels
  boxC(g, M.woodDeep, 2.86, 0.27, 0.48, -1.6, 2.53, 3.74, { outline: true });
  boxC(g, M.woodRed, 3.12, 0.1, 0.54, -1.6, 2.72, 3.76, { outline: true });
  // carved brackets under the little roof
  for (const bx of [-2.38, -1.78, -1.42, -0.82]) {
    boxC(g, M.woodRedDark, 0.14, 0.2, 0.32, bx, 2.84, 3.86, { outline: true });
  }
  // threshold
  boxC(g, M.stoneMid, 1.92, 0.1, 0.22, -1.6, 0.07, 3.7, { outline: true });

  // doors: left leaf swung inward, right leaf closed
  makeDoorLeaf(g, -2.5, 3.6, 0.1, 0.9, 2.28, 1, { ry: 1.78 });
  makeDoorLeaf(g, -0.7, 3.62, 0.1, 0.9, 2.28, -1, { ry: 0.0 });

  // outside stone steps
  boxB(g, M.stoneLight, 2.36, 0.22, 0.34, -1.6, 0, 4.08, { outline: true });
  boxB(g, M.stoneMid, 2.68, 0.11, 0.38, -1.6, 0, 4.29, { outline: true });
  // wet shine on steps
  boxC(g, glow(0x9fd8ff, 0.25), 2.2, 0.008, 0.1, -1.6, 0.225, 4.22, { cast: false, receive: false });

  // plaque
  boxC(g, M.woodBlack, 1.62, 0.5, 0.085, -1.6, 3.02, 4.0, { outline: true });
  boxC(g, M.goldDark, 1.66, 0.035, 0.1, -1.6, 3.265, 4.0, { cast: false });
  boxC(g, M.goldDark, 1.66, 0.035, 0.1, -1.6, 2.775, 4.0, { cast: false });
  const plaqueMat = new THREE.MeshBasicMaterial({ map: T.plaqueTexture('听雨小院', { size: 106, seal: '雨' }), transparent: true, color: new THREE.Color(1.18, 1.18, 1.18), depthWrite: false });
  plane(g, plaqueMat, 1.52, 0.43, -1.6, 3.025, 4.047, { cast: false, renderOrder: 3 });

  // gate roof (two sides) + ridge + horns
  const roofY = 3.48;
  addEave(g, { x: -1.6, y: roofY, z: 3.98, length: 4.0, depth: 1.3, angle: 0.4, neon: 0xff5ed2, neonI: 2.05, spacing: 0.22, tileRadius: 0.068, hornSize: 1.02, stripInset: 0.52 });
  addEave(g, { x: -1.6, y: roofY, z: 3.44, rotY: Math.PI, length: 3.8, depth: 0.95, angle: 0.4, strip: false, horns: false, spacing: 0.23, tileRadius: 0.066 });
  boxC(g, M.tileDark, 4.12, 0.15, 0.22, -1.6, roofY + 0.105, 3.71, { outline: true });
  // ridge ornaments
  for (let i = 0; i < 5; i++) {
    sphere(g, M.tileLight, 0.075, -3.3 + i * 0.85, roofY + 0.2, 3.71, { seg: 8, rings: 6, cast: false });
  }
  addRidgeHorn(g, 'x', -3.64, roofY + 0.1, 3.71, -1, 0.9);
  addRidgeHorn(g, 'x', 0.44, roofY + 0.1, 3.71, 1, 0.9);
  sphere(g, M.gold, 0.095, -1.6, roofY + 0.29, 3.71, { seg: 10, rings: 7 });

  // lanterns under the gate roof
  addLantern(g, -2.24, 3.37, 4.7, { r: 0.25, h: 0.46, char: '茶', string: 0.26, tassel: 0.36, intensity: 1.68, phase: 0.4 });
  addLantern(g, -0.96, 3.37, 4.7, { r: 0.25, h: 0.46, char: '雨', string: 0.26, tassel: 0.36, intensity: 1.68, phase: 2.2 });

  // guardian lions
  makeStoneLion(g, -3.14, 4.33, { scale: 0.94, ry: 0.13 });
  makeStoneLion(g, -0.06, 4.33, { scale: 0.94, ry: -0.13 });

  /* ---------------- holographic sign beside the gate ---------------- */
  const holo = holoPlane(g, T.holoSignTexture(), 2.45, 0.92, 0.55, 3.62, 4.62, {
    ry: 0.27,
    intensity: 1.55,
    opacity: 0.96,
    seed: 2.3,
    glitch: 1.0,
  });
  // tiny projector arm from the tea-shop gable
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6), M.metalDark);
  arm.position.set(0.86, 4.2, 4.17);
  arm.rotation.z = Math.PI / 2 - 0.25;
  arm.rotation.y = 0.3;
  g.add(arm);
  boxC(g, M.metalDark, 0.3, 0.11, 0.22, 0.58, 4.17, 4.24, { outline: true, ry: 0.27 });
  const lens = sphere(g, glow(0x86f2ff, 2.0), 0.045, 0.58, 4.105, 4.3, { seg: 8, rings: 6, cast: false });
  // projector light fan (very subtle additive cone)
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.65, 1.0), transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.75, 24, 1, true), beamMat);
  beam.position.set(0.55, 4.12, 4.52);
  beam.rotation.x = -0.25;
  beam.rotation.z = 0.1;
  beam.renderOrder = 6;
  g.add(beam);

  return g;
}
