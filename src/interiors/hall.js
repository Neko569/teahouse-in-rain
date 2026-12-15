import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, groundPlane, glow, toon, reg, neonBar, holoPlane, holoMaterial } from '../core.js';
import { M, G } from '../materials.js';
import * as T from '../textures.js';
import { addBanner, addBambooBlind } from '../arch/common.js';
import { addLattice, addPaperLamp, makeJar, makeCup, makeTeapot, makeBasket, lathe } from '../props.js';

function makeRug(parent, w, d, x, y, z) {
  const tex = T.canvasTex(512, 384, (ctx, cw, ch) => {
    ctx.fillStyle = '#3a2030';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#d9a45b';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, cw - 36, ch - 36);
    ctx.strokeStyle = '#8a3b3a';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, cw - 72, ch - 72);
    ctx.strokeStyle = 'rgba(230,180,110,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cw / 2, ch / 2, 30 + i * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(240,200,130,0.28)';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.arc(70 + (i % 5) * ((cw - 140) / 4), i < 5 ? 72 : ch - 72, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const mat = toon(0xffffff, { map: tex });
  return groundPlane(parent, mat, w, d, x, y, z, { receive: true, cast: false });
}

function makeScroll(parent, x, y, z, w, h, kind = 0, ry = 0) {
  const g = group(parent, x, y, z, ry);
  const mat = toon(0xffffff, { map: T.scrollTexture(kind), side: THREE.DoubleSide });
  plane(g, mat, w, h, 0, 0, 0.02, { cast: false });
  cyl(g, M.woodDeep, 0.035, 0.035, w + 0.16, 8, 0, -h / 2 - 0.07, 0.02, { rz: Math.PI / 2, cast: false });
  cyl(g, M.woodDeep, 0.045, 0.045, w + 0.2, 8, 0, h / 2 - 0.01, 0.02, { rz: Math.PI / 2, cast: false });
  for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) {
    cyl(g, M.goldDark, 0.055, 0.055, 0.03, 8, -w / 2 - 0.09 * 0 + sx, 0, 0.02, { rz: Math.PI / 2, cast: false });
  }
  // hanging cord
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 4, 10, Math.PI), M.clothRed);
  cord.position.set(0, h / 2 + 0.06, 0.02);
  g.add(cord);
  return g;
}

function makeShelfUnit(parent, x, y, z, w, h, d, ry = 0, o = {}) {
  const g = group(parent, x, y, z, ry);
  const mat = o.mat || M.woodDeep;
  const side = 0.07;
  boxB(g, mat, side, h, d, -w / 2 + side / 2, 0, 0, { outline: true });
  boxB(g, mat, side, h, d, w / 2 - side / 2, 0, 0, { outline: true });
  boxB(g, mat, w, h, 0.04, 0, 0, -d / 2 + 0.02, { outline: false });
  boxB(g, mat, w, 0.09, d, 0, h - 0.09, 0, { outline: true });
  boxB(g, mat, w, 0.1, d + 0.04, 0, 0, 0, { outline: true });
  const levels = o.levels ?? 4;
  for (let i = 1; i < levels; i++) {
    const sy = 0.1 + ((h - 0.1) * i) / levels;
    boxB(g, M.woodMid, w - side, 0.05, d - 0.03, 0, sy, 0, { outline: false });
  }
  return g;
}

