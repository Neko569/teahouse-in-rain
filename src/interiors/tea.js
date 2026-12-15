import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, groundPlane, glow, toon, reg, neonBar, holoPlane } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addLattice, addPaperLamp, makeJar, makeCup, makeTeapot, makeBasket, makeWoodenCrate, lathe } from '../props.js';

export const TEA = {
  floorY: 0.27,
  xFront: 4.08,
  xBack: 1.22,
  z0: -5.42,
  z1: 3.66,
  counterZ0: -1.92,
  counterZ1: 1.62,
};

function pendantLamp(parent, x, yTop, z, o = {}) {
  const { r = 0.26, drop = 0.62, color = 0xffc27a, intensity = 1.75 } = o;
  const g = group(parent, x, yTop, z);
  cyl(g, M.metalDark, 0.012, 0.012, drop, 5, 0, -drop, 0, { cast: false });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.9, 16, 1, true), toon(0x2c3d58, { side: THREE.DoubleSide }));
  shade.position.y = -drop - r * 0.42;
  g.add(shade);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 16), glow(color, 1.15, { side: THREE.DoubleSide }));
  inner.rotation.x = Math.PI / 2;
  inner.position.y = -drop - r * 0.86;
  g.add(inner);
  sphere(g, glow(0xfff0cc, 2.4), 0.055, 0, -drop - r * 0.5, 0, { seg: 8, rings: 6, cast: false });
  return g;
}

function tin(parent, x, y, z, o = {}) {
  const { r = 0.075, h = 0.2, col = M.ceramicRed, band = M.gold, lid = true } = o;
  const g = group(parent, x, y, z);
  cyl(g, col, r, r, h, 14, 0, 0, 0, { outline: false, cast: true });
  cyl(g, band, r * 1.02, r * 1.02, 0.035, 14, 0, h * 0.45, 0, { cast: false });
  if (lid) {
    cyl(g, band, r * 1.05, r * 1.05, 0.04, 14, 0, h, 0, { cast: true });
    sphere(g, M.gold, r * 0.22, 0, h + 0.06, 0, { seg: 6, rings: 5, cast: false });
  }
  return g;
}

function jarRow(parent, x, y, z, ry, w, d, kinds) {
  const n = kinds.length;
  kinds.forEach((k, i) => {
    const px = (i - (n - 1) / 2) * (w / n);
    if (k === 'b') makeJar(parent, x + Math.cos(ry) * 0 + (ry === 0 ? px : 0), z + (ry === 0 ? 0 : 0), { r: 0.1, h: 0.28, mat: M.ceramicBlue, baseY: y, lid: true });
  });
}

