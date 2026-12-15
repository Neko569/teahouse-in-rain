import * as THREE from 'three';
import { rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar } from '../core.js';
import { M, G } from '../materials.js';
import * as T from '../textures.js';
import { addEave, addLattice, addLantern, addPaperLamp, makePottedPlant, makeClosedUmbrella } from '../props.js';
import { addRidgeHorn, addDougong, addBambooBlind } from './common.js';
import { buildStudyInterior, STUDY } from '../interiors/study.js';

/** Sliding lattice/paper door panel. Local plane is XY facing +z; anchor centre at (0, 0, 0). */
export function makeShojiPanel(parent, w = 0.62, h = 2.3, o = {}) {
  const g = group(parent, o.x || 0, o.y || 0, o.z || 0, o.ry || 0);
  const paperMat = new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.28, 1.12, 0.86), side: THREE.DoubleSide });
  plane(g, paperMat, w - 0.06, h - 0.1, 0, 0, 0, { cast: false });
  // frame
  const f = 0.06, d = 0.055;
  boxC(g, M.woodRedDark, w, f, d, 0, h / 2 - f / 2, 0, { outline: true });
  boxC(g, M.woodRedDark, w, f * 1.5, d, 0, -h / 2 + f * 0.75, 0, { outline: true });
  boxC(g, M.woodRedDark, f, h, d, -w / 2 + f / 2, 0, 0, { outline: true });
  boxC(g, M.woodRedDark, f, h, d, w / 2 - f / 2, 0, 0, { outline: true });
  boxC(g, M.woodRed, w - f, 0.045, d + 0.01, 0, h * 0.14, 0, { cast: false });
  boxC(g, M.woodDeep, 0.04, h - 0.12, 0.035, 0, 0, 0.012, { cast: false });
  boxC(g, M.woodDeep, w - 0.1, 0.035, 0.035, 0, 0, 0.012, { cast: false });
  // horizontal lattice bars
  const rows = o.rows ?? 6;
  for (let i = 1; i < rows; i++) {
    const yy = -h / 2 + 0.14 + ((h - 0.3) * i) / rows;
    boxC(g, M.woodDeep, w - 0.1, 0.026, 0.03, 0, yy, 0.012, { cast: false });
  }
  // handle recess
  boxC(g, M.woodBlack, 0.05, 0.17, 0.03, o.handleSide === -1 ? -w / 2 + 0.12 : w / 2 - 0.12, -0.05, 0.045, { cast: false });
  return g;
}