function fillShelf(parent, x, y, z, w, h, d, ry, seed = 1, levels = 4) {
  const g = group(parent, x, y, z, ry);
  const r = (a, b) => a + (((Math.sin(seed * 12.9898 + arguments.length * 3.1) + 1) * 0.5) * (b - a));
  for (let l = 0; l < levels - 1; l++) {
    const sy = 0.14 + ((h - 0.1) * l) / levels;
    const innerW = w - 0.22;
    const n = Math.max(2, Math.round(innerW / 0.3));
    for (let i = 0; i < n; i++) {
      if ((i + l + seed) % 4 === 3) continue;
      const cx = -innerW / 2 + (i + 0.5) * (innerW / n);
      const kind = (i * 3 + l * 5 + seed) % 6;
      if (kind === 0) {
        makeJar(g, cx, z * 0 + -d / 2 + 0.2, { r: 0.085, h: 0.22, mat: M.ceramicBlue, baseY: sy + 0.11, lid: true });
      } else if (kind === 1) {
        makeJar(g, cx, -d / 2 + 0.2, { r: 0.08, h: 0.2, mat: M.ceramicCream, baseY: sy + 0.11, lid: true });
      } else if (kind === 2) {
        makeJar(g, cx, -d / 2 + 0.2, { r: 0.075, h: 0.24, mat: M.ceramicGreen, baseY: sy + 0.11 });
      } else if (kind === 3) {
        // stack of books
        for (let b = 0; b < 3; b++) boxC(g, b % 2 ? M.clothIndigo : M.clothRed, 0.22 - b * 0.02, 0.045, 0.16, cx, sy + 0.16 + b * 0.047, -d / 2 + 0.22, { ry: (b - 1) * 0.12, outline: false });
      } else if (kind === 4) {
        makeBasket(g, cx, sy + 0.11, -d / 2 + 0.2, { r: 0.095, h: 0.14, mat: M.woodPale, fill: M.flowerYellow, scale: 0.8 });
      } else {
        // rolled scrolls lying down
        cyl(g, M.ceramicCream, 0.045, 0.045, 0.26, 8, cx, sy + 0.14, -d / 2 + 0.22, { rx: Math.PI / 2, rz: 0.04, cast: false });
        cyl(g, M.clothRed, 0.05, 0.05, 0.04, 8, cx, sy + 0.14, -d / 2 + 0.36, { rx: Math.PI / 2, cast: false });
      }
    }
  }
}

function makeCushion(parent, x, y, z, r = 0.32, col = M.clothIndigo) {
  const c = sphere(parent, col, r, x, y + 0.07, z, { seg: 14, rings: 8 });
  c.scale.set(1, 0.3, 1);
  return c;
}

function makePlumVase(parent, x, y, z) {
  const g = group(parent, x, y, z);
  lathe(g, M.ceramicBlue, [
    [0.001, 0],
    [0.07, 0],
    [0.11, 0.08],
    [0.13, 0.2],
    [0.08, 0.34],
    [0.045, 0.42],
    [0.06, 0.48],
    [0.045, 0.48],
    [0.035, 0.4],
    [0.001, 0.4],
  ], 0, 0, 0, 14);
  // branch
  const pts = [
    new THREE.Vector3(0, 0.45, 0),
    new THREE.Vector3(0.08, 0.72, 0.03),
    new THREE.Vector3(0.02, 0.98, -0.02),
    new THREE.Vector3(0.18, 1.18, 0.04),
    new THREE.Vector3(0.3, 1.32, 0.02),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.018, 5, false), M.woodDeep);
  branch.castShadow = true;
  g.add(branch);
  const pts2 = [new THREE.Vector3(0.06, 0.8, 0.02), new THREE.Vector3(-0.12, 0.98, 0.05), new THREE.Vector3(-0.22, 1.12, 0.03)];
  const b2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 6, 0.013, 5, false), M.woodDeep);
  g.add(b2);
  // blossoms
  const spots = [
    [0.02, 0.98, -0.02], [0.12, 1.08, 0.05], [0.18, 1.18, 0.04], [0.3, 1.32, 0.02], [0.26, 1.24, -0.04],
    [-0.12, 0.98, 0.05], [-0.22, 1.12, 0.03], [-0.05, 0.9, 0.06], [0.22, 1.1, -0.03],
  ];
  for (const [bx, by, bz] of spots) {
    const bloom = sphere(g, M.flowerPink, 0.042, bx, by, bz, { seg: 7, rings: 5, cast: false });
    bloom.scale.set(1, 0.8, 1);
    sphere(g, M.flowerYellow, 0.018, bx + 0.01, by + 0.02, bz + 0.03, { seg: 5, rings: 4, cast: false });
  }
  return g;
}

