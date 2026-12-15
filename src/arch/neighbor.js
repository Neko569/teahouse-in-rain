import * as THREE from 'three';
import { rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar, holoPlane } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addEave, addLantern, makeJar, makeBasket, makePottedPlant, makeClosedUmbrella, makeWoodenCrate } from '../props.js';
import { addRidgeHorn, addNoren, addBambooBlind, addWire } from './common.js';

export function buildNeighbor(root) {
  const g = group(root);
  const cx = -7.28, cz = 8.1;
  const w = 4.42, d = 2.76, H = 3.95;
  const zF = cz - d / 2; // 6.72 front face facing -z
  const xR = cx + w / 2; // -5.07 alley-side face facing +x

  /* ---------------- body ---------------- */
  boxB(g, M.stoneDark, w + 0.16, 0.5, d + 0.16, cx, 0, cz, { outline: true });
  boxB(g, M.brickShade, w, H - 0.5, d, cx, 0.5, cz, { outline: true });
  // upper plaster band & timber frame on the visible +x and -z faces
  boxB(g, M.plaster, w + 0.05, 1.35, d + 0.05, cx, 2.6, cz, { outline: true });
  // timber posts & beams on +x face
  for (const pz of [zF + 0.1, cz, cz + d / 2 - 0.1]) {
    boxB(g, M.woodDeep, 0.12, H - 0.5, 0.16, xR + 0.02, 0.5, pz, { outline: true });
  }
  for (const py of [2.56, 3.5]) boxC(g, M.woodDeep, 0.14, 0.16, d + 0.06, xR + 0.02, py, cz, { outline: true });
  boxC(g, M.woodRed, 0.16, 0.075, d + 0.1, xR + 0.025, 3.9, cz, { outline: true });

  /* ---------------- front (-z) little noodle shop ---------------- */
  const zP = zF - 0.02;
  // shop window, warm and bright
  const winTex = T.canvasTex(256, 256, (ctx, cw, ch) => {
    const grd = ctx.createLinearGradient(0, 0, 0, ch);
    grd.addColorStop(0, '#fff0c4');
    grd.addColorStop(0.5, '#ffc46e');
    grd.addColorStop(1, '#c36a2c');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, cw, ch);
    // silhouettes: counter, pots, hanging lamps
    ctx.fillStyle = 'rgba(60,26,14,0.72)';
    ctx.fillRect(0, ch * 0.72, cw, ch * 0.28);
    ctx.fillRect(cw * 0.1, ch * 0.58, cw * 0.18, ch * 0.14);
    ctx.fillRect(cw * 0.62, ch * 0.52, cw * 0.2, ch * 0.2);
    ctx.beginPath(); ctx.ellipse(cw * 0.42, ch * 0.66, cw * 0.13, ch * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,210,0.9)';
    for (const lx of [0.24, 0.54, 0.84]) {
      ctx.beginPath(); ctx.arc(cw * lx, ch * 0.16, cw * 0.055, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(60,26,14,0.6)';
    for (const lx of [0.24, 0.54, 0.84]) ctx.fillRect(cw * lx - 2, 0, 4, ch * 0.11);
    // steam wisps
    ctx.strokeStyle = 'rgba(255,250,235,0.45)';
    ctx.lineWidth = 5;
    for (const sx of [0.4, 0.46]) {
      ctx.beginPath();
      ctx.moveTo(cw * sx, ch * 0.6);
      ctx.quadraticCurveTo(cw * (sx + 0.06), ch * 0.47, cw * sx, ch * 0.34);
      ctx.stroke();
    }
  });
  const winMat = new THREE.MeshBasicMaterial({ map: winTex, color: new THREE.Color(1.16, 1.1, 1.0) });
  const wg = group(g, cx + 0.72, 1.62, zF - 0.03, Math.PI);
  plane(wg, winMat, 1.85, 1.35, 0, 0, 0, {});
  boxC(wg, M.woodDeep, 2.02, 0.1, 0.14, 0, 0.72, 0.03, { outline: true });
  boxC(wg, M.woodDeep, 2.02, 0.1, 0.14, 0, -0.72, 0.03, { outline: true });
  boxC(wg, M.woodDeep, 0.1, 1.5, 0.14, -0.97, 0, 0.03, { outline: true });
  boxC(wg, M.woodDeep, 0.1, 1.5, 0.14, 0.97, 0, 0.03, { outline: true });
  for (const fx of [-0.33, 0.33]) boxC(wg, M.woodDeep, 0.055, 1.36, 0.1, fx, 0, 0.045, { outline: true });
  boxC(wg, M.woodRed, 2.1, 0.075, 0.2, 0, 0.79, 0.04, { outline: true });
  // noren over the shop window
  addNoren(g, { x: cx + 0.72, yTop: 2.3, z: zF - 0.12, chars: ['巷', '口', '面'], panelW: 0.5, panelH: 0.6, gap: 0.04, color: '#5a1e26', accent: '#ffe2b0', amp: 0.05, speed: 1.0 });

  // door with bead curtain + glow (at the left part of the facade)
  plane(g, new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.35, 1.05, 0.72) }), 0.86, 2.05, cx - 1.42, 1.28, zF - 0.02, { ry: Math.PI, cast: false });
  boxC(g, M.woodDeep, 0.98, 0.12, 0.16, cx - 1.42, 2.34, zF - 0.03, { outline: true });
  for (const px of [cx - 1.94, cx - 0.9]) boxB(g, M.woodDeep, 0.1, 2.1, 0.16, px, 0.5, zF - 0.03, { outline: true });
  // lattice bars on the door paper
  for (let i = 0; i < 4; i++) boxC(g, M.woodRedDark, 0.86, 0.03, 0.03, cx - 1.42, 0.62 + i * 0.5, zF - 0.05, { cast: false });
  for (let i = 0; i < 3; i++) boxC(g, M.woodRedDark, 0.03, 2.0, 0.03, cx - 1.72 + i * 0.3, 1.3, zF - 0.05, { cast: false });

  // sign board above the shop
  boxC(g, M.woodBlack, 2.3, 0.56, 0.1, cx + 0.15, 2.72, zF - 0.08, { outline: true });
  const nm = new THREE.MeshBasicMaterial({ map: T.signTexture('巷口面铺', { color: '#ffe9b8', glow: '#ffa24a', accent: '#ffd18a', border: '#59e6ff', bg: '#141026' }), transparent: true, color: new THREE.Color(1.22, 1.18, 1.08), depthWrite: false });
  plane(g, nm, 2.16, 0.5, cx + 0.15, 2.72, zF - 0.14, { ry: Math.PI, renderOrder: 3 });
  neonBar(g, 0x5fe8ff, 2.34, 0.045, 0.05, cx + 0.15, 3.02, zF - 0.1, { intensity: 2.05, speed: 1.2 });
  neonBar(g, 0xff5ed2, 2.34, 0.045, 0.05, cx + 0.15, 2.43, zF - 0.1, { intensity: 1.95, speed: 1.35, phase: 1.2 });

  // lanterns & awning
  addLantern(g, cx - 0.36, 2.32, zF - 0.55, { r: 0.2, h: 0.38, char: '面', string: 0.2, tassel: 0.3, intensity: 1.62, phase: 0.6 });
  addLantern(g, cx + 1.82, 2.32, zF - 0.55, { r: 0.2, h: 0.38, char: '汤', string: 0.2, tassel: 0.3, intensity: 1.62, phase: 2.4 });
  addEave(g, {
    x: cx,
    y: 3.08,
    z: zF - 0.1,
    rotY: Math.PI,
    length: w + 0.3,
    depth: 0.86,
    angle: 0.34,
    neon: 0x4fe8ff,
    neonI: 1.9,
    spacing: 0.25,
    horns: true,
    hornSize: 0.85,
    tileRadius: 0.062,
    stripInset: 0.5,
  });

  // ground clutter under the window: crates, stool, potted plant, closed umbrella
  makeWoodenCrate(g, cx + 2.02, 0, zF - 0.42, { w: 0.52, h: 0.36, d: 0.4, ry: 0.12 });
  makeJar(g, cx + 2.02, zF - 0.42, { r: 0.13, h: 0.24, mat: M.ceramicCream, baseY: 0.36, lid: true });
  makeBasket(g, cx + 1.52, 0, zF - 0.5, { r: 0.22, h: 0.3, fill: M.flowerYellow });
  makePottedPlant(g, cx - 0.2, zF - 0.36, { scale: 0.72, flower: 'pink', leaves: 9, potMat: M.ceramicBlue });
  makeClosedUmbrella(g, cx + 1.86, 0, zF - 0.72, { rz: 0.2, rx: 0.04, ry: 0.5, height: 0.92, scale: 0.84, color: 0x4f7fb8 });
  // small plastic stool
  const stool = group(g, cx + 0.1, 0, zF - 0.5);
  cyl(stool, M.plasticPink, 0.19, 0.16, 0.05, 12, 0, 0.34, 0, { outline: true });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    cyl(stool, M.plasticPink, 0.025, 0.03, 0.34, 6, Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13, { cast: false });
  }

  /* ---------------- alley-side (+x) wall dressing ---------------- */
  // upper warm lattice window
  plane(g, new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.28, 1.08, 0.8) }), 1.0, 0.86, xR + 0.03, 3.08, cz + 0.35, { ry: Math.PI / 2, cast: false });
  for (let i = 0; i < 4; i++) boxC(g, M.woodRedDark, 0.03, 0.86, 0.035, xR + 0.06, 3.08, cz - 0.15 + i * 0.34, { cast: false });
  for (let i = 0; i < 3; i++) boxC(g, M.woodRedDark, 0.03, 0.035, 1.06, xR + 0.06, 2.74 + i * 0.34, cz + 0.35, { cast: false });
  boxC(g, M.woodDeep, 0.12, 0.08, 1.16, xR + 0.04, 2.65, cz + 0.35, { outline: true });
  boxC(g, M.woodDeep, 0.12, 0.08, 1.16, xR + 0.04, 3.53, cz + 0.35, { outline: true });
  // little neon strip
  neonBar(g, 0xff5ed2, 0.045, 0.045, 1.5, xR + 0.07, 3.68, cz + 0.2, { intensity: 1.85, speed: 1.3, phase: 0.8 });
  neonBar(g, 0x55e6ff, 0.045, 0.045, 0.9, xR + 0.07, 1.9, cz - 0.75, { intensity: 1.75, speed: 1.5, phase: 2.0 });

  // AC unit on the +x wall
  const ac = group(g, xR + 0.02, 2.24, cz - 0.72, Math.PI / 2);
  boxB(ac, M.plasticWhite, 0.8, 0.54, 0.34, 0, 0, 0, { outline: true });
  const fan = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 6, 18), M.metalDark);
  fan.position.set(-0.11, 0.27, 0.35);
  ac.add(fan);
  for (let i = 0; i < 6; i++) boxC(ac, M.metalGray, 0.36, 0.022, 0.025, -0.11, 0.27, 0.352, { rz: (i / 6) * Math.PI, cast: false });
  for (let i = 0; i < 4; i++) boxC(ac, M.metalGray, 0.16, 0.02, 0.02, 0.25, 0.14 + i * 0.08, 0.35, { cast: false });
  for (const sx of [-0.36, 0.36]) boxC(ac, M.metalDark, 0.05, 0.06, 0.42, sx, -0.03, 0.17, { outline: true });
  sphere(ac, glow(0x5fe8ff, 2.0), 0.022, 0.32, 0.44, 0.35, { seg: 6, rings: 4, cast: false });

  // pipes, meters & poster on the +x wall
  cyl(g, M.metalGray, 0.045, 0.045, 3.5, 8, xR + 0.06, 0, cz + 1.15, { cast: false });
  cyl(g, M.metalGray, 0.03, 0.03, 3.1, 8, xR + 0.06, 0, cz + 1.28, { cast: false });
  boxC(g, M.metalDark, 0.14, 0.38, 0.26, xR + 0.1, 1.55, cz + 1.02, { outline: true });
  neonBar(g, 0x55e6ff, 0.02, 0.13, 0.16, xR + 0.175, 1.62, cz + 1.02, { intensity: 1.9, speed: 1.7 });
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(0), color: new THREE.Color(0.86, 0.88, 0.96) }), 0.42, 0.58, xR + 0.03, 1.2, cz - 0.2, { ry: Math.PI / 2, rz: -0.04, cast: false });
  plane(g, new THREE.MeshBasicMaterial({ map: T.posterTexture(2), color: new THREE.Color(0.86, 0.88, 0.96) }), 0.36, 0.5, xR + 0.03, 1.55, cz + 0.32, { ry: Math.PI / 2, rz: 0.05, cast: false });
  // tiny holo tag glowing on the alley wall
  holoPlane(g, T.holoTagTexture('宵夜', '#ffd9f2', '#ff5ed2', 'OPEN LATE'), 0.7, 0.34, xR + 0.09, 2.78, cz + 1.0, { ry: Math.PI / 2, intensity: 1.4, seed: 6.4, glitch: 0.85, base: 0.12 });
  // crates & jars along +x wall
  makeWoodenCrate(g, xR + 0.32, 0, cz + 0.75, { w: 0.46, h: 0.34, d: 0.42, ry: 0.1 });
  makeJar(g, xR + 0.3, cz + 0.4, { r: 0.17, h: 0.4, mat: M.ceramicBlue, baseY: 0, lid: true });
  makePottedPlant(g, xR + 0.3, cz - 0.25, { scale: 0.6, flower: 'yellow', leaves: 8, potMat: M.ceramicCream });

  /* ---------------- main low roof ---------------- */
  addEave(g, {
    x: cx,
    y: 4.14,
    z: zF + 0.14,
    rotY: Math.PI,
    length: w + 0.5,
    depth: 1.82,
    angle: 0.42,
    neon: 0x6fe6ff,
    neonI: 1.95,
    spacing: 0.26,
    hornSize: 1.0,
    stripInset: 0.6,
    tileRadius: 0.068,
  });
  addEave(g, {
    x: cx,
    y: 4.18,
    z: 8.3,
    rotY: 0,
    length: w + 0.44,
    depth: 1.52,
    angle: 0.42,
    strip: false,
    horns: false,
    spacing: 0.27,
    tileRadius: 0.066,
    slabMat: M.tileMid,
  });
  boxC(g, M.tileDark, w + 0.5, 0.17, 0.24, cx, 4.26, 8.26, { outline: true });
  boxC(g, M.tileMid, 0.16, 0.08, w + 0.56, cx, 4.39, 8.26, { rz: Math.PI / 2, cast: false });
  for (let i = 0; i < 8; i++) sphere(g, M.tileLight, 0.075, cx - 2.2 + i * 0.63, 4.46, 8.26, { seg: 8, rings: 5, cast: false });
  addRidgeHorn(g, 'x', cx - 2.42, 4.36, 8.26, -1, 0.85);
  addRidgeHorn(g, 'x', cx + 2.42, 4.36, 8.26, 1, 0.85);

  /* ---------------- rooftop clutter: water tank, antenna, vents ---------------- */
  const tank = group(g, cx - 1.1, 3.72, 7.9);
  for (const sx of [-0.28, 0.28]) for (const sz of [-0.28, 0.28]) boxC(tank, M.metalDark, 0.05, 0.34, 0.05, sx, 0.17, sz, { cast: false });
  cyl(tank, M.metalGray, 0.42, 0.42, 0.84, 16, 0, 0.34, 0, { outline: true });
  cyl(tank, M.metalPale, 0.44, 0.44, 0.06, 16, 0, 0.62, 0, { cast: false });
  cyl(tank, M.metalDark, 0.44, 0.44, 0.05, 16, 0, 1.14, 0, { cast: false });
  sphere(tank, M.metalGray, 0.42, 0, 1.19, 0, { seg: 14, rings: 6 });
  // TV antenna mast
  cyl(g, M.metalDark, 0.03, 0.045, 1.8, 6, cx + 0.66, 4.0, 8.52, { cast: false });
  for (let i = 0; i < 4; i++) {
    boxC(g, M.metalGray, 0.84 - i * 0.13, 0.025, 0.025, cx + 0.66, 5.32 + i * 0.15, 8.52, { outline: false, ry: 0.3 });
  }
  boxC(g, M.metalGray, 0.03, 0.03, 0.9, cx + 0.66, 5.25, 8.6, { ry: 0.3, cast: false });
  // satellite dish & little vent
  const dish = sphere(g, M.plasticWhite, 0.3, cx + 1.5, 4.22, 8.2, { seg: 14, rings: 8 });
  dish.scale.set(1, 0.35, 1);
  dish.rotation.x = 0.5;
  dish.rotation.z = -0.5;
  cyl(g, M.metalDark, 0.03, 0.03, 0.3, 6, cx + 1.5, 3.98, 8.2, { cast: false });
  // clothesline wire across the alley to the courtyard side
  addWire(g, new THREE.Vector3(cx + 2.2, 4.2, 7.2), new THREE.Vector3(-4.95, 2.5, 3.55), 0.3, 0.016, M.wire);
  addWire(g, new THREE.Vector3(cx + 2.2, 4.1, 7.5), new THREE.Vector3(-4.92, 2.75, -0.2), 0.55, 0.014, M.cable);

  // little cloth banner hanging from the upper +x wall
  return g;
}