function makeCounter(parent, C) {
  const F = C.floorY;
  const g = group(parent);
  const x = 3.52;
  const z0 = C.counterZ0, z1 = C.counterZ1;
  const len = z1 - z0;
  const cz = (z0 + z1) / 2;
  const D = 0.66, H = 0.9;
  // body
  boxB(g, M.woodDeep, D, H, len, x, F, cz, { outline: true });
  // paneled front (+x side)
  const nPan = 5;
  for (let i = 0; i < nPan; i++) {
    const pz = z0 + (i + 0.5) * (len / nPan);
    boxC(g, M.woodRed, 0.045, 0.56, len / nPan - 0.14, x + D / 2 + 0.012, F + 0.42, pz, { outline: true });
    boxC(g, M.goldDark, 0.018, 0.02, len / nPan - 0.2, x + D / 2 + 0.045, F + 0.42, pz, { cast: false });
    // small diamond bosses in the centre
    boxC(g, M.gold, 0.022, 0.075, 0.075, x + D / 2 + 0.036, F + 0.42, pz, { rz: Math.PI / 4, cast: false });
  }
  // kickboard
  boxB(g, M.woodBlack, D + 0.02, 0.09, len + 0.02, x, F, cz, { outline: false });
  // top slab with overhang towards the street
  boxB(g, M.woodRed, D + 0.2, 0.085, len + 0.2, x + 0.03, F + H, cz, { outline: true });
  boxB(g, M.woodLight, D + 0.12, 0.03, len + 0.12, x + 0.03, F + H + 0.085, cz, { outline: false });
  // brass edge rail and warm under-counter strip
  boxC(g, M.gold, 0.022, 0.035, len + 0.2, x + D / 2 + 0.085, F + H - 0.01, cz, { cast: false });
  neonBar(g, 0xffb45c, 0.03, 0.03, len - 0.3, x + D / 2 + 0.03, F + 0.1, cz, { intensity: 1.6, speed: 0.8, min: 0.82, amp: 0.15 });
  // open under-counter shelf with baskets / boxes (dark interior + warm mini light)
  const topY = F + H + 0.115;

  /* ---- glass pastry display case ---- */
  const dc = group(g, x + 0.08, topY, -1.15);
  boxB(dc, M.woodDeep, 0.46, 0.05, 0.82, 0, 0, 0, { outline: true });
  // warm lit base deck
  boxC(dc, glow(0xffcf8c, 1.15), 0.4, 0.025, 0.76, 0, 0.06, 0, { cast: false });
  const glass = M.glass.clone();
  glass.opacity = 0.2;
  boxC(dc, glass, 0.46, 0.36, 0.8, 0, 0.25, 0, { cast: false, outline: false });
  // frame edges
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxC(dc, M.gold, 0.035, 0.42, 0.035, sx * 0.225, 0.24, sz * 0.4, { outline: false, cast: false });
  boxC(dc, M.gold, 0.035, 0.42, 0.035, 0.225, 0.24, 0, { outline: false, cast: false });
  for (const y of [0.13, 0.34]) boxC(dc, glass, 0.4, 0.018, 0.74, 0, y, 0, { cast: false });
  // pastries on two decks
  for (let d = 0; d < 2; d++) {
    for (let i = 0; i < 5; i++) {
      const pz = -0.3 + i * 0.15;
      const py = d === 0 ? 0.08 : 0.36;
      const kind = (i + d) % 3;
      if (kind === 0) {
        cyl(dc, M.flowerYellow, 0.055, 0.06, 0.055, 10, 0.07, py, pz, { cast: false });
        sphere(dc, M.flowerPink, 0.022, 0.07, py + 0.065, pz, { seg: 6, rings: 4, cast: false });
      } else if (kind === 1) {
        const puff = sphere(dc, M.woodPale, 0.062, -0.05, py + 0.04, pz, { seg: 9, rings: 6, cast: false });
        puff.scale.set(1, 0.72, 1.05);
        sphere(dc, M.gold, 0.02, -0.05, py + 0.085, pz, { seg: 5, rings: 4, cast: false });
      } else {
        boxC(dc, M.flowerPink, 0.11, 0.07, 0.08, 0.05, py + 0.035, pz, { cast: false });
        boxC(dc, M.ceramicCream, 0.115, 0.02, 0.085, 0.05, py + 0.075, pz, { cast: false });
      }
    }
  }
  // little tag
  plane(dc, new THREE.MeshBasicMaterial({ map: T.cakeTagTexture('雨前龙井酥') }), 0.34, 0.1, 0.238, 0.1, 0.22, { ry: Math.PI / 2 });

  /* ---- POS touchscreen ---- */
  const pos = group(g, x + 0.16, topY, 0.82, -0.24);
  boxB(pos, M.metalDark, 0.3, 0.05, 0.22, 0, 0, 0, { outline: true });
  cyl(pos, M.metalGray, 0.035, 0.045, 0.16, 8, 0, 0.05, 0, { cast: false });
  const scr = group(pos, 0, 0.24, 0);
  scr.rotation.x = -0.28;
  boxC(scr, M.plasticDark, 0.34, 0.26, 0.035, 0, 0, 0, { outline: true, rx: 0, ry: 0.0 });
  const posTex = T.holoTagTexture('茶', '#aef7ff', '#39dcff', 'ORDER');
  const pm = new THREE.MeshBasicMaterial({ map: posTex, color: new THREE.Color(1.05, 1.05, 1.05) });
  plane(scr, pm, 0.3, 0.16, 0, 0, 0.02, {});
  plane(scr, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.5, 0.7) }), 0.3, 0.05, 0, -0.085, 0.021, {});
  // scanner glow line
  boxC(pos, glow(0xff5a6a, 1.8), 0.16, 0.012, 0.012, 0.17, 0.08, 0.08, { cast: false });

  /* ---- tea tins, jars, bowl stacks, baskets on the counter ---- */
  const counterItems = [
    [-0.42, [M.ceramicRed, M.ceramicBlue, M.ceramicGreen]],
    [-0.12, [M.ceramicRed, M.woodGreen, M.ceramicBlue]],
    [0.22, [M.ceramicBlue, M.ceramicRed, M.ceramicGreen]],
    [1.12, [M.ceramicRed, M.ceramicBlue, M.ceramicGreen]],
  ];
  for (const [iz, cols] of counterItems) {
    cols.forEach((c, i) => {
      const px = x + 0.2 - i * 0.15;
      tin(g, px, topY, iz + (i % 2 ? 0.04 : -0.03), { r: 0.062, h: 0.17 + (i % 2) * 0.03, col: c });
    });
  }
  // big glass apothecary jar with tea leaves + scoop
  lathe(g, M.glass, [[0.001, 0], [0.12, 0], [0.14, 0.05], [0.15, 0.3], [0.11, 0.36], [0.11, 0.4], [0.001, 0.4]], x - 0.12, topY, 0.46, 16, { cast: false });
  lathe(g, toon(0x6b9a4e), [[0.001, 0.02], [0.12, 0.02], [0.135, 0.08], [0.14, 0.24], [0.001, 0.25]], x - 0.12, topY, 0.46, 14, { cast: false });
  cyl(g, M.woodDeep, 0.115, 0.115, 0.045, 14, x - 0.12, topY + 0.4, 0.46, { cast: false });
  // bowl stack
  for (let i = 0; i < 4; i++) makeCup(g, x + 0.02, topY + i * 0.032, 0.2 + 0.0, { r: 0.085, h: 0.07, mat: i % 2 ? M.ceramicBlue : M.ceramicWhite });
  // teapot for display
  makeTeapot(g, x + 0.1, topY, 0.58, { s: 0.72, mat: M.ceramicCream, accent: M.ceramicBlue });
  // small basket of tealeaves / cakes
  makeBasket(g, x - 0.08, topY, 1.34, { r: 0.17, h: 0.14, fill: M.flowerYellow, scale: 0.95 });
  // little price tags along the front edge
  const tagTexts = ['龙井', '碧螺春', '桂花糕', '雨前茶'];
  [-1.3, -0.6, -0.05, 1.24].forEach((tz, i) => {
    const tmat = new THREE.MeshBasicMaterial({ map: T.cakeTagTexture(tagTexts[i]), color: new THREE.Color(0.98, 0.94, 0.86), side: THREE.DoubleSide });
    const tag = plane(g, tmat, 0.2, 0.115, x + D / 2 + 0.16, topY - 0.07, tz, { ry: Math.PI / 2, rx: 0.0 });
    boxC(g, M.woodDeep, 0.022, 0.02, 0.22, x + D / 2 + 0.16, topY - 0.125, tz, { cast: false });
  });

  /* ---- under-counter open shelves facing +x? keep simple: baskets on floor at the front ---- */
  makeBasket(g, x + 0.52, F, z0 - 0.28, { r: 0.24, h: 0.34, fill: M.woodPale });
  makeBasket(g, x + 0.5, F, z0 - 0.82, { r: 0.22, h: 0.3, fill: M.flowerYellow });
  makeWoodenCrate(g, x + 0.48, F + 0.18, z1 + 0.34, { w: 0.5, h: 0.34, d: 0.42, ry: 0.22 });
  // big ceramic tea urn on the floor at the counter's left end
  lathe(g, M.ceramicDark, [[0.001, 0], [0.26, 0], [0.34, 0.12], [0.37, 0.45], [0.3, 0.72], [0.2, 0.8], [0.22, 0.86], [0.16, 0.86], [0.15, 0.8], [0.001, 0.78]], x - 0.05, F, z0 - 0.42, 18);
  const urnBand = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 6, 24), M.goldDark);
  urnBand.rotation.x = Math.PI / 2;
  urnBand.position.set(x - 0.05, F + 0.48, z0 - 0.42);
  g.add(urnBand);
  // bamboo ladle in the urn
  cyl(g, M.bambooStalk, 0.018, 0.02, 0.5, 6, x + 0.12, F + 0.8, z0 - 0.36, { rz: -0.5, cast: false });

  return g;
}