function makeIncenseBurner(parent, x, y, z) {
  const g = group(parent, x, y, z);
  lathe(g, M.goldDark, [
    [0.001, 0.05], [0.1, 0.05], [0.15, 0.1], [0.17, 0.2], [0.15, 0.28], [0.18, 0.3], [0.15, 0.32], [0.14, 0.28], [0.001, 0.28],
  ], 0, 0, 0, 16);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.4;
    cyl(g, M.goldDark, 0.022, 0.028, 0.1, 6, Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11, { cast: false });
  }
  cyl(g, M.woodBlack, 0.085, 0.085, 0.03, 12, 0, 0.3, 0, { cast: false });
  // smoke wisps
  const smokeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.68, 0.85), transparent: true, opacity: 0.16, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const pts = [];
    for (let k = 0; k < 6; k++) pts.push(new THREE.Vector3(Math.sin(k * 1.1 + i) * 0.06, 0.34 + k * 0.14, Math.cos(k * 0.8 + i) * 0.05));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.022 - i * 0.004, 5, false), smokeMat);
    g.add(tube);
  }
  return g;
}

function makeChaise(parent, x, y, z, ry = 0) {
  const g = group(parent, x, y, z, ry);
  // 罗汉床
  boxB(g, M.woodDeep, 2.0, 0.4, 0.86, 0, 0.08, 0, { outline: true });
  boxB(g, M.woodRedDark, 1.96, 0.06, 0.84, 0, 0.46, 0, { outline: false });
  // cushion mat
  boxB(g, M.clothIndigo, 1.86, 0.09, 0.76, 0, 0.52, 0, { outline: true });
  // armrests & back
  for (const sx of [-1, 1]) {
    boxB(g, M.woodRed, 0.08, 0.48, 0.86, sx * 0.98, 0.46, 0, { outline: true });
    boxB(g, M.woodRedDark, 0.12, 0.05, 0.9, sx * 0.98, 0.94, 0, { outline: true });
  }
  boxB(g, M.woodRed, 2.0, 0.56, 0.08, 0, 0.46, -0.39, { outline: true });
  boxB(g, M.woodRedDark, 2.08, 0.06, 0.12, 0, 1.02, -0.39, { outline: true });
  // back cushion + bolster
  boxB(g, M.clothCream, 0.62, 0.38, 0.12, -0.55, 0.6, -0.27, { outline: true, rx: -0.16 });
  boxB(g, M.clothRed, 0.5, 0.34, 0.12, 0.5, 0.6, -0.27, { outline: true, rx: -0.16 });
  cyl(g, M.clothCream, 0.11, 0.11, 0.5, 12, 0.18, 0.67, 0.05, { rz: Math.PI / 2, outline: false });
  // low tea table on the couch
  boxB(g, M.woodBlack, 0.62, 0.05, 0.36, 0.15, 0.6, 0.2, { outline: true });
  makeTeapot(g, 0.05, 0.65, 0.2, { s: 0.55 });
  makeCup(g, 0.33, 0.65, 0.14, { r: 0.05, h: 0.06 });
  makeCup(g, 0.33, 0.65, 0.28, { r: 0.05, h: 0.06 });
  // feet
  for (const sx of [-0.88, 0.88]) for (const sz of [-0.32, 0.32]) boxB(g, M.woodDeep, 0.1, 0.08, 0.1, sx, 0, sz, { outline: true });
  return g;
}

