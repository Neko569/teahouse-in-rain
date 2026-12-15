import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, groundPlane, glow, toon, reg, neonBar, makeRng } from './core.js';
import { M } from './materials.js';
import * as T from './textures.js';
import {
  makeBambooClump,
  makeBananaPlant,
  makePottedPlant,
  makePottedTree,
  makeOpenUmbrella,
  makeClosedUmbrella,
  makeJar,
  makeCup,
  makeTeapot,
  makeBasket,
  makeWoodenCrate,
  lathe,
} from './props.js';
import { addRoundWindow, addBanner } from './arch/common.js';

function makeStoneTable(parent, x, z) {
  const g = group(parent, x, 0.06, z);
  // octagonal top
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.58, 0.11, 8), M.stonePale);
  top.position.y = 0.72;
  top.rotation.y = Math.PI / 8;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);
  const under = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.06, 8), M.stoneMid);
  under.position.y = 0.64;
  under.rotation.y = Math.PI / 8;
  under.castShadow = true;
  g.add(under);
  // pedestal
  cyl(g, M.stoneMid, 0.24, 0.3, 0.54, 8, 0, 0.1, 0, { outline: false });
  cyl(g, M.stoneDark, 0.44, 0.5, 0.12, 8, 0, 0, 0, { outline: false });
  // carved band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.036, 6, 8), M.stoneDark);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.4;
  g.add(band);
  // top surface detail: shallow engraved ring inlay
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.016, 4, 32), M.stoneMid);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.781;
  g.add(ring);

  const ty = 0.78;
  // round tray
  lathe(g, M.woodDeep, [[0.001, 0], [0.34, 0], [0.36, 0.03], [0.33, 0.035], [0.31, 0.015], [0.001, 0.015]], 0.02, ty, 0.02, 20, { cast: false });
  // teapot + cups
  makeTeapot(g, -0.08, ty + 0.02, -0.02, { s: 0.95, mat: M.ceramicCream, accent: M.ceramicBlue });
  const cupPos = [
    [0.21, 0.14], [0.2, -0.16], [-0.05, 0.22], [-0.24, -0.02],
  ];
  cupPos.forEach(([cx, cz], i) => makeCup(g, 0.02 + cx * 0.92, ty + 0.02, 0.02 + cz * 0.92, { r: 0.05, h: 0.065, mat: i % 2 ? M.ceramicBlue : M.ceramicWhite }));
  // small vase with flower on the table
  lathe(g, M.ceramicBlue, [[0.001, 0], [0.05, 0], [0.075, 0.05], [0.07, 0.13], [0.035, 0.19], [0.045, 0.22], [0.03, 0.22], [0.02, 0.18], [0.001, 0.18]], -0.38, ty, 0.22, 12);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    cyl(g, M.bambooStalkDark, 0.01, 0.012, 0.26 + i * 0.05, 5, -0.38 + Math.cos(a) * 0.04, ty + 0.2, 0.22 + Math.sin(a) * 0.04, { rz: Math.cos(a) * 0.28, rx: -Math.sin(a) * 0.28, cast: false });
    sphere(g, i === 1 ? M.flowerYellow : M.flowerPink, 0.05, -0.38 + Math.cos(a) * 0.11, ty + 0.47 + i * 0.04, 0.22 + Math.sin(a) * 0.11, { seg: 8, rings: 6, cast: false });
  }
  // 4 stone drum stools
  const stoolGeoProfile = [[0.001, 0], [0.2, 0], [0.23, 0.04], [0.25, 0.2], [0.245, 0.26], [0.22, 0.32], [0.225, 0.36], [0.21, 0.36]];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.72;
    const sx = Math.cos(a) * 1.08, sz = Math.sin(a) * 1.08;
    const st = group(g, sx, 0, sz);
    lathe(st, i % 2 ? M.stoneMid : M.stoneLight, [[0.001, 0], [0.19, 0], [0.215, 0.05], [0.235, 0.2], [0.225, 0.26], [0.255, 0.3], [0.24, 0.345], [0.17, 0.36], [0.001, 0.36]], 0, 0, 0, 14, { outline: false });
    for (let k = 0; k < 8; k++) {
      const ka = (k / 8) * TAU;
      const boss = sphere(st, M.stoneDark, 0.036, Math.cos(ka) * 0.235, 0.2, Math.sin(ka) * 0.235, { seg: 6, rings: 4, cast: false });
      boss.scale.set(0.45, 1.2, 0.45);
    }
    // moss on the base
    for (let k = 0; k < 3; k++) {
      const m = sphere(st, k % 2 ? M.mossA : M.mossB, 0.075, rr(-0.16, 0.16), 0.035, rr(-0.16, 0.16), { seg: 6, rings: 4, cast: false });
      m.scale.set(1.2, 0.45, 1);
    }
  }
  return g;
}