function makeBackShelves(parent, C) {
  const F = C.floorY;
  const g = group(parent);
  const bx = C.xBack + 0.26;
  const z0 = C.z0 + 0.2, z1 = C.z1 - 0.6;
  const len = z1 - z0, cz = (z0 + z1) / 2;
  const H = 2.72, D = 0.44;
  // frame: shelves facing +x
  boxB(g, M.woodDeep, D, H, 0.08, bx, F, z0, { outline: true });
  boxB(g, M.woodDeep, D, H, 0.08, bx, F, z1, { outline: true });
  boxB(g, M.woodDeep, 0.05, H, len, bx - D / 2 + 0.025, F, cz, { outline: false });
  boxB(g, M.woodDeep, D, 0.1, len, bx, F, cz, { outline: true });
  boxB(g, M.woodRedDark, D + 0.06, 0.12, len + 0.1, bx, F + H - 0.12, cz, { outline: true });
  const levels = 5;
  const shelfY = [];
  for (let i = 0; i < levels; i++) {
    const sy = F + 0.1 + ((H - 0.22) * i) / levels;
    shelfY.push(sy);
    if (i > 0) boxB(g, M.woodMid, D - 0.02, 0.055, len - 0.06, bx + 0.01, sy - 0.055, cz, { outline: false });
    // warm strip under each shelf
    neonBar(g, 0xffbf72, 0.035, 0.022, len - 0.3, bx + D / 2 - 0.05, sy + 0.03, cz, { intensity: 1.45, speed: 0.7, min: 0.86, amp: 0.12, phase: i * 1.3 });
  }
  // goods: tea canisters & jars & boxes & baskets arranged across the shelves
  const cols = [M.ceramicRed, M.ceramicBlue, M.ceramicGreen, M.woodGreen, M.ceramicCream, M.ceramicDark, M.ceramicRed];
  for (let l = 0; l < levels; l++) {
    const sy = shelfY[l] + 0.005;
    let z = z0 + 0.16;
    let i = 0;
    while (z < z1 - 0.18) {
      const kind = (i * 3 + l * 5 + 1) % 7;
      const px = bx + 0.03 + (i % 2 ? 0.03 : -0.02);
      if (kind === 0) {
        makeJar(g, px, z, { r: 0.115, h: 0.3, mat: M.ceramicBlue, baseY: sy, lid: true });
        z += 0.27;
      } else if (kind === 1) {
        tin(g, px, sy, z, { r: 0.075, h: 0.2, col: cols[(i + l) % cols.length] });
        z += 0.19;
      } else if (kind === 2) {
        makeJar(g, px, z, { r: 0.1, h: 0.26, mat: M.ceramicCream, baseY: sy, lid: true, label: '茶' });
        z += 0.24;
      } else if (kind === 3) {
        // gift box stack
        boxB(g, cols[(i + 2) % cols.length], 0.26, 0.14, 0.28, px, sy, z, { outline: true, ry: 0.05 });
        boxB(g, cols[(i + 4) % cols.length], 0.22, 0.12, 0.24, px, sy + 0.14, z, { outline: true, ry: -0.08 });
        boxC(g, M.gold, 0.265, 0.022, 0.285, px, sy + 0.07, z, { cast: false, ry: 0.05 });
        z += 0.34;
      } else if (kind === 4) {
        makeBasket(g, px, sy, z, { r: 0.135, h: 0.15, mat: M.woodPale, fill: M.flowerYellow, scale: 0.92 });
        z += 0.3;
      } else if (kind === 5) {
        for (let b = 0; b < 3; b++) makeCup(g, px, sy + b * 0.036, z, { r: 0.08, h: 0.07, mat: (b + i) % 2 ? M.ceramicWhite : M.ceramicBlue });
        z += 0.21;
      } else {
        // row of slim tea tins
        for (let k = 0; k < 3; k++) tin(g, px, sy, z + (k - 1) * 0.085, { r: 0.048, h: 0.17, col: cols[(k + i + l) % cols.length], lid: k === 1 });
        z += 0.3;
      }
      i++;
    }
  }
  // back board with faint plaster + warm wash
  boxB(g, M.woodRedDark, 0.04, H, len, bx - D / 2 - 0.01, F, cz, { outline: false });
  // hanging shop sign above the shelves
  boxC(g, M.woodBlack, 0.07, 0.5, 1.5, bx + D / 2 + 0.02, F + 2.36, -2.2, { outline: true });
  const signMat = new THREE.MeshBasicMaterial({ map: T.plaqueTexture('听雨茶肆', { size: 92 }), transparent: true, color: new THREE.Color(1.25, 1.2, 1.08), depthWrite: false });
  plane(g, signMat, 1.42, 0.44, bx + D / 2 + 0.06, F + 2.36, -2.2, { ry: Math.PI / 2, renderOrder: 3 });
  return g;
}