function makeFloorLantern(parent, x, y, z) {
  const g = group(parent, x, y, z);
  // warm shoji floor lamp
  const tex = T.paperTex;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.55, 1.36, 1.05) });
  boxC(g, mat, 0.34, 0.72, 0.34, 0, 0.5, 0, { cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxB(g, M.woodDeep, 0.045, 0.88, 0.045, sx * 0.19, 0, sz * 0.19, { outline: true });
  boxB(g, M.woodDeep, 0.44, 0.05, 0.44, 0, 0, 0, { outline: true });
  boxB(g, M.woodDeep, 0.46, 0.06, 0.46, 0, 0.86, 0, { outline: true });
  for (const sx of [-0.09, 0.09]) boxC(g, M.woodDeep, 0.022, 0.72, 0.36, sx, 0.5, 0, { cast: false });
  boxC(g, M.woodDeep, 0.36, 0.022, 0.36, 0, 0.5, 0, { cast: false });
  // little bead pull
  cyl(g, M.clothRed, 0.01, 0.01, 0.14, 4, 0.28, 0.42, 0.1, { cast: false });
  sphere(g, M.gold, 0.03, 0.28, 0.42, 0.1, { seg: 6, rings: 5, cast: false });
  return g;
}

export function buildHallInterior(parent, H) {
  const F = H.floorY;
  const g = group(parent);
  const zf = H.zFront;
  const backZ = H.zBack + 0.18;

  /* ---------------- rug & floor accents ---------------- */
  makeRug(g, 3.2, 2.2, -3.2, F + 0.012, -7.15);
  // raised wooden dais at the far end
  boxB(g, M.woodMid, 4.4, 0.09, 0.9, -3.4, F, backZ - 0.52, { outline: true });
  boxB(g, M.woodDeep, 0.9, 0.09, 0.45, -1.9, F, backZ - 1.05, { outline: true });

  /* ---------------- main tea table ---------------- */
  const tx = -3.35, tz = -7.15;
  const tg = group(g, tx, F, tz);
  // table top with upturned ends
  boxB(tg, M.woodRedDark, 2.5, 0.09, 0.92, 0, 0.74, 0, { outline: true });
  boxB(tg, M.woodRed, 2.6, 0.045, 1.0, 0, 0.83, 0, { outline: true });
  boxC(tg, M.goldDark, 2.5, 0.025, 0.03, 0, 0.765, 0.47, { cast: false });
  for (const sx of [-1, 1]) {
    boxB(tg, M.woodRedDark, 0.11, 0.74, 0.82, sx * 1.08, 0, 0, { outline: true });
    boxC(tg, M.goldDark, 0.115, 0.04, 0.86, sx * 1.08, 0.12, 0, { cast: false });
    for (const sz of [-1, 1]) {
      boxB(tg, M.woodDeep, 0.09, 0.16, 0.09, sx * 0.86, 0, sz * 0.32, { outline: true });
    }
  }
  boxB(tg, M.woodRedDark, 2.05, 0.09, 0.06, 0, 0.64, 0.4, { outline: true });
  boxB(tg, M.woodRedDark, 2.05, 0.09, 0.06, 0, 0.64, -0.4, { outline: true });
  // carved apron
  boxC(tg, M.woodDeep, 2.0, 0.1, 0.03, 0, 0.6, 0.44, { cast: false });

  // tea tray + set
  const topY = 0.875;
  const tray = boxB(tg, M.woodDeep, 0.98, 0.035, 0.56, 0, topY, 0.02, { outline: true });
  boxC(tg, M.bambooStalkDark, 0.9, 0.012, 0.48, 0, topY + 0.036, 0.02, { cast: false });
  makeTeapot(tg, -0.2, topY + 0.04, 0.02, { s: 0.92 });
  makeCup(tg, 0.12, topY + 0.04, -0.1, {});
  makeCup(tg, 0.26, topY + 0.04, 0.08, {});
  makeCup(tg, 0.12, topY + 0.04, 0.2, {});
  makeCup(tg, 0.32, topY + 0.04, -0.08, { mat: M.ceramicBlue });
  makeCup(tg, -0.02, topY + 0.04, -0.16, { r: 0.045, h: 0.06 });
  // small clay stove with glowing charcoal + kettle
  const stove = group(tg, 0.88, topY, -0.08);
  lathe(stove, M.ceramicDark, [[0.001, 0], [0.12, 0], [0.15, 0.06], [0.145, 0.2], [0.11, 0.26], [0.12, 0.28], [0.001, 0.28]], 0, 0, 0, 14);
  cyl(stove, glow(0xff7b38, 1.9), 0.085, 0.085, 0.02, 12, 0, 0.24, 0, { cast: false });
  const kettle = sphere(stove, M.metalDark, 0.12, 0, 0.46, 0, { seg: 12, rings: 9 });
  kettle.scale.set(1, 0.85, 1);
  cyl(stove, M.metalDark, 0.025, 0.03, 0.14, 6, 0.11, 0.48, 0, { rz: -0.9, cast: false });
  const kh = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 5, 12, Math.PI), M.metalDark);
  kh.position.set(0, 0.56, 0);
  stove.add(kh);
  // steam puffs
  const steamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.82, 0.95), transparent: true, opacity: 0.2, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const s = sphere(stove, steamMat, 0.06 + i * 0.025, 0.14 + i * 0.03, 0.62 + i * 0.13, 0, { seg: 7, rings: 5, cast: false });
    s.userData.steam = i;
  }
  // fruit plate & cake stand
  lathe(tg, M.ceramicWhite, [[0.001, 0], [0.08, 0], [0.16, 0.04], [0.17, 0.05], [0.06, 0.02], [0.001, 0.02]], -0.85, topY, 0.12, 16);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    sphere(tg, i % 2 ? M.flowerPink : M.gold, 0.055, -0.85 + Math.cos(a) * 0.07, topY + 0.075, 0.12 + Math.sin(a) * 0.07, { seg: 8, rings: 6, cast: false });
  }
  makePlumVase(tg, -0.64, topY, -0.28);
  // small paper tag menu stand
  const tagMat = new THREE.MeshBasicMaterial({ map: T.cakeTagTexture('桂花糕'), color: new THREE.Color(1.05, 1.0, 0.92) });
  const tag = boxC(tg, M.woodDeep, 0.3, 0.19, 0.02, 0.62, topY + 0.1, 0.34, { rx: -0.3, outline: true });
  plane(tg, tagMat, 0.27, 0.16, 0.62, topY + 0.12, 0.365, { rx: -0.3 });
  // low tea stools in front of the table
  for (const [sx, sz] of [[-0.6, 0.98], [0.55, 0.98]]) {
    const st = group(g, tx + sx, F, tz + sz);
    cyl(st, M.woodRedDark, 0.2, 0.22, 0.06, 14, 0, 0.36, 0, { outline: true });
    cyl(st, M.woodRed, 0.17, 0.2, 0.36, 12, 0, 0, 0, { outline: true });
    cyl(st, M.clothRed, 0.19, 0.19, 0.035, 14, 0, 0.42, 0, { cast: false });
  }

  /* ---------------- back wall gallery ---------------- */
  // large landscape scroll behind the table
  makeScroll(g, -3.4, F + 2.05, -9.06, 1.12, 1.9, 0);
  makeScroll(g, -4.75, F + 2.0, -9.06, 0.62, 1.55, 1);
  makeScroll(g, -2.05, F + 2.05, -9.06, 0.58, 1.45, 2);
  // couplet boards
  for (const [px, txt] of [[-5.55, '一庭烟雨'], [-1.25, '半盏清茶']]) {
    boxC(g, M.woodBlack, 0.2, 1.06, 0.045, px, F + 2.05, -9.04, { outline: true });
    const pm = new THREE.MeshBasicMaterial({ map: T.plaqueTexture(txt, { vertical: true, color: '#ffe6b4', glow: '#ffab4d' }), transparent: true, color: new THREE.Color(0.95, 0.95, 0.95), depthWrite: false });
    plane(g, pm, 0.18, 1.0, px, F + 2.05, -9.01);
  }
  // display shelf running along the back wall with jars & scrolls
  fillShelf(g, -3.4, F + 0.09, -8.72, 3.4, 0.86, 0.42, 0, 3, 2);
  boxB(g, M.woodDeep, 3.56, 0.07, 0.5, -3.4, F + 0.09, -8.72, { outline: true });
  boxB(g, M.woodDeep, 3.5, 0.07, 0.46, -3.4, F + 0.9, -8.72, { outline: true });

  /* ---------------- left: bookcase + screen ---------------- */
  const shelfL = makeShelfUnit(g, -6.12, F, -7.55, 1.55, 2.5, 0.48, Math.PI / 2, { levels: 5, mat: M.woodRedDark });
  fillShelf(g, -6.12, F + 0.02, -7.55, 1.55, 2.5, 0.48, Math.PI / 2, 1, 5);
  // screen in the left rear corner (folding zigzag)
  const scrTex = T.foldingScreenTexture();
  const scrMat = toon(0xffffff, { map: scrTex, side: THREE.DoubleSide, emissive: 0x2a1c0c, emissiveIntensity: 0.3 });
  const screen = group(g, -5.35, F, -8.45, 0.5);
  for (let i = 0; i < 4; i++) {
    const p = group(screen, (i - 1.5) * 0.52, 0, (i % 2 ? 0.12 : -0.12));
    p.rotation.y = (i % 2 ? 1 : -1) * 0.36;
    plane(p, scrMat, 0.5, 1.62, 0, 0.86, 0, { ry: Math.PI, cast: false });
    boxB(p, M.woodRedDark, 0.035, 1.72, 0.045, -0.25, 0, 0, { outline: true });
    boxB(p, M.woodRedDark, 0.54, 0.05, 0.05, 0, 1.68, 0, { outline: true });
    boxB(p, M.woodRedDark, 0.54, 0.07, 0.05, 0, 0, 0, { outline: true });
  }

  /* ---------------- right: chaise, lamp corner, cabinet ---------------- */
  makeChaise(g, 0.02, F, -7.55, -Math.PI / 2);
  makeFloorLantern(g, 0.48, F, -8.55);
  // tall display cabinet near right front, with glowing shelves
  const cab = makeShelfUnit(g, 0.55, F, -6.55, 0.8, 2.25, 0.42, -Math.PI / 2, { levels: 5, mat: M.woodRedDark });
  fillShelf(g, 0.55, F + 0.02, -6.55, 0.8, 2.25, 0.42, -Math.PI / 2, 5, 5);
  // warm LED strips under the cabinet shelves
  for (let i = 1; i < 5; i++) {
    neonBar(g, 0xffc87a, 0.03, 0.018, 0.34, 0.33 + 0.0, F + 0.1 + ((2.25 - 0.1) * i) / 5 - 0.025, -6.55, { intensity: 1.5, speed: 0.7, min: 0.85, amp: 0.12 });
  }

  /* ---------------- holographic tea menu & lightbox ---------------- */
  const holo = holoPlane(g, T.holoMenuTexture(), 0.84, 1.08, -1.05, F + 1.86, -6.42, {
    ry: 0.12,
    intensity: 1.42,
    opacity: 0.95,
    seed: 5.7,
    glitch: 0.9,
    base: 0.16,
  });
  // emitter base on floor
  boxB(g, M.metalDark, 0.6, 0.08, 0.26, -1.05, F, -6.44, { outline: true, ry: 0.12 });
  neonBar(g, 0x66e8ff, 0.5, 0.03, 0.16, -1.05, F + 0.07, -6.42, { intensity: 1.9, speed: 1.6, ry: 0.12 });
  // small warm lightbox with calligraphy on the back wall, over the dais
  const lb = group(g, -1.3, F + 1.55, -9.02, 0.04);
  boxC(lb, M.woodBlack, 1.05, 0.72, 0.08, 0, 0, 0, { outline: true });
  const lbMat = new THREE.MeshBasicMaterial({ map: T.signTexture('听雨', { color: '#ffe4ae', glow: '#ffa84a', border: '#ffd28a', tintA: 'rgba(120,62,24,0.75)', tintB: 'rgba(50,26,10,0.75)', bg: '#1d1009' }), color: new THREE.Color(1.2, 1.14, 1.02) });
  plane(lb, lbMat, 0.96, 0.62, 0, 0, 0.045);
  neonBar(lb, 0xffb45e, 0.98, 0.03, 0.035, 0, 0.385, 0.04, { intensity: 1.7, speed: 0.9 });

  // low kotatsu-style table with cushions for two, near the doorway bay right
  return g;
}
