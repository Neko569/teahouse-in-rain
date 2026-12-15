import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, groundPlane, glow, toon, reg, neonBar } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addLattice, addPaperLamp, makeJar, makeCup, makeTeapot, makeBasket, makeClosedUmbrella, makeOpenUmbrella, lathe } from '../props.js';

export const STUDY = {
  floorY: 0.28,
  xFront: -6.1,
  xBack: -9.15,
  z0: -5.85,
  z1: 3.35,
};

function shelf(parent, x, y, z, w, h, d, ry, levels = 4, mat = M.woodDeep) {
  const g = group(parent, x, y, z, ry);
  const side = 0.07;
  boxB(g, mat, side, h, d, -w / 2 + side / 2, 0, 0, { outline: true });
  boxB(g, mat, side, h, d, w / 2 - side / 2, 0, 0, { outline: true });
  boxB(g, mat, w, h, 0.04, 0, 0, -d / 2 + 0.02, { outline: false });
  boxB(g, mat, w, 0.08, d, 0, h - 0.08, 0, { outline: true });
  boxB(g, mat, w, 0.1, d + 0.03, 0, 0, 0, { outline: true });
  for (let i = 1; i < levels; i++) {
    boxB(g, M.woodMid, w - side, 0.045, d - 0.03, 0, 0.1 + ((h - 0.12) * i) / levels, 0, { outline: false });
  }
  return g;
}

function fillBookShelf(parent, x, y, z, w, h, d, ry, levels, variant = 0) {
  const g = group(parent, x, y, z, ry);
  const bookCols = [M.clothIndigo, M.clothRed, M.clothCream, M.woodGreen, M.ceramicBlue, M.ceramicCream, M.woodRed];
  for (let l = 0; l < levels - 1; l++) {
    const sy = 0.15 + ((h - 0.12) * l) / levels;
    const iw = w - 0.24;
    const n = Math.round(iw / 0.26);
    for (let i = 0; i < n; i++) {
      const cx = -iw / 2 + (i + 0.5) * (iw / n);
      const kind = (i + l * 2 + variant) % 5;
      if (kind === 0) {
        // upright book row
        for (let b = 0; b < 4; b++) {
          const bh = 0.2 + ((i * 7 + b * 3 + l) % 4) * 0.025;
          boxB(g, bookCols[(i + b + l) % bookCols.length], 0.035, bh, 0.17, cx - 0.06 + b * 0.04, sy, -d / 2 + 0.18, { outline: false });
        }
      } else if (kind === 1) {
        makeJar(g, cx, -d / 2 + 0.2, { r: 0.085, h: 0.22, mat: (i + l) % 2 ? M.ceramicBlue : M.ceramicCream, baseY: sy + 0.1, lid: true });
      } else if (kind === 2) {
        for (let b = 0; b < 3; b++) boxB(g, b % 2 ? M.clothIndigo : M.ceramicCream, 0.24, 0.04, 0.16, cx, sy + 0.1 + b * 0.042, -d / 2 + 0.22, { ry: (b - 1) * 0.1, outline: false });
      } else if (kind === 3) {
        makeJar(g, cx, -d / 2 + 0.2, { r: 0.07, h: 0.26, mat: M.ceramicGreen, baseY: sy + 0.1 });
      } else {
        cyl(g, M.ceramicCream, 0.045, 0.045, 0.24, 8, cx, sy + 0.12, -d / 2 + 0.2, { rx: Math.PI / 2, rz: 0.08, cast: false });
        cyl(g, M.clothRed, 0.05, 0.05, 0.035, 8, cx + 0.02, sy + 0.12, -d / 2 + 0.33, { rx: Math.PI / 2, cast: false });
      }
    }
  }
}