function makeBench(parent, x, z, ry = 0, len = 1.55) {
  const g = group(parent, x, 0.064, z, ry);
  boxB(g, M.woodMid, 0.42, 0.07, len, 0, 0.44, 0, { outline: true });
  boxB(g, M.woodPale, 0.45, 0.035, len + 0.04, 0, 0.51, 0, { outline: true });
  for (const sz of [-len / 2 + 0.2, len / 2 - 0.2]) {
    boxB(g, M.woodDeep, 0.36, 0.44, 0.09, 0, 0, sz, { outline: true });
    boxC(g, M.woodRedDark, 0.42, 0.06, 0.14, 0, 0.06, sz, { outline: true });
  }
  boxC(g, M.woodDeep, 0.1, 0.08, len - 0.5, 0, 0.2, 0, { outline: true });
  // folded cloth & cushion
  boxB(g, M.clothRed, 0.34, 0.06, 0.4, 0, 0.545, -len / 2 + 0.36, { outline: true });
  boxB(g, M.clothCream, 0.3, 0.045, 0.34, 0.01, 0.605, -len / 2 + 0.35, { outline: true, ry: 0.1 });
  return g;
}

function makeBarrel(parent, x, z) {
  const g = group(parent, x, 0.064, z);
  lathe(g, M.woodMid, [
    [0.001, 0], [0.3, 0], [0.36, 0.12], [0.39, 0.34], [0.37, 0.56], [0.33, 0.66], [0.34, 0.7], [0.3, 0.7], [0.28, 0.62], [0.001, 0.62],
  ], 0, 0, 0, 18);
  // staves
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    for (let k = 0; k < 4; k++) boxC(g, M.woodDeep, 0.018, 0.62, 0.048, Math.cos(a) * 0.36, 0.35, Math.sin(a) * 0.36, { ry: -a + Math.PI / 2, cast: false });
  }
  for (const hy of [0.14, 0.36, 0.58]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(hy === 0.36 ? 0.395 : 0.365, 0.026, 6, 22), M.metalDark);
    band.rotation.x = Math.PI / 2;
    band.position.y = hy;
    g.add(band);
  }
  // water surface
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.3, 22), M.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.63;
  water.receiveShadow = false;
  g.add(water);
  // floating leaf & bamboo dipper
  const leaf = sphere(g, M.leafBamboo ? M.mossB : M.mossB, 0.03, 0.1, 0.636, 0.06, { seg: 6, rings: 4, cast: false });
  leaf.scale.set(1.8, 0.15, 0.8);
  cyl(g, M.bambooStalk, 0.022, 0.026, 0.56, 6, -0.06, 0.36, 0.04, { rz: 0.55, cast: true });
  cyl(g, M.bambooStalkDark, 0.07, 0.06, 0.11, 8, -0.2, 0.34, 0.04, { rz: 0.55, cast: false });
  return g;
}