export function buildStudyWing(root) {
  const g = group(root);
  const S = STUDY;
  const F = S.floorY;
  const xf = -6.1; // front face plane
  const xc = xf - 0.07;
  const th = 0.14;
  const yTop = 3.16;
  const y0 = 0.28;
  const z0 = -6.0, z1 = 3.5;

  /* ---------------- plinth, veranda & steps ---------------- */
  boxB(g, M.stoneDark, 3.4, 0.26, 9.72, -7.72, 0, -1.25, { outline: true });
  boxB(g, M.stoneLight, 0.52, 0.2, 9.3, -5.85, 0, -1.25, { outline: true });
  boxB(g, M.stoneMid, 0.26, 0.1, 3.2, -5.5, 0, -1.25, { outline: true });
  // wooden threshold strip along the veranda

  /* ---------------- front wall with openings ---------------- */
  const wallSeg = (za, zb, ya, yb, mat = M.plaster, outline = true) => {
    boxB(g, mat, th, yb - ya, zb - za, xc, ya, (za + zb) / 2, { outline });
  };
  const openings = {
    w1: { z0: -5.42, z1: -3.22, y0: 1.02, y1: 2.72 },
    door: { z0: -0.55, z1: 0.65, y0: 0.28, y1: 2.58 },
    w2: { z0: 1.55, z1: 2.95, y0: 1.12, y1: 2.70 },
  };
  // full-height piers
  wallSeg(z0, openings.w1.z0, y0, yTop);
  wallSeg(openings.w1.z1, openings.door.z0, y0, yTop);
  wallSeg(openings.door.z1, openings.w2.z0, y0, yTop);
  wallSeg(openings.w2.z1, z1, y0, yTop);
  // sills & headers
  wallSeg(openings.w1.z0, openings.w1.z1, y0, openings.w1.y0, M.woodRedDark);
  wallSeg(openings.w1.z0, openings.w1.z1, openings.w1.y1, yTop, M.plaster);
  wallSeg(openings.door.z0, openings.door.z1, openings.door.y1, yTop, M.woodRedDark);
  wallSeg(openings.w2.z0, openings.w2.z1, y0, openings.w2.y0, M.woodRedDark);
  wallSeg(openings.w2.z0, openings.w2.z1, openings.w2.y1, yTop, M.plaster);
  // brick base course along the whole facade (thin applied strips, skipped at the door)
  for (const [za, zb] of [[z0, openings.door.z0], [openings.door.z1, z1]]) {
    boxC(g, M.brickShade, 0.035, 0.3, zb - za, xf + 0.012, y0 + 0.15, (za + zb) / 2, { cast: false });
  }

  /* ---------------- window 1: open lattice (interior visible) ---------------- */
  const w1 = openings.w1;
  const w1cx = (w1.z0 + w1.z1) / 2, w1cy = (w1.y0 + w1.y1) / 2;
  addLattice(g, { x: xf + 0.04, y: w1cy, z: w1cx, ry: Math.PI / 2, w: w1.z1 - w1.z0, h: w1.y1 - w1.y0, mat: M.woodDeep, cell: 0.27, rows: 6, barW: 0.04, frameW: 0.085, pattern: 'step', outline: true });
  // window ledge & sill
  boxC(g, M.woodDeep, 0.2, 0.075, w1.z1 - w1.z0 + 0.24, xf + 0.05, w1.y0 - 0.035, w1cx, { outline: true });
  // raised carved lower panel on the sill wall
  boxC(g, M.woodRed, 0.03, 0.44, w1.z1 - w1.z0 - 0.24, xf + 0.03, y0 + 0.38, w1cx, { outline: true });
  boxC(g, M.goldDark, 0.02, 0.1, 0.1, xf + 0.05, y0 + 0.38, w1cx, { rz: Math.PI / 4, cast: false });

  /* ---------------- window 2: glowing shoji lattice ---------------- */
  const w2 = openings.w2;
  const w2cx = (w2.z0 + w2.z1) / 2, w2cy = (w2.y0 + w2.y1) / 2;
  plane(g, new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.3, 1.12, 0.82) }), w2.z1 - w2.z0, w2.y1 - w2.y0, xf - 0.01, w2cy, w2cx, { ry: Math.PI / 2, cast: false });
  addLattice(g, { x: xf + 0.035, y: w2cy, z: w2cx, ry: Math.PI / 2, w: w2.z1 - w2.z0, h: w2.y1 - w2.y0, mat: M.woodDeep, cell: 0.25, rows: 6, barW: 0.04, frameW: 0.08, pattern: 'step', outline: true });
  boxC(g, M.woodDeep, 0.2, 0.075, w2.z1 - w2.z0 + 0.24, xf + 0.05, w2.y0 - 0.035, w2cx, { outline: true });
  boxC(g, M.woodRed, 0.03, 0.5, w2.z1 - w2.z0 - 0.24, xf + 0.03, y0 + 0.42, w2cx, { outline: true });

  /* ---------------- doorway: sliding lattice door panels ---------------- */
  const d = openings.door;
  // door frame
  boxC(g, M.woodRedDark, 0.2, 0.14, d.z1 - d.z0 + 0.36, xf + 0.035, d.y1 + 0.02, (d.z0 + d.z1) / 2, { outline: true });
  for (const pz of [d.z0 - 0.07, d.z1 + 0.07]) boxB(g, M.woodRed, 0.2, d.y1 - y0 + 0.04, 0.13, xf + 0.035, y0, pz, { outline: true });
  // sliding track
  boxC(g, M.woodBlack, 0.075, 0.045, 2.9, xf + 0.085, d.y1 - 0.03, 0.05, { cast: false });
  boxC(g, M.woodBlack, 0.09, 0.035, 2.9, xf + 0.085, y0 + 0.018, 0.05, { cast: false });
  // fixed panel parked left of the opening
  makeShojiPanel(g, 0.63, d.y1 - y0 - 0.06, { x: xf + 0.14, y: (y0 + d.y1) / 2 + 0.02, z: -0.86, ry: Math.PI / 2, handleSide: 1, rows: 6 });
  // animated panel parked right of the opening; slides across in front
  const slidePanel = makeShojiPanel(g, 0.63, d.y1 - y0 - 0.06, { x: xf + 0.215, y: (y0 + d.y1) / 2 + 0.02, z: 0.95, ry: Math.PI / 2, handleSide: -1, rows: 6 });
  reg.doors.push({ type: 'slide', obj: slidePanel, axis: 'z', base: 0.95, range: -0.92, period: 19, phase: 4.0, openFrac: 0.62, offset: 0.12 });
  // little step & shoe stones at the doorway
  boxB(g, M.stonePale, 0.5, 0.12, 1.5, -5.42, 0, 0.05, { outline: true });
  makeClosedUmbrella(g, -5.95, F, 1.1, { rz: 0.22, rx: 0.05, ry: 0.4, height: 1.0, scale: 0.85, color: 0xdaa24e });

  /* ---------------- veranda posts, beams & brackets ---------------- */
  const postZ = [-5.84, -3.12, 0.95, 3.42];
  for (const pz of postZ) {
    boxB(g, M.stoneMid, 0.28, 0.14, 0.28, -5.82, 0.2, pz, { outline: true });
    boxB(g, M.woodRed, 0.17, 2.86, 0.17, -5.82, 0.34, pz, { outline: true });
    boxC(g, M.goldDark, 0.19, 0.04, 0.19, -5.82, 1.05, pz, { cast: false });
    boxC(g, M.goldDark, 0.19, 0.04, 0.19, -5.82, 2.24, pz, { cast: false });
    addDougong(g, -5.82, 3.14, pz, Math.PI / 2, 0.9);
  }
  // veranda beam along z + carved hanging fascia
  boxC(g, M.woodDeep, 0.18, 0.2, 9.7, -5.82, 3.22, -1.25, { outline: true });
  boxC(g, M.woodRed, 0.22, 0.07, 9.78, -5.82, 3.35, -1.25, { outline: true });
  boxC(g, M.woodDeep, 0.15, 0.13, 9.32, -5.82, 2.98, -1.25, { outline: true });
  // fretwork valance under the beam
  for (let i = 0; i < 26; i++) {
    const z = -5.66 + i * 0.36;
    boxC(g, M.woodRedDark, 0.05, 0.09, 0.24, -5.82, 2.905, z, { cast: false });
  }
  neonBar(g, 0xffb85e, 0.03, 0.035, 8.9, -5.7, 2.97, -1.25, { intensity: 1.6, speed: 0.9, min: 0.82, amp: 0.16 });

  /* ---------------- roof: front eave + outer eave + ridge ---------------- */
  addEave(g, {
    x: -6.86,
    y: 4.06,
    z: -1.25,
    rotY: Math.PI / 2,
    length: 9.96,
    depth: 2.3,
    angle: 0.33,
    neon: 0x4fe6ff,
    neonI: 1.95,
    spacing: 0.25,
    hornSize: 1.05,
    stripInset: 0.6,
  });
  addEave(g, {
    x: -9.28,
    y: 4.1,
    z: -1.25,
    rotY: -Math.PI / 2,
    length: 9.9,
    depth: 0.56,
    angle: 0.36,
    strip: false,
    horns: false,
    spacing: 0.26,
    tileRadius: 0.065,
    slabMat: M.tileMid,
  });
  // ridge with knobs
  boxC(g, M.tileDark, 0.26, 0.16, 9.98, -8.02, 4.16, -1.25, { outline: true });
  boxC(g, M.tileMid, 0.14, 0.08, 10.04, -8.02, 4.29, -1.25, { cast: false });
  for (let i = 0; i < 16; i++) sphere(g, M.tileLight, 0.07, -8.02, 4.36, -5.75 + i * 0.62, { seg: 8, rings: 6, cast: false });
  addRidgeHorn(g, 'z', -8.02, 4.24, -6.18, -1, 0.95);
  addRidgeHorn(g, 'z', -8.02, 4.24, 3.68, 1, 0.95);
  sphere(g, M.gold, 0.11, -8.02, 4.46, -1.25, { seg: 10, rings: 7 });

  /* ---------------- facade dressing ---------------- */
  // plaque above the door: 听雨轩
  boxC(g, M.woodBlack, 0.08, 0.5, 1.36, xf + 0.05, 2.9, 0.05, { outline: true });
  boxC(g, M.goldDark, 0.09, 0.035, 1.4, xf + 0.055, 3.14, 0.05, { cast: false });
  boxC(g, M.goldDark, 0.09, 0.035, 1.4, xf + 0.055, 2.66, 0.05, { cast: false });
  const plaque = new THREE.MeshBasicMaterial({ map: T.plaqueTexture('听雨轩', { size: 100 }), transparent: true, color: new THREE.Color(1.2, 1.16, 1.04), depthWrite: false });
  plane(g, plaque, 1.28, 0.42, xf + 0.095, 2.9, 0.05, { ry: Math.PI / 2, renderOrder: 3 });

  // bamboo blinds rolled at the tops of windows
  addBambooBlind(g, { x: xf + 0.16, y: w1.y1 - 0.02, z: w1cx, ry: Math.PI / 2, w: w1.z1 - w1.z0 - 0.12, h: 0.46, tilt: 0.12 });
  addBambooBlind(g, { x: xf + 0.16, y: w2.y1 - 0.02, z: w2cx, ry: Math.PI / 2, w: w2.z1 - w2.z0 - 0.16, h: 0.36, tilt: 0.1 });

  // lanterns hanging from the eave
  addLantern(g, -5.42, 3.5, -2.55, { r: 0.24, h: 0.44, char: '书', string: 0.3, tassel: 0.34, intensity: 1.6, phase: 0.9 });
  addLantern(g, -5.42, 3.5, 2.2, { r: 0.24, h: 0.44, char: '茶', string: 0.3, tassel: 0.34, intensity: 1.6, phase: 2.7 });

  // posters & neon runes on the brick base near the far corner
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(3), color: new THREE.Color(0.86, 0.88, 0.95) }), 0.4, 0.56, xf + 0.02, 1.6, 3.22, { ry: Math.PI / 2, rz: 0.04, cast: false });
  const rune = new THREE.MeshBasicMaterial({ map: T.runesTexture(4, '#7feaff', '#ff7bd8'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  plane(g, rune, 1.0, 0.2, xf + 0.045, 3.28, -1.2, { ry: Math.PI / 2, renderOrder: 6 });

  // potted plants on the veranda
  makePottedPlant(g, -5.62, -5.3, { scale: 0.72, baseY: 0.2, flower: 'blue', leaves: 9, potMat: M.ceramicWhite });
  makePottedPlant(g, -5.58, 1.95, { scale: 0.66, baseY: 0.2, flower: 'pink', leaves: 8, potMat: M.ceramicBlue });

  // warm paper lamp under the veranda
  addPaperLamp(g, -5.55, 3.16, -0.6, { r: 0.2, h: 0.44, string: 0.2, intensity: 1.55, phase: 1.6 });

  buildStudyInterior(g, S);

  return g;
}