function makeDesk(parent, x, y, z) {
  const g = group(parent, x, y, z);
  // writing desk, long axis along z, facing +x
  boxB(g, M.woodRedDark, 0.86, 0.09, 1.95, 0, 0.78, 0, { outline: true });
  boxB(g, M.woodRed, 0.94, 0.045, 2.05, 0, 0.87, 0, { outline: true });
  boxC(g, M.goldDark, 0.02, 0.025, 1.9, 0.47, 0.805, 0, { cast: false });
  for (const sz of [-0.85, 0.85]) {
    boxB(g, M.woodRedDark, 0.72, 0.78, 0.09, 0, 0, sz, { outline: true });
    boxB(g, M.woodDeep, 0.8, 0.07, 0.13, 0, 0, sz, { outline: true });
  }
  // drawer apron
  boxB(g, M.woodRedDark, 0.62, 0.22, 0.42, 0, 0.55, -0.45, { outline: true });
  boxB(g, M.woodRedDark, 0.62, 0.22, 0.42, 0, 0.55, 0.45, { outline: true });
  for (const dz of [-0.45, 0.45]) sphere(g, M.gold, 0.032, 0.34, 0.66, dz, { seg: 7, rings: 5, cast: false });
  const top = 0.915;
  // scroll being written
  plane(g, toon(0xffffff, { map: T.scrollTexture(1) }), 0.56, 1.02, 0.02, top + 0.012, -0.28, { rx: -Math.PI / 2, rz: 0.06, cast: false });
  cyl(g, M.woodDeep, 0.032, 0.032, 0.66, 8, 0.03, top + 0.04, -0.8, { rz: Math.PI / 2, rx: 0.06, cast: false });
  // ink stone & brush rest
  boxB(g, M.stoneDeep, 0.22, 0.045, 0.3, 0.25, top, 0.42, { outline: true });
  boxB(g, M.black, 0.15, 0.02, 0.22, 0.25, top + 0.04, 0.42, { cast: false });
  // brush pot
  const pot = lathe(g, M.ceramicGreen, [[0.001, 0], [0.07, 0], [0.085, 0.06], [0.085, 0.22], [0.075, 0.24], [0.065, 0.24], [0.001, 0.2]], 0.24, top, -0.22, 12);
  for (let i = 0; i < 4; i++) {
    const bx = 0.24 + (i - 1.5) * 0.028;
    const bz = -0.22 + (i % 2 ? 0.03 : -0.02);
    const br = cyl(g, M.bambooStalk, 0.012, 0.012, 0.32, 5, bx, top + 0.16, bz, { rz: (i - 1.5) * 0.09, rx: 0.06, cast: false });
    cyl(g, M.woodBlack, 0.02, 0.012, 0.07, 6, bx + (1.5 - i) * 0.028, top + 0.46, bz, { rz: (i - 1.5) * 0.09, cast: false });
  }
  // book stack
  for (let b = 0; b < 4; b++) boxB(g, [M.clothIndigo, M.clothCream, M.clothRed, M.clothIndigo][b], 0.26, 0.045, 0.34, -0.18, top + b * 0.045, 0.62, { ry: (b - 1.5) * 0.08, outline: b === 3 });
  // brush washer cup + water bowl
  lathe(g, M.ceramicWhite, [[0.001, 0], [0.06, 0], [0.1, 0.05], [0.1, 0.09], [0.085, 0.09], [0.085, 0.04], [0.001, 0.03]], 0.28, top, 0.02, 14);
  // small desk lamp (warm)
  const lamp = group(g, -0.26, top, -0.52);
  cyl(lamp, M.woodDeep, 0.085, 0.1, 0.03, 10, 0, 0, 0, { cast: false });
  cyl(lamp, M.woodDeep, 0.016, 0.02, 0.34, 6, 0, 0.03, 0, { cast: false });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.2, 10, 1, true), glow(0xffc078, 1.55, { side: THREE.DoubleSide }));
  shade.position.set(0, 0.44, 0);
  lamp.add(shade);
  sphere(lamp, glow(0xffe0a8, 2.2), 0.035, 0, 0.4, 0, { seg: 6, rings: 5, cast: false });
  // teacup & teapot for the scholar
  makeTeapot(g, -0.15, top, 0.14, { s: 0.7, mat: M.ceramicBlue, accent: M.ceramicWhite });
  makeCup(g, -0.18, top, -0.06, { r: 0.05, h: 0.065 });
  return g;
}