function makeWaterTrough(parent, x, z) {
  const g = group(parent, x, 0.064, z);
  const W = 1.12, D = 0.58, H = 0.5, T = 0.11;
  // carved stone trough
  boxB(g, M.stoneDark, W, 0.12, D, 0, 0, 0, { outline: true });
  boxB(g, M.stoneMid, T, H, D, -W / 2 + T / 2, 0, 0, { outline: true });
  boxB(g, M.stoneMid, T, H, D, W / 2 - T / 2, 0, 0, { outline: true });
  boxB(g, M.stoneMid, W - T * 2, H, T, 0, 0, -D / 2 + T / 2, { outline: true });
  boxB(g, M.stoneMid, W - T * 2, H, T, 0, 0, D / 2 - T / 2, { outline: true });
  boxB(g, M.stonePale, W + 0.08, 0.08, D + 0.08, 0, H, 0, { outline: true });
  // cut-out look: cover top rim with inner opening using 4 rim slabs
  // (simplified: dark inner water sits below the rim)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W - T * 2 - 0.02, D - T * 2 - 0.02), M.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = H - 0.02;
  g.add(water);
  // bamboo spout pipe coming from the hall side (back = -z), bending down over the trough
  const pipeMat = M.bambooStalk;
  const p1 = cyl(g, pipeMat, 0.05, 0.055, 0.62, 8, -0.12, H + 0.42, -0.36, { rx: Math.PI / 2, cast: true, outline: false });
  const p2 = cyl(g, M.bambooStalkDark, 0.05, 0.05, 0.1, 8, -0.12, H + 0.38, -0.03, { rx: 0.5, cast: false });
  // joint rings
  new THREE.Mesh();
  for (const pz of [-0.6, -0.28]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 5, 12), M.bambooNode);
    r.position.set(-0.12, H + 0.42, pz);
    g.add(r);
  }
  // bamboo post support behind
  cyl(g, M.bambooStalkDark, 0.055, 0.06, 1.05, 8, -0.12, 0, -0.64, { outline: false });
  // falling water stream (thin glowing-ish translucent cylinder) + base splash
  const streamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.86, 1.0), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, H + 0.34, 8, 1, true), streamMat);
  stream.position.set(-0.12, (H - 0.02) / 2 + H + 0.01 - (H + 0.34) / 2 + 0.12, 0.02);
  g.add(stream);
  stream.userData.stream = true;
  const splash = sphere(g, streamMat, 0.09, -0.12, H - 0.01, 0.02, { seg: 8, rings: 5, cast: false });
  splash.scale.set(1.3, 0.35, 1.3);
  // moss & a small water ladle
  for (let i = 0; i < 5; i++) {
    const m = sphere(g, i % 2 ? M.mossA : M.mossB, rr(0.06, 0.11), rr(-W / 2, W / 2), rr(0.05, 0.14), D / 2 + 0.01, { seg: 6, rings: 4, cast: false });
    m.scale.set(1.3, 0.6, 0.5);
  }
  const ladle = group(g, W / 2 - 0.28, H + 0.04, 0.05);
  ladle.rotation.z = 0.5;
  lathe(ladle, M.woodMid, [[0.001, 0], [0.09, 0], [0.11, 0.03], [0.105, 0.09], [0.09, 0.09], [0.088, 0.035], [0.001, 0.03]], 0, 0, 0, 12);
  cyl(ladle, M.woodPale, 0.018, 0.022, 0.44, 6, 0.18, 0.09, 0, { rz: -1.05, cast: false });

  // little round flower-pattern tile embedded on the front stone face
  const tile = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), toon(0x8fb2c9));
  tile.position.set(0.34, 0.25, D / 2 + 0.006);
  g.add(tile);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 5, 18), M.stoneDark);
  ring.position.set(0.34, 0.25, D / 2 + 0.012);
  g.add(ring);
  return { g, water };
}

function makeBigJar(parent, x, z) {
  const g = group(parent, x, 0.064, z);
  // tall glazed urn catching the eave drip
  lathe(g, M.ceramicDark, [
    [0.001, 0], [0.32, 0], [0.38, 0.1], [0.5, 0.42], [0.52, 0.62], [0.46, 0.82], [0.38, 0.92], [0.4, 1.0], [0.44, 1.04], [0.37, 1.05], [0.34, 0.95], [0.001, 0.9],
  ], 0, 0, 0, 22);
  // glaze band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.03, 6, 26), M.ceramicBlue);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.6;
  g.add(band);
  const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.03, 6, 26), M.ceramicBlue);
  band2.rotation.x = Math.PI / 2;
  band2.position.y = 1.0;
  g.add(band2);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.37, 22), M.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.955;
  g.add(water);
  // floating leaves & petals
  for (let i = 0; i < 3; i++) {
    const lf = sphere(g, i === 0 ? M.flowerPink : M.mossB, 0.045, rr(-0.2, 0.2), 0.962, rr(-0.2, 0.2), { seg: 6, rings: 4, cast: false });
    lf.scale.set(1.6, 0.12, 0.8);
  }
  // moss at the base
  for (let i = 0; i < 5; i++) {
    const a = rr(0, TAU);
    const m = sphere(g, i % 2 ? M.mossA : M.mossC, rr(0.07, 0.12), Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4, { seg: 6, rings: 4, cast: false });
    m.scale.set(1.2, 0.55, 1);
  }
  // small wooden hatch cover leaning on the side + open wooden lid half-on
  const lid = cyl(g, M.woodDeep, 0.44, 0.44, 0.05, 16, 0.3, 1.04, -0.24, { rx: 0.5, rz: -0.25, outline: true });
  return { g, water, topY: 0.96 };
}