export function buildTeaInterior(parent, C) {
  const F = C.floorY;
  const g = group(parent);

  /* ---------------- floor ---------------- */
  boxB(g, M.stoneMid, 2.94, 0.07, 9.2, 2.65, F - 0.07, -0.9, { outline: false });
  // dark blue patterned tiles inset in the customer area
  const tileTex = T.canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#42566f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(200,220,245,0.3)';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(240,204,140,0.45)';
    ctx.strokeRect(-46, -46, 92, 92);
    ctx.strokeStyle = 'rgba(200,230,255,0.3)';
    ctx.strokeRect(-28, -28, 56, 56);
    ctx.restore();
  });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(2, 10);
  groundPlane(g, new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.3, metalness: 0.3, envMapIntensity: 0.8 }), 1.55, 9.0, 3.15, F + 0.008, -0.85, { receive: true, cast: false });
  // woven mat behind the counter
  const matTex = T.canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(50,32,16,0.3)' : 'rgba(230,196,130,0.22)';
      ctx.fillRect(0, i * 8, w, 4);
      ctx.fillRect(i * 8, 0, 4, h);
    }
  });
  matTex.wrapS = matTex.wrapT = THREE.RepeatWrapping;
  matTex.repeat.set(3, 14);
  groundPlane(g, toon(0xffffff, { map: matTex }), 1.2, 8.4, 1.9, F + 0.006, -0.9, { cast: false, receive: true });

  /* ---------------- counter ---------------- */
  makeCounter(g, C);

  /* ---------------- back shelves ---------------- */
  makeBackShelves(g, C);

  /* ---------------- prep table, stove & steamers on the back side ---------------- */
  const prep = group(g, 2.15, F, -3.75);
  boxB(prep, M.stoneMid, 0.9, 0.08, 2.1, 0, 0.78, 0, { outline: true });
  boxB(prep, M.woodDeep, 0.82, 0.78, 2.0, 0, 0, 0, { outline: true });
  boxB(prep, M.woodRedDark, 0.9, 0.06, 2.12, 0, 0.02, 0, { outline: true });
  // clay stove with wok + bamboo steamers
  const st = group(prep, 0.02, 0.86, -0.42);
  cyl(st, M.ceramicDark, 0.28, 0.32, 0.42, 14, 0, 0, 0, { outline: true });
  cyl(st, M.metalDark, 0.36, 0.24, 0.12, 16, 0, 0.42, 0, { outline: true });
  cyl(st, glow(0xff7a34, 2.0), 0.24, 0.24, 0.03, 14, 0.02, 0.13, 0.2, { cast: false, rx: 1.1 });
  // bamboo steamers stacked
  for (let i = 0; i < 3; i++) {
    cyl(st, toon(0xd8b57a), 0.27, 0.27, 0.15, 16, 0, 0.5 + i * 0.155, 0, { outline: true });
    cyl(st, M.woodMid, 0.285, 0.285, 0.035, 16, 0, 0.625 + i * 0.155, 0, { cast: false });
  }
  const dome = sphere(st, toon(0xc9a469), 0.27, 0, 0.96, 0, { seg: 16, rings: 8 });
  dome.scale.set(1, 0.42, 1);
  // steam puffs (static soft shapes, animated in effects)
  const steamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.92, 0.95, 1.0), transparent: true, opacity: 0.16, depthWrite: false });
  for (let i = 0; i < 5; i++) {
    const s = sphere(st, steamMat, 0.1 + i * 0.035, 0.04 * Math.sin(i * 1.7), 1.12 + i * 0.19, 0.04 * Math.cos(i * 1.3), { seg: 8, rings: 6, cast: false });
    s.userData.steam = i;
  }
  // copper kettle on a small burner
  const kt = sphere(prep, toon(0xb36a3c), 0.16, -0.06, 1.18, 0.5, { seg: 12, rings: 9 });
  kt.scale.set(1, 0.85, 1);
  cyl(prep, M.woodDeep, 0.015, 0.022, 0.22, 6, 0.1, 1.2, 0.5, { rz: -0.95, cast: false });
  const kh = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 5, 12, Math.PI), M.metalDark);
  kh.position.set(-0.06, 1.31, 0.5);
  prep.add(kh);
  // cutting board, cleaver, bowls of ingredients
  boxB(prep, M.woodPale, 0.5, 0.045, 0.62, 0.02, 0.86, 0.6, { outline: true });
  boxC(prep, M.metalPale, 0.2, 0.02, 0.11, 0.06, 0.915, 0.6, { ry: 0.4, cast: false });
  boxC(prep, M.woodBlack, 0.12, 0.03, 0.035, 0.16, 0.925, 0.52, { ry: 0.4, cast: false });
  for (let i = 0; i < 3; i++) makeCup(prep, -0.24 + i * 0.02, 0.86, 0.86 - i * 0.2, { r: 0.1, h: 0.08, mat: i === 1 ? M.ceramicBlue : M.ceramicWhite });

  // rice sack & groceries by the prep table
  const sack = sphere(g, toon(0xcbb48c), 0.3, 1.55, F + 0.3, -4.75, { seg: 12, rings: 9 });
  sack.scale.set(0.9, 1.15, 0.9);
  cyl(g, toon(0xb09a76), 0.1, 0.14, 0.16, 8, 1.55, F + 0.56, -4.75, { cast: false });
  makeWoodenCrate(g, 1.62, F, -3.1, { w: 0.5, h: 0.36, d: 0.44, ry: 0.1 });
  makeJar(g, 1.6, -3.1, { r: 0.13, h: 0.26, mat: M.ceramicBlue, baseY: F + 0.36, lid: true });

  /* ---------------- glowing drinks fridge near the door ---------------- */
  const fr = group(g, 1.62, F, 2.9, Math.PI / 2);
  boxB(fr, M.plasticDark, 1.24, 1.92, 0.68, 0, 0, 0, { outline: true });
  // lit interior panel
  const fridgeTex = T.canvasTex(256, 384, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#dff8ff');
    grd.addColorStop(0.5, '#9fdcff');
    grd.addColorStop(1, '#4c86c8');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    const cols = ['#ff6b6b', '#ffd166', '#6bd6a8', '#65b8ff', '#ff8bd0', '#ffffff', '#8c6bff'];
    for (const sy of [0.1, 0.38, 0.66]) {
      ctx.fillStyle = 'rgba(20,40,70,0.55)';
      ctx.fillRect(0, (sy + 0.22) * h, w, 7);
      for (let i = 0; i < 9; i++) {
        const bx = 14 + i * 26.5;
        const bh = 58 + ((i * 7) % 3) * 9;
        ctx.fillStyle = cols[(i + Math.round(sy * 10)) % cols.length];
        ctx.fillRect(bx, (sy + 0.22) * h - bh, 15, bh);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(bx + 3, (sy + 0.22) * h - bh + 8, 3, bh - 16);
        ctx.fillStyle = 'rgba(20,30,50,0.65)';
        ctx.fillRect(bx + 2, (sy + 0.22) * h - bh - 6, 11, 6);
      }
    }
  });
  const fMat = new THREE.MeshBasicMaterial({ map: fridgeTex, color: new THREE.Color(1.05, 1.08, 1.12) });
  plane(fr, fMat, 1.04, 1.62, 0, 1.0, 0.345, {});
  // door frame + handle
  for (const sx of [-1, 1]) boxC(fr, M.metalPale, 0.055, 1.78, 0.05, sx * 0.57, 1.0, 0.36, { outline: true });
  boxC(fr, M.metalPale, 1.19, 0.055, 0.05, 0, 1.86, 0.36, { outline: true });
  boxC(fr, M.metalPale, 1.19, 0.055, 0.05, 0, 0.14, 0.36, { outline: true });
  boxC(fr, M.metalPale, 0.04, 1.72, 0.05, 0, 1.0, 0.36, { outline: true });
  boxC(fr, M.metalPale, 0.035, 0.42, 0.06, 0.07, 1.0, 0.4, { outline: false });
  neonBar(fr, 0x63e6ff, 0.98, 0.035, 0.04, 0, 1.92, 0.35, { intensity: 1.9, speed: 1.2 });
  // header panel
  const hdr = new THREE.MeshBasicMaterial({ map: T.holoTagTexture('冷萃茶', '#c9fbff', '#4be0ff', 'COLD BREW'), color: new THREE.Color(1.05, 1.05, 1.08) });
  plane(fr, hdr, 0.86, 0.22, 0, 2.04, 0.35, {});

  /* ---------------- holographic tea menu floating above the counter ---------------- */
  holoPlane(g, T.holoMenuTexture(), 0.82, 1.05, 3.74, F + 2.28, -0.42, {
    ry: -Math.PI / 2 + 0.16,
    intensity: 1.42,
    opacity: 0.94,
    seed: 9.2,
    glitch: 0.85,
    base: 0.15,
  });
  // emitter pod suspended from a ceiling bracket
  boxC(g, M.metalDark, 0.5, 0.07, 0.3, 3.3, F + 2.95, -0.42, { outline: true });
  cyl(g, M.metalDark, 0.025, 0.025, 0.3, 6, 3.56, F + 2.62, -0.42, { cast: false });
  boxC(g, M.metalDark, 0.09, 0.16, 0.3, 3.66, F + 2.66, -0.42, { outline: true, rz: 0.25 });
  neonBar(g, 0x6fe6ff, 0.035, 0.03, 0.24, 3.71, F + 2.6, -0.42, { intensity: 2.0, speed: 1.5 });

  /* ---------------- pendant lamps over the counter ---------------- */
  pendantLamp(g, 3.42, 3.22, -1.35, { r: 0.24, drop: 0.56 });
  pendantLamp(g, 3.42, 3.22, -0.42, { r: 0.27, drop: 0.68 });
  pendantLamp(g, 3.42, 3.22, 0.55, { r: 0.24, drop: 0.6 });
  pendantLamp(g, 3.42, 3.22, 1.3, { r: 0.21, drop: 0.5 });

  /* ---------------- customer corner near the big window: small bench and table ---------------- */
  boxB(g, M.woodDeep, 0.5, 0.42, 1.5, 3.82, F, -4.1, { outline: true });
  boxB(g, M.clothRed, 0.46, 0.07, 1.42, 3.82, F + 0.42, -4.1, { outline: true });
  // little round table with a tea set
  const rt = group(g, 2.95, F, -4.05);
  cyl(rt, M.woodRedDark, 0.07, 0.1, 0.66, 10, 0, 0, 0, { outline: true });
  cyl(rt, M.woodRed, 0.42, 0.42, 0.06, 18, 0, 0.66, 0, { outline: true });
  makeTeapot(rt, 0.02, 0.72, 0.05, { s: 0.62, mat: M.ceramicBlue, accent: M.ceramicWhite });
  makeCup(rt, -0.2, 0.72, 0.14, { r: 0.05, h: 0.06 });
  makeCup(rt, 0.2, 0.72, -0.14, { r: 0.05, h: 0.06, mat: M.ceramicBlue });
  // stool
  cyl(g, M.woodRedDark, 0.2, 0.23, 0.44, 14, 2.25, F, -4.05, { outline: true });
  const stc = sphere(g, M.clothCream, 0.2, 2.25, F + 0.47, -4.05, { seg: 12, rings: 7 });
  stc.scale.set(1, 0.28, 1);

  /* ---------------- display cabinet with glowing shelves near the entrance ---------------- */
  const disp = group(g, 1.72, F, 1.72, Math.PI / 2);
  boxB(disp, M.woodRedDark, 1.2, 1.95, 0.46, 0, 0, 0, { outline: true });
  boxC(disp, glow(0xffc680, 0.95), 1.04, 1.66, 0.02, 0, 1.02, 0.225, { cast: false });
  for (const y of [0.72, 1.12, 1.5]) boxC(disp, M.woodDeep, 1.1, 0.045, 0.08, 0, y, 0.25, { outline: true });
  // items on the glowing shelves
  for (let l = 0; l < 3; l++) {
    const sy = [0.745, 1.145, 1.525][l];
    for (let i = 0; i < 4; i++) {
      const px = -0.4 + i * 0.27;
      if ((i + l) % 2) tin(disp, px, sy, 0.26, { r: 0.062, h: 0.17, col: [M.ceramicRed, M.ceramicBlue, M.ceramicGreen][(i + l) % 3] });
      else makeJar(disp, px, 0.26, { r: 0.075, h: 0.24, mat: (i + l) % 2 ? M.ceramicCream : M.ceramicBlue, baseY: sy, lid: true });
    }
  }
  return g;
}