function makeChair(parent, x, y, z, ry = 0) {
  const g = group(parent, x, y, z, ry);
  boxB(g, M.woodRedDark, 0.56, 0.06, 0.56, 0, 0.44, 0, { outline: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxB(g, M.woodRedDark, 0.06, 0.44, 0.06, sx * 0.24, 0, sz * 0.24, { outline: true });
  // back
  for (const sx of [-1, 1]) boxB(g, M.woodRedDark, 0.055, 0.68, 0.055, sx * 0.24, 0.46, -0.25, { outline: true });
  boxC(g, M.woodRed, 0.54, 0.16, 0.045, 0, 1.06, -0.25, { outline: true });
  boxC(g, M.woodRed, 0.5, 0.06, 0.045, 0, 0.74, -0.25, { outline: true });
  boxC(g, M.clothRed, 0.44, 0.04, 0.44, 0, 0.5, 0, { cast: false });
  return g;
}

function makeGoTable(parent, x, y, z) {
  const g = group(parent, x, y, z);
  boxB(g, M.woodBlack, 0.82, 0.07, 0.82, 0, 0.4, 0, { outline: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxB(g, M.woodDeep, 0.08, 0.4, 0.08, sx * 0.33, 0, sz * 0.33, { outline: true });
  // board with grid
  const gridTex = T.canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d9a95f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(40,24,10,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 9; i++) {
      const p = 18 + (i * (w - 36)) / 9;
      ctx.beginPath(); ctx.moveTo(p, 18); ctx.lineTo(p, h - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, p); ctx.lineTo(w - 18, p); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30,18,8,0.85)';
    for (const [gx, gy] of [[0, 0], [0, 9], [9, 0], [9, 9], [4, 4], [4, 2], [2, 4], [6, 4], [4, 6]]) {
      ctx.beginPath(); ctx.arc(18 + (gx * (w - 36)) / 9, 18 + (gy * (h - 36)) / 9, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
  boxB(g, M.woodPale, 0.62, 0.035, 0.64, 0, 0.47, 0, { outline: true });
  plane(g, toon(0xffffff, { map: gridTex }), 0.58, 0.6, 0, 0.51, 0, { rx: -Math.PI / 2, rz: Math.PI / 2, cast: false });
  // stones
  const bowl = (bx, bz, col) => {
    lathe(g, M.woodRedDark, [[0.001, 0], [0.075, 0], [0.1, 0.06], [0.1, 0.09], [0.088, 0.09], [0.088, 0.06], [0.001, 0.05]], bx, 0.47, bz, 12);
  };
  bowl(-0.36, 0.3, 0);
  bowl(-0.36, -0.3, 1);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const rr1 = 0.06 * Math.sqrt(i / 9);
    sphere(g, i < 5 ? M.black : M.ceramicWhite, 0.024, 0.12 + Math.cos(a) * rr1, 0.515, 0.08 + Math.sin(a) * rr1, { seg: 6, rings: 4, cast: false });
  }
  // two cushion mats on floor either side
  for (const sx of [-0.68, 0.68]) {
    const c = sphere(g, sx < 0 ? M.clothIndigo : M.clothRed, 0.27, sx, 0.075, 0, { seg: 12, rings: 7 });
    c.scale.set(1, 0.3, 1);
  }
  return g;
}

export function buildStudyInterior(parent, S) {
  const F = S.floorY;
  const g = group(parent);

  // timber floor
  boxB(g, M.woodLight, 2.94, 0.06, 9.16, -7.65, F - 0.06, -1.25, { outline: false });
  // long woven runner rug
  const rugTex = T.canvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2c3f63';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(226,186,120,0.75)';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = 'rgba(180,96,80,0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.fillStyle = 'rgba(232,200,140,0.35)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, 70 + i * 62, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  groundPlane(g, toon(0xffffff, { map: rugTex }), 1.15, 3.4, -7.05, F + 0.012, 0.3, { receive: true, cast: false });

  /* ---------------- back wall: full-height bookcase + scrolls ---------------- */
  shelf(g, -8.95, F, -1.25, 7.6, 2.72, 0.42, Math.PI / 2, 5, M.woodDeep);
  fillBookShelf(g, -8.9, F + 0.02, -3.3, 2.5, 2.72, 0.42, Math.PI / 2, 5, 1);
  fillBookShelf(g, -8.9, F + 0.02, -0.55, 2.45, 2.72, 0.42, Math.PI / 2, 5, 3);
  fillBookShelf(g, -8.9, F + 0.02, 2.2, 2.45, 2.72, 0.42, Math.PI / 2, 5, 5);
  // warm shelf light strips
  for (let i = 1; i < 5; i++) {
    const sy = F + 0.1 + ((2.72 - 0.12) * i) / 5 - 0.022;
    neonBar(g, 0xffc478, 0.035, 0.016, 7.2, -8.64, sy, -1.25, { intensity: 1.35, speed: 0.6, min: 0.88, amp: 0.1 });
  }

  /* ---------------- writing desk & chair ---------------- */
  makeDesk(g, -7.65, F, -1.25);
  makeChair(g, -8.32, F, -1.25, -Math.PI / 2);

  /* ---------------- low go table & cushions ---------------- */
  makeGoTable(g, -7.7, F, 1.85);

  /* ---------------- folding screen near the rear corner ---------------- */
  const scrTex = T.foldingScreenTexture();
  const scrMat = toon(0xffffff, { map: scrTex, side: THREE.DoubleSide, emissive: 0x241a0c, emissiveIntensity: 0.32 });
  const screen = group(g, -7.38, F, -4.65, 0.35);
  for (let i = 0; i < 4; i++) {
    const px = (i - 1.5) * 0.5;
    const p = group(screen, px, 0, i % 2 ? 0.14 : -0.14);
    p.rotation.y = (i % 2 ? 1 : -1) * 0.38;
    plane(p, scrMat, 0.48, 1.66, 0, 0.92, 0, { ry: Math.PI, cast: false });
    boxB(p, M.woodRedDark, 0.035, 1.74, 0.045, -0.24, 0, 0, { outline: true });
    boxB(p, M.woodRedDark, 0.52, 0.05, 0.05, 0, 1.71, 0, { outline: true });
    boxB(p, M.woodRedDark, 0.52, 0.07, 0.05, 0, 0, 0, { outline: true });
  }

  /* ---------------- front area: umbrella stand, plant, lamp ---------------- */
  // umbrella bucket near the sliding door
  const bucket = group(g, -6.42, F, 2.9);
  lathe(bucket, M.ceramicBlue, [[0.001, 0], [0.19, 0], [0.24, 0.08], [0.25, 0.52], [0.22, 0.56], [0.18, 0.56], [0.2, 0.1], [0.001, 0.1]], 0, 0, 0, 16);
  cyl(bucket, M.water, 0.2, 0.2, 0.02, 14, 0, 0.4, 0, { cast: false, receive: false });
  makeClosedUmbrella(bucket, 0.07, 0.36, 0.02, { rz: 0.2, rx: 0.1, ry: 0.6, height: 1.1 });
  makeClosedUmbrella(bucket, -0.08, 0.36, -0.06, { rz: -0.24, rx: -0.06, ry: 2.2, color: 0xdaa24e, height: 1.0, scale: 0.94 });
  makeClosedUmbrella(bucket, 0.0, 0.36, 0.1, { rz: 0.02, rx: 0.2, ry: 4.0, color: 0x5a7fb5, height: 1.05, scale: 0.9 });

  // tall floor vase with branches in front corner
  const vase = group(g, -6.48, F, -5.25);
  lathe(vase, M.ceramicCream, [[0.001, 0], [0.22, 0], [0.3, 0.12], [0.36, 0.5], [0.3, 0.85], [0.16, 1.02], [0.14, 1.15], [0.2, 1.24], [0.16, 1.26], [0.11, 1.1], [0.001, 1.05]], 0, 0, 0, 18);
  // painted blue band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.028, 6, 24), M.ceramicBlue);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.62;
  vase.add(band);
  // bare plum branches with lantern buds
  const brPts = [
    [new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(0.16, 1.6, 0.04), new THREE.Vector3(0.08, 2.0, 0.1), new THREE.Vector3(0.3, 2.4, 0.06), new THREE.Vector3(0.42, 2.7, 0.0)],
    [new THREE.Vector3(0.1, 1.75, 0.05), new THREE.Vector3(-0.18, 2.0, 0.0), new THREE.Vector3(-0.3, 2.35, 0.06)],
  ];
  brPts.forEach((pts, i) => {
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.026 - i * 0.006, 5, false), M.woodDeep);
    t.castShadow = true;
    vase.add(t);
    pts.slice(1).forEach((p) => {
      for (let k = 0; k < 3; k++) {
        sphere(vase, k === 0 ? M.flowerPink : M.ceramicCream, 0.048, p.x + (k - 1) * 0.09, p.y + (k % 2) * 0.07 - 0.03, p.z + 0.03 * k, { seg: 7, rings: 5, cast: false });
      }
    });
  });

  // floor paper lantern
  const lampTex = T.paperTex;
  const fl = group(g, -6.55, F, 0.85);
  boxC(fl, new THREE.MeshBasicMaterial({ map: lampTex, color: new THREE.Color(1.5, 1.32, 1.0) }), 0.34, 0.6, 0.34, 0, 0.46, 0, { cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxB(fl, M.woodDeep, 0.045, 0.82, 0.045, sx * 0.19, 0, sz * 0.19, { outline: true });
  boxB(fl, M.woodDeep, 0.44, 0.045, 0.44, 0, 0, 0, { outline: true });
  boxB(fl, M.woodDeep, 0.46, 0.06, 0.46, 0, 0.8, 0, { outline: true });

  // hanging scroll on the inner divider panel facing the courtyard (+x face of partition z≈-2.6)
  const rollMat = toon(0xffffff, { map: T.scrollTexture(2), side: THREE.DoubleSide });
  plane(g, rollMat, 0.46, 0.9, -6.42, F + 2.0, -3.9, { ry: Math.PI / 2, cast: false });

  // little tea cabinet & cushions near the go table
  makeJar(g, -6.52, 1.3, { r: 0.12, h: 0.3, mat: M.ceramicBlue, baseY: F + 0.5, lid: true });
  boxB(g, M.woodDeep, 0.5, 0.5, 0.62, -6.56, F, 1.9, { outline: true });
  makeBasket(g, -6.55, F + 0.5, 1.78, { r: 0.15, h: 0.18, fill: M.flowerYellow, scale: 0.9 });
  makeCup(g, -6.5, F + 0.565, 2.08, { r: 0.055, h: 0.07, mat: M.ceramicGreen });

  return g;
}