function makeStoneLantern(parent, x, z, ry = 0) {
  const g = group(parent, x, 0.064, z, ry);
  // base
  boxB(g, M.stoneDark, 0.46, 0.12, 0.46, 0, 0, 0, { outline: true });
  boxB(g, M.stoneMid, 0.32, 0.1, 0.32, 0, 0.12, 0, { outline: true });
  cyl(g, M.stoneMid, 0.11, 0.14, 0.74, 8, 0, 0.22, 0, { outline: true });
  boxB(g, M.stoneDark, 0.4, 0.08, 0.4, 0, 0.96, 0, { outline: true });
  // fire box with glowing openings
  boxC(g, M.stoneMid, 0.32, 0.34, 0.32, 0, 1.21, 0, { outline: true });
  const glowMat = glow(0xffc070, 1.9);
  for (const [dx, dz, ry2] of [[0, 0.166, 0], [0, -0.166, 0], [0.166, 0, Math.PI / 2], [-0.166, 0, -Math.PI / 2]]) {
    plane(g, glowMat, 0.18, 0.2, dx, 1.22, dz, { ry: ry2, cast: false });
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxC(g, M.stoneDark, 0.06, 0.34, 0.06, sx * 0.14, 1.21, sz * 0.14, { outline: false });
  // roof cap (four-sided pyramid)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.3, 4), M.stoneDark);
  roof.position.y = 1.53;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.16, 4), M.tileMid);
  roof2.position.y = 1.68;
  roof2.rotation.y = Math.PI / 4;
  g.add(roof2);
  sphere(g, M.stonePale, 0.07, 0, 1.8, 0, { seg: 8, rings: 6 });
  // moss
  for (let i = 0; i < 4; i++) {
    const m = sphere(g, i % 2 ? M.mossA : M.mossB, rr(0.07, 0.11), rr(-0.2, 0.2), rr(0.05, 0.2), rr(-0.2, 0.2), { seg: 6, rings: 4, cast: false });
    m.scale.set(1.2, 0.6, 1);
  }
  return g;
}

