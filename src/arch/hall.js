import * as THREE from 'three';
import { rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addEave, addLattice, addLantern, addPaperLamp } from '../props.js';
import { addRidgeHorn, addDougong } from './common.js';
import { buildHallInterior } from '../interiors/hall.js';

export const HALL = {
  floorY: 0.33,
  zFront: -5.8,
  x0: -6.5,
  x1: 1.1,
  zBack: -9.2,
};

export function buildHall(root) {
  const g = group(root);
  const F = HALL.floorY;

  /* ---------------- stone platform & floor ---------------- */
  boxB(g, M.stoneDark, 7.86, 0.2, 4.92, -2.72, 0, -6.82, { outline: true });
  boxB(g, M.stoneMid, 7.8, 0.06, 4.86, -2.72, 0.2, -6.82, { outline: false });
  // stone veranda lip
  boxB(g, M.stoneLight, 7.66, 0.035, 0.72, -2.72, 0.26, -4.78, { outline: false });
  // steps down into the courtyard
  boxB(g, M.stoneLight, 2.5, 0.15, 0.32, -3.5, 0, -4.2, { outline: true });
  boxB(g, M.stoneMid, 2.9, 0.075, 0.24, -3.5, 0, -4.0, { outline: true });
  // timber floor
  boxB(g, M.woodLight, 7.52, 0.07, 3.46, -2.7, 0.26, -7.48, { outline: false });

  /* ---------------- walls ---------------- */
  // back wall
  boxB(g, M.woodDeep, 7.52, 2.98, 0.16, -2.7, 0.28, -9.2, { outline: true });
  boxC(g, M.woodRedDark, 7.2, 0.86, 0.05, -2.7, 1.05, -9.1, { outline: false });
  boxC(g, M.plasterWarm, 7.12, 1.18, 0.045, -2.7, 2.62, -9.105, { outline: false });
  // side walls
  boxB(g, M.woodDeep, 0.16, 2.98, 3.46, -6.5, 0.28, -7.5, { outline: true });
  boxB(g, M.woodDeep, 0.16, 2.98, 3.46, 1.1, 0.28, -7.5, { outline: true });
  // wall panel trim
  boxC(g, M.woodRed, 0.04, 0.12, 3.3, -6.41, 1.62, -7.5, { outline: false });
  boxC(g, M.woodRed, 0.04, 0.12, 3.3, 1.01, 1.62, -7.5, { outline: false });

  /* ---------------- ceiling beams ---------------- */
  for (const bz of [-6.35, -7.48, -8.6]) {
    boxC(g, M.woodDeep, 7.48, 0.18, 0.16, -2.7, 3.32, bz, { outline: true });
  }
  for (const bx of [-5.55, -3.4, -1.15]) {
    boxC(g, M.woodDeep, 0.15, 0.15, 3.36, bx, 3.32, -7.5, { outline: true });
  }

  /* ---------------- facade ---------------- */
  const zf = -5.8;
  const posts = [
    [-6.42, 0.18],
    [-4.58, 0.22],
    [-2.16, 0.22],
    [-1.02, 0.14],
    [0.12, 0.14],
    [1.04, 0.18],
  ];
  for (const [px, pw] of posts) {
    boxB(g, M.woodRed, pw, 2.76, 0.27, px, 0.28, zf, { outline: true });
    boxB(g, M.stoneMid, pw + 0.1, 0.1, 0.34, px, 0.26, zf, { outline: true });
  }

  // window bays with lower panel
  const bays = [
    [-6.33, -4.69],
    [-2.05, -1.09],
    [-0.95, 0.05],
    [0.19, 0.99],
  ];
  bays.forEach(([a, b], idx) => {
    const cx = (a + b) / 2;
    const bw = b - a;
    // lower timber panel
    boxC(g, M.woodRedDark, bw - 0.02, 0.68, 0.085, cx, 0.33 + 0.34, zf + 0.045, { outline: true });
    boxC(g, M.woodRed, bw - 0.18, 0.44, 0.035, cx, 0.67, zf + 0.1, { outline: true });
    boxC(g, M.goldDark, 0.11, 0.11, 0.025, cx, 0.67, zf + 0.125, { rz: Math.PI / 4, cast: false });
    // lattice
    addLattice(g, {
      x: cx,
      y: 1.01 + 0.89,
      z: zf + 0.035,
      w: bw - 0.03,
      h: 1.78,
      mat: M.woodDeep,
      cell: idx === 0 ? 0.27 : 0.25,
      rows: 6,
      barW: 0.038,
      pattern: 'step',
      frameW: 0.075,
      outline: true,
    });
  });

  // open doorway bay, header + transom
  boxB(g, M.woodRedDark, 2.24, 0.24, 0.1, -3.37, 2.78, zf + 0.03, { outline: true });
  boxC(g, M.woodRed, 1.82, 0.05, 0.045, -3.37, 2.9, zf + 0.1, { outline: true });
  // carved corner brackets inside the opening
  for (const sx of [-4.38, -2.36]) {
    boxC(g, M.woodRed, 0.16, 0.2, 0.16, sx, 2.68, zf, { outline: true });
  }
  // rolled bamboo blind over the doorway (short)
  // threshold

  // top beams
  boxC(g, M.woodDeep, 7.86, 0.26, 0.32, -2.7, 2.99, zf, { outline: true });
  boxC(g, M.woodRed, 8.06, 0.085, 0.4, -2.7, 3.165, zf, { outline: true });
  // tiny studs along the top beam
  for (let i = 0; i < 23; i++) {
    sphere(g, M.goldDark, 0.035, -6.35 + i * 0.33, 3.05, zf + 0.17, { seg: 6, rings: 5, cast: false });
  }

  // brackets under the eave
  for (const bx of [-6.25, -4.55, -2.14, -0.5, 0.95]) {
    addDougong(g, bx, 3.03, zf + 0.06, 0, 0.9);
  }

  /* ---------------- eave + back roof ---------------- */
  addEave(g, {
    x: -2.7,
    y: 3.83,
    z: -5.84,
    length: 8.3,
    depth: 1.56,
    angle: 0.3,
    neon: 0x45e3ff,
    neonI: 2.15,
    spacing: 0.25,
    hornSize: 1.12,
    stripInset: 0.55,
  });
  addEave(g, {
    x: -2.7,
    y: 4.12,
    z: -9.27,
    length: 8.15,
    depth: 0.95,
    angle: 0.45,
    strip: false,
    horns: false,
    slabMat: M.tileMid,
    spacing: 0.25,
    tileRadius: 0.068,
  });
  boxC(g, M.tileDark, 8.3, 0.16, 0.21, -2.7, 4.2, -9.27, { outline: true });
  for (let i = 0; i < 15; i++) {
    sphere(g, M.tileLight, 0.07, -6.55 + i * 0.55, 4.3, -9.27, { seg: 8, rings: 6, cast: false });
  }
  addRidgeHorn(g, 'x', -6.85, 4.24, -9.27, -1, 1.02);
  addRidgeHorn(g, 'x', 1.45, 4.24, -9.27, 1, 1.02);
  sphere(g, M.gold, 0.12, -2.7, 4.42, -9.27, { seg: 10, rings: 7 });

  // right side stepped horse-head wall rising above the tea shop roof
  const gx = 1.13;
  const steps = [
    [-9.35, -8.15, 4.58],
    [-8.15, -7.15, 5.1],
    [-7.15, -6.05, 4.66],
  ];
  steps.forEach(([z0, z1, top], i) => {
    const len = z1 - z0;
    const cz = (z0 + z1) / 2;
    boxB(g, M.plaster, 0.24, top - 0.28, len, gx, 0.28, cz, { outline: true });
    boxC(g, M.tileDark, 0.4, 0.09, len + 0.08, gx, top + 0.045, cz, { outline: true });
    boxC(g, M.tileMid, 0.14, 0.07, len + 0.14, gx, top + 0.125, cz, { cast: false });
    neonBar(g, 0x45e3ff, 0.03, 0.04, len - 0.3, gx + 0.135, top - 0.13, cz, { intensity: 1.85, speed: 1.2, phase: i * 1.7 });
    // little plaster stains strip
    boxC(g, M.stoneDark, 0.26, 0.07, len - 0.05, gx, 3.25, cz, { cast: false });
  });
  // vertical neon joins at the drops
  neonBar(g, 0xff5ed2, 0.03, 0.4, 0.035, gx + 0.135, 4.58, -8.15, { intensity: 1.8, speed: 1.4, phase: 0.6 });
  neonBar(g, 0xff5ed2, 0.03, 0.34, 0.035, gx + 0.135, 4.66, -7.15, { intensity: 1.8, speed: 1.4, phase: 2.4 });

  /* ---------------- lights & interior ---------------- */
  addLantern(g, -5.35, 3.5, -4.56, { r: 0.25, h: 0.46, char: '茶', string: 0.24, tassel: 0.36, intensity: 1.66, phase: 0.3 });
  addLantern(g, -3.3, 3.5, -4.56, { r: 0.27, h: 0.5, char: '雨', string: 0.24, tassel: 0.38, intensity: 1.72, phase: 1.9 });
  addLantern(g, 0.25, 3.5, -4.56, { r: 0.25, h: 0.46, char: '茶', string: 0.24, tassel: 0.36, intensity: 1.66, phase: 3.4 });

  addPaperLamp(g, -5.1, 3.24, -7.05, { r: 0.21, h: 0.5, string: 0.16, intensity: 1.65, phase: 0.7 });
  addPaperLamp(g, -2.55, 3.24, -7.98, { r: 0.23, h: 0.54, string: 0.16, intensity: 1.7, phase: 2.3 });
  addPaperLamp(g, -0.35, 3.24, -6.95, { r: 0.2, h: 0.48, string: 0.16, intensity: 1.6, phase: 4.1 });

  buildHallInterior(g, HALL);

  return g;
}