export function buildCourtyard(root) {
  const g = group(root);
  const waters = [];

  /* ---------------- central tea table ---------------- */
  makeStoneTable(g, -2.35, -0.95);

  /* ---------------- water features ---------------- */
  const jar = makeBigJar(g, -4.62, -3.78);
  waters.push({ water: jar.water, x: -4.62, y: 0.96, z: -3.78, r: 0.36, name: 'jar' });
  const trough = makeWaterTrough(g, -0.35, -3.92);
  waters.push({ water: trough.water, x: -0.35, y: 0.064 + 0.48, z: -3.92, r: 0.46, name: 'trough' });
  const barrel = makeBarrel(g, 0.52, 0.02);
  waters.push({ water: null, x: 0.52, y: 0.064 + 0.63, z: 0.02, r: 0.28, name: 'barrel' });

  /* ---------------- bamboo, banana & plants ---------------- */
  makeBambooClump(g, -4.78, 2.72, { count: 9, height: 3.9, radius: 0.42, baseY: 0.05, leafCount: 1.2 });
  makeBambooClump(g, -4.98, 1.62, { count: 6, height: 3.2, radius: 0.28, baseY: 0.05, leafCount: 1.0 });
  makeBambooClump(g, -5.02, -3.0, { count: 5, height: 2.9, radius: 0.24, baseY: 0.05, leafCount: 1.0 });
  const banana = makeBananaPlant(g, -4.28, 1.72, { scale: 1.15, baseY: 0.055, leaves: 6 });
  makeBananaPlant(g, -4.86, 0.92, { scale: 0.62, baseY: 0.055, leaves: 4 });
  // small tufts of grass/fern along the left wall
  for (const [gx, gz, s] of [[-5.15, -2.2, 0.5], [-5.1, 3.15, 0.44], [-4.9, -1.3, 0.36], [0.82, 3.25, 0.4], [0.9, -3.4, 0.38]]) {
    makePottedPlant(g, gx, gz, { scale: s, potMat: M.stoneDark, leaves: 9, height: 0.9, baseY: 0.06 });
  }

  /* ---------------- oil-paper umbrella ---------------- */
  makeOpenUmbrella(g, -3.72, 0.06, 0.62, { scale: 1.0, height: 2.6, R: 1.02, tiltZ: 0.24, tiltX: 0.14, rotY: 0.5, rimColor: 0x5fe8ff });
  makeClosedUmbrella(g, -3.2, 0.06, 1.0, { rz: -0.22, rx: 0.2, ry: 1.2, color: 0xdaa24e, height: 1.05, scale: 0.95 });

  /* ---------------- stone lantern ---------------- */
  makeStoneLantern(g, -4.46, -1.35, 0.5);

  /* ---------------- bench, crates, pots along the right wall ---------------- */
  makeBench(g, 0.7, -1.55, 0, 1.5);
  makeWoodenCrate(g, 0.66, 0.064, -2.52, { w: 0.5, h: 0.36, d: 0.42, ry: 0.06 });
  makeBasket(g, 0.66, 0.064 + 0.36, -2.52, { r: 0.19, h: 0.17, fill: M.flowerYellow, scale: 0.92 });
  makeWoodenCrate(g, 0.45, 0.064, -0.62, { w: 0.42, h: 0.3, d: 0.38, ry: -0.1 });
  makeClosedUmbrella(g, 0.52, 0.064 + 0.3, -0.6, { rz: 0.12, rx: 0.1, ry: 2.3, color: 0x5a7fb5, height: 0.9, scale: 0.85 });

  // potted osmanthus tree & flowering pots near the gate / tea shop corner
  makePottedTree(g, 0.46, 1.32, { scale: 0.86, baseY: 0.064 });
  makePottedPlant(g, 0.62, 2.15, { scale: 0.82, baseY: 0.064, flower: 'pink', leaves: 10, potMat: M.ceramicBlue });
  makePottedPlant(g, 0.42, 2.95, { scale: 0.95, baseY: 0.064, flower: 'yellow', leaves: 11, potMat: M.ceramicCream });
  makePottedPlant(g, -0.42, 3.2, { scale: 0.74, baseY: 0.064, flower: 'blue', leaves: 9, potMat: M.ceramicBlue });
  // little ceramic jars by the trough
  makeJar(g, 0.3, -3.95, { r: 0.16, h: 0.34, mat: M.ceramicBlue, baseY: 0.064, lid: true, label: '茶' });
  makeJar(g, 0.56, -4.12, { r: 0.12, h: 0.26, mat: M.ceramicCream, baseY: 0.064 });

  /* ---------------- stepping stones from gate to hall ---------------- */
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x93a4b9, roughness: 0.22, metalness: 0.4, envMapIntensity: 1.15 });
  const stones = [
    [-1.72, 2.98, 0.42, 0.34, 0.2], [-1.65, 2.28, 0.4, 0.36, -0.3], [-1.78, 1.58, 0.44, 0.35, 0.5],
    [-1.95, 0.9, 0.42, 0.33, 0.1], [-2.15, 0.22, 0.4, 0.34, -0.2], [-3.05, 0.55, 0.38, 0.32, 0.6],
    [-3.55, 1.25, 0.4, 0.33, 0.2], [-3.34, 1.98, 0.42, 0.34, -0.4], [-2.55, 2.62, 0.4, 0.32, 0.3],
    [-2.9, 3.12, 0.36, 0.3, 0.0], [-2.45, -3.72, 0.4, 0.3, 0.2], [-1.55, -3.9, 0.42, 0.3, -0.15], [-3.0, -3.55, 0.44, 0.3, 0.1],
  ];
  stones.forEach(([sx, sz, rx, rz, rot], i) => {
    const geo = new THREE.CylinderGeometry(1, 1.04, 0.045, 9);
    const m = new THREE.Mesh(geo, stoneMat);
    m.position.set(sx, 0.06, sz);
    m.scale.set(rx, 1, rz);
    m.rotation.y = rot;
    m.castShadow = false;
    m.receiveShadow = true;
    g.add(m);
  });

  /* ---------------- fallen leaves & petals ---------------- */
  const leafMatA = new THREE.MeshBasicMaterial({ color: 0x4d8a63, side: THREE.DoubleSide });
  const leafMatB = new THREE.MeshBasicMaterial({ color: 0xc9a24c, side: THREE.DoubleSide });
  for (let i = 0; i < 26; i++) {
    const lx = rr(-5.0, 0.7), lz = rr(-4.1, 3.2);
    if (Math.hypot(lx + 2.35, lz + 0.95) < 1.15) continue;
    const leaf = plane(g, i % 4 === 0 ? leafMatB : leafMatA, 0.16, 0.065, lx, 0.074, lz, { rx: -Math.PI / 2, rz: rr(0, TAU), cast: false });
  }
  // pink petals near the potted flowers & umbrella
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xff9fc6, side: THREE.DoubleSide });
  for (let i = 0; i < 16; i++) {
    const px = rr(-4.3, 0.8), pz = rr(-2.0, 3.2);
    plane(g, petalMat, 0.055, 0.035, px, 0.076, pz, { rx: -Math.PI / 2, rz: rr(0, TAU), cast: false });
  }

  return { group: g, waters, jar, trough, banana };
}
